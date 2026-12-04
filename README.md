# MISI UMRAH — Permainan Pendidikan 3D

Permainan pengembaraan 3D berasaskan pelayar untuk **Pendidikan Islam Tingkatan 4 (KSSM)**.
Pelajar mengawal watak blok berpakaian ihram, meneroka Masjidil Haram, Mas'a (Safa–Marwah) dan Zon Miqat,
berinteraksi dengan objek dan NPC, serta menyelesaikan 6 misi pembelajaran umrah.

## Menjalankan

Fail statik sahaja — tiada PHP, pangkalan data atau log masuk. ES modules memerlukan pelayan web (bukan `file://`):

```bash
python3 -m http.server 8080
```

Kemudian buka <http://localhost:8080>. Untuk deploy, muat naik keseluruhan folder (kecuali `node_modules/`)
ke mana-mana hos statik (GitHub Pages, Netlify, Vercel, pelayan sekolah).

## Kawalan

| PC | Telefon / Tablet |
|---|---|
| WASD / anak panah — gerak, Shift — lari | Joystick (sentuh & seret di kiri), tolak penuh untuk lari |
| Seret tetikus — kamera, roda — zum | Seret di kanan — kamera |
| E — interaksi / teruskan, Space — lompat | Butang INTERAKSI / LOMPAT |
| M — misi, Esc — jeda | |

## Misi

1. **Pengenalan Umrah** — definisi, hukum, dalil, hikmah; terokai Hajar Aswad, Multazam, Hijr Ismail, Rukun Yamani, Maqam Ibrahim.
2. **Rukun Umrah** — susun tertib rukun, **simulasi tawaf 7 pusingan** (arah dikesan; Kaabah mesti di kiri), solat sunat tawaf, **simulasi sa'ie 7 kali**, tahallul.
3. **Wajib Umrah** — kelaskan Rukun / Wajib / Sunat, cabaran situasi (dam).
4. **Syarat & Miqat** — syarat wajib, padanan miqat makani, persediaan & niat ihram.
5. **Larangan Ihram** — susun Beg Jemaah (dibenarkan/dilarang), nasihati 3 jemaah.
6. **Cabaran Umrah Lengkap** — umrah penuh mengikut tertib + peperiksaan akhir → Sijil Duta Umrah.

Ganjaran: XP, 7 tahap, 13 lencana, statistik ketepatan, rekod masa tawaf/sa'ie. Kemajuan disimpan dalam LocalStorage.

## Untuk guru: menyemak kandungan

Semua kandungan pembelajaran (dialog, nota, kuiz, teka-teki) ada dalam **`js/data/content.js`**, dan susunan misi dalam
**`js/data/missions.js`**. Kandungan disusun mengikut mazhab Syafie; sila semak kesesuaiannya dengan buku teks dan
amalan sekolah sebelum digunakan. Susun atur dan jarak tempat dalam permainan dipermudahkan untuk tujuan pembelajaran.

## Struktur kod

```
index.html, css/style.css
js/main.js                 bootstrap
js/core/                   Game (gelung utama), Input, SaveSystem, Audio
js/world/                  World (persekitaran), Models (pembina model), Colliders
js/entities/               Player, CameraRig (kamera orang ketiga), NPC, BlockyCharacter
js/systems/                InteractionSystem, MissionSystem, ProgressSystem, Simulations (tawaf / sa'ie)
js/ui/                     UI (HUD, panel), Activities (dialog, kuiz, seret-lepas)
js/data/                   content.js, missions.js
assets/models/*.glb        model GLB (Kaabah, Maqam Ibrahim, menara, bukit)
vendor/three/              Three.js r170 (MIT)
tools/build-models.mjs     jana semula fail GLB: `npm install && npm run build:models`
```

## Prestasi

Kualiti grafik dipilih secara automatik (Rendah/Sederhana/Tinggi, boleh ditukar dalam Tetapan). Orang ramai
menggunakan *instancing*, bahagian watak digabungkan, bayang-bayang mengikut pemain, dan resolusi diturunkan secara
automatik jika FPS rendah.
