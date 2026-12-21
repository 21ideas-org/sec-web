import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

test('pilot service worker presents and opens only canonical incident destinations on its own origin', async () => {
  const origin = 'https://pwa-staging.tower21.test';
  const url = origin + '/en/incidents/test-incident/';
  const handlers = new Map();
  const shown = [];
  const opened = [];
  const self = {
    location: { origin },
    addEventListener: (type, callback) => handlers.set(type, callback),
    registration: { showNotification: async (title, options) => shown.push([title, options]) },
    clients: { matchAll: async () => [], openWindow: async target => opened.push(target) },
  };
  const code = await readFile(new URL('../public/push-sw.js', import.meta.url), 'utf8');
  vm.runInNewContext(code, { self, URL });
  assert.equal(handlers.has('fetch'), false);
  async function dispatch(type, event) {
    /** @type {Promise<unknown> | undefined} */
    let operation;
    handlers.get(type)({ ...event, waitUntil: promise => { operation = promise; } });
    await operation;
  }
  await dispatch('push', { data: { json: () => ({ title: 'Test alert', body: 'Pilot', url }) } });
  assert.equal(shown[0][0], 'Test alert');
  assert.equal(shown[0][1].data.url, url);
  await dispatch('notificationclick', { notification: { close() {}, data: { url } } });
  for (const wrong of ['https://tower21.org/incidents/test/', origin + '/subscribe/', url + '?id=123']) {
    await dispatch('notificationclick', { notification: { close() {}, data: { url: wrong } } });
  }
  assert.deepEqual(opened, [url]);
});
