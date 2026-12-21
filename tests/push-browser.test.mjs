import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import vm from 'node:vm';

const script = stripTypeScriptTypes(await readFile(new URL('../src/push-pilot-client.ts', import.meta.url), 'utf8'));
const site = 'https://pwa-staging.tower21.test';
const api = 'https://push-staging.tower21.test';
const key = 'tower21-push-pilot';

function browsers(oldEndpoint = null, { beforePut, rejectDelete = false } = {}) {
  const local = new Map();
  const state = new Map();
  const writes = [];
  const browserActions = [];
  const tabs = [];
  const channels = new Map();
  class BroadcastChannel extends EventTarget {
    constructor(name) {
      super();
      const peers = channels.get(name) ?? [];
      peers.push(this);
      channels.set(name, peers);
      this.peers = peers;
    }

    postMessage(data) {
      for (const peer of this.peers) {
        if (peer !== this) setImmediate().then(() => peer.dispatchEvent(new MessageEvent('message', { data })));
      }
    }
  }
  const notification = { permission: 'granted' };
  let nextEndpoint = 1;
  let lock = Promise.resolve();

  function makeSubscription(endpoint) {
    return {
      endpoint,
      toJSON: () => ({ endpoint }),
      async unsubscribe() {
        browserActions.push('unsubscribe');
        subscription = null;
        return true;
      },
    };
  }
  let subscription = oldEndpoint && makeSubscription(oldEndpoint);
  const serviceWorker = {
    register: async () => ({
      active: true,
      pushManager: {
        getSubscription: async () => subscription,
        async subscribe() {
          browserActions.push('subscribe');
          subscription ??= makeSubscription('https://fcm.googleapis.com/fcm/send/' + nextEndpoint++);
          return subscription;
        },
      },
    }),
  };
  async function fetch(url, init) {
    if (url === api + '/config') return Response.json({ publicKey: 'test-key', site });
    const id = new URL(url).pathname.split('/').at(-1);
    const row = state.get(id);
    const token = init.headers.Authorization;
    if (row && row.token !== token) return new Response(null, { status: 403 });
    if (init.method === 'GET') return row ? Response.json(row) : new Response(null, { status: 404 });
    if (init.method === 'DELETE') {
      if (rejectDelete) return new Response(null, { status: 503 });
      state.delete(id);
      return new Response(null, { status: 204 });
    }
    const data = JSON.parse(init.body);
    const persisted = JSON.parse(local.get(key));
    writes.push({ id, token, persisted });
    await beforePut?.();
    if ([...state].some(([owner, value]) => owner !== id && value.endpoint === data.endpoint)) {
      return new Response(null, { status: 409 });
    }
    state.set(id, { endpoint: data.endpoint, version: 1, token });
    return Response.json({ version: 1 });
  }

  function tab() {
    const elements = new Map();
    const panel = {
      dataset: { siteOrigin: site, apiOrigin: api, locale: 'en' },
      querySelector(selector) {
        const element = { hidden: false };
        element.addEventListener = (_, callback) => { element.click = callback; };
        elements.set(selector, element);
        return element;
      },
    };
    const locks = {
      request(_key, callback) {
        const current = lock.then(callback);
        lock = current.catch(() => {});
        return current;
      },
    };
    const window = Object.assign(new EventTarget(), { Notification: notification, PushManager: {}, BroadcastChannel });
    const document = Object.assign(new EventTarget(), {
      querySelectorAll: () => [panel],
      visibilityState: 'visible',
    });
    function notify(key) {
      for (const other of tabs) {
        if (other.window === window) continue;
        const event = Object.assign(new Event('storage'), { key, storageArea: other.localStorage });
        setImmediate().then(() => other.window.dispatchEvent(event));
      }
    }
    const localStorage = {
      getItem: name => local.get(name) ?? null,
      setItem(name, value) {
        if (local.get(name) === value) return;
        local.set(name, value);
        notify(name);
      },
      removeItem(name) {
        if (local.delete(name)) notify(name);
      },
    };
    tabs.push({ window, localStorage });
    vm.runInNewContext(script, {
      navigator: { serviceWorker, locks }, location: { origin: site },
      window, Notification: notification, document, localStorage,
      crypto, btoa, fetch, AbortController, BroadcastChannel, setTimeout, clearTimeout,
    });
    return Object.assign(name => elements.get('[data-push-' + name + ']'), {
      pageshow: () => window.dispatchEvent(new Event('pageshow')),
      visibility(state) {
        document.visibilityState = state;
        document.dispatchEvent(new Event('visibilitychange'));
      },
    });
  }
  return { tab, writes, browserActions, local, notification };
}

async function expectStatus(tab, expected) {
  for (let i = 0; i < 15 && tab('status').textContent !== expected; i++) await setImmediate();
  assert.equal(tab('status').textContent, expected);
}

test('two open tabs reuse the persisted owner before either sends a registration', async () => {
  const { tab, writes } = browsers();
  const a = tab();
  const b = tab();
  for (const view of [a, b]) await expectStatus(view, 'Notifications are off. Enable them or try saving your subscription again.');
  a('enable').click();
  b('enable').click();
  for (const view of [a, b]) await expectStatus(view, 'Notifications are enabled on this browser.');
  assert.equal(writes.length, 2);
  assert.deepEqual(writes[0], writes[1]);
  assert.equal(writes[0].id, writes[0].persisted.id);
  assert.equal(writes[0].token, 'Bearer ' + writes[0].persisted.secret);
});

