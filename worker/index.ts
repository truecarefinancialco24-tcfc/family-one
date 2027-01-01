export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
}

const REDACTED = '__REDACTED__';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Cache-Control': 'no-store',
};

interface StoredUser {
  id: string;
  name: string;
  emailOrPhone: string;
  password: string;
  role: 'superadmin' | 'owner' | 'member';
  clanId?: string;
  clanName?: string;
  status: 'active' | 'pending' | 'blocked';
  createdAt: string;
}

interface StoredState {
  activeClanId: string;
  adminName?: string;
  adminEmail?: string;
  adminPassword?: string;
  superAdminPin?: string;
  users?: StoredUser[];
  clans: Array<{ id: string; status: string; [key: string]: unknown }>;
  [key: string]: unknown;
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashSecret(raw: string): Promise<string> {
  if (!raw || raw.startsWith('sha256:')) return raw;
  const salt = 'familyone-v1-salt';
  const hex = await sha256Hex(`${salt}:${raw}`);
  return `sha256:${hex}`;
}

async function verifySecret(input: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  if (stored.startsWith('sha256:')) {
    const hashed = await hashSecret(input);
    return hashed === stored;
  }
  return input === stored;
}

function redactStateForClient(state: StoredState): StoredState {
  return {
    ...state,
    adminPassword: state.adminPassword ? REDACTED : undefined,
    superAdminPin: state.superAdminPin ? REDACTED : undefined,
    users: (state.users || []).map((u) => ({
      ...u,
      password: u.password ? REDACTED : '',
    })),
  };
}

async function mergeAndHashIncomingState(
  incoming: StoredState,
  existing: StoredState | null
): Promise<StoredState> {
  const existingUsersById = new Map(
    (existing?.users || []).map((u) => [u.id, u])
  );

  // Preserve or hash adminPassword & superAdminPin
  let adminPassword = incoming.adminPassword;
  if (adminPassword === REDACTED || !adminPassword) {
    adminPassword = existing?.adminPassword;
  } else {
    adminPassword = await hashSecret(adminPassword);
  }

  let superAdminPin = incoming.superAdminPin;
  if (superAdminPin === REDACTED || !superAdminPin) {
    superAdminPin = existing?.superAdminPin;
  } else {
    superAdminPin = await hashSecret(superAdminPin);
  }

  const users: StoredUser[] = [];
  for (const u of incoming.users || []) {
    let pw = u.password;
    if (pw === REDACTED || !pw) {
      pw = existingUsersById.get(u.id)?.password || '';
    } else {
      pw = await hashSecret(pw);
    }
    users.push({ ...u, password: pw });
  }

  return {
    ...incoming,
    adminPassword,
    superAdminPin,
    users,
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }
    }

    // Server-side login endpoint (verifies hashed passwords without exposing them!)
    if (url.pathname === '/api/auth/login' && request.method === 'POST') {
      try {
        const body = (await request.json()) as {
          emailOrPhone?: string;
          password?: string;
        };
        const identifier = (body.emailOrPhone || '').trim().toLowerCase();
        const password = body.password || '';
        if (!identifier || !password) {
          return new Response(
            JSON.stringify({ ok: false, error: 'Missing email/phone or password.' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
          );
        }

        const row = await env.DB.prepare(
          'SELECT state_json FROM platform_state WHERE id = ?'
        )
          .bind('main')
          .first<{ state_json: string }>();

        if (!row) {
          // Fresh DB: allow default Super Admin bootstrap
          if (
            identifier === 'cris.gonzales101492@gmail.com' &&
            (password === 'admin1234' || password === '1234')
          ) {
            return new Response(
              JSON.stringify({
                ok: true,
                user: {
                  id: 'superadmin',
                  name: 'Ptr. Cris Gonzales',
                  emailOrPhone: identifier,
                  password: '',
                  role: 'superadmin',
                  status: 'active',
                  createdAt: new Date().toISOString(),
                },
              }),
              { status: 200, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
            );
          }
          return new Response(
            JSON.stringify({ ok: false, error: 'Incorrect email/phone or password.' }),
            { status: 401, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
          );
        }

        const state = JSON.parse(row.state_json) as StoredState;
        const adminEmail = (state.adminEmail || 'cris.gonzales101492@gmail.com').toLowerCase();

        // Check Super Admin
        const passOk = state.adminPassword
          ? await verifySecret(password, state.adminPassword)
          : password === 'admin1234';
        const pinOk = state.superAdminPin
          ? await verifySecret(password, state.superAdminPin)
          : password === '1234';

        if (identifier === adminEmail && (passOk || pinOk)) {
          return new Response(
            JSON.stringify({
              ok: true,
              user: {
                id: 'superadmin',
                name: state.adminName || 'Ptr. Cris Gonzales',
                emailOrPhone: adminEmail,
                password: '',
                role: 'superadmin',
                status: 'active',
                createdAt: new Date().toISOString(),
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
          );
        }

        // Check regular / family owner accounts
        const found = (state.users || []).find(
          (u) => u.emailOrPhone.toLowerCase() === identifier
        );
        if (!found || !(await verifySecret(password, found.password))) {
          return new Response(
            JSON.stringify({ ok: false, error: 'Incorrect email/phone or password.' }),
            { status: 401, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
          );
        }

        if (found.status === 'pending') {
          return new Response(
            JSON.stringify({
              ok: false,
              error: 'Your family account is waiting for Super Admin approval.',
            }),
            { status: 403, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
          );
        }
        if (found.status === 'blocked') {
          return new Response(
            JSON.stringify({
              ok: false,
              error: 'Your account has been restricted by the admin.',
            }),
            { status: 403, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
          );
        }

        const safeUser = { ...found, password: '' };
        return new Response(JSON.stringify({ ok: true, user: safeUser }), {
          status: 200,
          headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
        });
      } catch (err) {
        return new Response(
          JSON.stringify({
            ok: false,
            error: err instanceof Error ? err.message : 'Login error',
          }),
          { status: 500, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
        );
      }
    }

    if (url.pathname === '/api/state') {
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

          const parsed = JSON.parse(row.state_json) as StoredState;
          return new Response(
            JSON.stringify({
              empty: false,
              updatedAt: row.updated_at,
              state: redactStateForClient(parsed),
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
          const body = (await request.json()) as { state?: StoredState };
          if (!body || !body.state) {
            return new Response(JSON.stringify({ error: 'Missing state payload' }), {
              status: 400,
              headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
            });
          }

          const existingRow = await env.DB.prepare(
            'SELECT state_json FROM platform_state WHERE id = ?'
          )
            .bind('main')
            .first<{ state_json: string }>();
          const existing = existingRow
            ? (JSON.parse(existingRow.state_json) as StoredState)
            : null;

          const merged = await mergeAndHashIncomingState(body.state, existing);
          const updatedAt = new Date().toISOString();

          await env.DB.prepare(
            `INSERT INTO platform_state (id, state_json, updated_at)
             VALUES ('main', ?, ?)
             ON CONFLICT(id) DO UPDATE SET
               state_json = excluded.state_json,
               updated_at = excluded.updated_at`
          )
            .bind(JSON.stringify(merged), updatedAt)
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
