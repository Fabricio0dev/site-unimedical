// Pos-build do contrato de publicacao (SITE-DESIGN-SYSTEM M13.1). Sem dependencias.
// Le site.config.json e aplica em dist/: noindex, verificacao do Google, canonical,
// robots.txt e sitemap.xml, usando a URL real (SITE_URL, ou URL da Netlify).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const OUT = 'dist';
const cfg = JSON.parse(readFileSync('site.config.json', 'utf8'));
const indexar = cfg.indexar === true;
const verif = String(cfg.googleVerification || '').trim().replace(/^.*content="([^"]+)".*$/, '$1');
const rawUrl = process.env.SITE_URL || process.env.URL || '';
const site = rawUrl.replace(/\/+$/, '');

if (!site) console.warn('[gerar-seo] SITE_URL/URL ausente: canonical e sitemap omitidos (build local).');

const htmls = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.html')) htmls.push(p);
  }
})(OUT);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const pageUrl = (file) => {
  let rel = relative(OUT, file).split(sep).join('/');
  if (rel === '404.html') return null;
  rel = rel.replace(/(^|\/)index\.html$/, '$1');
  return `${site}/${rel}`;
};

const urls = [];
for (const file of htmls) {
  let html = readFileSync(file, 'utf8');
  html = html.replace(/\s*<meta name="robots"[^>]*>/g, '').replace(/\s*<meta name="google-site-verification"[^>]*>/g, '').replace(/\s*<link rel="canonical"[^>]*>/g, '');
  const tags = [];
  if (!indexar) tags.push('<meta name="robots" content="noindex, nofollow">');
  if (verif) tags.push(`<meta name="google-site-verification" content="${esc(verif)}">`);
  const u = site ? pageUrl(file) : null;
  if (u) { tags.push(`<link rel="canonical" href="${esc(u)}">`); urls.push(u); }
  html = html.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
  writeFileSync(file, html);
}

const robots = indexar
  ? `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`
  : 'User-agent: *\nDisallow: /\n';
writeFileSync(join(OUT, 'robots.txt'), robots);

if (site) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`;
  writeFileSync(join(OUT, 'sitemap.xml'), xml);
}
console.log(`[gerar-seo] indexar=${indexar} verificacao=${verif ? 'sim' : 'nao'} site=${site || '(nenhum)'} paginas=${htmls.length}`);
