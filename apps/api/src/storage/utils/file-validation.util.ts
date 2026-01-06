import { BadRequestException } from '@nestjs/common';

import * as mimeTypes from 'mime-types';

export interface FileValidationOptions {
  maxSize: number;
  allowedMimeTypes: string[];
  allowedExtensions?: string[];
}

export interface FileValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validates uploaded files based on size, mime type, and extension
 */
export class FileValidator {
  /**
   * Validate a single file
   */
  public static validateFile(
    file: Express.Multer.File,
    options: FileValidationOptions,
  ): FileValidationResult {
    const errors: string[] = [];

    // Check file size
    if (file.size > options.maxSize) {
      const maxSizeMB = (options.maxSize / (1024 * 1024)).toFixed(2);

      errors.push(`File size exceeds maximum allowed size of ${maxSizeMB}MB`);
    }

    // Check mime type
    if (!options.allowedMimeTypes.includes(file.mimetype)) {
      errors.push(
        `File type '${file.mimetype}' is not allowed. Allowed types: ${options.allowedMimeTypes.join(', ')}`,
      );
    }

    // Check file extension if specified
    if (options.allowedExtensions) {
      const fileExtension = this.getFileExtension(file.originalname);

      if (
        fileExtension &&
        !options.allowedExtensions.includes(fileExtension.toLowerCase())
      ) {
        errors.push(
          `File extension '${fileExtension}' is not allowed. Allowed extensions: ${options.allowedExtensions.join(', ')}`,
        );
      }
    }

    // Validate that the file content matches its declared mime type
    const detectedMimeType = mimeTypes.lookup(file.originalname);

    if (detectedMimeType && detectedMimeType !== file.mimetype) {
      errors.push(
        `File content does not match declared type. Expected: ${detectedMimeType}, Received: ${file.mimetype}`,
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate multiple files
   */
  public static validateFiles(
    files: Express.Multer.File[],
    options: FileValidationOptions,
  ): FileValidationResult {
    const allErrors: string[] = [];

    files.forEach((file, index) => {
      const validation = this.validateFile(file, options);

      if (!validation.isValid) {
        validation.errors.forEach((error) => {
          allErrors.push(`File ${index + 1}: ${error}`);
        });
      }
    });

    return {
      isValid: allErrors.length === 0,
      errors: allErrors,
    };
  }

  /**
   * Throw BadRequestException if validation fails
   */
  public static validateFileOrThrow(
    file: Express.Multer.File,
    options: FileValidationOptions,
  ): void {
    const validation = this.validateFile(file, options);

    if (!validation.isValid) {
      throw new BadRequestException(validation.errors);
    }
  }

  /**
   * Throw BadRequestException if validation fails for multiple files
   */
  public static validateFilesOrThrow(
    files: Express.Multer.File[],
    options: FileValidationOptions,
  ): void {
    const validation = this.validateFiles(files, options);

    if (!validation.isValid) {
      throw new BadRequestException(validation.errors);
    }
  }

  /**
   * Get file extension from filename
   */
  private static getFileExtension(filename: string): string | null {
    const lastDotIndex = filename.lastIndexOf('.');

    if (lastDotIndex === -1 || lastDotIndex === filename.length - 1) {
      return null;
    }

    return filename.substring(lastDotIndex + 1);
  }

  /**
   * Check if file is an image
   */
  public static isImage(file: Express.Multer.File): boolean {
    return file.mimetype.startsWith('image/');
  }

  /**
   * Get predefined validation options for common file types
   */
  public static getImageValidationOptions(maxSizeMB: number = 5): FileValidationOptions {
    return {
      maxSize: maxSizeMB * 1024 * 1024, // Convert MB to bytes
      allowedMimeTypes: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/webp',
      ],
      allowedExtensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    };
  }

  public static getDocumentValidationOptions(maxSizeMB: number = 10): FileValidationOptions {
    return {
      maxSize: maxSizeMB * 1024 * 1024,
      allowedMimeTypes: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
      ],
      allowedExtensions: ['pdf', 'doc', 'docx', 'txt'],
    };
  }
}