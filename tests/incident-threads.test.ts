import assert from 'node:assert/strict';
import test from 'node:test';
import { enIncidentGroups } from '../src/en-incidents.ts';
import { resolveIncidentParents, resolveRussianIncidentParents } from '../src/incident-threads.ts';

const post = (id: string, day: number, parent?: string) => ({
  id,
  data: { pubDate: new Date(Date.UTC(2036, 0, day)), parent, incidentKey: id + '-original-key' },
});

test('editorial links flatten future updates and allow reversible detachment', () => {
  const russian = [
    post('future', 5, 'moved'),
    post('detached-child', 5, 'detached'),
    post('detached', 4, 'moved'),
    post('moved', 3, 'previous'),
    post('previous', 2),
    post('root', 1),
  ];
  const overrides = { moved: 'root', detached: null };
  const { russian: edited } = resolveIncidentParents(russian, [], overrides);
  assert.deepEqual(edited.map(entry => entry.data.parent), ['root', 'detached', undefined, 'root', undefined, undefined]);
  assert.deepEqual(edited.map(entry => entry.data.incidentKey), russian.map(entry => entry.data.incidentKey));
  assert.equal(russian[2]!.data.parent, 'moved');
  assert.equal(russian[3]!.data.parent, 'previous');

  const { russian: restored } = resolveIncidentParents(russian, [], {});
  assert.deepEqual(restored.map(entry => entry.data.parent), ['previous', 'previous', 'previous', 'previous', undefined, undefined]);
});

test('an absent English edition can be traversed through its editorial link', () => {
  const russian = [post('root', 1), post('moved', 2)];
  const english = [post('future', 3, 'moved')];
  const edited = resolveIncidentParents(russian, english, { moved: 'root' });
  const groups = enIncidentGroups(edited.english, edited.russian);
  assert.equal(groups.length, 1);
  assert.equal(groups[0]!.rootSlug, 'root');
  assert.equal(groups[0]!.hasRussianRoot, true);
  assert.equal(groups[0]!.hasEnglishRoot, false);
  assert.deepEqual(groups[0]!.posts.map(entry => entry.id), ['future']);
  assert.equal(groups[0]!.date.toISOString(), '2036-01-01T00:00:00.000Z');
});

test('locale-specific frozen parents and ordinary orphans keep their own history', () => {
  const russian = [
    post('orphan', 5, 'english-only'),
    post('paired-update', 4, 'ru-root'),
    post('ru-root', 1),
  ];
  const english = [
    post('paired-update', 4, 'en-root'),
    post('english-only', 3, 'ru-root'),
    post('en-root', 2),
    post('orphan', 5, 'missing'),
  ];
  const resolved = resolveIncidentParents(russian, english, {});
  assert.deepEqual(resolved.russian.map(entry => entry.data.parent), ['english-only', 'ru-root', undefined]);
  assert.deepEqual(resolved.english.map(entry => entry.data.parent), ['en-root', 'ru-root', undefined, 'missing']);
});

test('invalid editorial data fails with the offending slug', () => {
  const russian = [post('root', 1), post('other', 2, 'root'), post('newer', 3)];
  for (const [overrides, error] of [
    [{ misspelled: 'root' }, /unknown publication misspelled/],
    [{ other: 'missing' }, /other leads to unknown root missing/],
    [{ other: 'other' }, /other points to itself/],
    [{ root: 'other' }, /root leads to a cycle at root/],
    [{ root: 'newer', newer: 'root' }, /root leads to a cycle at root/],
    [{ other: 'newer' }, /other leads to a later root newer/],
  ] as const) {
    assert.throws(() => resolveIncidentParents(russian, [], overrides), error);
  }
});

test('a cycle through the other locale fails even when the edited post has no local edition', () => {
  const russian = [post('moved', 2)];
  const english = [post('root', 1, 'moved')];
  assert.throws(() => resolveIncidentParents(russian, english, { moved: 'root' }), /moved leads to a cycle at moved/);
});

test('the Russian reader can resolve editorial redirects using only Russian artifacts', () => {
  const russian = [post('root', 1), post('future', 4, 'untranslated')];
  const english = [post('untranslated', 2)];
  const overrides = { untranslated: 'root' };
  const current = resolveRussianIncidentParents(russian, overrides);
  assert.deepEqual(current.map(entry => entry.data.parent), [undefined, 'root']);
  assert.deepEqual(current, resolveIncidentParents(russian, english, overrides).russian);
});

test('English follows a Russian intermediate when its English edition is missing', () => {
  const russian = [post('root', 1), post('old-update', 2, 'root'), post('moved', 3)];
  const english = [post('root', 1), post('moved', 3), post('future', 4, 'moved')];
  const edited = resolveIncidentParents(russian, english, { moved: 'old-update' });
  assert.deepEqual(edited.english.map(entry => entry.data.parent), [undefined, 'root', 'root']);
  const groups = enIncidentGroups(edited.english, edited.russian);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0]!.posts.map(entry => entry.id), ['root', 'moved', 'future']);

  const englishIntermediate = [...english, post('old-update', 2)];
  const local = resolveIncidentParents(russian, englishIntermediate, { moved: 'old-update' });
  assert.deepEqual(local.english.map(entry => entry.data.parent), [undefined, 'old-update', 'old-update', undefined]);
});
