// Manual offline check from sec-web with a clean sec-watcher-bot checkout at the
// pinned revision and its locked dependencies installed. No model or delivery.
// node tests/fixtures/report-compatibility/reproduce.mjs /path/to/sec-watcher-bot
// Append an absent output directory to also save the regenerated Markdown.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const revision = '0058abfc509e576b8d5503b72b639fb8414cb3b4';
const [, , checkout, output] = process.argv;
assert.ok(checkout, 'Pass the path to sec-watcher-bot');
const git = (...args) => execFileSync('git', args, { cwd: checkout, encoding: 'utf8' }).trim();
assert.equal(git('rev-parse', 'HEAD'), revision);
assert.equal(git('status', '--porcelain'), '', 'Use a clean producer checkout');
const load = path => import(pathToFileURL(resolve(checkout, path)));
await load('tests/env.ts');
const { parseVerdict } = await load('lib/gate.ts');
const { renderSitePublication, siteSlugCandidate } = await load('lib/site-render.ts');
const { assembleEnEnvelope, canonicalEnJson, projectEnItem } = await load('lib/en-evidence.ts');
const { makeEnResult, readEnEnvelope } = await load('lib/en-authoring.ts');
const { renderEnArtifact } = await load('lib/en-site-render.ts');

// Fictional lab exercise. The original & update carry distinct advice and URLs.
// Only the selected positions are publishable. The other inputs are leak probes.
const cases = [
  {
    publishedAt: '2031-01-10T23:59:58.321Z',
    enPublishedAt: '2031-01-13T09:01:03.456Z',
    ru: {
      headline: 'Учебный стенд Bitaxe потерял связь с пулом',
      summary: 'После смены сети панель тестового устройства по-прежнему показывает старое состояние. Зелёный индикатор сохраняется, даже когда пул перестаёт принимать работу.\n\nВ журнале стенда видны повторные подключения. Одного сообщения об успешном входе недостаточно, чтобы подтвердить восстановление связи.\n\nПрежде чем возобновить испытания, проверьте на стороне пула, что он снова принимает работу именно от этого устройства.',
      action: '',
    },
    en: {
      title: 'The Bitaxe test rig lost contact with the pool',
      description: 'After a network change, the lab device still shows its old status. The indicator stays green even when the pool stops accepting shares.\n\nThe lab log shows repeated reconnects. A successful login alone does not confirm that the connection has recovered.\n\nBefore resuming the test, check at the pool that it is accepting shares from this particular device again.',
      action: '',
    },
  },
  {
    publishedAt: '2031-01-11T00:02:07.654Z',
    enPublishedAt: '2031-01-12T10:04:05.789Z',
    ru: {
      headline: 'На стенде Bitaxe исправили индикатор подключения',
      summary: 'Авторы учебной панели выпустили исправление. При потере связи с пулом панель теперь сбрасывает индикатор и показывает время последнего ответа.\n\nИсправление меняет только отображение статуса. Оно не восстанавливает потерянное соединение и не подтверждает, что пул получил результаты работы.',
      action: 'Обновите учебную панель. Сравните время последнего ответа с журналом пула и проверьте имя тестового устройства.\n\nЕсли отметки расходятся, оставьте испытания на паузе до выяснения причины.',
    },
    en: {
      title: 'Bitaxe lab dashboard gets a connection indicator fix',
      description: 'The lab dashboard authors released a fix. When the connection drops, the dashboard now clears the indicator and shows the time of the last reply.\n\nThe fix only changes how the dashboard displays status. It cannot restore a lost connection or confirm that the pool received the work.',
      action: 'Update the lab dashboard. Compare the last reply time with the pool log and check the test device name.\n\nIf the timestamps disagree, keep the test paused until you know why.',
    },
  },
];

if (output) await mkdir(output);
const sourceId = 'bitaxe-lab';
const incidentKey = 'bitaxe-lab|dashboard';
const rootSlug = siteSlugCandidate(sourceId, cases[0].publishedAt, 0n);
for (const { publishedAt, enPublishedAt, ru, en } of cases) {
  const slug = siteSlugCandidate(sourceId, publishedAt, 0n);
  const update = slug !== rootSlug;
  const item = {
    key: slug, sourceId, vendor: 'Test Lab', level: 'A', mechanism: 'rss', tier: 'urgent',
    publishedAt, ageUnknown: false, packages: [], hints: {}, previousPosts: [],
    title: en.title, text: [en.description, en.action, 'PRIVATE_EVIDENCE'].join('\n'),
    links: [
      { n: 1, role: 'self', url: 'https://lab.invalid/' + (update ? 'fix' : 'report') + '?rig=test&view=full' },
      { n: 2, role: 'body', url: 'https://unselected.invalid/private' },
      { n: 3, role: 'body', url: 'https://logs.invalid/pool' },
    ],
  };
  const verdict = parseVerdict({
    ...ru, publish: true, key: slug, product: 'Bitaxe', audience: ['developers'],
    statusTags: update ? ['patch_available'] : [], fingerprint: 'dashboard',
    thread: update ? 'update' : 'new', reason: 'PRIVATE_REASON', linkRefs: update ? [1, 3] : [1],
  }, item);
  const pipeline = {
    action: update ? 'publish-update' : 'publish-new', thread: { key: incidentKey }, item, verdict,
    decision: { branch: 'triage', signal: { id: slug, sourceId, vendor: item.vendor } },
  };
  const identity = { slug, rootSlug, incidentKey, publishedAt };
  const reservation = { ...identity, sourceId, signalId: slug, keyBasis: 'product' };
  const russian = renderSitePublication({ pipeline, reservation });
  const capture = assembleEnEnvelope(projectEnItem(pipeline), reservation,
    { frontmatter: russian.frontmatter, storedSummary: 'PRIVATE_HISTORY' }, russian.contentSha256);
  assert.ok(capture.ok);
  const result = makeEnResult(readEnEnvelope(capture.json), en, { owner: 'PRIVATE_OWNER', fence: 1 }, enPublishedAt);
  const english = renderEnArtifact({
    envelopeJson: capture.json, resultJson: canonicalEnJson(result),
    reservation: { ...identity, contentSha256: russian.contentSha256 },
  }, enPublishedAt);
  assert.ok(english.ok);

  for (const [locale, markdown] of [['ru', russian.markdown], ['en', english.candidate.text]]) {
    const file = locale + '/' + slug + '.md';
    const bytes = Buffer.from(markdown);
    if (output) {
      await mkdir(join(output, locale), { recursive: true });
      await writeFile(join(output, file), bytes, { flag: 'wx' });
    }
    assert.ok(bytes.equals(await readFile(new URL(file, import.meta.url))), file + ' differs from renderer output');
    console.log(revision, file, bytes.length, 'bytes match');
  }
}
