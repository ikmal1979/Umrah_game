// =====================================================================
// Tetapan untuk guru (tidak perlu diubah jika tidak digunakan).
// =====================================================================

// Laporan keputusan pelajar ke Google Form (pilihan).
// Cara menyediakan (lihat README.md untuk langkah penuh):
//   1. Bina Google Form dengan soalan jawapan pendek: Nama, Kelas, Jantina, Misi Selesai,
//      Peperiksaan Akhir, Jumlah XP, Ketepatan, Ringkasan.
//   2. Pada Google Form: ⋮ → "Get pre-filled link" → isi contoh → "Get link" → salin pautan.
//   3. Salin nombor "entry.XXXXXXX" bagi setiap soalan ke dalam `fields` di bawah, dan
//      alamat borang (sehingga /viewform) ke dalam `formUrl`.
// Jika `formUrl` dibiarkan kosong, pelajar masih boleh MENYALIN laporan dan menghantarnya
// kepada guru melalui WhatsApp / Google Classroom.
export const REPORT = {
  formUrl: '', // contoh: 'https://docs.google.com/forms/d/e/1FAIpQLSxxxxxxxx/viewform'
  fields: {
    nama: '',      // contoh: 'entry.1111111111'
    kelas: '',
    jantina: '',
    misi: '',
    peperiksaan: '',
    xp: '',
    ketepatan: '',
    ringkasan: '',
  },
};

// Rakaman audio bacaan (pilihan). Letakkan fail MP3 rakaman ustaz/qari yang bertauliah di
// folder assets/audio/ dengan nama di bawah, kemudian tukar nilainya kepada true.
// (Audio tidak dijana oleh komputer kerana sebutan bahasa Arab mesti tepat.)
export const AUDIO = {
  niat: false,     // assets/audio/niat.mp3
  talbiah: false,  // assets/audio/talbiah.mp3
  istilam: false,  // assets/audio/istilam.mp3
  rabbana: false,  // assets/audio/rabbana.mp3
};
