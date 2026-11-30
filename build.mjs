// The public developer website (https://jaberish.github.io), built from src/ into this folder,
// which GitHub Pages serves. Usage: node build.mjs   (then commit and push)
//
// Every game has a folder in src/ (its slug is the folder's name), holding:
//   game.json     its name, a line about it, its place in the list, and its colors
//   icon.png      its icon
//   support.txt   the support page
//   privacy.txt   the privacy policy, or privacy.md (copied in from the game's own PRIVACY.md)
// and gets /<slug>/ (a page with its links), /<slug>/support/ and /<slug>/privacy/.
//
// Shared: the home page (every game), and app-ads.txt at the root, which AdMob reads for every
// app on the account.
//
// /privacy/ and /support/ are Midnight Snack Attack's pages from before the site had more than
// one game; its store listings name them, so they stay, as the same pages (with the game's own
// address given as the canonical one).
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = new URL('.', import.meta.url).pathname;
const src = (...p) => join(out, 'src', ...p);
const EMAIL = 'hutkutter@gmail.com';
const SITE = 'https://jaberish.github.io';
const LEGACY = 'midnight-snack-attack';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Links for web addresses and email addresses, in escaped text.
const links = (s) => s
  .replace(/https?:\/\/[^\s<]+[^\s<.,;:)]/g, (u) => `<a href="${u}">${u}</a>`)
  .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, (e) => `<a href="mailto:${e}">${e}</a>`);
const line = (s) => links(esc(s.replace(/\s*\n\s*/g, ' ').trim()));

/** A .txt page as HTML: its first line the title, CAPS lines headings, "- " lines lists. */
function fromTxt(txt) {
  const [, ...blocks] = txt.trim().split(/\n\s*\n/);
  return blocks.map((b) => {
    b = b.trim();
    if (!b.includes('\n') && /[A-Z]/.test(b) && b === b.toUpperCase()) return `<h2>${esc(b)}</h2>`;
    if (b.startsWith('- ')) return `<ul>${b.split(/\n(?=- )/).map((i) => `<li>${line(i.slice(2))}</li>`).join('')}</ul>`;
    if (/^Last updated:/.test(b)) return `<p class="updated">${esc(b)}</p>`;
    return `<p>${line(b)}</p>`;
  }).join('\n');
}

/**
 * A privacy.md page as HTML. Only what the games' policies use: a # title (dropped -- the page
 * has its own), ## headings, paragraphs, "- " bullets carried over several lines, a two-column
 * table, **bold**, `code` and [links](url).
 */
