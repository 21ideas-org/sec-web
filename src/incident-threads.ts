type ThreadEntry = {
  id: string;
  data: { pubDate: Date; parent?: string; external?: boolean };
};

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function invalid(details: string): never {
  throw new Error('[incident-threads] Invalid editorial override: ' + details);
}

function editorialOverrides(value: unknown): Map<string, string | null> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    invalid('expected an object mapping slugs to root slugs or null');
  }
  const overrides = new Map<string, string | null>();
  for (const [id, parent] of Object.entries(value)) {
    if (!slug.test(id) || (parent !== null && (typeof parent !== 'string' || !slug.test(parent)))) {
      invalid(id + ' must map a slug to a root slug or null');
    }
    if (id === parent) invalid(id + ' points to itself');
    overrides.set(id, parent);
  }
  return overrides;
}

function incidentIndex(entries: readonly ThreadEntry[]) {
  return new Map(entries.filter(entry => !entry.data.external).map(entry => [entry.id, entry]));
}

function normalizeParents<T extends ThreadEntry>(
  entries: T[],
  overrides: ReadonlyMap<string, string | null>,
  {
    otherLocale,
    followMissingParents = false,
  }: {
    otherLocale?: ReadonlyMap<string, ThreadEntry>;
    followMissingParents?: boolean;
  } = {},
): T[] {
  const local = incidentIndex(entries);
  const lookup = (id: string) => local.get(id) ?? otherLocale?.get(id);
  const nextParent = (id: string) => {
    if (overrides.has(id)) return overrides.get(id);
    const entry = followMissingParents ? lookup(id) : local.get(id);
    return entry?.data.parent;
  };

  function resolve(entry: ThreadEntry): string | undefined {
    let parent = nextParent(entry.id);
    if (!parent) return undefined;
    const validate = otherLocale && overrides.has(entry.id);
    const seen = new Set([entry.id]);
    let root = entry.id;
    while (parent) {
      if (seen.has(parent)) {
        if (validate) invalid(entry.id + ' leads to a cycle at ' + parent);
        return undefined;
      }
      seen.add(parent);
      root = parent;
      parent = nextParent(parent);
    }
    if (validate) {
      const target = lookup(root);
      if (!target) invalid(entry.id + ' leads to unknown root ' + root);
      if (target.data.pubDate > entry.data.pubDate) {
        invalid(entry.id + ' leads to a later root ' + root);
      }
    }
    return root;
  }

  if (otherLocale) {
    // A missing edition can still participate in a chain via an editorial link.
    for (const id of overrides.keys()) {
      const entry = lookup(id);
      if (!entry) invalid('unknown publication ' + id);
      if (!local.has(id)) resolve(entry);
    }
  }

  return entries.map(entry => {
    if (entry.data.external) return entry;
    const parent = resolve(entry);
    return parent === entry.data.parent ? entry : { ...entry, data: { ...entry.data, parent } };
  });
}

export function resolveRussianIncidentParents<R extends ThreadEntry>(russian: R[], catalog: unknown): R[] {
  return normalizeParents(russian, editorialOverrides(catalog));
}

/** Validate both corpora. An untranslated link in an EN chain can use RU metadata. */
export function resolveIncidentParents<R extends ThreadEntry, E extends ThreadEntry>(
  russian: R[],
  english: E[],
  catalog: unknown,
): { russian: R[]; english: E[] } {
  const overrides = editorialOverrides(catalog);
  return {
    russian: normalizeParents(russian, overrides, { otherLocale: incidentIndex(english) }),
    english: normalizeParents(english, overrides, {
      otherLocale: incidentIndex(russian),
      followMissingParents: true,
    }),
  };
}
