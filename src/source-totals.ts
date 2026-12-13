const russian = new Intl.PluralRules('ru');

function plural(count: number, one: string, few: string, many: string) {
  switch (russian.select(count)) {
    case 'one': return one;
    case 'few': return few;
    default: return many;
  }
}

export function sourceTotals(locale: 'ru' | 'en', projects: number, sources: number) {
  if (locale === 'en') {
    return `${projects} active ${projects === 1 ? 'project' : 'projects'} · ${sources} ${sources === 1 ? 'source' : 'sources'}`;
  }
  const projectLabel = plural(projects, 'активный проект', 'активных проекта', 'активных проектов');
  const sourceLabel = plural(sources, 'источник', 'источника', 'источников');
  return `${projects} ${projectLabel} · ${sources} ${sourceLabel}`;
}
