# CATATAN_API — Katalog Watchface ADVAN SW

Catatan hasil pembacaan APK `com.crrepa.band.advansw` v2.9.24 (base Da Fit,
`bizCode=da_fit`) dan uji langsung ke server pada 21 Oktober 2026.

Ruang lingkup: **hanya endpoint watchface**. Tidak ada endpoint akun, kesehatan,
olahraga, cloud sync, analitik, atau iklan yang dipakai.

---

## 1. Ringkasan

| Item | Hasil |
|---|---|
| Host API | `https://api.moyoung.com` (mirror: `https://api-cdn.moyoung.com`) |
| Auth | Tidak ada. Tanpa token, tanpa tanda tangan, tanpa `device_id`. |
| Header | Hanya `Accept-Language`. |
| Versi API yang dipakai aplikasi | `faces/v4/*` |
| Versi yang berhasil diuji tanpa jam fisik | `faces/v3/*` (dengan `fv=2023-01-01`) |
| Format file face | `.bin` (generic), `.zip` 4 file (Sifli) |
| CORS | API **tidak** mengirim `Access-Control-Allow-Origin`; file/gambar di CDN **mengirim** `*`. |
| Jam contoh | ADVAN SW **SE1**, firmware `MOY-8NM4-2.0.1` → **JieLi JL7012F6** (dari `meta` v4) |

Katalog web app memakai urutan: **v4 → (v3 / new / sifli sesuai chip)**. v4 hanya
dicoba bila `fv` perangkat tersedia dan dikenali server. Bila gagal, turun ke
endpoint yang terverifikasi (v3).

---

## 2. Endpoint

### 2.1 v4 (dipakai aplikasi versi ini)

```
GET /faces/v4/tag-list
GET /faces/v4/list
GET /faces/v4/face-detail
GET /faces/v4/premium-tag-list
GET /faces/v4/premium-list      (wajib tag_id premium)
```

Tag premium tidak berbayar di aplikasi resmi: face-nya dibuka di layar detail
yang sama dan langsung bisa dipasang, tanpa pembelian, login, atau iklan. List
premium sudah memuat `file`. Untuk SE1 ada 11 tag premium (±160 face) selain
8 tag biasa (±450 face).

### 2.2 v3 (terverifikasi bekerja)

```
GET /faces/v3/tag-list
GET /faces/v3/list
GET /faces/v3/face-detail
```

### 2.3 JieLi

```
GET /faces/new/tag-face-list
GET /faces/new/face-list
GET /faces/new/face-detail
```

### 2.4 Sifli

```
GET /faces/sifli/tag-list
GET /faces/sifli
GET /faces/sifli/{id}
```

Endpoint lain yang ditemukan di kode tapi **tidak dipakai**: `v4/premium-detail`,
`premium-new-list`, `premium-trending-list`, `v2/faces` (lama), check-update aplikasi, weather, customer
service, dan seluruh endpoint `com.crrepa.*` non-watchface.

---

## 3. Parameter

Parameter yang sama untuk `tag-list` dan `list`:

| Parameter | Nilai | Keterangan |
|---|---|---|
| `lang` | `en`, `id`, … | bahasa nama/remark |
| `tpls` | mis. `1` atau `1,2,3` | daftar tipe face yang didukung jam |
| `fv` | `YYYY-MM-DD` atau `MOY-8NM4-2.0.1` | versi firmware untuk pemetaan server (lihat §5) |
| `p` | `1..n` | halaman |
| `per_page` | `20` / `50` | jumlah per halaman |
| `max_size` | byte | batas ukuran file yang ditampilkan |
| `tested` | `yes` | hanya face yang sudah diuji |
| `ver` | `` (kosong) | dipakai v3 / Sifli |
| `key` | `` (kosong) | khusus Sifli |
| `api_ver` | angka | khusus JieLi |
| `func_ver` | angka | khusus JieLi |

`list` juga membutuhkan:

| Parameter | Nilai |
|---|---|
| `tag_id` | id dari `tag-list` |

Contoh yang terbukti bekerja:

```
https://api.moyoung.com/faces/v3/tag-list?lang=en&tpls=1&fv=2023-01-01&p=1&per_page=50&max_size=1000000&tested=yes&ver=

https://api.moyoung.com/faces/v3/list?lang=en&tpls=1&fv=2023-01-01&p=1&per_page=20&max_size=1000000&tested=yes&ver=&tag_id=1
```

