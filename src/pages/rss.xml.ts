import { instructionWarning } from '../instruction-safety.ts';
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_DESCRIPTION, SITE_NAME } from '../consts.ts';
import { incidentProse, plainIncidentProse, ruSubscriptionPosts, type Incident } from '../lib.ts';
import { displayUrgency } from '../status.ts';
import { ruRssAudienceLabels } from '../audience.ts';
import { displaySourceLinks } from '../source-links.ts';

const esc = (t: string) =>
  t
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const sources = (e: Incident) => {
  const links = displaySourceLinks(e.data.links, e.data);
  if (links.length === 0) return false;
  if (links.length === 1) {
    const [{ label, url }] = links;
    return `<p><strong>Источник:</strong> <a href="${esc(url)}">${esc(label)}</a></p>`;
  }
  return `<p><strong>Источники:</strong></p><ul>${links
    .map(({ label, url }) => `<li><a href="${esc(url)}">${esc(label)}</a></li>`)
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
function itemContent(e: Incident): string {
  const warning = instructionWarning(e.data.vendor);
  return [
    e.data.unsafeInstruction && `<p><strong>${esc(warning.title)}</strong><br>${esc(warning.action)}</p>`,
    e.data.hijacked &&
      `<p><strong>Похоже, официальный аккаунт ${esc(e.data.vendor ?? 'вендора')} угнан.</strong><br>` +
        'Не переходите по ссылкам из его постов и никуда не вводите seed.</p>',
    e.data.description && `<p>${incidentProse(e.data.description)}</p>`,
    e.data.action && `<p><strong>Что делать:</strong> ${incidentProse(e.data.action)}</p>`,
    sources(e),
    !e.data.unsafeInstruction && e.body?.trim(),
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Полнотекстовый фид: аудитория операторов нод читает ридерами.
 *
 * ⚠️ Хроника сюда не попадает НИКОГДА (`own` отсекает `external`). Ридер
 * забирает элемент один раз — иначе раскрытие 2014 года уедет подписчикам
 * как свежее оповещение.
 */
export async function GET(context: APIContext) {
  const posts = await ruSubscriptionPosts();
  return rss({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    site: context.site!,
    items: posts.map((e) => ({
      title: plainIncidentProse(e.data.title),
      description: plainIncidentProse(e.data.description),
      pubDate: e.data.pubDate,
      link: `/incidents/${e.id}/`,
      content: itemContent(e),
      categories: [...displayUrgency(e.data), ...ruRssAudienceLabels(e.data.audience)],
    })),
    customData: '<language>ru</language>',
  });
}
