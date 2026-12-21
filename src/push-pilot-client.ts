interface Credentials { id: string; secret: string }
interface SavedSubscription { endpoint: string; version: number }
type Status = 'unsupported' | 'denied' | 'inactive' | 'active' | 'reset' | 'error' | 'pending';

const storageKey = 'tower21-push-pilot';
const messages = {
  en: {
    unsupported: 'Push is unavailable here. On iPhone, open Tower 21 from the Home Screen.',
    denied: 'Notifications are blocked. You can change this in your browser or device settings.',
    inactive: 'Notifications are off. Enable them or try saving your subscription again.',
    active: 'Notifications are enabled on this browser.',
    reset: 'The saved browser subscription needs to be reset before you can enable notifications.',
    error: 'The subscription could not be confirmed. Try again.',
    pending: 'Updating the subscription…',
  },
  ru: {
    unsupported: 'Пуши здесь недоступны. На iPhone откройте Tower 21 с экрана «Домой».',
    denied: 'Уведомления заблокированы. Разрешение можно изменить в настройках браузера или устройства.',
    inactive: 'Оповещения выключены. Включите их или повторите сохранение подписки.',
    active: 'Оповещения в этом браузере включены.',
    reset: 'Перед включением оповещений нужно сбросить сохранённую подписку в браузере.',
    error: 'Не удалось подтвердить подписку. Попробуйте ещё раз.',
    pending: 'Обновляем подписку…',
  },
};

function loadCredentials(): Credentials | undefined {
  const value = localStorage.getItem(storageKey);
  if (value === null) return;
  try {
    const credentials = JSON.parse(value);
    if (typeof credentials?.id === 'string' && typeof credentials.secret === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(credentials.id) &&
      /^[A-Za-z0-9_-]{43}$/.test(credentials.secret)) return credentials;
  } catch {
    return;
  }
}

