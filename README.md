# ADVAN SW — Sync & Watchface

Web untuk jam tangan ADVAN SW lewat Web Bluetooth, tanpa aplikasi resmi:

- sinkronisasi waktu otomatis setelah connect,
- ganti tampilan bawaan jam,
- pasang watchface dari katalog resmi (biasa + premium) atau dari file `.bin`/`.zip`.
- pasang ulang face katalog yang pernah dipasang (daftar **Recently installed**, tersimpan di
  browser). Jam SE1 hanya punya 1 slot unduhan, jadi face baru selalu menimpa yang lama.

Tidak ada akun atau data pribadi yang dikirim. Katalog hanya memanggil endpoint
`/faces/*` milik server watchface.

## Menjalankan

Butuh Node.js dan Chrome/Edge (desktop atau Android) dengan Bluetooth aktif.

```powershell
node proxy.mjs
```

```powershell
node serve.mjs
```

1. Buka `http://localhost:8000/index.html`.
2. Klik **Connect**, lalu pilih jam ADVAN SW dari daftar perangkat Bluetooth.
3. Biarkan proxy tetap berjalan selama memakai katalog. Kolom **CORS proxy** di
   **Catalog settings** harus berisi `http://localhost:8787`.

Proxy diperlukan karena server katalog tidak mengirim header CORS. Web Bluetooth
tidak jalan dari `file://`, jadi halaman harus dibuka lewat localhost.

## Hosting di GitHub Pages

Di versi online tidak ada proxy, jadi katalog dibaca dari `catalog-snapshot.json`:
rekaman respons API katalog untuk jam yang ada di daftar `DEVICES` pada
`snapshot.mjs` (sekarang hanya SE1). File face dan gambar tetap diunduh langsung
dari CDN.

- GitHub Actions (`.github/workflows/catalog-snapshot.yml`) memperbarui snapshot
  tiap hari pukul 03.00 WIB dan meng-commit-nya bila ada perubahan. Bisa juga
  dijalankan manual dari tab **Actions** → **Catalog snapshot** → **Run workflow**.
- Perbarui manual dari komputer: `node snapshot.mjs`, lalu commit file-nya.
- Jam lain: tambahkan nilainya ke `DEVICES` (fv dari 2A28, tpls dan batas ukuran
  dari log `0xB4/16`, api_ver/func_ver dari `0xBA/2`).
- Kolom **CORS proxy** dibiarkan kosong. Bila diisi, web memakai proxy itu (live).

Saat dibuka dari localhost, web tetap memakai `http://localhost:8787` (live).

## Jam yang sudah diuji

| Jam | Firmware | Chip | Hasil |
|---|---|---|---|
| ADVAN SE1 | `MOY-8NM4-2.0.1` | JieLi JL7012F6 | ganti tampilan bawaan, pasang face katalog: berhasil |

Jam lain dengan protokol MOYOUNG-V2 kemungkinan jalan, tetapi daftar tampilan
bawaan untuk jam yang tidak menjawab `0x84` baru tersedia untuk firmware `8NM`
(tabel `BUILTIN_FACES` di `app.js`).

## File

| File | Isi |
|---|---|
| `index.html` | halaman dan gaya |
| `app.js` | koneksi BLE, sinkronisasi waktu, tampilan bawaan, upload |
| `catalog.js` | klien katalog watchface |
| `proxy.mjs` | proxy CORS kecil untuk katalog (port 8787) |
| `snapshot.mjs` | rekam katalog ke `catalog-snapshot.json` untuk versi online |
| `catalog-snapshot.json` | katalog offline untuk GitHub Pages (diperbarui GitHub Actions) |
| `serve.mjs` | server statis (port 8000) |
| `CATATAN_API.md` | endpoint katalog, parameter, alur upload |
| `FINDINGS-CRP-BLE-PROTOCOL.md` | protokol BLE hasil reverse engineering aplikasi resmi |

## Bila ada masalah

- **"Cannot reach the CORS proxy"**: jalankan `node proxy.mjs`. Di GitHub Pages,
  kosongkan kolom **CORS proxy** lalu klik **Apply** agar katalog offline dipakai.
- **"This watch is not in the offline catalog"**: jam belum ada di `DEVICES`
  pada `snapshot.mjs`.
- **Katalog memakai `mode v3` atau face tidak muncul di jam**: tunggu katalog
  dimuat otomatis setelah terhubung. Teks di bawah judul **Watch face catalog** harus
  `mode v4 · fv MOY-8NM4-2.0.1 · tpls 78`.
- **"Chunk failed" saat upload**: buka **Manual file upload**, turunkan **BLE write** (244 →
  180 → 120).
- Buka **Packet log** (terlipat di bawah) lalu klik **Copy** untuk menyimpan log
  TX/RX saat melapor masalah.
