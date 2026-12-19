import { createAuthClient } from "@neon/auth";
import { BetterAuthVanillaAdapter } from "@neon/auth/vanilla";
import { jwtVerify } from "jose";

export const authClient = createAuthClient(import.meta.env.PUBLIC_NEON_AUTH_BASE_URL, {
  adapter: BetterAuthVanillaAdapter({ fetchOptions: { credentials: "include" } }),
});

// Verify JWT token for server-side use
export async function verifyJwtToken(token: string) {
  try {
    const jwksUrl = import.meta.env.NEON_AUTH_JWKS_URL;
    if (!jwksUrl) throw new Error("NEON_AUTH_JWKS_URL not configured");
    
    const response = await fetch(jwksUrl);
    const jwks = await response.json();
    
    const { payload } = await jwtVerify(token, jwks);
    return payload;
  } catch (error) {
    console.error("JWT verification error:", error);
    return null;
  }
}
