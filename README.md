---
title: Bart
emoji: 🏢
colorFrom: gray
colorTo: yellow
sdk: docker
pinned: false
license: apache-2.0
short_description: bart
---

# Brat API

API pembuat gambar PNG 500 × 500 piksel. Fork dari [zennn08/brat-api](https://github.com/zennn08/brat-api) dengan varian hijau dan hijau coret berdasarkan [Brat Generator](https://www.bratgenerator.com/).

## Endpoint

Panggil `GET /` dengan parameter berikut.

| Parameter | Nilai |
| --- | --- |
| `text` | Teks yang akan dirender. Gunakan URL encoding untuk spasi dan karakter khusus. Jika kosong, respons berisi informasi API dalam JSON. |
| `variant` | `white` (bawaan), `green`, atau `green-strike`. Nilai lain menghasilkan HTTP 400. |
| `background` | Warna latar CSS opsional yang menimpa warna bawaan varian. Enkode `#` sebagai `%23`. |
| `color` | Warna teks CSS opsional. |

```text
/?text=hello%20world
/?text=hello%20world&variant=green
/?text=hello%20world&variant=green-strike
/?text=hello%20world&variant=green&background=%23f0f0f0&color=%23000000
```

## Node.js

```bash
git clone https://github.com/lihh72/brat-api.git
cd brat-api
npm ci
npx playwright install chromium
npm start
```

API berjalan di `http://localhost:3000` secara bawaan. Atur `PORT` untuk menggunakan port lain.

## Cloudflare Workers

Gunakan Node.js 22.18+ dan akun Cloudflare dengan akses Browser Run. Binding `BROWSER` sudah didefinisikan di `cloudflare.config.ts`. Worker memakai Quick Actions untuk merender PNG dan mengikuti kuota Browser Run akun.

```bash
npm ci
npm run dev
```

Buka URL lokal yang dicetak oleh CLI dan tambahkan salah satu contoh kueri di atas. Pada permintaan gambar pertama, emulator mengunduh Chrome jika diperlukan.

```bash
npx cf auth login
npm run build
npm run deploy
```

Setelah deployment, gunakan URL Worker yang dicetak oleh CLI. Endpoint informasi Worker menampilkan platform `cloudflare-workers`. Statistik sistem dan penghitung upstream tersedia melalui server Node.js.

[Dokumentasi Cloudflare Browser Run](https://developers.cloudflare.com/browser-run/quick-actions/)
