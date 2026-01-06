/// <reference types="vite/client" />

interface ImportMetaEnv {
  // API Configuration
  readonly VITE_API_URL: string;
  readonly VITE_API_VERSION: string;

  // Browser Extension Configuration
  readonly VITE_EXTENSION_ID: string;
  readonly VITE_EXTENSION_NAME: string;
  readonly VITE_EXTENSION_VERSION: string;

  // Extension Store URLs
  readonly VITE_EXTENSION_CHROME_STORE_URL: string;
  readonly VITE_EXTENSION_FIREFOX_STORE_URL: string;
  readonly VITE_EXTENSION_EDGE_STORE_URL: string;

  // Extension Communication Timeouts
  readonly VITE_EXTENSION_PING_TIMEOUT: string;
  readonly VITE_EXTENSION_CLAIM_TIMEOUT: string;

  // OEM Portal URLs
  readonly VITE_OEM_CHRYSLER_PORTAL_URL: string;
  readonly VITE_OEM_CHRYSLER_LOGIN_URL: string;
  readonly VITE_OEM_FORD_PORTAL_URL: string;
  readonly VITE_OEM_FORD_LOGIN_URL: string;
  readonly VITE_OEM_CHEVROLET_PORTAL_URL: string;
  readonly VITE_OEM_CHEVROLET_LOGIN_URL: string;
  readonly VITE_OEM_KIA_PORTAL_URL: string;
  readonly VITE_OEM_KIA_LOGIN_URL: string;
  readonly VITE_OEM_HYUNDAI_PORTAL_URL: string;
  readonly VITE_OEM_HYUNDAI_LOGIN_URL: string;
  readonly VITE_OEM_MERCEDES_PORTAL_URL: string;
  readonly VITE_OEM_MERCEDES_LOGIN_URL: string;
  readonly VITE_OEM_BMW_PORTAL_URL: string;
  readonly VITE_OEM_BMW_LOGIN_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
