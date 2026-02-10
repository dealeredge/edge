/**
 * Extension Storage Utilities
 * Handles Chrome storage operations for extension settings and data
 */

// Storage key for user consent
const USER_CONSENT_KEY = 'dealeredge_user_consent_accepted';

/**
 * Check if user has accepted the consent agreement
 * @returns True if consent has been accepted
 */
export async function hasUserConsent(): Promise<boolean> {
  try {
    const result = await browser.storage.local.get(USER_CONSENT_KEY);
    return result[USER_CONSENT_KEY] === true;
  } catch (error) {
    console.error('Failed to check user consent:', error);
    return false;
  }
}

/**
 * Set user consent status
 * @param accepted Whether the user has accepted the consent
 */
export async function setUserConsent(accepted: boolean): Promise<void> {
  try {
    await browser.storage.local.set({ [USER_CONSENT_KEY]: accepted });
    console.log('User consent status updated:', accepted);
  } catch (error) {
    console.error('Failed to set user consent:', error);
    throw error;
  }
}

export interface OemSettings {
  name: string;
  enabled: boolean;
  portalUrl: string;
  loginUrl?: string;
  credentials?: {
    username?: string;
    // Note: passwords should be handled securely, consider using chrome identity API
  };
  selectors?: {
    [key: string]: string;
  };
  lastUsed?: Date;
}

export interface ExtensionSettings {
  version: string;
  enabled: boolean;
  debugMode: boolean;
  retryAttempts: number;
  retryDelay: number;
  oems: { [key: string]: OemSettings };
}

export interface ClaimSubmissionLog {
  id: string;
  claimId: string;
  oemName: string;
  timestamp: Date;
  status: 'success' | 'failed' | 'pending';
  error?: string;
  attempts: number;
}

export class ExtensionStorage {
  private readonly STORAGE_KEYS = {
    SETTINGS: 'dealeredge_settings',
    CLAIM_LOGS: 'dealeredge_claim_logs',
    OEM_CONFIGS: 'dealeredge_oem_configs'
  };

  private readonly DEFAULT_SETTINGS: ExtensionSettings = {
    version: '0.0.1',
    enabled: true,
    debugMode: false,
    retryAttempts: 3,
    retryDelay: 1000,
    oems: {}
  };

  /**
   * Initialize storage with default settings if needed
   */
  async initialize(): Promise<void> {
    try {
      const settings = await this.getSettings();
      if (!settings) {
        await this.setSettings(this.DEFAULT_SETTINGS);
      }
    } catch (error) {
      console.error('Failed to initialize storage:', error);
      throw error;
    }
  }

  /**
   * Get extension settings
   */
  async getSettings(): Promise<ExtensionSettings> {
    try {
      const result = await browser.storage.local.get(this.STORAGE_KEYS.SETTINGS);
      return (result[this.STORAGE_KEYS.SETTINGS] as ExtensionSettings | undefined) || this.DEFAULT_SETTINGS;
    } catch (error) {
      console.error('Failed to get settings:', error);
      return this.DEFAULT_SETTINGS;
    }
  }

  /**
   * Set extension settings
   */
  async setSettings(settings: ExtensionSettings): Promise<void> {
    try {
      await browser.storage.local.set({
        [this.STORAGE_KEYS.SETTINGS]: settings
      });
    } catch (error) {
      console.error('Failed to set settings:', error);
      throw error;
    }
  }

  /**
   * Get OEM-specific settings
   */
  async getOemSettings(oemName: string): Promise<OemSettings | null> {
    try {
      const settings = await this.getSettings();
      return settings.oems[oemName.toLowerCase()] || null;
    } catch (error) {
      console.error('Failed to get OEM settings:', error);
      return null;
    }
  }

  /**
   * Set OEM-specific settings
   */
  async setOemSettings(oemName: string, oemSettings: Partial<OemSettings>): Promise<void> {
    try {
      const settings = await this.getSettings();
      const currentOemSettings = settings.oems[oemName.toLowerCase()] || {};
      
      settings.oems[oemName.toLowerCase()] = {
        ...currentOemSettings,
        ...oemSettings,
        name: oemName,
        lastUsed: new Date()
      };

      await this.setSettings(settings);
    } catch (error) {
      console.error('Failed to set OEM settings:', error);
      throw error;
    }
  }

