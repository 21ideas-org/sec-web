import { createHash, ECDH, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { pilotDestination, requireStaging } from './config.mjs';

const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const providers = {
  google: url => url.hostname === 'fcm.googleapis.com' && url.pathname.startsWith('/fcm/send/'),
  apple: url => url.hostname.endsWith('.push.apple.com') && url.pathname.length > 1,
};
const maxBody = 4096;

function endpointAllowed(endpoint, enabled) {
  const url = typeof endpoint === 'string' && endpoint.length <= 2048 && URL.parse(endpoint);
  return url && url.href === endpoint && url.protocol === 'https:' &&
    !url.username && !url.password && !url.port && !url.hash && !url.search &&
    enabled.some(provider => providers[provider](url));
}

function validKey(key, length) {
  if (typeof key !== 'string' || key.length !== Math.ceil(length * 4 / 3)) return false;
  const bytes = Buffer.from(key, 'base64url');
  if (bytes.length !== length || bytes.toString('base64url') !== key) return false;
  if (length === 16) return true;
  if (bytes[0] !== 4) return false;
  try {
    ECDH.convertKey(bytes, 'prime256v1');
    return true;
  } catch {
    return false;
  }
}

function digest(secret) {
  return createHash('sha256').update(secret).digest();
}

async function input(request, enabled) {
  const reader = request.body?.getReader();
  if (!reader) return;
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBody) {
        await reader.cancel();
        return;
      }
      chunks.push(value);
    }
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (data && endpointAllowed(data.endpoint, enabled) && validKey(data.keys?.p256dh, 65) &&
      validKey(data.keys?.auth, 16) && (data.locale === 'ru' || data.locale === 'en') &&
      Number.isSafeInteger(data.version) && data.version >= 0) return data;
  } catch {
    return;
  }
}

export function createPilotHandler(config, send) {
  requireStaging(config.mode, config.site, config.api);
  const destination = pilotDestination(config.site, config.testPath);
  if (!tokenPattern.test(config.operator) || !validKey(config.publicKey, 65) ||
    !config.providers.length || config.providers.some(name => !Object.hasOwn(providers, name))) {
    throw new Error('Invalid push pilot credentials or provider configuration');
  }
  const operator = digest(config.operator);
  const database = new DatabaseSync(config.dbPath);
  database.exec('PRAGMA busy_timeout = 2000');
  database.exec(
    'CREATE TABLE IF NOT EXISTS subscriptions (' +
    'id TEXT PRIMARY KEY, secret BLOB NOT NULL, endpoint TEXT NOT NULL UNIQUE, ' +
    'p256dh TEXT NOT NULL, auth TEXT NOT NULL, locale TEXT NOT NULL, version INTEGER NOT NULL) STRICT',
  );
  const get = database.prepare('SELECT * FROM subscriptions WHERE id = ?');
  const owner = database.prepare('SELECT id FROM subscriptions WHERE endpoint = ?');
  const count = database.prepare('SELECT COUNT(*) AS total FROM subscriptions');
  const insert = database.prepare('INSERT INTO subscriptions VALUES (?, ?, ?, ?, ?, ?, 1)');
  const update = database.prepare('UPDATE subscriptions SET endpoint = ?, p256dh = ?, auth = ?, version = version + 1 WHERE id = ?');
  const remove = database.prepare('DELETE FROM subscriptions WHERE id = ?');
  const expire = database.prepare('DELETE FROM subscriptions WHERE id = ? AND version = ? AND endpoint = ? AND secret = ?');

  function transaction(callback) {
    database.exec('BEGIN IMMEDIATE');
    try {
      const result = callback();
      database.exec('COMMIT');
      return result;
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  }

  function upsert(id, secret, data) {
    return transaction(() => {
      const previous = get.get(id);
      if (previous && !timingSafeEqual(previous.secret, secret)) return { status: 403 };
      if (previous?.endpoint === data.endpoint &&
        previous.p256dh === data.keys.p256dh && previous.auth === data.keys.auth) {
        return { status: 200, row: previous };
      }
      if (data.version !== (previous?.version ?? 0)) return { status: 409 };
      const collision = owner.get(data.endpoint);
      if (collision && collision.id !== id) return { status: 409 };
      if (previous) {
        update.run(data.endpoint, data.keys.p256dh, data.keys.auth, id);
      } else {
        if (count.get().total >= 20) return { status: 429 };
        insert.run(id, secret, data.endpoint, data.keys.p256dh, data.keys.auth, data.locale);
      }
      return { status: previous ? 200 : 201, row: get.get(id) };
    });
  }

  let activeSends = 0;
  let registrationWindow = 0;
  let registrationAttempts = 0;
  async function handle(request) {
    const origin = request.headers.get('origin');
    const headers = { 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (origin === config.site) headers['Access-Control-Allow-Origin'] = origin;
    const response = (status, value) => value === undefined
      ? new Response(null, { status, headers })
      : Response.json(value, { status, headers });
    const registration = (status, row) => response(status, row && {
      endpoint: row.endpoint, version: row.version, locale: row.locale,
    });

    if (origin && origin !== config.site) return response(403);
    const { pathname } = new URL(request.url);
    if (request.method === 'OPTIONS' && origin === config.site) {
      headers['Access-Control-Allow-Methods'] = 'GET, PUT, DELETE';
      headers['Access-Control-Allow-Headers'] = 'Authorization, Content-Type';
      return response(204);
    }
    if (pathname === '/config' && request.method === 'GET') {
      return response(200, { site: config.site, publicKey: config.publicKey });
    }
    const route = /^\/(subscriptions|operator\/test)\/([^/]+)$/.exec(pathname);
    if (!route || !idPattern.test(route[2])) return response(404);
    const [, resource, id] = route;
    const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token || request.headers.get('authorization') !== 'Bearer ' + token || !tokenPattern.test(token)) {
      return response(403);
    }
    const secret = digest(token);
    if (resource === 'operator/test') {
      if (request.method !== 'POST' || !timingSafeEqual(secret, operator)) return response(403);
      const row = get.get(id);
      if (!row) return response(404);
      if (!endpointAllowed(row.endpoint, config.providers)) return response(400);
      if (activeSends >= 5) return response(429);
      activeSends++;
      try {
        const ru = row.locale === 'ru';
        const status = await send(row, {
          title: ru ? 'Tower 21 — пробное оповещение' : 'Tower 21 test notification',
          body: ru ? 'Откройте тестовую публикацию.' : 'Open the staging alert.',
          url: destination,
        });
        if (status === 410 || (status === 404 && providers.google(new URL(row.endpoint)))) {
          expire.run(id, row.version, row.endpoint, row.secret);
          return response(410);
        }
        return response(status >= 200 && status < 300 ? 202 : 502);
      } catch {
        return response(502);
      } finally {
        activeSends--;
      }
    }
    if (request.method === 'PUT') {
      const minute = Math.floor(Date.now() / 60_000);
      if (minute !== registrationWindow) {
        registrationWindow = minute;
        registrationAttempts = 0;
      }
      if (++registrationAttempts > 60) return response(429);
      const data = await input(request, config.providers);
      if (!data) return response(400);
      const { status, row } = upsert(id, secret, data);
      return registration(status, row);
    }
    const row = get.get(id);
    if (row && !timingSafeEqual(row.secret, secret)) return response(403);
    if (request.method === 'GET') return registration(row ? 200 : 404, row);
    if (request.method === 'DELETE') {
      if (row) remove.run(id);
      return response(204);
    }
    return response(405);
  }

  return { handle, close: () => database.close() };
}
