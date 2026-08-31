import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Env } from './env';
import { accountRoute } from './routes/account';
import { resolveRoute } from './routes/resolve';

const app = new Hono<{ Bindings: Env }>();

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400
}));

app.get('/', (c) => c.json({
  name: 'ChinaGo API',
  version: '0.1.0',
  purpose: 'social discovery -> verified China place'
}));

app.get('/health', (c) => c.json({ ok: true, env: c.env.APP_ENV }));
app.route('/v1/resolve', resolveRoute);
app.route('/v1', accountRoute);

app.onError((error, c) => {
  console.error(error);
  return c.json({ error: 'Internal server error' }, 500);
});

export default app;
