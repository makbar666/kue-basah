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
    if (!jwksUrl) {
      console.error("NEON_AUTH_JWKS_URL not configured");
      return null;
    }
    
    const response = await fetch(jwksUrl);
    if (!response.ok) {
      console.error("Failed to fetch JWKS:", response.statusText);
      return null;
    }
    
    const jwks = await response.json();
    
    const { payload } = await jwtVerify(token, jwks);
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
