import assert from 'node:assert/strict';
import { createECDH, randomBytes } from 'node:crypto';
import { join } from 'node:path';
import test from 'node:test';
import { createPilotHandler } from '../push-pilot/handler.mjs';
import { withTemporaryDirectory } from './helpers/site.mjs';

const site = 'https://pwa-staging.tower21.test';
const api = 'https://api-staging.tower21.test';
const operator = randomBytes(32).toString('base64url');
const management = randomBytes(32).toString('base64url');
const other = randomBytes(32).toString('base64url');
const id = '12345678-1234-4123-8123-123456789abc';
const secondId = '12345678-1234-4123-8123-123456789abd';
const randomKey = createECDH('prime256v1').generateKeys().toString('base64url');
const config = { mode: 'staging', site, api, operator, publicKey: randomKey, testPath: '/en/incidents/example/', providers: ['google'] };
const body = {
  endpoint: 'https://fcm.googleapis.com/fcm/send/fixture-a',
  keys: { p256dh: randomKey, auth: randomBytes(16).toString('base64url') },
  locale: 'ru',
  version: 0,
};

function request(path, { method = 'GET', token = management, origin = site, data } = {}) {
  return new Request(api + path, {
    method,
    headers: { Origin: origin, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
}

test('pilot persists registration, authorizes changes and rejects endpoint takeover', async () => {
  await withTemporaryDirectory(async directory => {
    const dbPath = join(directory, 'pilot.sqlite');
    const path = '/subscriptions/' + id;
    const save = (data, token) => request(path, { method: 'PUT', data, token });
    let service = createPilotHandler({ ...config, dbPath });
    assert.equal((await service.handle(save(body))).status, 201);
    service.close();
    service = createPilotHandler({ ...config, dbPath });
    try {
      const retry = await service.handle(save(body));
      assert.equal(retry.status, 200);
      assert.equal((await retry.json()).version, 1);
      assert.equal((await service.handle(save(body, other))).status, 403);
      assert.equal((await service.handle(request('/subscriptions/' + secondId, {
        method: 'PUT', data: body, token: other,
      }))).status, 409);
      const replacement = { ...body, endpoint: body.endpoint + '2', version: 1, locale: 'en' };
      const rotated = await service.handle(save(replacement));
      assert.equal(rotated.status, 200);
      assert.deepEqual(await rotated.json(), { endpoint: replacement.endpoint, version: 2, locale: 'ru' });
      assert.equal((await service.handle(save(body))).status, 409);
      assert.equal((await service.handle(request(path, { method: 'DELETE', token: other }))).status, 403);
      assert.equal((await service.handle(request(path, { method: 'DELETE' }))).status, 204);
      assert.equal((await service.handle(request(path, { method: 'DELETE' }))).status, 204);
      assert.equal((await service.handle(request('/subscriptions/' + secondId, {
        method: 'PUT', data: { ...body, endpoint: body.endpoint + '3' }, token: other,
      }))).status, 201);
    } finally {
      service.close();
    }
  });
});

test('pilot checks origin and provider, and only the staging operator can send fixed copy', async () => {
  const sends = [];
  const service = createPilotHandler({ ...config, dbPath: ':memory:' }, async (subscription, payload) => {
    sends.push({ endpoint: subscription.endpoint, payload });
    return 201;
  });
  const path = '/subscriptions/' + id;
  const testPath = '/operator/test/' + id;
  try {
    assert.equal((await service.handle(request(path, { method: 'PUT', origin: 'https://tower21.org', data: body }))).status, 403);
    assert.equal((await service.handle(request(path, {
      method: 'PUT', data: { ...body, endpoint: 'https://web.push.apple.com/Qfixture' },
    }))).status, 400);
    assert.equal((await service.handle(request(path, { method: 'PUT', data: body }))).status, 201);
    assert.equal((await service.handle(request(testPath, { method: 'POST' }))).status, 403);
    assert.equal((await service.handle(request(testPath, { method: 'POST', token: operator }))).status, 202);
    assert.equal(sends.length, 1);
    assert.equal(sends[0].payload.url, site + config.testPath);
    assert.equal(sends[0].endpoint, body.endpoint);
  } finally {
    service.close();
  }
  assert.throws(() => createPilotHandler({ ...config, mode: 'production', dbPath: ':memory:' }), /staging/);
  assert.throws(() => createPilotHandler({ ...config, site: 'https://tower21.org', dbPath: ':memory:' }), /staging/);
  assert.throws(() => createPilotHandler({ ...config, testPath: '//tower21.org/incidents/a/', dbPath: ':memory:' }), /incident/);
});
