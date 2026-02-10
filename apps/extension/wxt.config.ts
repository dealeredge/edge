import { defineConfig } from 'wxt';

// Detect if we're in development mode
const isDev = process.env.NODE_ENV === 'development';

// Localhost patterns - only included in development builds
const localhostHostPermissions = isDev ? [
  'http://localhost/*',
  'https://localhost/*',
] : [];

const localhostContentScriptMatches = isDev ? [
  'http://localhost:*/*',
  'https://localhost:*/*',
] : [];

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'DealerEdge Claim Assistant',
    description: 'Automate warranty claim submissions to Stellantis DealerConnect portal. Integrates with DealerEdge app.',
    version: '1.0.0',
    permissions: [
      'activeTab',
      'tabs',
      'storage',
      'windows'
    ],
    host_permissions: [
      // Stellantis DealerConnect portal
      '*://dealerconnect.chrysler.com/*',
      '*://*.dealerconnect.chrysler.com/*',
      // DealerEdge app domains
      '*://*.dealeredge.io/*',
      '*://app.dealeredge.io/*',
      // Localhost permissions only in development
      ...localhostHostPermissions,
    ],
    action: {
      default_title: 'DealerEdge Claim Assistant',
      default_popup: 'popup.html'
    }
  },
  // Transform manifest to add localhost content script matches in development only
  hooks: {
    'build:manifestGenerated': (_, manifest) => {
      if (isDev && manifest.content_scripts) {
        manifest.content_scripts = manifest.content_scripts.map((cs) => ({
          ...cs,
          matches: [...(cs.matches || []), ...localhostContentScriptMatches],
        }));
      }
    },
  },
});
