import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';

import * as crypto from 'crypto';
import { extension } from 'mime-types';

import storageConfig from './config/storage.config';

export interface UploadResult {
  key: string;
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface UploadOptions {
  fileName?: string;
  folder?: string;
  generateUniqueKey?: boolean;
}

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3Client: S3Client;

  constructor(
    @Inject(storageConfig.KEY)
    private readonly config: ConfigType<typeof storageConfig>,
  ) {
    this.s3Client = new S3Client({
      endpoint: this.config.endpoint,
      region: this.config.region,
      credentials: {
        accessKeyId: this.config.accessKeyId,
        secretAccessKey: this.config.secretAccessKey,
      },
      forcePathStyle: this.config.forcePathStyle,
    });

    // Initialize bucket asynchronously to avoid blocking startup
    this.initializeBucket().catch((error) => {
      this.logger.warn('Bucket initialization failed - will retry on first upload:', error.message);
    });
  }

  /**
   * Initialize the S3 bucket if it doesn't exist
   */
  private async initializeBucket(): Promise<void> {
    try {
      // Check if bucket exists
      await this.s3Client.send(
        new HeadBucketCommand({ Bucket: this.config.bucketName }),
      );

      this.logger.log(`Bucket '${this.config.bucketName}' exists`);
    } catch {
      // Bucket doesn't exist, create it
      try {
        await this.s3Client.send(
          new CreateBucketCommand({ Bucket: this.config.bucketName }),
        );

        this.logger.log(`Created bucket '${this.config.bucketName}'`);
      } catch (createError) {
        this.logger.error('Failed to create bucket:', createError.message);

        // Don't throw error to avoid crashing the application
        // The bucket creation will be retried on first upload
      }
    }
  }

  /**
   * Upload a file to S3-compatible storage
   */
  public async uploadFile(
    file: Express.Multer.File,
    options: UploadOptions = {},
  ): Promise<UploadResult> {
    try {
      const key = this.generateFileKey(file, options);

      const command = new PutObjectCommand({
        Bucket: this.config.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentLength: file.size,
        Metadata: {
          originalName: file.originalname,
          uploadedAt: new Date().toISOString(),
        },
      });

      await this.s3Client.send(command);

      const url = await this.getFileUrl(key);

      this.logger.log(`File uploaded successfully: ${key}`);

      return {
        key,
        url,
        fileName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      };
    } catch (error) {
      this.logger.error('Failed to upload file:', error);

      // If bucket doesn't exist, try to create it and retry upload once
      if (error instanceof Error && error.message.includes('NoSuchBucket')) {
        this.logger.log('Bucket not found, attempting to create and retry upload...');

        try {
          await this.initializeBucket();

          // Retry the upload once
          const key = this.generateFileKey(file, options);
          const command = new PutObjectCommand({
            Bucket: this.config.bucketName,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
            ContentLength: file.size,
            Metadata: {
              originalName: file.originalname,
              uploadedAt: new Date().toISOString(),
            },
          });

          await this.s3Client.send(command);

          const url = await this.getFileUrl(key);

          return {
            key,
            url,
            fileName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
          };
        } catch (retryError) {
          this.logger.error('Retry upload failed:', retryError);

          throw new Error(`File upload failed after retry: ${retryError instanceof Error ? retryError.message : 'Unknown error'}`);
        }
      }

      throw new Error(`File upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get a signed URL for a file
   */
  public async getFileUrl(key: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.config.bucketName,
        Key: key,
      });

      return await getSignedUrl(this.s3Client, command, { expiresIn });
    } catch (error) {
      this.logger.error(`Failed to get file URL for key ${key}:`, error);

      throw new Error(`Failed to get file URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete a file from storage
   */
  public async deleteFile(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.config.bucketName,
        Key: key,
      });

      await this.s3Client.send(command);

      this.logger.log(`File deleted successfully: ${key}`);
    } catch (error) {
      this.logger.error(`Failed to delete file ${key}:`, error);

      throw new Error(`File deletion failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Check if a file exists
   */
  public async fileExists(key: string): Promise<boolean> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.config.bucketName,
        Key: key,
      });

      await this.s3Client.send(command);

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Generate a unique file key
   */
  private generateFileKey(
    file: Express.Multer.File,
    options: UploadOptions,
  ): string {
    const { folder = '', fileName, generateUniqueKey = true } = options;

    let name: string;

    if (fileName) {
      name = fileName;
    } else if (generateUniqueKey) {
      const uniqueId = crypto.randomUUID();
      const ext = extension(file.mimetype) || 'bin';

      name = `${uniqueId}.${ext}`;
    } else {
      name = file.originalname;
    }

    // Sanitize the file name
    name = name.replace(/[^a-zA-Z0-9.-]/g, '_');

    // Combine folder and name
    const key = folder ? `${folder}/${name}` : name;

    return key;
  }

  /**
   * Get storage configuration (for debugging/info purposes)
   */
  public getStorageInfo(): {
    endpoint: string;
    bucketName: string;
    region: string;
  } {
    return {
      endpoint: this.config.endpoint,
      bucketName: this.config.bucketName,
      region: this.config.region,
    };
  }
}