Contoh dengan `fv` asli jam SE1:

```
https://api.moyoung.com/faces/v4/tag-list?lang=en&tpls=1&fv=MOY-8NM4-2.0.1&p=1&per_page=50&max_size=1000000&tested=yes&ver=
→ {"code":0,"data":[],"message":"ok","meta":{"firmware":"8NM","mcu":339,"platform":"杰理","model":"JL7012F6_QFN52","source":"new"}}

https://api.moyoung.com/faces/v3/tag-list?lang=en&tpls=1&fv=MOY-8NM4-2.0.1&p=1&per_page=50&max_size=1000000&tested=yes&ver=
→ 7 tag, 184 face
```

Tanpa `tag_id`, `v3/list` menjawab:

```json
{"code":-4,"message":"Tag is required"}
```

---

## 4. Bentuk respons

### 4.1 `v3/tag-list`

```json
{
  "code": 0,
  "data": [
    { "id": 1, "tag_name": "New Watch Faces", "faces": [ { "id": 1479, "name": "Sports wallpaper", "preview": "...", "size": 117222 } ] },
    { "id": 2, "tag_name": "Recommended", "faces": [] }
  ],
  "total": 7
}
```

Tujuh tag yang muncul: `1 New`, `2 Recommended`, `8 Activity`, `7 Classic`,
`6 Modern`, `3 Art`, `4 Funny`.

### 4.2 `v3/list`

```json
{
  "code": 0,
  "data": {
    "count": 184,
    "faces": [
      {
        "id": 1479,
        "name": "Sports wallpaper",
        "preview": "https://qn-hscdn2.moyoung.com/images/....png",
        "file": "https://qn-hscdn2.moyoung.com/files/....bin",
        "download": 866,
        "tpls": [1]
      }
    ]
  },
  "total": 184
}
```

Catatan: `size` tidak ada di `v3/list` (0 di klien). Ukuran sebenarnya bisa
dibaca dari `Content-Length` saat unduh, atau dari `v3/face-detail`.

### 4.3 `v4/list`

```json
{ "code": 0, "data": [ { "id": 1, "name": "...", "preview": "...", "file": "...", "size": 123 } ], "total": 100, "meta": {} }
```

`v4/tag-list` mengembalikan array tag di `data` seperti v3. Respons juga membawa
`meta` hasil pemetaan firmware di server, misalnya untuk jam SE1:

```json
{
  "code": 0,
  "data": [],
  "message": "ok",
  "meta": {
    "firmware": "8NM",
    "mcu": 339,
    "platform": "??",
    "model": "JL7012F6_QFN52",
    "source": "new"
  }
}
```

`meta.model` adalah nama chip/modul (di sini **JieLi JL7012F6, QFN52**).
`meta.source` menunjukkan katalog mana yang dipakai server untuk firmware itu
(`new` = endpoint JieLi). `data: []` berarti firmware dikenali tetapi tidak ada
tag/face di katalog v4 untuk firmware tersebut.

### 4.4 Sifli

```json
{ "code": 0, "faces": [ { "id": 1072, "name": "...", "preview": "...", "file": "https://qn-hscdn2.moyoung.com/files/....zip" } ], "total": 21 }
```

Perhatikan `faces` ada di level atas, bukan di `data`.

### 4.5 JieLi (`new/*`)

`new/tag-face-list` menerima parameter `api_ver` dan `func_ver` dari jam
(command `0xBA` sub 2), plus `tpls`, `fv`, `max_size`, `tested`.

Untuk SE1 (`fv=MOY-8NM4-2.0.1`) endpoint ini mengembalikan `data: []` untuk
semua kombinasi `api_ver` 0–4, `func_ver` 0–8, dan `tpls` 1–12 yang dicoba.
Itu karena nilainya salah tebak. Jam SE1 tidak menjawab `0xBA` sub 0, tetapi
menjawab `0xBA` sub 2 (`api_ver 53`, `func_ver 3`) dan `0xB4` sub 16 (tipe face
**78**, batas 1.5 MB). Dengan `tpls=78`, `v4/tag-list` dan `new/tag-face-list`
mengembalikan 8 tag (±345 face, file `type=new`). File v3 (`tpls=1`) diterima
jam (CRC cocok) tetapi tidak pernah muncul di jam.

