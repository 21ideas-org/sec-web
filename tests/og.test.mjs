import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { XMLParser } from 'fast-xml-parser';
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const REPOSITORY = fileURLToPath(new URL('..', import.meta.url));
const LEGACY_OG = ['critical', 'unpatched', 'patched', 'default'];

/** PNG размеры из IHDR: без sharp, чтобы тест не зависел от devDependency генератора. */
async function pngSize(path) {
  const bytes = await readFile(path);
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${path} is not a PNG`);
  assert.equal(bytes.subarray(12, 16).toString('ascii'), 'IHDR');
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

const LANDSCAPE_SHA256 = '71205d13bc3cf8ab1afe10b6dc4e08c9fd50e381c75426f9789559b87ca0e582';
const svgElements = new Set('svg title desc defs linearGradient radialGradient stop clipPath path image mask rect g use circle ellipse'.split(' '));
const svgAttributes = new Set(('aria-describedby aria-label aria-labelledby clip-path cx cy d fill gradientTransform gradientUnits height id lang mask maskUnits offset opacity r role rx ry stop-color stop-opacity stroke stroke-width transform version viewBox width x x1 x2 xlink:href xml:lang xmlns xmlns:xlink y y1 y2').split(' '));
const localId = /^#[\w.-]+$/;
const localPaint = /^url\(#[\w.-]+\)$/;
const color = /^(?:#[\da-f]{3,8}|none|white|black)$/i;
const xml = new XMLParser({ ignoreAttributes: false, preserveOrder: true, ignoreDeclaration: true });

function validateCard(svg, locale) {
  assert.doesNotMatch(svg, /<!DOCTYPE|<!ENTITY|<\?(?!xml\s)/i, 'unexpected SVG XML declaration');
  const root = xml.parse(svg, true);
  assert.equal(root.length, 1);
  assert(Object.hasOwn(root[0], 'svg'), 'expected an SVG root');
  const attrs = root[0][':@'];
  assert.equal(attrs['@_lang'], locale);
  assert.equal(attrs['@_width'], '1200');
  assert.equal(attrs['@_height'], '630');
  assert.equal(attrs['@_viewBox'], '0 0 1200 630');

  let images = 0;
  function visit(nodes) {
    for (const node of nodes) {
      for (const [tag, children] of Object.entries(node)) {
        if (tag === ':@' || tag === '#text') continue;
        assert(svgElements.has(tag), 'unexpected SVG tag: ' + tag);
        const attributes = node[':@'] ?? {};
        for (const [key, value] of Object.entries(attributes)) {
          const name = key.slice(2);
          assert(svgAttributes.has(name), 'unexpected SVG attribute: ' + name);
          if (name === 'xlink:href') {
            if (tag === 'image') {
              const data = /^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
              assert(data, 'landscape must be an embedded PNG');
              assert.equal(createHash('sha256').update(Buffer.from(data[1], 'base64')).digest('hex'), LANDSCAPE_SHA256);
            } else {
              assert(tag === 'use' && localId.test(value), 'SVG references must be internal');
            }
          }
          if (['fill', 'stroke', 'stop-color', 'clip-path', 'mask'].includes(name)) {
            assert(color.test(value) || localPaint.test(value), 'paint must be a color or local reference: ' + value);
          }
        }
        if (tag === 'image') {
          images++;
          assert.equal(attributes['@_id'], 'landscape');
          assert(attributes['@_xlink:href'], 'landscape lacks a PNG source');
        }
        visit(children);
      }
    }
  }
  visit(root);
  assert.equal(images, 1, 'exactly one approved landscape required');
}

test('locale OG files reproduce the approved Tower 21 artwork', async () => {
  for (const locale of ['ru', 'en']) {
    const png = join(REPOSITORY, 'public/og', locale + '.png');
    const svg = await readFile(join(REPOSITORY, 'scripts/og', locale + '.svg'), 'utf8');
    assert.deepEqual(await pngSize(png), [1200, 630], locale);
    validateCard(svg, locale);
    assert.match(svg, /<title\b[^>]*>Tower 21 /);
    if (locale === 'en') assert.doesNotMatch(svg, /\p{Script=Cyrillic}/u, 'EN card copy contains Cyrillic');

    const raster = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();
    const checkedIn = await sharp(png).ensureAlpha().raw().toBuffer();
    assert(raster.equals(checkedIn), locale + ' OG PNG pixels differ from its SVG');
  }
});

test('OG SVG rejects modified PNG pixels, remote references and incorrect locale', async () => {
  const svg = await readFile(join(REPOSITORY, 'scripts/og/en.svg'), 'utf8');
  const wrongPng = svg.replace(/(data:image\/png;base64,)[A-Za-z]/, '$1A');
  assert.notEqual(wrongPng, svg);
  assert.throws(() => validateCard(wrongPng, 'en'), /71205d13/);
  assert.throws(() => validateCard(svg.replace('xlink:href="#landscape"', 'xlink:href="https://example.test/landscape.svg"'), 'en'), /references must be internal/);
  assert.throws(() => validateCard(svg, 'ru'), /'en' !== 'ru'/);
});

test('legacy status cards stay published but the generator can only render locale cards', async () => {
  for (const legacy of LEGACY_OG) {
    assert.equal(existsSync(join(REPOSITORY, 'public/og', `${legacy}.png`)), true, legacy);
  }
  const generator = await readFile(join(REPOSITORY, 'scripts/make-og.mjs'), 'utf8');
  assert.match(generator, /const LOCALES = \['ru', 'en'\];/);
  assert.match(generator, /scripts\/og\/\$\{locale\}\.svg/);
  assert.match(generator, /public\/og\/\$\{locale\}\.png/);
  for (const legacy of LEGACY_OG) {
    assert.ok(!generator.includes(`'${legacy}.png'`), `generator still writes ${legacy}.png`);
  }
  const pkg = JSON.parse(await readFile(join(REPOSITORY, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts.og, 'node scripts/make-og.mjs');
  assert.doesNotMatch(pkg.scripts.build, /og/, 'OG generation must stay out of deploy');
});
