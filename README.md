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
2. **Rukun Umrah** — susun tertib rukun, **simulasi tawaf 7 pusingan** (arah pergerakan dan arah badan dikesan; Kaabah mesti di kiri; pusingan yang melalui Hijr Ismail dibatalkan), solat sunat tawaf, **simulasi sa'ie 7 kali**, tahallul.
3. **Wajib Umrah** — kelaskan Rukun / Wajib / Sunat, cabaran situasi (dam), soalan Kak Salmah (haid, wuduk terbatal semasa tawaf, wuduk ketika sa'ie, sentuhan bukan mahram).
4. **Syarat & Miqat** — syarat wajib, padanan miqat makani, persediaan & niat ihram.
5. **Larangan Ihram** — susun Beg Jemaah (dibenarkan/dilarang), nasihati 3 jemaah.
6. **Cabaran Umrah Lengkap** — umrah penuh mengikut tertib + peperiksaan akhir → Sijil Duta Umrah.

Ganjaran: XP, 7 tahap, 13 lencana, statistik ketepatan, rekod masa tawaf/sa'ie. Kemajuan disimpan dalam LocalStorage.

**Watak lelaki / perempuan.** Pelajar memilih watak semasa mula bermain (boleh ditukar di Tetapan → Tukar Profil).
Watak lelaki memakai ihram dua helai, melakukan idtiba' (semasa tawaf dan sa'ie) dan ramal. Watak perempuan memakai
pakaian biasa yang menutup aurat. Dia tidak melakukan idtiba' atau ramal, berjalan biasa di zon lampu hijau, dan
bertahallul dengan menggunting rambut sekadar hujung jari.

## Untuk guru: menyemak kandungan

Semua kandungan pembelajaran (dialog, nota, kuiz, teka-teki) ada dalam **`js/data/content.js`**, dan susunan misi dalam
**`js/data/missions.js`**. Kandungan disusun mengikut mazhab Syafie; sila semak kesesuaiannya dengan buku teks dan
amalan sekolah sebelum digunakan. Susun atur dan jarak tempat dalam permainan dipermudahkan untuk tujuan pembelajaran.
Senarai rujukan dipaparkan dalam permainan (menu **📚 Rujukan**) dan boleh diubah dalam `RUJUKAN` di hujung `content.js`.

Aktiviti yang berbeza untuk pelajar perempuan ditulis sebagai versi `_p`. Contohnya, `act_tahallul_p` digunakan
secara automatik menggantikan `act_tahallul` bagi watak perempuan.

## Untuk guru: menerima keputusan pelajar (Google Form)

Markah disimpan dalam pelayar pelajar sahaja. Pelajar boleh menghantarnya kepada guru melalui
**Kemajuan → 📤 Laporan untuk Guru** (atau butang yang sama pada sijil):

- **Tanpa sebarang tetapan:** pelajar tekan **Salin**, kemudian tampal laporan dalam WhatsApp atau Google Classroom.
- **Dengan Google Form:** keputusan diisi terus ke dalam borang, dan jawapan terkumpul dalam Google Sheet.
  1. Bina Google Form dengan 8 soalan *jawapan pendek*: Nama, Kelas, Jantina, Misi Selesai, Peperiksaan Akhir,
     Jumlah XP, Ketepatan, Ringkasan.
  2. Klik **⋮ → Get pre-filled link**, isi apa-apa jawapan contoh, kemudian klik **Get link** dan salin pautan itu.
  3. Dalam pautan itu, setiap soalan ditulis sebagai `entry.123456789=...`. Salin setiap nombor `entry.…` ke
     `REPORT.fields` dalam **`js/data/config.js`**. Salin juga alamat borang (sehingga `/viewform`) ke `REPORT.formUrl`.
  4. Push semula ke GitHub. Butang **📤 Hantar ke Google Form** akan muncul. Pelajar cuma perlu tekan **Submit**.
  5. Dalam Google Form, tab **Responses → Link to Sheets** untuk melihat semua keputusan dalam satu jadual.

## Untuk guru: audio bacaan (pilihan)

Tulisan rumi dan maksud sudah dipaparkan untuk niat, talbiah, istilam dan doa Rabbana atina. Audio bacaan tidak dijana
oleh komputer, kerana sebutan bahasa Arab mesti tepat. Untuk menambahnya:

1. Rakam bacaan oleh ustaz atau qari yang bertauliah.
2. Simpan fail dalam `assets/audio/` sebagai `niat.mp3`, `talbiah.mp3`, `istilam.mp3` dan `rabbana.mp3`.
3. Dalam `AUDIO` di `js/data/config.js`, tukar fail yang berkenaan kepada `true`.

Butang **🔊 Dengar bacaan** akan muncul secara automatik.

## Struktur kod

```
index.html, css/style.css
js/main.js                 bootstrap
js/core/                   Game (gelung utama), Input, SaveSystem, Audio
js/world/                  World (persekitaran), Models (pembina model), Colliders
js/entities/               Player, CameraRig (kamera orang ketiga), NPC, BlockyCharacter
js/systems/                InteractionSystem, MissionSystem, ProgressSystem, Simulations (tawaf / sa'ie)
js/ui/                     UI (HUD, panel), Activities (dialog, kuiz, seret-lepas)
js/data/                   content.js, missions.js, config.js (Google Form & audio)
assets/models/*.glb        model GLB (Kaabah, Maqam Ibrahim, menara, bukit)
vendor/three/              Three.js r170 (MIT)
tools/build-models.mjs     jana semula fail GLB: `npm install && npm run build:models`
```

## Prestasi

Kualiti grafik dipilih secara automatik (Rendah/Sederhana/Tinggi, boleh ditukar dalam Tetapan). Orang ramai
menggunakan *instancing*, bahagian watak digabungkan, bayang-bayang mengikut pemain, dan resolusi diturunkan secara
automatik jika FPS rendah.
