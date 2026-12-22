export interface GoogleCredentialResponse {
  credential?: string;
}

export interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        use_fedcm_for_button?: boolean;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: {
          theme: 'outline';
          size: 'large';
          text: 'signin_with' | 'signup_with';
          shape: 'rectangular';
          width: number;
        }
      ) => void;
    };
  };
}

let scriptPromise: Promise<void> | undefined;
let initializedClientId: string | undefined;
let activeCredentialCallback: ((response: GoogleCredentialResponse) => void) | undefined;

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

export function loadGoogleIdentityScript(onReady: () => void): void {
  if (window.google?.accounts.id) {
    onReady();
    return;
  }

  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const source = 'https://accounts.google.com/gsi/client';
      let script = document.querySelector<HTMLScriptElement>(`script[src="${source}"]`);
      if (!script) {
        script = document.createElement('script');
        script.src = source;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', () => resolve(), { once: true });
      script.addEventListener('error', () => reject(new Error('No se pudo cargar Google Identity Services.')), { once: true });
    });
  }
  void scriptPromise.then(onReady).catch((error: unknown) => console.error('[LinguaFlow Google] No se pudo cargar GSI.', error));
}

export function initializeGoogleIdentity(
  clientId: string,
  callback: (response: GoogleCredentialResponse) => void,
  onReady: () => void,
): void {
  activeCredentialCallback = callback;
  loadGoogleIdentityScript(() => {
    const identity = window.google?.accounts.id;
    if (!identity) return;
    if (initializedClientId !== clientId) {
      identity.initialize({
        client_id: clientId,
        use_fedcm_for_button: true,
        callback: (response) => activeCredentialCallback?.(response),
      });
      initializedClientId = clientId;
    }
    onReady();
  });
}