function fromMd(md) {
  const inline = (s) => esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
  const html = [];
  let para = [];
  let list = null;
  let table = null;
  const flush = () => {
    if (para.length) html.push(`<p>${inline(para.join(' '))}</p>`);
    if (list) html.push(`<ul>${list.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`);
    if (table) html.push(`<table>${table.map(([k, v]) => `<tr><th>${inline(k)}</th><td>${inline(v)}</td></tr>`).join('')}</table>`);
    para = [];
    list = null;
    table = null;
  };
  for (const raw of md.split('\n')) {
    const l = raw.trim();
    let m;
    if (!l || /^#\s+/.test(l)) flush();
    else if ((m = l.match(/^#{2,3}\s+(.*)$/))) { flush(); html.push(`<h2>${inline(m[1])}</h2>`); }
    else if ((m = l.match(/^[-*]\s+(.*)$/))) { if (!list) flush(); list ??= []; list.push(m[1]); }
    else if (list && raw.startsWith('  ')) list[list.length - 1] += ` ${l}`;
    else if (l.startsWith('|')) {
      const cells = l.split('|').slice(1, -1).map((c) => c.trim());
      if (cells.every((c) => !c || /^-+$/.test(c))) continue;
      if (!table) flush();
      table ??= [];
      table.push([cells[0], cells[1] ?? '']);
    } else para.push(l);
  }
  flush();
  return html.join('\n');
}

const colors = (c) => Object.entries(c).map(([k, v]) => `--${k}: ${v};`).join(' ');
const NEUTRAL = {
  light: { bg: '#f7f5f1', card: '#fff', text: '#24222a', muted: '#66636e', accent: '#3b5bdb', line: '#e4e0d8' },
  dark: { bg: '#16151a', card: '#211f27', text: '#efedf3', muted: '#aaa6b5', accent: '#8fa8ff', line: '#36333f' },
};

/** A page: `brand` is its header (a game, or HutStacks), `root` the way back to the site root. */
const page = ({ title, main, root, theme = NEUTRAL, brand, canonical }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${brand.icon ? `<link rel="icon" href="${brand.icon}">\n` : ''}${canonical ? `<link rel="canonical" href="${canonical}">\n` : ''}<style>
:root { ${colors(theme.light)} }
@media (prefers-color-scheme: dark) {
  :root { ${colors(theme.dark)} }
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); font: 17px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
main { max-width: 720px; margin: 0 auto; padding: 32px 16px 64px; }
header { display: flex; align-items: center; gap: 14px; margin-bottom: 24px; }
header img { width: 56px; height: 56px; border-radius: 13px; }
header a { color: inherit; text-decoration: none; font-weight: 700; font-size: 20px; }
h1 { font-size: 30px; line-height: 1.2; margin: 0 0 8px; }
h2 { font-size: 14px; letter-spacing: .08em; text-transform: uppercase; color: var(--accent); margin: 32px 0 8px; }
.updated, footer { color: var(--muted); font-size: 15px; }
a { color: var(--accent); overflow-wrap: anywhere; }
ul { padding-left: 22px; }
li { margin: 6px 0; }
table { border-collapse: collapse; margin: 16px 0; width: 100%; }
th, td { text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid var(--line); }
th { font-weight: 600; color: var(--muted); width: 38%; }
code { font-size: 15px; overflow-wrap: anywhere; }
.links { display: grid; gap: 12px; margin: 28px 0; padding: 0; list-style: none; }
.links a { display: block; padding: 16px 18px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; text-decoration: none; font-weight: 600; }
.games { display: grid; gap: 16px; margin: 28px 0; padding: 0; list-style: none; }
.game { display: flex; gap: 16px; padding: 18px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; }
.game img { width: 72px; height: 72px; border-radius: 16px; flex: none; }
.game h2 { margin: 0 0 4px; font-size: 20px; letter-spacing: 0; text-transform: none; color: var(--text); }
.game h2 a { color: inherit; text-decoration: none; }
.game p { margin: 0 0 8px; color: var(--muted); font-size: 16px; }
.game nav { display: flex; flex-wrap: wrap; gap: 6px 16px; font-weight: 600; font-size: 16px; }
footer { margin-top: 48px; padding-top: 16px; border-top: 1px solid var(--line); }
</style>
</head>
<body>
<main>
<header>${brand.icon ? `<img src="${brand.icon}" alt="">` : ''}<a href="${brand.href}">${esc(brand.name)}</a></header>
${main}
<footer>Made by <a href="${root}">HutStacks</a> · <a href="mailto:${EMAIL}">${EMAIL}</a></footer>
</main>
</body>
</html>
`;

const games = readdirSync(src(), { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => ({ slug: e.name, ...JSON.parse(readFileSync(src(e.name, 'game.json'), 'utf8')) }))
  .sort((a, b) => a.order - b.order);

function privacyHtml(g) {
  const md = src(g.slug, 'privacy.md');
  return existsSync(md) ? fromMd(readFileSync(md, 'utf8')) : fromTxt(readFileSync(src(g.slug, 'privacy.txt'), 'utf8'));
}

/**
 * A game's support and privacy pages, written into `dir`. `root` leads from those pages to the
 * site root; `canonicalBase`, when given, is the game's own address for them.
 */
function gamePages(g, dir, root, canonicalBase) {
  const brand = { name: g.name, href: `${root}${g.slug}/`, icon: `${root}${g.slug}/icon.png` };
  const theme = { light: g.light, dark: g.dark };
  const sub = (name, title, main) => {
    mkdirSync(join(dir, name), { recursive: true });
    writeFileSync(join(dir, name, 'index.html'), page({
      title: `${title} · ${g.name}`,
      main: `<h1>${title}</h1>\n${main}`,
      root,
      theme,
      brand,
      canonical: canonicalBase && `${canonicalBase}${name}/`,
    }));
  };
  sub('support', 'Support', fromTxt(readFileSync(src(g.slug, 'support.txt'), 'utf8')));
  sub('privacy', 'Privacy Policy', privacyHtml(g));
}

for (const g of games) {
  const dir = join(out, g.slug);
  mkdirSync(dir, { recursive: true });
  copyFileSync(src(g.slug, 'icon.png'), join(dir, 'icon.png'));
  gamePages(g, dir, '../../');
  writeFileSync(join(dir, 'index.html'), page({
    title: `${g.name} · HutStacks`,
    root: '../',
    theme: { light: g.light, dark: g.dark },
    brand: { name: g.name, href: './', icon: 'icon.png' },
    main: `<h1>${esc(g.name)}</h1>
<p>${esc(g.blurb)}</p>
<ul class="links">
<li><a href="support/">Support</a></li>
<li><a href="privacy/">Privacy Policy</a></li>
</ul>`,
  }));
}

// Midnight Snack Attack's pages at their first addresses, which its store listings name. The
// root icon.png stays for the same reason.
const legacy = games.find((g) => g.slug === LEGACY);
gamePages(legacy, out, '../', `${SITE}/${LEGACY}/`);
copyFileSync(src(LEGACY, 'icon.png'), join(out, 'icon.png'));

copyFileSync(src('app-ads.txt'), join(out, 'app-ads.txt'));
writeFileSync(join(out, '.nojekyll'), '');
writeFileSync(join(out, 'index.html'), page({
  title: 'HutStacks · Games',
  root: './',
  brand: { name: 'HutStacks', href: './' },
  main: `<h1>Games by HutStacks</h1>
<ul class="games">
${games.map((g) => `<li class="game"><a href="${g.slug}/"><img src="${g.slug}/icon.png" alt=""></a><div>
<h2><a href="${g.slug}/">${esc(g.name)}</a></h2>
<p>${esc(g.blurb)}</p>
<nav><a href="${g.slug}/support/">Support</a><a href="${g.slug}/privacy/">Privacy Policy</a></nav>
</div></li>`).join('\n')}
</ul>`,
}));
console.log(`Site built: ${games.map((g) => g.slug).join(', ')}`);