Respons `new/face-detail` dan `new/face-list` memakai bentuk yang sama dengan
`v4` (`data.file`, `data.name`, `total`).

---

## 5. Soal `fv` (pemetaan firmware)

`fv` tidak harus tanggal. Server menerima dua bentuk:

| Nilai `fv` | Hasil v4 |
|---|---|
| `2023-01-01` | format valid, tetapi `{"code":-6,"message":"Firmware mapping not found"}` |
| `MOY-8NM4-2.0.1` | **dikenali**; `meta` berisi `firmware/model/mcu/source` |
| `MOY-8NM4` | format valid, `code:-6` (belum dipetakan) |
| `8NM4` | `{"code":-2,"message":"Firmware Version parameter error"}` |

Jadi aturan format tampaknya: string firmware lengkap dengan pemisah `-`
(minimal `PREFIX-PROJECT-VERSION`), bukan potongan kode proyek. `v3/*` menerima
tanggal maupun string firmware dan tidak memakai pemetaan.

`v4` tidak bisa ditebak tanpa jam fisik. App memakai `fv` dari karakteristik
**2A28** (Software Revision) bila ada, lalu jatuh ke `2023-01-01` untuk v3.
Nilai yang dipakai selalu ditampilkan di UI.

**Konsekuensi:** daftar face dari v3 belum tentu 100% cocok dengan jam. Filter
yang benar-benar mengikat adalah `tpls` (tipe face yang dilaporkan jam lewat
command `0x84` / `0xB4` sub 16), bukan `fv`.

`tpls` diambil dari byte-byte setelah 2 byte pertama respons `0x84`. Untuk
JieLi, `0xB4` sub 16 lebih akurat: 8 byte pertama berisi `displayWatchFace`
(LE4) dan `watchFaceMaxSize`/sisa storage (LE4), sisanya daftar tipe face
(1 byte per tipe). Nilai dari `0xB4` sub 16 selalu menimpa kolom tpls (SE1: `78`).
`0xB4` sub 16 dan `0xBA` sub 2 juga dikirim bila chip tidak terdeteksi, karena
SE1 tidak menjawab `0xBA` sub 0. Bila tidak ada tipe sama sekali, UI memakai `1`.
Katalog dimuat otomatis setelah semua query selesai; memuat lebih awal memakai
`tpls=1` dan jatuh ke v3 yang filenya tidak terbaca jam.

---

## 6. CORS dan proxy

Diuji dengan header `Origin`:

| Host | CORS |
|---|---|
| `api.moyoung.com` | tidak ada `Access-Control-Allow-Origin` (GET maupun OPTIONS) |
| `api-cdn.moyoung.com` | tidak ada |
| `qn-hscdn2.moyoung.com` gambar & `.bin` | `Access-Control-Allow-Origin: *` |
| `qn-hscdn2.moyoung.com` `.zip` (Sifli) | **tidak ada** header CORS |

Artinya: JSON katalog dan file `.zip` Sifli tidak bisa di-fetch langsung dari
browser. Gambar dan file `.bin` bisa. App mencoba fetch langsung; untuk `.zip`
app langsung memakai proxy bila proxy diisi, dan untuk request lain yang
diblokir app mencoba ulang lewat proxy.

Isi kolom **CORS proxy** di **Catalog settings** dengan salah satu di bawah ini.

### 6.1 Proxy Node (tanpa dependensi)

Versi siap pakai ada di **`proxy.mjs`**. Jalankan dari folder proyek:

```
node proxy.mjs
```

Lalu isi `http://localhost:8787` di **Catalog settings** (kolom ini sudah terisi
default; klik **Apply**). Cek proxy hidup dengan membuka
`http://localhost:8787/health`.

Kode lengkapnya juga disalin di bawah untuk referensi.

