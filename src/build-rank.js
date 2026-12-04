// Builds one coordinator's ranking page from the explorer's own catalog.
// Usage: node src/build-rank.js --coordinator <their.json> --out <page.html>   (run `node build.js` first)
// The JSON's "rank" block holds the page's words, its sections (every catalog agent placed once, or named in
// "leaveOut"), outcome lines that replace the catalog's, and the coordinator's own words per agent. The JSON and the
// page carry the coordinator's name, so both stay in the private workspace, never in this public repo.
const fs = require('fs');
const path = require('path');

const fail = (m) => { console.error('build-rank: ' + m); process.exit(1); };
const args = process.argv.slice(2);
const arg = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const COORD = arg('--coordinator'), OUT = arg('--out');
if (!COORD || !OUT) fail('usage: node src/build-rank.js --coordinator <their.json> --out <page.html>');

const ROOT = path.join(__dirname, '..');
const catPath = path.join(ROOT, 'build', 'catalog.json');
if (!fs.existsSync(catPath)) fail('build/catalog.json is missing: run node build.js first');
const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));
const c = JSON.parse(fs.readFileSync(COORD, 'utf8'));
const r = c.rank;
if (!r) fail('no "rank" block in ' + COORD);
for (const k of ['page', 'title', 'eyebrow', 'heading', 'note', 'sections']) if (!r[k]) fail('"rank.' + k + '" is missing in ' + COORD);
if (!/^[a-z0-9-]+$/.test(r.page)) fail('"rank.page" must be lowercase letters, digits and hyphens');

const byId = Object.fromEntries(cat.AGENTS.map((a) => [a.id, a]));
const seen = new Set();
const agents = {};
for (const s of r.sections) {
  if (!s.title || !Array.isArray(s.agents) || !s.agents.length) fail('every section needs a title and at least one agent');
  for (const id of s.agents) {
    const a = byId[id];
    if (!a) fail('"' + id + '" is not in the catalog');
    if (seen.has(id)) fail('"' + id + '" is on the page twice');
    seen.add(id);
    agents[id] = {
      name: a.name,
      outcome: (r.outcomes || {})[id] || a.result,
      status: a.status,
      quote: (r.quotes || {})[id] || null,
    };
  }
}
for (const id of Object.keys(r.outcomes || {}).concat(Object.keys(r.quotes || {}))) if (!seen.has(id)) fail('a line is written for "' + id + '", which is not on the page');
const missing = cat.AGENTS.filter((a) => !seen.has(a.id) && !(r.leaveOut || []).includes(a.id)).map((a) => a.id);
if (missing.length) fail('in the catalog but not on the page (place them in a section or list them in "leaveOut"): ' + missing.join(', '));

const status = Object.fromEntries(Object.entries(cat.STATUS).map(([k, v]) => [k, v]));
const data = {
  page: r.page,
  storageKey: 'rank:' + r.page,
  first: c.first,
  eyebrow: r.eyebrow,
  heading: r.heading,
  note: r.note,
  status,
  sections: r.sections.map((s) => ({ title: s.title, sub: s.sub || '', agents: s.agents })),
  agents,
};

const tpl = fs.readFileSync(path.join(ROOT, 'src', 'rank.html'), 'utf8');
if (!tpl.includes('/*RANK_DATA*/null')) fail('src/rank.html has no /*RANK_DATA*/null placeholder');
if (!tpl.includes('{{TITLE}}')) fail('src/rank.html has no {{TITLE}} placeholder');

// Every sample screen goes into the page itself as a data: URI. A picture published beside the page is a request of its
// own to the frame host, which needs the viewer's claude.ai cookie; Safari blocks that cookie inside the embedded page,
// so those pictures came up broken for a coordinator on Safari (2026-12-04) while the page itself loaded.
const IMG_DIR = path.join(ROOT, 'docs', 'img');
let pics = 0;
const withPics = tpl.replace(/'img\/([a-z0-9-]+\.jpg)'/g, (m, f) => {
  const p = path.join(IMG_DIR, f);
  if (!fs.existsSync(p)) fail('src/rank.html names img/' + f + ', which is not in docs/img/');
  pics++;
  return "'data:image/jpeg;base64," + fs.readFileSync(p).toString('base64') + "'";
});
if (/["'`(]img\//.test(withPics)) fail('src/rank.html points at an img/ file the build did not write into the page');

const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const out = withPics
  .replace('{{TITLE}}', () => esc(r.title))
  .replace('/*RANK_DATA*/null', () => JSON.stringify(data).replace(/</g, '\\u003c'));
fs.writeFileSync(OUT, out);
console.log('build-rank: wrote ' + OUT + ' (' + Object.keys(agents).length + ' agents in ' + r.sections.length + ' sections, '
  + pics + ' pictures inside the page, ' + Math.round(Buffer.byteLength(out) / 1024) + ' KB)');
