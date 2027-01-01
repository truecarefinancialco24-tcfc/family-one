export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/state') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }

      if (request.method === 'GET') {
        try {
          const row = await env.DB.prepare(
            'SELECT state_json, updated_at FROM platform_state WHERE id = ?'
          )
            .bind('main')
            .first<{ state_json: string; updated_at: string }>();

          if (!row) {
            return new Response(JSON.stringify({ empty: true }), {
              status: 200,
              headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
            });
          }

          return new Response(
            JSON.stringify({
              empty: false,
              updatedAt: row.updated_at,
              state: JSON.parse(row.state_json),
            }),
            {
              status: 200,
              headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
            }
          );
        } catch (err) {
          return new Response(
            JSON.stringify({ error: err instanceof Error ? err.message : 'DB read error' }),
            {
              status: 500,
              headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
            }
          );
        }
      }

      if (request.method === 'PUT') {
        try {
          const body = (await request.json()) as { state?: unknown };
          if (!body || !body.state) {
            return new Response(JSON.stringify({ error: 'Missing state payload' }), {
              status: 400,
              headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
            });
          }

          const updatedAt = new Date().toISOString();
          await env.DB.prepare(
            `INSERT INTO platform_state (id, state_json, updated_at)
             VALUES ('main', ?, ?)
             ON CONFLICT(id) DO UPDATE SET
               state_json = excluded.state_json,
               updated_at = excluded.updated_at`
          )
            .bind(JSON.stringify(body.state), updatedAt)
            .run();

          return new Response(JSON.stringify({ ok: true, updatedAt }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
          });
        } catch (err) {
          return new Response(
            JSON.stringify({ error: err instanceof Error ? err.message : 'DB write error' }),
            {
              status: 500,
              headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
            }
          );
        }
      }
    }

    return env.ASSETS.fetch(request);
  },
};
