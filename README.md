# ADVAN SW — Sync & Watchface

Web untuk jam tangan ADVAN SW lewat Web Bluetooth, tanpa aplikasi resmi:

- sinkronisasi waktu otomatis setelah connect,
- ganti tampilan bawaan jam,
- pasang watchface dari katalog resmi (biasa + premium) atau dari file `.bin`/`.zip`.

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
3. Biarkan proxy tetap berjalan selama memakai katalog. Kolom **Proxy CORS** di
   Pengaturan katalog harus berisi `http://localhost:8787`.

Proxy diperlukan karena server katalog tidak mengirim header CORS. Web Bluetooth
tidak jalan dari `file://`, jadi halaman harus dibuka lewat localhost.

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
| `serve.mjs` | server statis (port 8000) |
| `CATATAN_API.md` | endpoint katalog, parameter, alur upload |
| `FINDINGS-CRP-BLE-PROTOCOL.md` | protokol BLE hasil reverse engineering aplikasi resmi |

## Bila ada masalah

- **"Proxy CORS tidak bisa dihubungi"**: jalankan `node proxy.mjs`.
- **Katalog memakai `mode v3` atau face tidak muncul di jam**: tunggu katalog
  dimuat otomatis setelah connect. Teks di samping pilihan Tag harus
  `mode v4 · fv MOY-8NM4-2.0.1 · tpls 78`.
- **"Chunk gagal" saat upload**: turunkan **tulis BLE** di kartu Upload (244 →
  180 → 120).
- Klik **Salin** di panel Log paket untuk menyimpan log TX/RX saat melapor
  masalah.
