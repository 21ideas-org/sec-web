import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_DESCRIPTION, SITE_NAME } from '../consts.ts';
import { ruRssItem } from '../incident-rss.ts';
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
  return rss({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    site: context.site!,
    items: posts.map(ruRssItem),
    customData: '<language>ru</language>',
  });
}
