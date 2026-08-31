import { Hono } from 'hono';
import type { Env } from '../env';
import { getAuthenticatedUserId } from '../lib/auth';
import { recordEvent } from '../lib/events';

const feedbackTypes = new Set([
  'correct', 'wrong_branch', 'wrong_place', 'address_wrong', 'closed_or_moved', 'none_match'
]);

export const resolutionsRoute = new Hono<{ Bindings: Env }>();

resolutionsRoute.post('/:resolutionId/feedback', async (c) => {
  const resolutionId = c.req.param('resolutionId');
  let body: { type?: unknown; correctPlaceId?: unknown; comment?: unknown; clientId?: unknown };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'Feedback body must be JSON.', code: 'INVALID_INPUT', requestId: null }, 400);
  }
  if (typeof body.type !== 'string' || !feedbackTypes.has(body.type)) {
    return c.json({ error: 'Feedback type is invalid.', code: 'INVALID_INPUT', requestId: null }, 400);
  }
  if (body.comment != null && (typeof body.comment !== 'string' || body.comment.length > 500)) {
    return c.json({ error: 'Feedback comment must be 500 characters or fewer.', code: 'INVALID_INPUT', requestId: null }, 400);
  }

  const exists = await c.env.DB.prepare('SELECT id FROM resolutions_v2 WHERE id = ?')
    .bind(resolutionId)
    .first();
  if (!exists) return c.json({ error: 'Resolution not found.', code: 'NOT_FOUND', requestId: null }, 404);

  const userId = await getAuthenticatedUserId(c.req.raw, c.env).catch(() => null);
  const clientId = typeof body.clientId === 'string' ? body.clientId.slice(0, 128) : null;
  const correctPlaceId = typeof body.correctPlaceId === 'string' ? body.correctPlaceId : null;
  const comment = typeof body.comment === 'string' ? body.comment.trim() || null : null;
  await c.env.DB.prepare(
    `INSERT INTO resolution_feedback (
      id, resolution_id, client_id, user_id, feedback_type, correct_place_id, comment, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    crypto.randomUUID(), resolutionId, clientId, userId, body.type,
    correctPlaceId, comment, new Date().toISOString()
  ).run();
  c.executionCtx.waitUntil(recordEvent(c.env, 'feedback_submitted', {
    userId, anonymousId: clientId, properties: { resolutionId, type: body.type }
  }));
  return c.body(null, 204);
});
