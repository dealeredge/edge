import { Redis } from 'ioredis';

import { Injectable, Logger } from '@nestjs/common';

import { ITokenStorage } from '../interfaces/token-storage.interface';

/**
 * Redis implementation of token storage
 * Uses existing Redis connection from the application
 */
@Injectable()
export class RedisTokenStorage implements ITokenStorage {
  private readonly logger = new Logger(RedisTokenStorage.name);

  constructor(private readonly redis: Redis) {}

  /**
   * Store a token in Redis with optional TTL
   */
  public async set(
    key: string,
    value: string,
    ttlSeconds?: number,
  ): Promise<void> {
    try {
      if (ttlSeconds && ttlSeconds > 0) {
        await this.redis.setex(key, ttlSeconds, value);

        this.logger.log(
          `Token stored in Redis with key: ${key}, TTL: ${ttlSeconds}s`,
        );
      } else {
        await this.redis.set(key, value);

        this.logger.log(`Token stored in Redis with key: ${key} (no TTL)`);
      }
    } catch (error) {
      this.logger.error(
        `Failed to store token in Redis: ${error.message}`,
        error.stack,
      );

      throw error;
    }
  }

  /**
   * Retrieve a token from Redis
   */
  public async get(key: string): Promise<string | null> {
    try {
      const value = await this.redis.get(key);

      if (value) {
        this.logger.log(`Token retrieved from Redis with key: ${key}`);
      } else {
        this.logger.log(`Token not found in Redis with key: ${key}`);
      }

      return value;
    } catch (error) {
      this.logger.error(
        `Failed to retrieve token from Redis: ${error.message}`,
        error.stack,
      );

      return null; // Graceful degradation on read failure
    }
  }

  /**
   * Delete a token from Redis
   */
  public async delete(key: string): Promise<void> {
    try {
      await this.redis.del(key);

      this.logger.log(`Token deleted from Redis with key: ${key}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete token from Redis: ${error.message}`,
        error.stack,
      );
      // Don't throw on delete failures
    }
  }
}
