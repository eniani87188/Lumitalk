# LumiTalk PC Starter

Starter desktop Windows 10/11 dengan Electron + React. Media real-time memakai LiveKit.

## Prasyarat
- Windows 10/11 64-bit
- Node.js LTS (20/22) dan npm
- Proyek LiveKit Cloud atau server LiveKit sendiri

## Setup API
```powershell
cd server
npm install
Copy-Item .env.example .env
```
Isi `server/.env` dengan `LIVEKIT_API_KEY` dan `LIVEKIT_API_SECRET` dari LiveKit. Secret hanya boleh berada di server, jangan masukkan ke aplikasi desktop. Jalankan `npm run dev`.

## Setup desktop
Di terminal baru, dari folder root:
```powershell
npm install
Copy-Item .env.example .env
```
Isi `.env`: `VITE_LIVEKIT_URL` (URL WSS LiveKit) dan `VITE_API_URL` (URL API). Untuk uji lokal API gunakan `http://localhost:8787`.
Jalankan `npm run dev`.

## Membuat installer EXE
```powershell
npm run dist:win
```
Installer ada di `release/LumiTalk-Setup-0.1.0.exe`.

## Catatan MVP
- Voice/video/screen share memakai komponen LiveKit VideoConference.
- API room saat ini menyimpan room di memori, jadi room hilang saat server restart.
- Belum ada sistem akun sungguhan, panel chat teks, database permanen, daftar anggota real-time, moderasi atau penghitungan peserta.
- 50 orang adalah target desain, bukan jaminan kapasitas. Uji beban dan atur server, bandwidth, serta kualitas video.
- Untuk teman dari jaringan berbeda, deploy API dan LiveKit ke internet; localhost hanya untuk pengujian di PC sendiri.
- Sebelum rilis publik, tambahkan autentikasi, database, validasi, rate limit, blokir/lapor, moderasi, kebijakan privasi dan penghapusan akun.
- Gunakan HTTPS/WSS dan jangan pernah membagikan LiveKit API secret.
