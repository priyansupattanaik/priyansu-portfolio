/** True when the URL hash carries a Netlify Identity token (invite/confirm/recovery). */
export const hasIdentityToken = (hash: string | undefined | null): boolean =>
  typeof hash === "string" && /(invite_token|confirmation_token|recovery_token)/.test(hash);

/**
 * Pull an identity token from the URL, normalized as `#...`.
 * Checks the hash first, then the query string: some mail apps and link
 * checkers (e.g. SafeLinks-style rewriters) mangle or re-encode the fragment,
 * so the token can arrive as `?invite_token=...` instead of `#invite_token=...`.
 * Returns "" when no token is present.
 */
export const extractIdentityToken = (
  hash: string | undefined | null,
  search: string | undefined | null,
): string => {
  if (typeof hash === "string" && hasIdentityToken(hash)) {
    return hash.startsWith("#") ? hash : `#${hash}`;
  }
  if (typeof search === "string") {
    const match = search.match(/(invite_token|confirmation_token|recovery_token)=[^&#]*/);
    if (match) return `#${match[0]}`;
  }
  return "";
};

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
    const token = extractIdentityToken(window.location.hash, window.location.search);
    if (!token) return;
    window.location.replace(`/admin/${token}`);
  } catch {
    // Invite flow is best-effort; /admin/ login still works with a password.
  }
};