  /**
   * Get all OEM configurations
   */
  async getAllOemSettings(): Promise<{ [key: string]: OemSettings }> {
    try {
      const settings = await this.getSettings();
      return settings.oems;
    } catch (error) {
      console.error('Failed to get all OEM settings:', error);
      return {};
    }
  }

  /**
   * Log a claim submission attempt
   */
  async logClaimSubmission(log: ClaimSubmissionLog): Promise<void> {
    try {
      const result = await browser.storage.local.get(this.STORAGE_KEYS.CLAIM_LOGS);
      const logs: ClaimSubmissionLog[] = (result[this.STORAGE_KEYS.CLAIM_LOGS] as ClaimSubmissionLog[] | undefined) || [];
      
      // Add new log entry
      logs.push(log);
      
      // Keep only last 100 entries to prevent storage bloat
      const recentLogs = logs.slice(-100);
      
      await browser.storage.local.set({
        [this.STORAGE_KEYS.CLAIM_LOGS]: recentLogs
      });
    } catch (error) {
      console.error('Failed to log claim submission:', error);
    }
  }

  /**
   * Get claim submission logs
   */
  async getClaimLogs(limit: number = 50): Promise<ClaimSubmissionLog[]> {
    try {
      const result = await browser.storage.local.get(this.STORAGE_KEYS.CLAIM_LOGS);
      const logs: ClaimSubmissionLog[] = (result[this.STORAGE_KEYS.CLAIM_LOGS] as ClaimSubmissionLog[] | undefined) || [];
      
      // Return most recent logs first
      return logs
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, limit);
    } catch (error) {
      console.error('Failed to get claim logs:', error);
      return [];
    }
  }

  /**
   * Clear old claim logs (older than specified days)
   */
  async clearOldLogs(daysToKeep: number = 30): Promise<number> {
    try {
      const result = await browser.storage.local.get(this.STORAGE_KEYS.CLAIM_LOGS);
      const logs: ClaimSubmissionLog[] = (result[this.STORAGE_KEYS.CLAIM_LOGS] as ClaimSubmissionLog[] | undefined) || [];
      
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
      
      const recentLogs = logs.filter(log => 
        new Date(log.timestamp) > cutoffDate
      );
      
      const removedCount = logs.length - recentLogs.length;
      
      await browser.storage.local.set({
        [this.STORAGE_KEYS.CLAIM_LOGS]: recentLogs
      });
      
      return removedCount;
    } catch (error) {
      console.error('Failed to clear old logs:', error);
      return 0;
    }
  }

  /**
   * Get storage usage information
   */
  async getStorageInfo(): Promise<{ bytesInUse: number; quota: number }> {
    try {
      const bytesInUse = await browser.storage.local.getBytesInUse();
      const quota = browser.storage.local.QUOTA_BYTES || 10485760; // 10MB default
      
      return { bytesInUse, quota };
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return { bytesInUse: 0, quota: 0 };
    }
  }

  /**
   * Clear all extension data
   */
  async clearAllData(): Promise<void> {
    try {
      await browser.storage.local.clear();
      await this.initialize(); // Re-initialize with defaults
    } catch (error) {
      console.error('Failed to clear all data:', error);
      throw error;
    }
  }

  /**
   * Export settings for backup
   */
  async exportSettings(): Promise<string> {
    try {
      const settings = await this.getSettings();
      const logs = await this.getClaimLogs(100);
      
      const exportData = {
        settings,
        logs,
        exportDate: new Date().toISOString(),
        version: this.DEFAULT_SETTINGS.version
      };
      
      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error('Failed to export settings:', error);
      throw error;
    }
  }

  /**
   * Import settings from backup
   */
  async importSettings(jsonData: string): Promise<void> {
    try {
      const importData = JSON.parse(jsonData);
      
      if (importData.settings) {
        await this.setSettings(importData.settings);
      }
      
      if (importData.logs && Array.isArray(importData.logs)) {
        await browser.storage.local.set({
          [this.STORAGE_KEYS.CLAIM_LOGS]: importData.logs
        });
      }
    } catch (error) {
      console.error('Failed to import settings:', error);
      throw error;
    }
  }
}