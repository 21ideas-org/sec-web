import { allEnIncidents, allIncidents, own, thread, threadStart } from './lib.ts';

export async function ruIncidentPaths() {
  const [list, english] = await Promise.all([allIncidents(), allEnIncidents()]);
  // Хроника собственной страницы не получает: её ссылка ведёт на первоисточник.
  return own(list).map((entry) => ({
    params: { slug: entry.id },
    props: {
      entry,
      posts: thread(list, threadStart(list, entry)),
      counterpartUrl: english.some((candidate) => candidate.id === entry.id)
        ? `/en/incidents/${entry.id}/`
        : undefined,
    },
  }));
}
