/**
 * The page to open after signing in, from a `redirect_url` query value. Only
 * the path is kept, so a crafted link can't send anyone to another site.
 */
export function getReturnPath(redirectUrl: string | string[] | undefined) {
  const base = "http://localhost";
  if (typeof redirectUrl !== "string" || !URL.canParse(redirectUrl, base)) {
    return "/shows";
  }
  const { pathname, search } = new URL(redirectUrl, base);
  return `/${pathname.replace(/^\/+/, "")}${search}`;
}

/**
 * Where to go once signed in. It passes through /after-sign-in, which sends
 * admins with no page to return to on to /admin.
 */
export function getAfterSignInPath(redirectUrl: string | string[] | undefined) {
  if (typeof redirectUrl !== "string") return "/after-sign-in";
  const query = new URLSearchParams({ redirect_url: getReturnPath(redirectUrl) });
  return `/after-sign-in?${query}`;
}
