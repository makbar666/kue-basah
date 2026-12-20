import { createAuthClient } from "@neon/auth";
import { BetterAuthVanillaAdapter } from "@neon/auth/vanilla";
import { createRemoteJWKSet, jwtVerify } from "jose";

export const authClient = createAuthClient(import.meta.env.PUBLIC_NEON_AUTH_BASE_URL, {
  adapter: BetterAuthVanillaAdapter({ fetchOptions: { credentials: "include" } }),
});

// Verify JWT token for server-side use
export async function verifyJwtToken(token: string) {
  try {
    const authUrl = import.meta.env.NEON_AUTH_BASE_URL || import.meta.env.PUBLIC_NEON_AUTH_BASE_URL;
    const jwksUrl = import.meta.env.NEON_AUTH_JWKS_URL || (authUrl && `${authUrl}/.well-known/jwks.json`);
    if (!jwksUrl) {
      console.error("NEON_AUTH_JWKS_URL not configured");
      return null;
    }
    
    const jwks = createRemoteJWKSet(new URL(jwksUrl));
    const origin = authUrl ? new URL(authUrl).origin : undefined;
    const { payload } = await jwtVerify(token, jwks, origin ? { issuer: origin, audience: origin } : {});
    return payload;
  } catch (error) {
    console.error("JWT verification error:", error);
    return null;
  }
}

// Check if user is admin
export async function isAdmin(email: string): Promise<boolean> {
  const adminEmail = import.meta.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.warn("ADMIN_EMAIL not configured - admin access denied");
    return false;
  }
  return email === adminEmail;
}
