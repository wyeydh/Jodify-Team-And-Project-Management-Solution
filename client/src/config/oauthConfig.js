import { PublicClientApplication, LogLevel } from '@azure/msal-browser';

export const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
export const MICROSOFT_CLIENT_ID = (import.meta.env.VITE_MICROSOFT_CLIENT_ID || '').trim();
export const MICROSOFT_TENANT_ID = (import.meta.env.VITE_MICROSOFT_TENANT_ID || 'common').trim();

export const isGoogleConfigured = Boolean(GOOGLE_CLIENT_ID);
export const isMicrosoftConfigured = Boolean(MICROSOFT_CLIENT_ID);

const msalConfig = {
  auth: {
    // MSAL requires a non-empty clientId at construction time; guarded by isMicrosoftConfigured before loginPopup.
    clientId: MICROSOFT_CLIENT_ID || '00000000-0000-0000-0000-000000000000',
    authority: `https://login.microsoftonline.com/${MICROSOFT_TENANT_ID}`,
    redirectUri: typeof window !== 'undefined' ? `${window.location.origin}/login` : 'http://localhost:5173/login',
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  },
  system: {
    loggerOptions: {
      logLevel: LogLevel.Error,
    },
  },
};

export const msalInstance = new PublicClientApplication(msalConfig);

export const microsoftLoginRequest = {
  scopes: ['openid', 'profile', 'email'],
  prompt: 'select_account',
};

let googleScriptPromise = null;

export const loadGoogleIdentityScript = () => {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window unavailable'));
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google));
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Identity Services')));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.id) {
        resolve(window.google);
      } else {
        reject(new Error('Google Identity Services did not initialize'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Google Identity Services script'));
    document.head.appendChild(script);
  });

  return googleScriptPromise;
};
