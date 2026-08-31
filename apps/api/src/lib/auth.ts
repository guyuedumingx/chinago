import { createClerkClient } from '@clerk/backend';
import type { Env } from '../env';

export async function getAuthenticatedUserId(request: Request, env: Env): Promise<string | null> {
  if (!env.CLERK_PUBLISHABLE_KEY || !env.CLERK_SECRET_KEY) return null;

  const clerk = createClerkClient({
    publishableKey: env.CLERK_PUBLISHABLE_KEY,
    secretKey: env.CLERK_SECRET_KEY
  });

  const authorizedParties = env.CLERK_AUTHORIZED_PARTIES
    ?.split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const state = await clerk.authenticateRequest(request, {
    ...(env.CLERK_JWT_KEY ? { jwtKey: env.CLERK_JWT_KEY.replace(/\\n/g, '\n') } : {}),
    ...(authorizedParties?.length ? { authorizedParties } : {})
  });

  if (!state.isAuthenticated) return null;
  return state.toAuth().userId ?? null;
}
