/**
 * Secure Credential Store
 *
 * Provides encrypted in-memory storage for sensitive credentials using
 * the Web Crypto API with AES-GCM encryption. Credentials are never
 * stored in plaintext, even in memory.
 *
 * SECURITY FEATURES:
 * - AES-256-GCM encryption for all stored credentials
 * - Unique IV (initialization vector) per encryption operation
 * - Session-only storage (cleared on browser restart)
 * - Keys are non-extractable (can't be exported from memory)
 */

export interface Credentials {
  username: string;
  password: string;
}

interface EncryptedData {
  ciphertext: ArrayBuffer;
  iv: Uint8Array;
}

export class SecureCredentialStore {
  private key: CryptoKey | null = null;
  private store = new Map<string, EncryptedData>();
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  /**
   * Initialize the credential store with a new encryption key
   * This must be called before any get/set operations
   */
  async init(): Promise<void> {
    // Prevent multiple initializations
    if (this.initialized) {
      return;
    }

    // If already initializing, wait for that to complete
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this.doInit();
    await this.initPromise;
  }

  private async doInit(): Promise<void> {
    try {
      // Generate a new AES-256-GCM key for this session
      // The key is non-extractable for additional security
      this.key = await crypto.subtle.generateKey(
        {
          name: 'AES-GCM',
          length: 256
        },
        false, // non-extractable
        ['encrypt', 'decrypt']
      );

      this.initialized = true;
      console.log('[SecureCredentialStore] Initialized with encrypted storage');
    } catch (error) {
      console.error('[SecureCredentialStore] Failed to initialize:', error);
      throw new Error('Failed to initialize secure credential storage');
    }
  }

  /**
   * Store credentials securely
   * @param id Unique identifier for the credentials (e.g., OEM name)
   * @param credentials The credentials to store
   */
  async set(id: string, credentials: Credentials): Promise<void> {
    await this.ensureInitialized();

    if (!this.key) {
      throw new Error('Credential store not initialized');
    }

    try {
      // Generate a random IV for this encryption operation
      const iv = crypto.getRandomValues(new Uint8Array(12));

      // Encode credentials as JSON string, then to bytes
      const encoder = new TextEncoder();
      const data = encoder.encode(JSON.stringify(credentials));

      // Encrypt the data
      const ciphertext = await crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        this.key,
        data
      );

      // Store encrypted data with its IV
      this.store.set(id, { ciphertext, iv });

      console.log(`[SecureCredentialStore] Stored encrypted credentials for: ${id}`);
    } catch (error) {
      console.error(`[SecureCredentialStore] Failed to encrypt credentials for ${id}:`, error);
      throw new Error('Failed to store credentials securely');
    }
  }

  /**
   * Retrieve credentials securely
   * @param id Unique identifier for the credentials
   * @returns The decrypted credentials, or null if not found
   */
  async get(id: string): Promise<Credentials | null> {
    await this.ensureInitialized();

    if (!this.key) {
      throw new Error('Credential store not initialized');
    }

    const encrypted = this.store.get(id);
    if (!encrypted) {
      return null;
    }

    try {
      // Decrypt the data
      const decrypted = await crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: new Uint8Array(encrypted.iv) as Uint8Array<ArrayBuffer>
        },
        this.key,
        encrypted.ciphertext
      );

      // Decode bytes to JSON string, then parse
      const decoder = new TextDecoder();
      const json = decoder.decode(decrypted);
      const credentials = JSON.parse(json) as Credentials;

      console.log(`[SecureCredentialStore] Retrieved credentials for: ${id}`);
      return credentials;
    } catch (error) {
      console.error(`[SecureCredentialStore] Failed to decrypt credentials for ${id}:`, error);
      // If decryption fails, remove the corrupted entry
      this.store.delete(id);
      return null;
    }
  }

  /**
   * Check if credentials exist for a given ID
   * @param id Unique identifier to check
   * @returns True if credentials are stored for this ID
   */
  has(id: string): boolean {
    return this.store.has(id);
  }

  /**
   * Delete credentials for a given ID
   * @param id Unique identifier for the credentials to delete
   */
  delete(id: string): void {
    if (this.store.delete(id)) {
      console.log(`[SecureCredentialStore] Deleted credentials for: ${id}`);
    }
  }

  /**
   * Clear all stored credentials
   * Useful for session cleanup or logout
   */
  clear(): void {
    this.store.clear();
    console.log('[SecureCredentialStore] All credentials cleared');
  }

  /**
   * Get the number of stored credential entries
   */
  get size(): number {
    return this.store.size;
  }

  /**
   * Ensure the store is initialized before use
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.init();
    }
  }
}

// Export a singleton instance for convenience
// Note: In background.ts, a new instance should be created for proper lifecycle management
export const secureCredentialStore = new SecureCredentialStore();
