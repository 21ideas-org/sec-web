import { getCollection, type CollectionEntry } from 'astro:content';
import { isEnHistoricalImport } from './en-historical-import.ts';
import type { EnIncident } from './en-incidents.ts';
import threadOverrides from './data/incident-thread-overrides.json' with { type: 'json' };
import { resolveIncidentParents, resolveRussianIncidentParents } from './incident-threads.ts';
import { publicationProductIds } from './product-subscriptions.ts';
import { statusDiagnostic } from './status.ts';

export type Incident = CollectionEntry<'incidents'>;
export type SubscriptionPost<T> = T & { productIds: readonly string[] };
export type EnArchiveEntry = CollectionEntry<'enArchive'>;

export { dateDay, dateDayEn, dateLong, dateLongEn, dateShort, dateShortEn } from './dates.ts';

const escapeHtml = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Match a complete release label, never a version-like prefix of a hostname.
const releaseLabel = /^v\d+(?:\.x|(?:\.\d+)+(?:-?(?:alpha|beta|pre|rc)(?:[.-]?(?:rc)?\d+)?|\.knots\d{8}|\.?x)?)$/i;

/** Incident fields are plain text vetted by the producer. Preserve their spelling
 * and escape each chunk before adding presentation markup; links are separate. */
function formatDottedNames(text: string, plain: boolean): string {
  const format = (chunk: string): string => {
    const name = /^([([{"'`«“‘*]*)([\p{L}\p{N}_][\p{L}\p{M}\p{N}_-]*(?:\.[\p{L}\p{N}_][\p{L}\p{M}\p{N}_-]*)+)([)\]}"'`»”’,;:!?*.]*)$/u.exec(chunk);
    if (!name || releaseLabel.test(name[2]!) || /^\p{N}+\./u.test(name[2]!)
      || !/\.[\p{N}_-]*\p{L}/u.test(name[2]!) || /^www\./iu.test(name[2]!)) {
      return plain ? chunk : escapeHtml(chunk);
    }
    if (plain) return name[1]! + name[2]!.replaceAll('.', '[.]') + name[3]!;
    return escapeHtml(name[1]!) + '<code>' + escapeHtml(name[2]!) + '</code>' + escapeHtml(name[3]!);
  };
  return text.replace(/\S+/gu, chunk => /[:/@=%?#\\]/u.test(chunk)
    ? format(chunk) : chunk.split(/([,;])/u).map(format).join(''));
}

export function plainIncidentProse(text: string): string {
  return formatDottedNames(text, true);
}

export function incidentProse(text: string): string {
  return formatDottedNames(text, false).replace(
    /(^|[\s(«"„])(--?[a-zA-Z][\w-]*)/gu,
    (_m, before: string, flag: string) => `${before}<span class="nb">${flag}</span>`,
  );
}

/** Blank lines separate paragraphs. Single line breaks remain soft wraps. */
export function incidentParagraphs(text?: string): string[] {
  const prose = text?.trim().replace(/\r\n?/g, '\n');
  return prose ? prose.split(/\n(?:[^\S\n]*\n)+/u).map(incidentProse) : [];
}

const live = (e: Incident) => !e.data.draft;
const byDateDesc = <T extends { data: { pubDate: Date } }>(a: T, b: T) =>
  b.data.pubDate.valueOf() - a.data.pubDate.valueOf();

export async function allIncidents(): Promise<Incident[]> {
  const entries = resolveRussianIncidentParents(await getCollection('incidents', live), threadOverrides).sort(byDateDesc);
  for (const entry of entries) {
    const diagnostic = statusDiagnostic(entry.data);
    if (diagnostic) console.warn(`[status] ${diagnostic}`);
  }
  return entries;
}

export async function allEnIncidents(): Promise<EnIncident[]> {
  const [russian, english] = await Promise.all([
    getCollection('incidents', live),
    getCollection('enIncidents'),
  ]);
  const { english: entries } = resolveIncidentParents(russian, english, threadOverrides);
  for (const entry of entries) {
    const diagnostic = statusDiagnostic(entry.data);
    if (diagnostic) console.warn(`[status] ${diagnostic}`);
    if (entry.body?.trim()) {
      throw new Error(`[en-content] ${entry.id}: EN v1 artifact body must be empty`);
    }
  }
  return entries.sort(byDateDesc);
}

/** All published English editions, with subscription IDs shared by a locale pair. */
export async function enPublishedPosts(): Promise<SubscriptionPost<EnIncident>[]> {
  const [english, russian] = await Promise.all([
    allEnIncidents(),
    getCollection('incidents', entry => live(entry) && !entry.data.external),
  ]);
  const originals = new Map(russian.map(entry => [entry.id, entry.data]));
  return english.map(entry => ({
    ...entry,
    productIds: publicationProductIds(entry.id, (originals.get(entry.id) ?? entry.data).product),
  }));
}

/** The general English subscriptions announce fresh editions by their frozen release time. */
export async function enSubscriptionPosts(): Promise<SubscriptionPost<EnIncident>[]> {
  return (await enPublishedPosts()).filter(entry => !isEnHistoricalImport(entry.id))
    .sort((a, b) => b.data.enPublishedAt.valueOf() - a.data.enPublishedAt.valueOf());
}

export async function allEnArchive(): Promise<EnArchiveEntry[]> {
  const entries = await getCollection('enArchive');
  for (const entry of entries) {
    if (entry.body?.trim()) throw new Error(`[en-content] ${entry.id}: EN archive entry body must be empty`);
  }
  return entries.sort(byDateDesc);
}

/** Собственные публикации сайта с постоянной страницей. */
export const own = (list: Incident[]) => list.filter((e) => !e.data.external);

export async function ruPublishedPosts(): Promise<SubscriptionPost<Incident>[]> {
  return own(await allIncidents())
    .map(entry => ({ ...entry, productIds: publicationProductIds(entry.id, entry.data.product) }));
}

/** Общая русская подписка включает все отдельные публикации, в том числе апдейты. */
export async function ruSubscriptionPosts(): Promise<SubscriptionPost<Incident>[]> {
  return (await ruPublishedPosts()).sort((a, b) =>
    byDateDesc(a, b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}
/** Хроника, которая ведётся руками. */
export const archive = (list: Incident[]) => list.filter((e) => e.data.external);
/** Начала тредов: апдейты считаются один раз с корнем, сироты — самостоятельно. */
export const threadStarts = (list: Incident[]) =>
  own(list).filter((entry) => threadStart(list, entry).id === entry.id);

/**
 * Начало треда, которому принадлежит пост.
 *
 * ⚠️ Сирота — пост, чей `parent` не находится, — считается началом собственного треда.
 * Битая ссылка обязана дать одинокую страницу, а не отсутствующую: ошибка `parent` не
 * должна уронить весь build и скрыть публикацию.
 */
export function threadStart(list: Incident[], entry: Incident): Incident {
  if (!entry.data.parent) return entry;
  return own(list).find((e) => e.id === entry.data.parent) ?? entry;
}

/** Весь тред по возрастанию даты: начало, затем апдейты. */
export function thread(list: Incident[], start: Incident): Incident[] {
  return [start, ...own(list).filter((e) => e.data.parent === start.id)].sort(
    (a, b) => a.data.pubDate.valueOf() - b.data.pubDate.valueOf(),
  );
}

/**
 * Точка отсчёта счётчика.
 *
 * ⚠️ Считаем от НАЧАЛА последнего треда, а не от последнего поста. Инцидент
 * происходит один раз; апдейты («вышел патч», «уводите узел в офлайн», «всё
 * оказалось хуже») — это тот же инцидент, и двигать ими отсчёт значит держать
 * счётчик примёрзшим к нулю ещё неделю после того, как всё кончилось.
 * Хроника не участвует: она датирована 2013 годом и обнулять ей нечего.
 */
export function counterAnchor(list: Incident[]): Date | null {
  const starts = threadStarts(list);
  return starts.length ? starts[0]!.data.pubDate : null;
}

export function stats(list: Incident[]) {
  const yearAgo = Date.now() - 365 * 864e5;
  return {
    lastYear: threadStarts(list).filter((e) => e.data.pubDate.valueOf() >= yearAgo).length,
  };
}
