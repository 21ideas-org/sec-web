import { incidentRss } from './incident-rss.ts';
import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE_NAME, SITE_URL } from './consts.ts';
import { projectUpdateHtml } from './project-update-markdown.ts';

const editorial = {
  ru: {
    collection: 'projectUpdates',
    index: '/ru/updates/',
    feedIndex: '/updates/',
    title: 'Новости проекта',
    description: 'Новые подписки, изменения лент и другие новости Tower 21.',
    empty: 'Новостей пока нет.',
    back: 'Все новости проекта',
    rssLink: 'RSS новостей проекта',
    intro: {
      title: 'О ленте новостей проекта',
      text: 'Здесь я рассказываю о новых подписках, изменениях адресов лент и других обновлениях проекта. Добавьте ленту в RSS-ридер, чтобы следить за новостями.',
    },
  },
  en: {
    collection: 'enProjectUpdates',
    index: '/en/updates/',
    feedIndex: '/en/updates/',
    title: 'Project updates',
    description: 'New subscriptions, feed changes and other Tower 21 news.',
    empty: 'No project updates yet.',
    back: 'All project updates',
    rssLink: 'Project updates RSS',
    intro: {
      title: 'About this project feed',
      text: 'Follow this feed for new subscriptions, changes to feed URLs and other project news. Add it to your RSS reader to receive updates.',
    },
  },
} as const;

export type ProjectUpdateLocale = keyof typeof editorial;
export type ProjectUpdateEntry = CollectionEntry<'projectUpdates' | 'enProjectUpdates'>;

const introDate = new Date('2026-12-12T00:00:00.000Z');
// Every route in the same static build uses the same publication cutoff.
const publicationCutoff = Date.now();

export function projectUpdatesPage(locale: ProjectUpdateLocale) {
  const copy = editorial[locale];
  return {
    ...copy,
    otherIndex: editorial[locale === 'ru' ? 'en' : 'ru'].index,
    rssUrl: copy.feedIndex + 'rss.xml',
    rssTitle: `${copy.title} · ${SITE_NAME}`,
  };
}

export async function publishedProjectUpdates(locale: ProjectUpdateLocale): Promise<ProjectUpdateEntry[]> {
  const entries = await getCollection(editorial[locale].collection, (entry) =>
    !entry.data.draft && entry.data.pubDate.valueOf() <= publicationCutoff,
  );
  return entries.sort((a, b) =>
    b.data.pubDate.valueOf() - a.data.pubDate.valueOf() || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}

export async function projectUpdatePaths(locale: ProjectUpdateLocale) {
  const [articles, translations] = await Promise.all([
    publishedProjectUpdates(locale),
    publishedProjectUpdates(locale === 'ru' ? 'en' : 'ru'),
  ]);
  const translationIds = new Set(translations.map(entry => entry.id));
  const { otherIndex } = projectUpdatesPage(locale);
  return articles.map(entry => ({
    params: { slug: entry.id },
    props: { entry, counterpartUrl: translationIds.has(entry.id) ? otherIndex + entry.id + '/' : undefined },
  }));
}

// Readers may insert RSS descriptions as HTML after decoding the XML.
function rssDescription(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export async function projectUpdatesRss(locale: ProjectUpdateLocale) {
  const copy = projectUpdatesPage(locale);
  const legacyIndex = new URL(copy.feedIndex, SITE_URL);
  const pageIndex = new URL(copy.index, SITE_URL);
  const entries = await publishedProjectUpdates(locale);
  const items = entries.map((entry) => {
    // Retain the URL base for relative references in the syndicated body.
    const resourceBase = new URL(entry.id + '/', legacyIndex);
    return {
      title: entry.data.title,
      description: rssDescription(entry.data.summary),
      pubDate: entry.data.pubDate,
      link: new URL(entry.id + '/', pageIndex).href,
      content: projectUpdateHtml(entry.body, resourceBase),
    };
  });
  if (!items.length) {
    const { title, text } = copy.intro;
    items.push({
      title,
      description: rssDescription(text),
      pubDate: introDate,
      link: pageIndex.href,
      content: projectUpdateHtml(text, legacyIndex),
    });
  }
  return incidentRss({
    title: copy.rssTitle,
    description: rssDescription(copy.description),
    site: pageIndex,
    items,
    customData: `<language>${locale}</language>`,
  });
}
