// snapshot.mjs — rekam katalog watchface untuk jam di DEVICES ke catalog-snapshot.json.
// Dipakai versi online (GitHub Pages) karena API katalog tidak mengirim header CORS.
// Jalankan: node snapshot.mjs   (GitHub Actions menjalankannya tiap hari)
//
// catalog.js dijalankan apa adanya dengan fetch perekam, jadi kunci dan parameter
// sama persis dengan yang diminta web. Opsi di bawah harus sama dengan app.js
// (loadCatalog, loadCatPage, installCatalogFace).

import fs from 'node:fs';
import vm from 'node:vm';

const DEVICES = [
  // Nilai dari jam: fv = 2A28, tpls/maxSize = 0xB4/16, apiVer/funcVer = 0xBA/2.
  { name: 'ADVAN SE1 (MOY-8NM4-2.0.1)', platform: 6, fv: 'MOY-8NM4-2.0.1', tpls: '78', maxSize: 1572864, apiVer: 53, funcVer: 3 },
];
const API = 'https://api.moyoung.com';
const OUT = 'catalog-snapshot.json';

const responses = {};
const realFetch = globalThis.fetch;

async function recordingFetch(url, init) {
  const u = new URL(url);
  if (u.origin !== API) return new Response(new Uint8Array(1)); // file face dari CDN: tidak perlu diunduh
  for (let i = 1; ; i++) {
    try {
      const r = await realFetch(url, init);
      const text = await r.text();
      if (r.ok) responses[u.pathname + u.search] = JSON.parse(text);
      return new Response(text, { status: r.status });
    } catch (e) {
      if (i >= 3) throw e;
      await new Promise((ok) => setTimeout(ok, 2000 * i));
    }
  }
}

globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.fetch = recordingFetch;
vm.runInThisContext(fs.readFileSync(new URL('./catalog.js', import.meta.url), 'utf8'));

for (const d of DEVICES) {
  const base = { tpls: d.tpls, lang: 'en', apiVer: d.apiVer, funcVer: d.funcVer };
  const cat = await window.Catalog.open({ ...base, platform: d.platform, fv: d.fv, maxSize: d.maxSize });
  const seen = new Set();
  for (const tag of cat.tags) {
    for (let page = 1; ; page++) {
      const r = await window.Catalog.faces({
        ...base, mode: cat.mode, fv: cat.fv, maxSize: d.maxSize, tagId: tag.id, premium: !!tag.premium, page,
      });
      for (const f of r.faces) {
        if (seen.has(f.id)) continue;
        seen.add(f.id);
        await window.Catalog.download(f, { ...base, mode: cat.mode, fv: cat.fv, onProgress() {} });
      }
      if (!r.more) break;
    }
  }
  console.log(`${d.name}: mode ${cat.mode}, ${cat.tags.length} tag, ${seen.size} face`);
}

// Satu respons per baris dan urut, supaya diff harian kecil.
const keys = Object.keys(responses).sort();
fs.writeFileSync(OUT,
  '{"devices":' + JSON.stringify(DEVICES.map((d) => d.name)) + ',"responses":{\n' +
  keys.map((k) => JSON.stringify(k) + ':' + JSON.stringify(responses[k])).join(',\n') + '\n}}\n');
console.log(`${OUT}: ${keys.length} respons, ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
