#!/usr/bin/env node

/**
 * Update extension version in all required files
 *
 * Usage: node apps/extension/scripts/update-extension-version.js <version>
 * Example: node apps/extension/scripts/update-extension-version.js 1.0.1
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const EXTENSION_DIR = resolve(__dirname, '..');

const version = process.argv[2];

if (!version) {
  console.error('Error: Version argument is required');
  console.error('Usage: node apps/extension/scripts/update-extension-version.js <version>');
  process.exit(1);
}

// Validate semver format
const semverRegex = /^\d+\.\d+\.\d+$/;
if (!semverRegex.test(version)) {
  console.error(`Error: Invalid version format "${version}"`);
  console.error('Version must be in semver format (e.g., 1.0.0, 1.2.3)');
  process.exit(1);
}

console.log(`Updating extension version to ${version}...\n`);

// Files to update
const files = [
  {
    path: resolve(EXTENSION_DIR, 'package.json'),
    update: (content) => {
      const json = JSON.parse(content);
      json.version = version;
      return JSON.stringify(json, null, 2) + '\n';
    },
  },
  {
    path: resolve(EXTENSION_DIR, 'wxt.config.ts'),
    update: (content) => {
      return content.replace(
        /version:\s*['"][\d.]+['"]/,
        `version: '${version}'`
      );
    },
  },
  {
    path: resolve(EXTENSION_DIR, 'src/config/constants.ts'),
    update: (content) => {
      // Match VERSION inside EXTENSION_CONFIG object
      return content.replace(
        /VERSION:\s*['"][\d.]+['"]/,
        `VERSION: '${version}'`
      );
    },
  },
];

let hasErrors = false;

for (const file of files) {
  try {
    const content = readFileSync(file.path, 'utf-8');
    const updated = file.update(content);
    writeFileSync(file.path, updated);
    console.log(`✓ Updated: ${file.path}`);
  } catch (error) {
    console.error(`✗ Failed to update: ${file.path}`);
    console.error(`  Error: ${error.message}`);
    hasErrors = true;
  }
}

console.log('');

if (hasErrors) {
  console.error('Some files failed to update');
  process.exit(1);
} else {
  console.log(`Successfully updated all files to version ${version}`);
}
