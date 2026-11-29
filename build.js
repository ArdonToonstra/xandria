// Builds the site into public/:  node build.js
//   content/*.md          -> /<name>/          (contact, over-ons, panden)
//   content/te-huur/*.md  -> /te-huur/<name>/  (one page per listing + the overview)
//   static/*              -> copied as-is
// All HTML lives in templates.js. BASE=/sub/path/ prefixes every link (PR previews).
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { dirname } from 'node:path';
import { marked } from 'marked';
import { load as loadYaml } from 'js-yaml';
import * as t from './templates.js';

process.chdir(import.meta.dirname); // paths below are relative to this file, wherever you run it from
const OUT = 'public';
const BASE = process.env.BASE || '/';

function read(file, path) {
  const m = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: must start with a front matter block between --- lines`);
  const [, front, body] = m;
  const html = marked.parse(body);
  return { ...loadYaml(front), html, path, description: summary(html) };
}

// Like Hugo's .Summary: the first ~70 words of the text, up to the end of that sentence.
function summary(html) {
  const words = html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').split(/\s+/).filter(Boolean);
  let n = Math.min(70, words.length);
  while (n < words.length && !/[.!?]$/.test(words[n - 1])) n++;
  return words.slice(0, n).join(' ');
}

const mdFiles = (dir) => readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(([, x]) => x);

const written = [];
function write(path, html) {
  const file = OUT + (path.endsWith('/') ? path + 'index.html' : path);
  mkdirSync(dirname(file), { recursive: true });
  // Root-relative links get the BASE prefix, so a preview under /pr-preview/pr-N/ stays inside itself.
  writeFileSync(file, BASE === '/' ? html : html.replace(/(href|src|action)="\/(?!\/)/g, `$1="${BASE}`));
  if (path.endsWith('/')) written.push(path);
}

function render(path, main, opts = {}) {
  write(path, t.layout({ path, main, ...opts }));
}

// Old URLs (aliases in front matter) redirect to the current page.
function redirect(from, to) {
  const url = t.site.url + to;
  write(from.endsWith('/') ? from : from + '/', `<!DOCTYPE html>
<html lang="nl-NL">
  <head>
    <title>${url}</title>
    <link rel="canonical" href="${url}">
    <meta charset="utf-8">
    <meta http-equiv="refresh" content="0; url=${BASE}${to.slice(1)}">
  </head>
</html>
`);
  written.pop(); // redirects stay out of the sitemap
}

// Empty public/ but keep the folder itself: Windows can't remove a folder a terminal is open in.
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) rmSync(`${OUT}/${f}`, { recursive: true, force: true });
cpSync('static', OUT, { recursive: true });

// Listings
const order = ['Beschikbaar', 'Binnenkort beschikbaar', 'Verhuurd'];
const listings = mdFiles('content/te-huur')
  .map((name) => read(`content/te-huur/${name}.md`, `/te-huur/${name}/`))
  .filter((p) => !p.draft)
  .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status) || a.title.localeCompare(b.title, 'nl'));

for (const p of listings) {
  render(p.path, t.listing(p), { title: p.title, description: p.description, ogType: 'article', image: p.images?.[0] });
  for (const alias of p.aliases || []) redirect(alias, p.path);
}
render('/te-huur/', t.listingIndex(listings));

// Home: 3 random listings, available ones first.
const available = listings.filter((p) => p.status === 'Beschikbaar');
const others = listings.filter((p) => p.status !== 'Beschikbaar');
render('/', t.home([...shuffle(available), ...shuffle(others)].slice(0, 3), listings), {
  head: t.carouselScripts,
  fullTitle: 'Vastgoedontwikkeling, vastgoedbeheer, vastgoed verhuur | Xandria',
  description: 'Xandria is een familiebedrijf uit Antwerpen, gespecialiseerd in vastgoedontwikkeling, beheer en verhuur. Wij verhuren residentiële appartementen en parkeergarages, volledig in eigen beheer.',
});

// Other pages: a file in content/ with a template of the same name, or the plain page template.
const pageTemplates = { 'over-ons': t.overOns, panden: t.panden };
for (const name of mdFiles('content')) {
  const p = read(`content/${name}.md`, `/${name}/`);
  if (p.draft) continue;
  const template = pageTemplates[name] || t.page;
  render(p.path, template(p), {
    title: p.title,
    fullTitle: p.meta_title,
    description: p.meta_description || p.description,
  });
}

write('/404.html', t.layout({ path: '/404.html', main: t.notFound() }));

writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="utf-8" standalone="yes"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written.map((p) => `  <url><loc>${t.site.url}${p}</loc></url>`).join('\n')}
</urlset>
`);

console.log(`Built ${written.length} pages into ${OUT}/`);
