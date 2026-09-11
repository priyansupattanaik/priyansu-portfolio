const WIDGET_SRC = "https://identity.netlify.com/v1/netlify-identity-widget.js";

type NetlifyIdentity = {
  init: () => void;
  open: (tab?: "login" | "signup") => void;
  on: (event: "init" | "login" | "logout", cb: (user: unknown) => void) => void;
};

declare global {
  interface Window {
    netlifyIdentity?: NetlifyIdentity;
  }
}

/** True when the URL hash carries a Netlify Identity token (invite/confirm/recovery). */
export const hasIdentityToken = (hash: string | undefined | null): boolean =>
  typeof hash === "string" && /(invite_token|confirmation_token|recovery_token)/.test(hash);

const loadWidget = (): Promise<NetlifyIdentity | undefined> => {
  if (typeof document === "undefined") return Promise.resolve(undefined);
  if (window.netlifyIdentity) return Promise.resolve(window.netlifyIdentity);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = WIDGET_SRC;
    script.async = true;
    script.onload = () => resolve(window.netlifyIdentity);
    script.onerror = () => resolve(undefined);
    document.head.appendChild(script);
  });
};

/**
 * Invite-acceptance gate for the no-DB CMS.
 * Netlify emails invite links to the site root (`/#invite_token=...`), but the
 * root is our SPA with no login UI. When such a token is present, load the
 * Identity widget on demand (zero cost for normal visitors), let it consume
 * the token, then hand off to /admin/ on login.
 */
export const initInviteGate = (): void => {
  try {
    if (!hasIdentityToken(window.location.hash)) return;
    void loadWidget().then((identity) => {
      if (!identity) return;
      identity.on("init", (user) => {
        if (!user) identity.open("signup");
      });
      identity.on("login", () => {
        window.location.href = "/admin/";
      });
      identity.init();
    });
  } catch {
    // Invite flow is best-effort; /admin/ login still works with a password.
  }
};