```js
import http from 'node:http';

const PORT = 8787;
const API = 'https://api.moyoung.com';
const ALLOWED = new Set(['api.moyoung.com', 'qn-hscdn2.moyoung.com', 'api-cdn.moyoung.com']);

http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Accept-Language');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  try {
    const here = new URL(req.url, 'http://localhost');
    const raw = here.searchParams.get('url');   // dipakai untuk file .zip
    let target;
    if (raw) {
      target = new URL(raw);
      if (!ALLOWED.has(target.host)) { res.writeHead(403); return res.end('host not allowed'); }
    } else {
      target = new URL(API + req.url);          // /faces/...
    }

    const headers = {};
    if (target.host !== 'qn-hscdn2.moyoung.com') {
      headers['Accept-Language'] = req.headers['accept-language'] || 'en';
    }
    const r = await fetch(target, { headers });
    const body = Buffer.from(await r.arrayBuffer());
    res.writeHead(r.status, {
      'Content-Type': r.headers.get('content-type') || 'application/octet-stream',
      'Content-Length': body.length
    });
    res.end(body);
  } catch (e) {
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end('proxy error: ' + e.message);
  }
}).listen(PORT, () => console.log('proxy http://localhost:' + PORT));
```

Proxy hanya meneruskan path `/faces/...` ke `api.moyoung.com`, dan `?url=`
untuk tiga host di atas. Jangan dipakai sebagai open proxy.

### 6.2 Cloudflare Worker

```js
export default {
  async fetch(req) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Accept-Language'
        }
      });
    }

    const raw = url.searchParams.get('url');
    let target;
    if (raw) {
      const u = new URL(raw);
      if (!['api.moyoung.com', 'qn-hscdn2.moyoung.com', 'api-cdn.moyoung.com'].includes(u.host)) {
        return new Response('host not allowed', { status: 403 });
      }
      target = u.toString();
    } else {
      target = 'https://api.moyoung.com' + url.pathname + url.search;
    }

    const r = await fetch(target, {
      headers: target.includes('qn-hscdn2')
        ? {}
        : { 'Accept-Language': req.headers.get('Accept-Language') || 'en' }
    });
    const out = new Response(r.body, r);
    out.headers.set('Access-Control-Allow-Origin', '*');
    return out;
  }
};
```

### 6.3 Snapshot untuk GitHub Pages (tanpa proxy)

Versi online memakai `catalog-snapshot.json`. `snapshot.mjs` menjalankan
`catalog.js` di Node dengan `fetch` perekam untuk tiap jam di `DEVICES`
(tag biasa + premium, semua halaman face, dan detail face bila daftar tidak
memuat `file`). Kuncinya `path?query` dengan parameter terurut, sama dengan URL
yang dibangun `request()`. Bila kolom proxy kosong, `request()` membaca kunci itu
dari snapshot, bukan dari API. Daftar v4 sudah memuat URL `file`, jadi SE1
hanya butuh 38 respons (19 tag, 484 face, sekitar 300 KB).

Workflow `.github/workflows/catalog-snapshot.yml` menjalankannya tiap hari dan
meng-commit file bila berubah.

---

## 7. Jalur pemasangan face di jam

Ditentukan dari `mcuPlatform` pada respons command `0xBA` sub 0
(`[0][firmwareType 3][platform][chipId][feature LE2]`).

| Platform | Chip | Jalur | Command |
|---|---|---|---|
| 2 | HAN / HsMcu | generic | **116 (0x74)** |
| 3 | RealTek | generic | **116** |
| 4 | Goodix | generic | **116** |
| 6 | JieLi | generic | **116** |
| 7 | Bluetrum | generic | **116** |
| 5 | Sifli | ZIP 4 file | **0xB4** lalu **0xB7** |
| 8 | Hisilicon | belum didukung | — |

### 7.1 Generic 116

1. `[116][ukuran file BE4]` dikirim ke FEE2.
2. Jam meminta chunk ke-`i` dengan payload 2 byte BE (index, bukan offset).
3. Kirim `file[i × chunk .. +chunk]` mentah ke **FEE6** (tanpa header frame),
   dipecah menjadi tulisan sebesar MTU.
4. Selesai: jam mengirim `[FF FF][CRC16 BE2]`.
5. Bandingkan dengan CRC lokal; balas 4 byte `00 00 00 00` (cocok) atau
   `FF FF FF FF` (tidak cocok) memakai command 116.
