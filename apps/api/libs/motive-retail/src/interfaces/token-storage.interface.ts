/**
 * Token storage interface for OAuth token persistence
 * Allows for flexible storage implementations (Redis, memory, etc.)
 */
export interface ITokenStorage {
  /**
   * Store a token with optional TTL
   * @param key - Storage key
   * @param value - Token value to store
   * @param ttlSeconds - Optional time-to-live in seconds
   */
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;

  /**
   * Retrieve a token from storage
   * @param key - Storage key
   * @returns Token value or null if not found/expired
   */
  get(key: string): Promise<string | null>;

  /**
   * Delete a token from storage
   * @param key - Storage key
   */
  delete(key: string): Promise<void>;
}
