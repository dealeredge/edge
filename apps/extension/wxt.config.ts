import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'DealerEdge Claim Assistant',
    description: 'Automate warranty claim submissions to OEM portals. Streamline your dealership workflow with seamless integration to Stellantis brands (Chrysler, Dodge, Jeep, Ram), Ford, GM, and other manufacturer systems.',
    version: '1.0.0',
    permissions: [
      'activeTab',
      'tabs',
      'storage',
      'windows'
    ],
    host_permissions: [
      '*://dealerconnect.chrysler.com/*',
      '*://*.dealerconnect.chrysler.com/*',
      '*://www.fordcrm.com/*',
      '*://dealerworld.gm.com/*',
      'http://localhost/*',
      'https://localhost/*',
      '*://*.dealeredge.io/*',
      '*://app.dealeredge.io/*'
    ],
    action: {
      default_title: 'DealerEdge Claim Assistant',
      default_popup: 'popup.html'
    }
  }
});
