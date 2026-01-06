import { BadRequestException } from '@nestjs/common';

import * as multer from 'multer';

import { FileValidator, FileValidationOptions } from './file-validation.util';

/**
 * Create multer configuration with validation
 */
export function createMulterConfig(
  validationOptions: FileValidationOptions,
): multer.Options {
  return {
    storage: multer.memoryStorage(),
    limits: {
      fileSize: validationOptions.maxSize,
    },
    fileFilter: (req, file, callback): void => {
      try {
        // Validate mime type
        if (!validationOptions.allowedMimeTypes.includes(file.mimetype)) {
          throw new BadRequestException(
            `File type '${file.mimetype}' is not allowed. Allowed types: ${validationOptions.allowedMimeTypes.join(', ')}`,
          );
        }

        // Validate file extension if specified
        if (validationOptions.allowedExtensions) {
          const fileExtension = getFileExtension(file.originalname);

          if (
            fileExtension &&
            !validationOptions.allowedExtensions.includes(
              fileExtension.toLowerCase(),
            )
          ) {
            throw new BadRequestException(
              `File extension '${fileExtension}' is not allowed. Allowed extensions: ${validationOptions.allowedExtensions.join(', ')}`,
            );
          }
        }

        callback(null, true);
      } catch (error) {
        callback(error as Error);
      }
    },
  };
}

/**
 * Create image upload multer configuration
 */
export function createImageUploadConfig(maxSizeMB: number = 5): multer.Options {
  const validationOptions = FileValidator.getImageValidationOptions(maxSizeMB);

  return createMulterConfig(validationOptions);
}

/**
 * Create document upload multer configuration
 */
export function createDocumentUploadConfig(
  maxSizeMB: number = 10,
): multer.Options {
  const validationOptions =
    FileValidator.getDocumentValidationOptions(maxSizeMB);

  return createMulterConfig(validationOptions);
}

/**
 * Get file extension from filename
 */
function getFileExtension(filename: string): string | null {
  const lastDotIndex = filename.lastIndexOf('.');

  if (lastDotIndex === -1 || lastDotIndex === filename.length - 1) {
    return null;
  }

  return filename.substring(lastDotIndex + 1);
}