import { Hono } from 'hono';
import type { Env } from '../env';
import { getAuthenticatedUserId } from '../lib/auth';

export const accountRoute = new Hono<{ Bindings: Env }>();

accountRoute.get('/me', async (c) => {
  const userId = await getAuthenticatedUserId(c.req.raw, c.env);
  if (!userId) return c.json({ error: 'Unauthorized', code: 'UNAUTHORIZED', requestId: null }, 401);

  const entitlement = await c.env.DB.prepare(
    `SELECT entitlement_key, plan, status, provider, expires_at
     FROM entitlements WHERE user_id = ? AND entitlement_key = 'pro'`
  ).bind(userId).first();

  return c.json({ userId, entitlement: entitlement ?? null });
});

accountRoute.get('/saved', async (c) => {
  const userId = await getAuthenticatedUserId(c.req.raw, c.env);
  if (!userId) return c.json({ error: 'Unauthorized', code: 'UNAUTHORIZED', requestId: null }, 401);

  const rows = await c.env.DB.prepare(
    `SELECT p.* FROM saved_places s
     JOIN places p ON p.id = s.place_id
     WHERE s.user_id = ?
     ORDER BY s.created_at DESC`
  ).bind(userId).all();

  return c.json({ items: rows.results });
});

accountRoute.post('/saved/:placeId', async (c) => {
  const userId = await getAuthenticatedUserId(c.req.raw, c.env);
  if (!userId) return c.json({ error: 'Unauthorized', code: 'UNAUTHORIZED', requestId: null }, 401);
  const placeId = c.req.param('placeId');

  await c.env.DB.prepare(
    `INSERT OR IGNORE INTO saved_places (user_id, place_id, created_at) VALUES (?, ?, ?)`
  ).bind(userId, placeId, new Date().toISOString()).run();
  return c.json({ ok: true });
});

accountRoute.delete('/saved/:placeId', async (c) => {
  const userId = await getAuthenticatedUserId(c.req.raw, c.env);
  if (!userId) return c.json({ error: 'Unauthorized', code: 'UNAUTHORIZED', requestId: null }, 401);
  await c.env.DB.prepare(`DELETE FROM saved_places WHERE user_id = ? AND place_id = ?`)
    .bind(userId, c.req.param('placeId'))
    .run();
  return c.json({ ok: true });
});
