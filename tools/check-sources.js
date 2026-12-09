#!/usr/bin/env node
// Fetches every source named in data/*.json and confirms its "says" excerpt
// is still on the page. Needs the network, so it is run by hand (not in CI):
//   node tools/check-sources.js
'use strict';
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'data');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';
const norm = s => s.replace(/[‘’′]/g, "'").replace(/[“”″]/g, '"').replace(/\s+/g, ' ');

function sources(node, where, out) {
  if (Array.isArray(node)) node.forEach((n, i) => sources(n, n && n.id ? n.id : where + '[' + i + ']', out));
  else if (node && typeof node === 'object') {
    if (node.url && 'says' in node) out.push({ where, ...node });
    for (const [k, v] of Object.entries(node)) if (k !== 'source') sources(v, where, out);
    if (node.source) sources(node.source, node.id || where, out);
  }
  return out;
}

const pages = new Map();
function page(url) {
  if (!pages.has(url)) pages.set(url, fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30000) })
    .then(async r => ({ status: r.status, text: norm((await r.text())
      .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&#8217;|&#x27;|&#39;|&rsquo;/g, "'")
      .replace(/&quot;|&#34;/g, '"').replace(/&amp;/g, '&')) }))
    .catch(e => ({ status: 'error: ' + e.message, text: '' })));
  return pages.get(url);
}

(async () => {
  const all = fs.readdirSync(dir).filter(f => f.endsWith('.json'))
    .flatMap(f => sources(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), f, []).map(s => ({ file: f, ...s })));
  let bad = 0;
  for (const s of all) {
    const p = await page(s.url);
    const ok = s.says && p.status === 200 && p.text.includes(norm(s.says));
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'MISS'} ${s.file} ${s.where}: ${s.says === null ? '(no excerpt yet)' : p.status === 200 ? (ok ? '' : 'excerpt not found') : p.status}`);
  }
  console.log(`\n${all.length - bad} of ${all.length} sources confirmed.`);
  process.exit(bad ? 1 : 0);
})();
