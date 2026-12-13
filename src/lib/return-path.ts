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
