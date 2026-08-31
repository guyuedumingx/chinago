import type { Env } from '../env';

export async function recordEvent(
  env: Env,
  name: string,
  data: { userId?: string | null; anonymousId?: string | null; properties?: Record<string, unknown> } = {}
) {
  await env.DB.prepare(
    `INSERT INTO usage_events (id, user_id, anonymous_id, name, properties_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(
      crypto.randomUUID(),
      data.userId ?? null,
      data.anonymousId ?? null,
      name,
      data.properties ? JSON.stringify(data.properties) : null,
      new Date().toISOString()
    )
    .run();
}
