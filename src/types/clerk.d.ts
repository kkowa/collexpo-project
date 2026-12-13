export {};

declare global {
  /**
   * Extra claims in Clerk's session token. `metadata` is added in the Clerk
   * Dashboard (Sessions → Customize session token) as
   * `{ "metadata": "{{user.public_metadata}}" }`.
   */
  interface CustomJwtSessionClaims {
    metadata?: { role?: string };
  }
}
