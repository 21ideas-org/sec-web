import type { APIContext } from 'astro';
import { HOME_PATH, SITE_DESCRIPTION, SITE_NAME } from '../consts.ts';
import { incidentRss, ruRssItem } from '../incident-rss.ts';
import { ruSubscriptionPosts } from '../lib.ts';

/**
 * Полнотекстовый фид: аудитория операторов нод читает ридерами.
 *
 * ⚠️ Хроника сюда не попадает НИКОГДА (`own` отсекает `external`). Ридер
 * забирает элемент один раз — иначе раскрытие 2014 года уедет подписчикам
 * как свежее оповещение.
 */
export async function GET(context: APIContext) {
  const posts = await ruSubscriptionPosts();
  return incidentRss({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    site: new URL(HOME_PATH.ru, context.site!),
    items: posts.map(ruRssItem),
    customData: '<language>ru</language>',
  });
}
