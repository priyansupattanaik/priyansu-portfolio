/** True when the URL hash carries a Netlify Identity token (invite/confirm/recovery). */
export const hasIdentityToken = (hash: string | undefined | null): boolean =>
  typeof hash === "string" && /(invite_token|confirmation_token|recovery_token)/.test(hash);

/**
 * Invite-acceptance gate for the no-DB CMS.
 *
 * Netlify emails invite links to the site root (`/#invite_token=...`), but the
 * root is our SPA with no login UI — and the signup MUST happen on /admin/,
 * where the Identity widget + Decap live. If the token stays on the root page
 * (or the user navigates away), it is stranded: /admin/ then shows Decap's
 * login screen with no way to set a password.
 *
 * So: when such a token is present, immediately hand it to the page that owns
 * auth, preserving the hash. Zero cost for normal visitors (no extra JS).
 */
export const initInviteGate = (): void => {
  try {
    const hash = window.location.hash || "";
    if (!hasIdentityToken(hash)) return;
    window.location.replace(`/admin/${hash}`);
  } catch {
    // Invite flow is best-effort; /admin/ login still works with a password.
  }
};