test('an orphaned browser endpoint is revoked before a fresh enable writes credentials and registers', async () => {
  const { tab, writes, browserActions } = browsers('https://fcm.googleapis.com/fcm/send/orphan');
  const view = tab();
  await expectStatus(view, 'The saved browser subscription needs to be reset before you can enable notifications.');
  assert.equal(view('enable').hidden, true);
  view('reset').click();
  await expectStatus(view, 'Notifications are off. Enable them or try saving your subscription again.');
  view('enable').click();
  await expectStatus(view, 'Notifications are enabled on this browser.');
  assert.deepEqual(browserActions, ['unsubscribe', 'subscribe']);
  assert.equal(writes.length, 1);
  assert.equal(writes[0].id, writes[0].persisted.id);
  assert.equal(writes[0].token, 'Bearer ' + writes[0].persisted.secret);
});


test('a stale tab offers reset after another tab registers and the shared secret is lost', async () => {
  const { tab, writes, browserActions, local } = browsers();
  const first = tab();
  const stale = tab();
  for (const view of [first, stale]) await expectStatus(view, 'Notifications are off. Enable them or try saving your subscription again.');
  first('enable').click();
  await expectStatus(first, 'Notifications are enabled on this browser.');
  local.delete(key);
  stale('enable').click();
  await expectStatus(stale, 'The saved browser subscription needs to be reset before you can enable notifications.');
  assert.equal(writes.length, 1);
  stale('reset').click();
  await expectStatus(stale, 'Notifications are off. Enable them or try saving your subscription again.');
  stale('enable').click();
  await expectStatus(stale, 'Notifications are enabled on this browser.');
  assert.equal(writes.length, 2);
  assert.notEqual(writes[0].id, writes[1].id);
  assert.deepEqual(browserActions, ['subscribe', 'subscribe', 'unsubscribe', 'subscribe']);
});

test('a rejected saved secret offers reset and does not reassign the original endpoint', async () => {
  const { tab, writes, browserActions, local } = browsers();
  const first = tab();
  await expectStatus(first, 'Notifications are off. Enable them or try saving your subscription again.');
  first('enable').click();
  await expectStatus(first, 'Notifications are enabled on this browser.');
  const saved = JSON.parse(local.get(key));
  local.set(key, JSON.stringify({ ...saved, secret: 'A'.repeat(43) }));
  const recovered = tab();
  await expectStatus(recovered, 'The saved browser subscription needs to be reset before you can enable notifications.');
  recovered('reset').click();
  await expectStatus(recovered, 'Notifications are off. Enable them or try saving your subscription again.');
  recovered('enable').click();
  await expectStatus(recovered, 'Notifications are enabled on this browser.');
  assert.equal(writes.length, 2);
  assert.notEqual(writes[0].id, writes[1].id);
  assert.deepEqual(browserActions, ['subscribe', 'unsubscribe', 'subscribe']);
});


test('disabling in one tab clears active status and the subscription ID in another', async () => {
  const { tab, browserActions } = browsers();
  const first = tab();
  await expectStatus(first, 'Notifications are off. Enable them or try saving your subscription again.');
  first('enable').click();
  await expectStatus(first, 'Notifications are enabled on this browser.');
  const other = tab();
  await expectStatus(other, 'Notifications are enabled on this browser.');
  assert.equal(other('id').textContent, first('id').textContent);
  assert.equal(other('id-row').hidden, false);

  first('disable').click();

  for (const view of [first, other]) {
    await expectStatus(view, 'Notifications are off. Enable them or try saving your subscription again.');
    assert.equal(view('id').textContent, '');
    assert.equal(view('id-row').hidden, true);
  }
  assert.deepEqual(browserActions, ['subscribe', 'unsubscribe']);
});

test('page return rechecks the system permission without asking for it again', async () => {
  const { tab, browserActions, notification } = browsers();
  const view = tab();
  const off = 'Notifications are off. Enable them or try saving your subscription again.';
  const on = 'Notifications are enabled on this browser.';
  await expectStatus(view, off);
  view('enable').click();
  await expectStatus(view, on);

  notification.permission = 'default';
  view.pageshow();
  await expectStatus(view, off);
  assert.equal(view('id-row').hidden, true);

  notification.permission = 'granted';
  view.visibility('hidden');
  assert.equal(view('status').textContent, off);
  view.visibility('visible');
  await expectStatus(view, on);
  assert.deepEqual(browserActions, ['subscribe']);
});


test('a failed server delete still tells the other tab that the browser unsubscribed', async () => {
  const { tab, local, browserActions } = browsers(null, { rejectDelete: true });
  const first = tab();
  const on = 'Notifications are enabled on this browser.';
  const off = 'Notifications are off. Enable them or try saving your subscription again.';
  await expectStatus(first, off);
  first('enable').click();
  await expectStatus(first, on);
  const other = tab();
  await expectStatus(other, on);

  first('disable').click();
  await expectStatus(first, 'The subscription could not be confirmed. Try again.');
  assert.ok(local.has(key), 'keep the management key so Disable can retry');
  await expectStatus(other, off);
  assert.equal(other('id-row').hidden, true);
  assert.deepEqual(browserActions, ['subscribe', 'unsubscribe']);
});

test('the other tab sees a delayed registration after the server confirms it', async () => {
  let finishPut;
  const pending = new Promise(resolve => { finishPut = resolve; });
  const { tab, writes, browserActions } = browsers(null, { beforePut: () => pending });
  const first = tab();
  const other = tab();
  const off = 'Notifications are off. Enable them or try saving your subscription again.';
  const on = 'Notifications are enabled on this browser.';
  for (const view of [first, other]) await expectStatus(view, off);

  first('enable').click();
  for (let i = 0; i < 3; i++) await setImmediate();
  assert.equal(writes.length, 1);
  assert.equal(other('status').textContent, off);
  finishPut();
  for (const view of [first, other]) await expectStatus(view, on);
  assert.deepEqual(browserActions, ['subscribe']);
});
