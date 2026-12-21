import { defineHastPlugin, defineMdastPlugin, markdownToHtml } from 'satteri';

/** The title, summary and rendered article also travel through an XML feed. */
export function isXmlText(value: string): boolean {
  return !/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/u.test(value);
}

const editorialMarkdown = defineMdastPlugin({
  name: 'project-update-markdown',
  html() {
    throw new Error('Raw HTML is not allowed in project updates. Use Markdown.');
  },
});

const commandFlags = defineMdastPlugin({
  name: 'project-update-command-flags',
  inlineCode(node, context) {
    if (/^--?[a-zA-Z][\w-]*(?:=\S+)?$/.test(node.value)) {
      context.setProperty(node, 'data', { hProperties: { className: ['update-flag'] } });
    }
  },
});

/** Render the same reviewed Markdown for the site and for feed readers. */
export function projectUpdateHtml(
  markdown: string | undefined,
  permalink: URL,
  output: 'article' | 'feed' = 'feed',
): string {
  try {
    if (!markdown?.trim()) throw new Error('The article body is required.');
    const articleUrls = defineHastPlugin({
      name: 'project-update-urls',
      element: {
        filter: ['a', 'img'],
        visit(node, context) {
          const image = node.tagName === 'img';
          const key = image ? 'src' : 'href';
          const value = node.properties[key];
          if (typeof value !== 'string') throw new Error('Article links and images require a URL.');
          const url = new URL(value, permalink);
          if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
            throw new Error('Article URLs must use HTTP or HTTPS without credentials.');
          }
          if (image && url.origin !== permalink.origin) {
            throw new Error('Use local site assets for article images.');
          }
          // Keep RSS links and the base for relative assets stable. Local HTML
          // links in the article can point to the canonical Russian pages.
          if (!image && output === 'article' && url.origin === permalink.origin
            && /^\/(?:about|feed|sources|subscribe|support|updates(?:\/[a-z0-9-]+)?|incidents\/[a-z0-9-]+)\/?$/.test(url.pathname)) {
            url.pathname = '/ru' + url.pathname.replace(/\/?$/, '/');
          }
          context.setProperty(node, key, url.href);
        },
      },
    });
    const { html } = markdownToHtml(markdown, {
      features: { frontmatter: false },
      mdastPlugins: [editorialMarkdown, output === 'article' && commandFlags],
      hastPlugins: [articleUrls],
    });
    if (!html.trim()) throw new Error('The article body is required.');
    if (!isXmlText(html)) throw new Error('The article body must be valid in XML.');
    return html;
  } catch (error) {
    throw new Error(`[project-updates] ${permalink.pathname} ${(error as Error).message}`, { cause: error });
  }
}
