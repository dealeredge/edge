import ReactDOM from 'react-dom/client';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App, { WorkflowState } from './App';
import { theme } from './theme';

// Message handler type for communication from main content script context
type MessageHandler = (message: any) => void;

// Widget instance for cleanup
let widgetRoot: ReactDOM.Root | null = null;
let widgetContainer: HTMLDivElement | null = null;
let shadowHost: HTMLDivElement | null = null;

// Message handler reference that content.ts will call
let sendMessageToWidget: MessageHandler | null = null;

// ============================================
// State Persistence via chrome.storage.session
// ============================================
const WIDGET_STATE_KEY = 'dealeredge_widget_state';

/**
 * Save widget state to session storage for persistence across page navigations
 */
export async function saveWidgetState(state: WorkflowState): Promise<void> {
  try {
    await chrome.storage.session.set({ [WIDGET_STATE_KEY]: state });
    console.log('[DealerEdge Widget] State saved to session storage');
  } catch (error) {
    console.error('[DealerEdge Widget] Failed to save state:', error);
  }
}

/**
 * Load widget state from session storage
 */
export async function loadWidgetState(): Promise<WorkflowState | null> {
  try {
    const result = await chrome.storage.session.get(WIDGET_STATE_KEY);
    const state = result[WIDGET_STATE_KEY] || null;
    if (state) {
      console.log('[DealerEdge Widget] State loaded from session storage:', state);
    }
    return state;
  } catch (error) {
    console.error('[DealerEdge Widget] Failed to load state:', error);
    return null;
  }
}

/**
 * Clear widget state from session storage (when workflow completes/cancels)
 */
export async function clearWidgetState(): Promise<void> {
  try {
    await chrome.storage.session.remove(WIDGET_STATE_KEY);
    console.log('[DealerEdge Widget] State cleared from session storage');
  } catch (error) {
    console.error('[DealerEdge Widget] Failed to clear state:', error);
  }
}

/**
 * Check if shadow host is still valid (exists in DOM)
 */
function isShadowHostValid(): boolean {
  return shadowHost !== null && document.body.contains(shadowHost);
}

/**
 * Get the current message handler for sending messages to the widget
 * This is called by content.ts when it receives PROGRESS_EVENT messages
 */
export function getWidgetMessageHandler(): MessageHandler | null {
  return sendMessageToWidget;
}

/**
 * Mount the progress widget in the current page using Shadow DOM
 * This should only be called on OEM portal pages
 */
export async function mountProgressWidget(): Promise<void> {
  // If shadow host exists but is no longer in DOM (page navigated), clean up
  if (shadowHost && !document.body.contains(shadowHost)) {
    console.log('[DealerEdge Widget] Shadow host orphaned after page navigation, cleaning up...');
    shadowHost = null;
    widgetRoot = null;
    widgetContainer = null;
    sendMessageToWidget = null;
  }

  // Prevent double-mounting if widget is properly mounted
  if (isShadowHostValid()) {
    console.log('[DealerEdge Widget] Widget already mounted, skipping');
    return;
  }

  console.log('[DealerEdge Widget] Mounting progress widget...');

  try {
    // Load persisted state from session storage
    const persistedState = await loadWidgetState();

    // Create shadow host element
    shadowHost = document.createElement('div');
    shadowHost.id = 'dealeredge-widget-host';
    shadowHost.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 0;
      height: 0;
      overflow: visible;
      z-index: 2147483647;
      pointer-events: none;
    `;
    document.body.appendChild(shadowHost);

    // Create shadow root for style isolation
    const shadowRoot = shadowHost.attachShadow({ mode: 'open' });

    // Create container for React
    widgetContainer = document.createElement('div');
    widgetContainer.id = 'dealeredge-widget-root';
    widgetContainer.style.cssText = 'pointer-events: auto;';
    shadowRoot.appendChild(widgetContainer);

    // Create emotion cache that injects styles into the shadow root
    const emotionCache = createCache({
      key: 'dealeredge-mui',
      container: shadowRoot as unknown as HTMLElement,
      prepend: true,
    });

    // Create React root and render with persisted state
    widgetRoot = ReactDOM.createRoot(widgetContainer);
    widgetRoot.render(
      <CacheProvider value={emotionCache}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <App
            onRegisterMessageHandler={(handler) => {
              sendMessageToWidget = handler;
              console.log('[DealerEdge Widget] React message handler registered');
            }}
            initialState={persistedState}
          />
        </ThemeProvider>
      </CacheProvider>
    );

    console.log('[DealerEdge Widget] Widget mounted successfully', persistedState ? 'with persisted state' : 'with fresh state');
  } catch (error) {
    console.error('[DealerEdge Widget] Failed to mount widget:', error);
    // Cleanup on error
    unmountProgressWidget();
  }
}

/**
 * Unmount the progress widget and clean up resources
 */
export function unmountProgressWidget(): void {
  console.log('[DealerEdge Widget] Unmounting progress widget...');

  // Clear message handler
  sendMessageToWidget = null;

  // Unmount React
  if (widgetRoot) {
    widgetRoot.unmount();
    widgetRoot = null;
  }

  // Remove DOM elements
  if (shadowHost && shadowHost.parentNode) {
    shadowHost.parentNode.removeChild(shadowHost);
  }
  shadowHost = null;
  widgetContainer = null;

  console.log('[DealerEdge Widget] Widget unmounted');
}

/**
 * Check if the widget is currently mounted
 */
export function isWidgetMounted(): boolean {
  return shadowHost !== null;
}
