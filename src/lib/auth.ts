import { createAuthClient } from '@neon/auth';
import { BetterAuthVanillaAdapter } from '@neon/auth/vanilla';

export const authClient = createAuthClient(import.meta.env.PUBLIC_NEON_AUTH_BASE_URL, {
  adapter: BetterAuthVanillaAdapter({ fetchOptions: { credentials: 'include' } }),
});
