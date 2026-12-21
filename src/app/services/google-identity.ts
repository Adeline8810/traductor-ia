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

  const source = 'https://accounts.google.com/gsi/client';
  let script = document.querySelector<HTMLScriptElement>(`script[src="${source}"]`);
  if (!script) {
    script = document.createElement('script');
    script.src = source;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }

  script.addEventListener('load', onReady, { once: true });
}
