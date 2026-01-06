/**
 * Adapter Registry
 * Manages and provides access to all OEM adapters
 */

import { BaseAdapter } from './base';
import { StellantisAdapter } from './stellantis';
import { ProgressEventEmitter } from '../utils/events';

export interface AdapterInfo {
  name: string;
  displayName: string;
  enabled: boolean;
  portalUrls: string[];
}

export class AdapterRegistry {
  private adapters: Map<string, BaseAdapter> = new Map();
  private brandMapping: Map<string, string> = new Map();

  constructor() {
    this.registerAdapters();
  }

  /**
   * Register all available adapters
   */
  private registerAdapters(): void {
    // Register Stellantis adapter (supports multiple brands)
    const stellantisAdapter = new StellantisAdapter();
    this.adapters.set(stellantisAdapter.name.toLowerCase(), stellantisAdapter);

    // Map all Stellantis brand names to the adapter
    for (const brand of StellantisAdapter.SUPPORTED_BRANDS) {
      this.brandMapping.set(brand.toLowerCase(), stellantisAdapter.name.toLowerCase());
    }

    console.log(`Registered ${this.adapters.size} adapters:`,
      Array.from(this.adapters.keys()));
    console.log(`Brand mappings:`, Array.from(this.brandMapping.entries()));
  }

  /**
   * Get adapter for a specific URL
   */
  getAdapter(url: string): BaseAdapter | null {
    for (const adapter of this.adapters.values()) {
      if (adapter.match(url)) {
        return adapter;
      }
    }
    return null;
  }

  /**
   * Get adapter by name (supports brand name mapping)
   * Supports exact case-insensitive matching for:
   * - chrysler, dodge, dodge_ram, jeep, ram → Stellantis adapter
   */
  getAdapterByName(name: string, eventEmitter?: ProgressEventEmitter): BaseAdapter | null {
    const normalizedName = name.toLowerCase();

    // Check if this is a brand name that maps to an adapter
    const mappedAdapterName = this.brandMapping.get(normalizedName);
    const adapterName = mappedAdapterName || normalizedName;

    // Create new adapter instance with event emitter
    if (adapterName === 'stellantis') {
      return new StellantisAdapter(eventEmitter);
    }

    // Fallback: return existing adapter instance (without event emitter)
    return this.adapters.get(adapterName) || null;
  }

  /**
   * Get all available adapters
   */
  getAllAdapters(): BaseAdapter[] {
    return Array.from(this.adapters.values());
  }

  /**
   * Get adapter information (for UI display)
   */
  getAvailableAdapters(): AdapterInfo[] {
    return Array.from(this.adapters.values()).map(adapter => ({
      name: adapter.name,
      displayName: adapter.displayName,
      enabled: true, // TODO: Get from settings
      portalUrls: [] // TODO: Extract from adapter config
    }));
  }

  /**
   * Check if an adapter exists for the given URL
   */
  hasAdapterForUrl(url: string): boolean {
    return this.getAdapter(url) !== null;
  }

  /**
   * Get supported portal URLs
   */
  getSupportedUrls(): string[] {
    const urls: string[] = [];
    for (const adapter of this.adapters.values()) {
      // This would require exposing portalUrls from adapter config
      // For now, return known URLs
      if (adapter.name === 'stellantis') {
        urls.push('*://dealerconnect.chrysler.com/*');
      }
    }
    return urls;
  }

  /**
   * Get all supported brand names
   */
  getSupportedBrands(): string[] {
    return Array.from(this.brandMapping.keys());
  }
}

// Export types and classes
export * from './base';
export { StellantisAdapter } from './stellantis';