function createCredentials(): Credentials {
  const random = crypto.getRandomValues(new Uint8Array(32));
  const secret = btoa(String.fromCharCode(...random)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const credentials = { id: crypto.randomUUID(), secret };
  localStorage.setItem(storageKey, JSON.stringify(credentials));
  return credentials;
}

function mount(panel: HTMLElement) {
  const { apiOrigin, siteOrigin, locale } = panel.dataset;
  const language = locale === 'ru' ? 'ru' : 'en';
  const copy = messages[language];
  const enable = panel.querySelector<HTMLButtonElement>('[data-push-enable]')!;
  const disable = panel.querySelector<HTMLButtonElement>('[data-push-disable]')!;
  const reset = panel.querySelector<HTMLButtonElement>('[data-push-reset]')!;
  const refresh = panel.querySelector<HTMLButtonElement>('[data-push-refresh]')!;
  const status = panel.querySelector<HTMLElement>('[data-push-status]')!;
  const idRow = panel.querySelector<HTMLElement>('[data-push-id-row]')!;
  const idLabel = panel.querySelector<HTMLElement>('[data-push-id]')!;
  let credentials: Credentials | undefined;
  let registration: ServiceWorkerRegistration;
  let publicKey: string;
  let saved: SavedSubscription | undefined;
  let busy = false;
  let statusChanged = false;

  function show(state: Status) {
    status.textContent = copy[state];
    enable.hidden = state !== 'inactive';
    disable.hidden = !credentials || state === 'pending' || state === 'unsupported';
    reset.hidden = state !== 'reset';
    refresh.hidden = state !== 'error';
    idRow.hidden = state !== 'active';
    idLabel.textContent = state === 'active' ? credentials?.id ?? '' : '';
  }

  async function call(method: string, path: string, body?: unknown) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      return await fetch(apiOrigin + path, {
        method,
        credentials: 'omit',
        redirect: 'error',
        signal: controller.signal,
        headers: {
          ...(credentials && { Authorization: 'Bearer ' + credentials.secret }),
          ...(body !== undefined && { 'Content-Type': 'application/json' }),
        },
        ...(body !== undefined && { body: JSON.stringify(body) }),
      });
    } finally {
      clearTimeout(timeout);
    }
  }

  async function loadRegistration() {
    credentials = loadCredentials();
    saved = undefined;
    if (!credentials) return;
    const result = await call('GET', '/subscriptions/' + credentials.id);
    if (result.ok) saved = await result.json();
    else if (result.status === 403) credentials = undefined;
    else if (result.status !== 404) throw new Error('Registration unavailable');
  }

  async function readStatus() {
    const browserSubscription = await registration.pushManager.getSubscription();
    await loadRegistration();
    if (statusChanged) return;
    const permission = Notification.permission;
    if (permission === 'denied') show('denied');
    else if (!credentials && browserSubscription) show('reset');
    else if (permission === 'granted' && browserSubscription &&
      saved?.endpoint === browserSubscription.endpoint) show('active');
    else show('inactive');
  }

  async function perform(action?: () => Promise<void>) {
    if (busy) {
      if (!action) statusChanged = true;
      return;
    }
    busy = true;
    show('pending');
    try {
      await action?.();
      do {
        statusChanged = false;
        await readStatus();
      } while (statusChanged);
    } catch {
      show(Notification.permission === 'denied' ? 'denied' : 'error');
    } finally {
      busy = false;
    }
  }

  if (location.origin !== siteOrigin || !apiOrigin || !('serviceWorker' in navigator) ||
    !('Notification' in window) || !('PushManager' in window) ||
    !('BroadcastChannel' in window) || !navigator.locks) {
    show('unsupported');
    return;
  }

  const subscriptionChanges = new BroadcastChannel(storageKey);

  function changeSubscription(action: () => Promise<void>) {
    return perform(async () => {
      try {
        await action();
      } finally {
        subscriptionChanges.postMessage('changed');
      }
    });
  }

  async function initialize() {
    const worker = await navigator.serviceWorker.register('/push-sw.js', { scope: '/' });
    if (!worker.active) {
      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error('Service worker unavailable')), 10_000); }),
        ]);
      } finally {
        clearTimeout(timeout);
      }
    }
    registration = worker;
    const response = await call('GET', '/config');
    if (!response.ok) throw new Error('Pilot API unavailable');
    const config = await response.json();
    if (config.site !== siteOrigin || typeof config.publicKey !== 'string') throw new Error('Wrong pilot environment');
    publicKey = config.publicKey;
  }

  enable.addEventListener('click', () => void changeSubscription(async () => {
    // Start the browser permission flow in the click, before waiting on the lock or API.
    const [previous, subscription] = await Promise.all([
      registration.pushManager.getSubscription(),
      registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey }),
    ]);
    await navigator.locks.request(storageKey, async () => {
      if ((await registration.pushManager.getSubscription())?.endpoint !== subscription.endpoint) return;
      await loadRegistration();
      if (!credentials && previous) return;
      credentials ??= createCredentials();
      const result = await call('PUT', '/subscriptions/' + credentials.id, {
        ...subscription.toJSON(), locale: language, version: saved?.version ?? 0,
      });
      if (result.status === 409 && !saved) {
        // This address belongs to another registration. Recovery requires a new browser subscription.
        localStorage.removeItem(storageKey);
        return;
      }
      if (!result.ok) throw new Error('Subscription not confirmed');
    });
  }));
  disable.addEventListener('click', () => void changeSubscription(() => navigator.locks.request(storageKey, async () => {
    credentials = loadCredentials();
    if (!credentials) return;
    const subscription = await registration.pushManager.getSubscription();
    if (subscription) await subscription.unsubscribe();
    const result = await call('DELETE', '/subscriptions/' + credentials.id);
    if (!result.ok) throw new Error('Subscription not removed');
    localStorage.removeItem(storageKey);
  })));
  reset.addEventListener('click', () => void changeSubscription(() => navigator.locks.request(storageKey, async () => {
    await loadRegistration();
    if (credentials) return;
    const subscription = await registration.pushManager.getSubscription();
    if (subscription) await subscription.unsubscribe();
    localStorage.removeItem(storageKey);
  })));
  refresh.addEventListener('click', () => void perform(initialize));

  function recheck() {
    if (publicKey) void perform();
  }

  subscriptionChanges.addEventListener('message', event => {
    if (event.data === 'changed') recheck();
  });
  window.addEventListener('storage', event => {
    if (event.storageArea === localStorage && (event.key === storageKey || event.key === null)) recheck();
  });
  window.addEventListener('pageshow', recheck);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') recheck();
  });
  void perform(initialize);
}

for (const panel of document.querySelectorAll<HTMLElement>('[data-push-pilot]')) mount(panel);
