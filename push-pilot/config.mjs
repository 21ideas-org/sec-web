const productionHosts = new Set(['tower21.org', 'sec.21ideas.org', '21ideas-org.github.io']);

function stagingOrigin(value) {
  const url = URL.parse(value ?? '');
  if (!url || url.protocol !== 'https:' || value !== url.origin ||
    productionHosts.has(url.hostname.replace(/^www\./, '').replace(/\.$/, ''))) {
    throw new Error('The push pilot requires an explicit staging HTTPS origin');
  }
  return url.origin;
}

export function pilotOrigins(env = process.env) {
  const site = env.TOWER21_PUSH_SITE_ORIGIN;
  const api = env.TOWER21_PUSH_API_ORIGIN;
  if (site === undefined && api === undefined) return undefined;
  return { site: stagingOrigin(site), api: stagingOrigin(api) };
}

export function pilotDestination(site, path) {
  if (typeof path !== 'string' || !/^\/(?:en\/)?incidents\/[a-z0-9][a-z0-9-]*\/$/.test(path)) {
    throw new Error('The push pilot needs a canonical incident path');
  }
  return new URL(path, stagingOrigin(site)).href;
}

export function requireStaging(mode, site, api) {
  if (mode !== 'staging') throw new Error('Web Push test sends require staging mode');
  stagingOrigin(site);
  stagingOrigin(api);
}
