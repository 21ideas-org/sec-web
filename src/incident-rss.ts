import { getRssString, type RSSFeedItem } from '@astrojs/rss';
import { preserveRssGuids, type SiteRssOptions } from './rss-identity.ts';
import type { EnIncident } from './en-incidents.ts';
import { instructionWarning } from './instruction-safety.ts';
import { incidentParagraphs, plainIncidentProse, type Incident, type SubscriptionPost } from './lib.ts';
import { rssCategories } from './rss-categories.ts';
import { displaySourceLinks } from './source-links.ts';

// XML 1.0 Char excludes unpaired surrogates, U+FFFE/U+FFFF and most C0 controls.
const forbiddenXml = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff\ufffe\uffff]/gu;

/** Cover the whole serialized feed, including categories and legacy RU bodies. */
export async function incidentRss(options: SiteRssOptions) {
  const xml = await getRssString(preserveRssGuids(options));
  return new Response(xml.replace(forbiddenXml, '\ufffd'), {
    headers: { 'Content-Type': 'application/xml' },
  });
}

const esc = (t: string) =>
  t
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Preserve the target of an already validated URL with a literal control in its path.
function sourceHref(url: string): string {
  return esc(url.search(forbiddenXml) < 0 ? url : new URL(url).href);
}

function proseParagraphs(text: string | undefined, heading?: string): string {
  return incidentParagraphs(text).map((paragraph, index) => {
    const label = heading && index === 0 ? `<strong>${esc(heading)}:</strong> ` : '';
    return `<p>${label}${paragraph}</p>`;
  }).join('\n');
}

const sources = (e: Incident) => {
  const links = displaySourceLinks(e.data.links, e.data);
  if (links.length === 0) return false;
  if (links.length === 1) {
    const [{ label, url }] = links;
    return `<p><strong>Источник:</strong> <a href="${sourceHref(url)}">${esc(label)}</a></p>`;
  }
  return `<p><strong>Источники:</strong></p><ul>${links
    .map(({ label, url }) => `<li><a href="${sourceHref(url)}">${esc(label)}</a></li>`)
    .join('')}</ul>`;
};

/**
 * Тело элемента фида.
 *
 * ⚠️ Собирается из полей, а не берётся из `body`. Пост канала целиком укладывается
 * во фронтматтер (заголовок, описание, «что делать», ссылки), и тело у такого файла
 * пустое — а пустая строка мимо `??` проходит, то есть полнотекстовый фид уезжал бы
 * подписчику с пустыми элементами. Вылезло на бэкфиле 30.08.2026, где пустых тел
 * оказалось десять из десяти.
 *
 * ⚠️ «Что делать» входит в тело намеренно: ридер показывает элемент целиком и никуда
 * не докликивает, а это единственная строка поста, ради которой он написан.
 */
function ruItemContent(e: Incident): string {
  const warning = instructionWarning(e.data.vendor);
  return [
    e.data.unsafeInstruction && `<p><strong>${esc(warning.title)}</strong><br>${esc(warning.action)}</p>`,
    e.data.hijacked &&
      `<p><strong>Похоже, официальный аккаунт ${esc(e.data.vendor ?? 'вендора')} угнан.</strong><br>` +
        'Не переходите по ссылкам из его постов и никуда не вводите seed.</p>',
    proseParagraphs(e.data.description),
    proseParagraphs(e.data.action, 'Что делать'),
    sources(e),
    !e.data.unsafeInstruction && e.body?.trim(),
  ]
    .filter(Boolean)
    .join('\n');
}

function enItemContent(entry: EnIncident): string {
  const d = entry.data;
  const links = displaySourceLinks(d.links, d);
  const warning = instructionWarning(d.vendor, 'en');
  return [
    d.unsafeInstruction && `<p><strong>${esc(warning.title)}</strong><br>${esc(warning.action)}</p>`,
    d.hijacked && `<p><strong>The official ${esc(d.vendor ?? 'vendor')} account appears to be compromised.</strong><br>Do not follow links from its posts or enter your seed anywhere.</p>`,
    proseParagraphs(d.description),
    proseParagraphs(d.action, 'Actions to take'),
    links.length === 1 && `<p><strong>Source:</strong> <a href="${sourceHref(links[0]!.url)}">${esc(links[0]!.label)}</a></p>`,
    links.length > 1 && `<p><strong>Sources:</strong></p><ul>${links.map((link) => `<li><a href="${sourceHref(link.url)}">${esc(link.label)}</a></li>`).join('')}</ul>`,
  ].filter(Boolean).join('\n');
}

export function ruRssItem(entry: SubscriptionPost<Incident>): RSSFeedItem {
  return {
    title: plainIncidentProse(entry.data.title),
    description: plainIncidentProse(entry.data.description),
    pubDate: entry.data.pubDate,
    link: `/ru/incidents/${entry.id}/`,
    content: ruItemContent(entry),
    categories: rssCategories(entry.data, 'ru', entry.productIds),
  };
}

export function enRssItem(entry: SubscriptionPost<EnIncident>, pubDate = entry.data.enPublishedAt): RSSFeedItem {
  return {
    title: plainIncidentProse(entry.data.title),
    description: plainIncidentProse(entry.data.description),
    pubDate,
    link: `/en/incidents/${entry.id}/`,
    content: enItemContent(entry),
    categories: rssCategories(entry.data, 'en', entry.productIds),
  };
}
