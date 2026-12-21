import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import webPush from 'web-push';
import { pilotOrigins } from './config.mjs';
import { createPilotHandler } from './handler.mjs';

try {
  const env = process.env;
  const origins = pilotOrigins(env);
  if (!origins || !env.TOWER21_PUSH_DB || !env.TOWER21_PUSH_VAPID_PRIVATE_KEY ||
    !env.TOWER21_PUSH_VAPID_SUBJECT?.startsWith('mailto:')) throw new Error('Missing pilot configuration');
  process.umask(0o077);
  const service = createPilotHandler({
    ...origins,
    mode: env.TOWER21_PUSH_MODE,
    operator: env.TOWER21_PUSH_OPERATOR_TOKEN,
    publicKey: env.TOWER21_PUSH_VAPID_PUBLIC_KEY,
    dbPath: env.TOWER21_PUSH_DB,
    testPath: env.TOWER21_PUSH_TEST_PATH,
    providers: (env.TOWER21_PUSH_PROVIDERS ?? 'apple,google').split(','),
  }, async (row, payload) => {
    const details = webPush.generateRequestDetails({
      endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth },
    }, JSON.stringify(payload), {
      TTL: 300,
      vapidDetails: {
        subject: env.TOWER21_PUSH_VAPID_SUBJECT,
        publicKey: env.TOWER21_PUSH_VAPID_PUBLIC_KEY,
        privateKey: env.TOWER21_PUSH_VAPID_PRIVATE_KEY,
      },
    });
    const reply = await fetch(row.endpoint, {
      method: details.method, headers: details.headers, body: details.body,
      redirect: 'error', signal: AbortSignal.timeout(10_000),
    });
    await reply.body?.cancel();
    return reply.status;
  });

  const server = createServer({ requestTimeout: 15_000 }, async (incoming, outgoing) => {
    try {
      const method = incoming.method ?? 'GET';
      const hasBody = method !== 'GET' && method !== 'HEAD';
      const request = new Request(origins.api + incoming.url, {
        method, headers: incoming.headers,
        ...(hasBody && { body: Readable.toWeb(incoming), duplex: 'half' }),
      });
      const response = await service.handle(request);
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      outgoing.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      if (!outgoing.headersSent) outgoing.writeHead(500, { 'Cache-Control': 'no-store' });
      outgoing.end();
    }
  });
  server.on('error', () => {
    console.error('Could not listen for push pilot requests.');
    process.exitCode = 1;
  });
  server.listen(Number(env.TOWER21_PUSH_PORT ?? 8787), '127.0.0.1', () => {
    console.log('Push pilot is listening on loopback.');
  });
} catch {
  console.error('Push pilot configuration is missing or invalid. See docs/push-pilot.md.');
  process.exitCode = 1;
}