6. Setelah CRC cocok, aktifkan seperti aplikasi resmi (`tz7.sendDisplayWatchFace`):
   jam JieLi diberi ID face katalog `[0xB4][17][ID LE4]`, lalu
   `[0x19][jumlah tampilan bawaan + 1]` (SE1: `19 08`). Face unduhan tidak
   pernah masuk daftar `0x84`/`0xA6`. Slot `13` (`dawfu`) hanya dipakai bila
   jumlah tampilan bawaan tidak diketahui.
   Semua tulis FEE2 diantrikan; tulis paralel ditolak Chrome ("GATT operation
   already in progress"). Watchdog 25 dtk hanya berjalan saat menunggu jam,
   tidak saat chunk sedang dikirim.

CRC16: init `0xFEEA`, varian nibble-XOR (lihat `yj8`), output big-endian.

`chunk` diambil dari `0xBA` sub 1 bila jam menjawab (nilainya bisa besar — SE1 /
JL7012F6 menjawab `0x2800` = 10240 byte, dan jam menunggu sebanyak itu per
permintaan index sebelum meminta chunk berikutnya); jika tidak dijawab, dari
input UI (default 244).

### 7.2 JieLi 110

Dipakai **hanya untuk paket foto/AI** (header `UBG CODE` / `AI CODE:`), bukan
untuk face katalog. Alur sama dengan 116, tetapi polling index datang lewat
command **`0xF3` (-13)** dan balasan CRC memakai command 110.

Face katalog JieLi tetap memakai 116. Membuat paket 110 dari gambar butuh
encoder RGB565+RLE native (`libjl_bmp_convert.so`) yang belum direimplementasi.

### 7.3 Sifli

1. ZIP harus berisi **tepat 4 file**; urutkan dari yang terbesar.
2. `[0xB4][01][total LE4][04]`.
3. Per file: `[0xB7][00][03][ukuran LE4][nama file UTF-8][00]`.
4. Jam minta data: `[0xB7][01][offset LE4]`. Kirim **8192 byte** mulai offset itu
   (dipecah sesuai MTU). Offset adalah posisi byte absolut, bukan index chunk.
5. Saat file selesai, jam mengirim `[0xB7][02][crc…]` (CRC 2 byte little-endian,
   atau 4 byte dengan CRC big-endian di byte 2–3). Balas `[0xB7][03]` bila CRC
   cocok, `[0xB7][04]` bila tidak. `[0xB7][05]` dari jam = transfer dibatalkan.

Jalur ini belum diuji dengan jam fisik.

### 7.4 Query tambahan khusus JieLi

Bila `mcuPlatform` = 6, app mengirim dua query sebelum operasi face:

| Query | Respons | Isi |
|---|---|---|
| `0xBA` `[02]` | `0xBA` `[02][api_ver][func_ver]` | versi API dan bit fitur face |
| `0xB4` `[16]` | `0xB4` `[16][display LE4][maxSize LE4][tipe…]` | face aktif, sisa storage face, daftar tipe face |

`api_ver`/`func_ver` dikirim ke katalog `new/*`. `maxSize` dipakai sebagai
`max_size`. Daftar tipe face dari `0xB4` sub 16 menggantikan `tpls` dari `0x84`
karena lebih akurat untuk JieLi.

`0xB4` sub 18 mengembalikan daftar ID face yang pernah diunduh (LE4 per ID),
dipakai aplikasi asli untuk layar edit unduhan; app ini tidak memakainya karena
daftar terpasang sudah diambil dari `0xA6`.

---

## 8. Selisih antara spesifikasi dan kode SDK

| Spesifikasi | Kenyataan di SDK | Yang dipakai app |
|---|---|---|
| `0xB4` sub 6 = sisa storage | tidak ada handler sub 6 di `ce8`; storage memakai `0x5A` sub 8 / `0xB7` sub 6 | tetap mengirim `0xB4/6`; bila tidak dijawab, storage ditampilkan "tidak dilaporkan" dan upload tidak diblokir |
| Sifli: ZIP 4 file, "cmd 116 per file" | per file memakai **`0xB7` (-73)**; `0xB4` hanya untuk total | `0xB7` |
| JieLi upload = cmd 110 | 110 hanya untuk foto/AI; face katalog memakai `ue8` → **116** | 116 (auto), 110 tersedia manual |
| `0x84` dijawab cmd `0x29` | `0x84` dijawab **cmd `0x84`** (`ce8.G1`); cmd `0x29`/41 hanya untuk query index aktif (`ce8.e0`) | dua handler terpisah, sesuai SDK |
| `0x5A` [01] = daftar face terpasang | daftar face memakai **`0xA6`** (-90) payload `[01]`; respons `[01][count][id,tipe,size BE2]…`. `0x5A` (90) dipakai untuk storage sub 8 | app mengirim `0xA6`, tetap menerima `0x5A` sub 1 sebagai cadangan |
| `0x5A` = current index + daftar index | 2 byte pertama `0x84` = index aktif; byte sisanya = **tipe** face per index | ditampilkan sebagai `#index (tipe t)`, index mulai dari 1 |
| daftar face bawaan dari `0x84` | SE1 menjawab `0x84` kosong; aplikasi resmi mengambil jumlah & pratinjau dari `screens` di `assets/config.txt` | tabel `BUILTIN_FACES` di `app.js` (firmware `8NM`: 7 tampilan) |
| `0x29` = index aktif 1 byte | benar | benar |

---

## 9. Batasan

- SE1 (**JieLi JL7012F6**) sudah diuji di jam fisik: ganti tampilan bawaan dan
  pasang face katalog v4 (`tpls=78`) berhasil. Jam tidak menjawab `0xBA` sub 0,
  jadi byte platform tetap tidak diketahui.
- Tabel tampilan bawaan baru berisi firmware `8NM`. Firmware lain tanpa jawaban
  `0x84` belum punya daftar tampilan bawaan.
- Slot unduhan dianggap tanpa face AI (+1). Jam dengan face AI memakai +2.
- Web Bluetooth tidak bisa membaca/menyetel MTU. Ukuran tulisan BLE dibuat
  manual (default 244 byte, sama dengan aplikasi resmi; dengan 20 byte jam SE1
  membatalkan upload di tengah karena terlalu lambat). Bila muncul "Chunk failed",
  turunkan **BLE write** di UI.
- V1 (firmware lama): sinkronisasi waktu dan ganti face tetap jalan, tetapi
  upload file belum didukung (pembungkusan chunk V1 belum diverifikasi).
- Hisilicon belum diimplementasikan.
- `fv` fallback berarti katalog v3 bisa menampilkan face yang tidak cocok
  secara grafis. `tpls` tetap menjadi filter utama.
- Thumbnail memakai cache HTTP browser (CDN mengirim cache header); daftar
  tag/face di-cache di `localStorage` selama 6 jam.
- File `.zip` Sifli tidak punya header CORS, jadi unduhannya otomatis lewat
  proxy bila proxy diisi (file `.bin` tetap langsung dari CDN).
- File besar diunduh penuh sebelum dikirim ke jam (tidak ada streaming ke
  BLE). Setelah CRC cocok, app langsung mengaktifkan face lewat slot unduhan
  (lihat 7.1).

---

## 10. Menjalankan app

1. Buka `index.html` di Chrome/Edge desktop (atau Chrome Android).
   Jika Web Bluetooth tidak muncul dari `file://`, sajikan lewat localhost.
2. Klik **Connect**, pilih jam (nama biasanya berawalan `SW`).
3. Waktu dikirim otomatis; tombol **Sync time** untuk mengulang.
4. Kartu **Built-in faces** menampilkan tampilan #1…#N (dari `0x84`, atau dari
   tabel config resmi bila `0x84` kosong); klik pratinjaunya untuk memakai. Tombol
   **Use downloaded face** pindah ke slot unduhan.
5. Kartu **Watch face catalog** memuat tag + face. Bila muncul pesan CORS, jalankan
   `node proxy.mjs`, pastikan kolom **CORS proxy** berisi
   `http://localhost:8787`, lalu klik **Apply**.
6. **Manual file upload** menerima `.bin` (generic/JieLi) atau `.zip` (Sifli).
7. **Packet log** (terlipat) menampilkan hex TX/RX; tombol **Copy** untuk laporan.
   **Manual file upload** juga terlipat; progresnya tetap tampil saat terlipat.

Tidak ada data akun yang dikirim. Satu-satunya header tambahan adalah
`Accept-Language`, dan hanya endpoint `/faces/*` yang dipanggil.
