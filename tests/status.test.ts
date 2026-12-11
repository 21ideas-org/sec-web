import assert from 'node:assert/strict';
import test from 'node:test';
import { displayUrgency, supportedStatusTags } from '../src/status.ts';

test('English status labels state only recorded facts', () => {
  assert.deepEqual(displayUrgency({ statusTags: [] }, 'en'), []);
  assert.deepEqual(displayUrgency({ statusTags: ['future_status'] }, 'en'), []);
  assert.deepEqual(displayUrgency({ statusTags: ['exploitation_confirmed', 'patch_available'] }, 'en'), ['Exploitation confirmed', 'Patch available']);
});

test('present empty and unknown statusTags are authoritative over legacy facts', () => {
  for (const statusTags of [[], ['future_status']]) {
    assert.deepEqual(displayUrgency({ statusTags, urgency: ['#эксплуатируется', '#патч_есть'], exploitationStatus: 'active', fixStatus: 'available' }), []);
  }
});

test('recognized tags are deduplicated in canonical order', () => {
  assert.deepEqual(displayUrgency({ statusTags: ['patch_available', 'exploitation_confirmed', 'patch_available'] }), ['Эксплуатация подтверждена', 'Патч есть']);
});

test('legacy precedence preserves recorded facts without inferring partial fix or current exploitation', () => {
  assert.deepEqual(displayUrgency({ urgency: ['#патча_нет'], exploitationStatus: 'observed', fixStatus: 'available' }), ['Эксплуатация подтверждена', 'Патч есть']);
  assert.deepEqual(displayUrgency({ urgency: ['#эксплуатируется', '#патча_нет'], fixStatus: 'unknown' }), ['Эксплуатация подтверждена']);
  assert.deepEqual(displayUrgency({ urgency: ['#патч_частичный'], fixStatus: 'partial' }), []);
  assert.deepEqual(displayUrgency({ urgency: ['#патч_частичный'] }), []);
  assert.deepEqual(displayUrgency({ urgency: ['#эксплуатируется', '#патча_нет'], exploitationStatus: 'unknown' }), ['Патча нет']);
  assert.deepEqual(displayUrgency({ urgency: ['#эксплуатируется', '#патча_нет'], exploitationStatus: 'none_observed' }), ['Патча нет']);
  assert.deepEqual(displayUrgency({ urgency: ['future_status'], exploitationStatus: 'future', fixStatus: 'future' }), []);
});

test('conflicting patch claims are both omitted while exploitation survives', () => {
  assert.deepEqual(displayUrgency({ statusTags: ['patch_available', 'patch_unavailable', 'exploitation_confirmed'] }), ['Эксплуатация подтверждена']);
  assert.deepEqual(displayUrgency({ urgency: ['#патч_есть', '#патча_нет'] }), []);
});

test('each fact combination has the agreed accent priority with textual labels and no OG choice', async () => {
  const status = await import('../src/status.ts');
  const { urgencyAccent, urgencyClass, statusDiagnostic } = status;
  assert.ok(!('ogFor' in status), 'OG image must not depend on status facts');
  for (const [statusTags, accent] of [
    [[], 'dim'],
    [['patch_available'], 'ok-fg'],
    [['patch_unavailable'], 'warn-fg'],
    [['exploitation_confirmed'], 'crit-fg'],
    [['patch_available', 'exploitation_confirmed'], 'crit-fg'],
    [['patch_unavailable', 'exploitation_confirmed'], 'crit-fg'],
    [['patch_available', 'patch_unavailable'], 'dim'],
  ] as const) {
    const labels = displayUrgency({ statusTags });
    assert.equal(urgencyAccent(labels), `var(--${accent})`);
    assert.ok(labels.every((label) => urgencyClass(label) !== 'u-neutral'));
  }
  assert.equal(urgencyClass('future'), 'u-neutral');
  assert.equal(statusDiagnostic({ statusTags: ['future'] }), undefined);
  assert.equal(statusDiagnostic({ statusTags: ['patch_available', 'patch_unavailable'] }), 'Conflicting patch status tags: both patch claims omitted.');
});


test('unsafe instructions suppress every status fact without changing historical hijack semantics', () => {
  for (const locale of ['ru', 'en'] as const) {
    for (const facts of [
      { statusTags: ['exploitation_confirmed', 'patch_available'] },
      { urgency: ['#эксплуатируется', '#патча_нет'], exploitationStatus: 'active', fixStatus: 'available' },
    ]) {
      assert.deepEqual(displayUrgency({ ...facts, unsafeInstruction: true }, locale), []);
      assert.equal(displayUrgency({ ...facts, unsafeInstruction: false }, locale).length, 2);
      assert.equal(displayUrgency({ ...facts, hijacked: true }, locale).length, 2);
    }
  }
});

test('machine status IDs use the supported facts and legacy precedence', () => {
  assert.deepEqual(supportedStatusTags({ statusTags: [], fixStatus: 'available' }), []);
  assert.deepEqual(supportedStatusTags({ statusTags: ['future'] }), []);
  assert.deepEqual(supportedStatusTags({ urgency: ['#патча_нет'], exploitationStatus: 'active' }), ['exploitation_confirmed', 'patch_unavailable']);
  assert.deepEqual(supportedStatusTags({ statusTags: ['patch_available', 'patch_unavailable', 'exploitation_confirmed'] }), ['exploitation_confirmed']);
  assert.deepEqual(supportedStatusTags({ statusTags: ['patch_available'], unsafeInstruction: true }), []);
});
