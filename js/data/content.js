// =====================================================================
// MISI UMRAH — Kandungan Pendidikan (Pendidikan Islam Tingkatan 4 KSSM)
// Rujukan: Mazhab Syafie, seperti yang diamalkan di Malaysia.
// Semua aktiviti didefinisikan sebagai data supaya guru mudah menyemak
// dan mengemas kini kandungan tanpa menyentuh kod permainan.
// =====================================================================

export const ARABIC = {
  baqarah196: 'وَأَتِمُّوا الْحَجَّ وَالْعُمْرَةَ لِلَّهِ',
  baqarah158: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ',
  baqarah125: 'وَاتَّخِذُوا مِن مَّقَامِ إِبْرَاهِيمَ مُصَلًّى',
  hadisUmrah: 'الْعُمْرَةُ إِلَى الْعُمْرَةِ كَفَّارَةٌ لِمَا بَيْنَهُمَا',
  niat: 'نَوَيْتُ الْعُمْرَةَ وَأَحْرَمْتُ بِهَا لِلَّهِ تَعَالَى',
  talbiah: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
  istilam: 'بِسْمِ اللهِ وَاللهُ أَكْبَرُ',
  rabbana: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
  baqarah127: 'وَإِذْ يَرْفَعُ إِبْرَاهِيمُ الْقَوَاعِدَ مِنَ الْبَيْتِ وَإِسْمَاعِيلُ',
};

// Tulisan rumi untuk bacaan amalan (niat, talbiah, zikir dan doa).
// Rumi sengaja TIDAK diletakkan bagi ayat al-Quran yang dipaparkan sebagai dalil.
export const RUMI = {
  niat: 'Nawaitul \'umrata wa ahramtu biha lillahi ta\'ala.',
  talbiah: 'Labbaikallahumma labbaik, labbaika la syarika laka labbaik, innal hamda wan ni\'mata laka wal mulk, la syarika lak.',
  istilam: 'Bismillahi wallahu akbar.',
  rabbana: 'Rabbana atina fid-dunya hasanah, wa fil-akhirati hasanah, wa qina \'azaban-nar.',
};
export const TALBIAH_RUMI = RUMI.talbiah;

// Makna ringkas bagi bacaan amalan.
export const MAKNA = {
  niat: 'Sahaja aku berniat umrah dan berihram dengannya kerana Allah Taala.',
  talbiah: 'Hamba-Mu datang menyahut panggilan-Mu, ya Allah. Tiada sekutu bagi-Mu. Sesungguhnya segala puji, nikmat dan kerajaan adalah milik-Mu. Tiada sekutu bagi-Mu.',
  istilam: 'Dengan nama Allah, dan Allah Maha Besar.',
  rabbana: 'Wahai Tuhan kami, berikanlah kami kebaikan di dunia dan kebaikan di akhirat, dan peliharalah kami daripada azab neraka.',
};

// ---------------------------------------------------------------------
// Activities. Types: dialogue | info | quiz | order | categorize | match | choice | sequence
// ---------------------------------------------------------------------
export const ACTIVITIES = {
  // ============================ MISI 1 ===============================
  dlg_intro: {
    type: 'dialogue', speaker: 'Ustaz Amin', role: 'Pembimbing Umrah', avatar: 'ustaz',
    lines: [
      { text: 'Assalamualaikum dan selamat datang, wahai tetamu Allah! Saya Ustaz Amin, pembimbing anda dalam MISI UMRAH.' },
      { text: 'Dari segi bahasa, umrah bermaksud "ziarah" atau berkunjung.' },
      { text: 'Dari segi syarak, umrah ialah berkunjung ke Baitullah (Kaabah) untuk melakukan ibadah tertentu — iaitu niat ihram, tawaf, sa\'ie dan bercukur atau bergunting — dengan syarat-syarat tertentu.' },
      { text: 'Menurut pendapat muktamad mazhab Syafie, hukum umrah adalah WAJIB sekali seumur hidup bagi orang Islam yang berkemampuan. Allah SWT berfirman:', arabic: 'baqarah196', translation: '"Dan sempurnakanlah ibadah haji dan umrah kerana Allah." (Surah al-Baqarah, 2:196)' },
      { text: 'Semak kefahaman: Apakah hukum umrah menurut mazhab Syafie?', choices: [
        { text: 'Wajib sekali seumur hidup bagi yang berkemampuan', correct: true, reply: 'Tepat sekali! Jika dilakukan lebih daripada sekali, umrah seterusnya adalah sunat.' },
        { text: 'Sunat muakkad sahaja', correct: false, reply: 'Itu pendapat sebahagian mazhab lain. Dalam mazhab Syafie, umrah adalah wajib sekali seumur hidup bagi yang mampu.' },
        { text: 'Wajib setiap tahun', correct: false, reply: 'Tidak. Umrah hanya wajib SEKALI seumur hidup bagi yang mampu.' },
      ] },
      { text: 'Bagus! Mari baca Papan Info "Definisi & Hukum" di sebelah sana. Tekan peta (ikon di penjuru) jika anda sesat.' },
    ],
  },

  act_definisi: {
    type: 'sequence', steps: [
      { type: 'info', title: 'Definisi & Hukum Umrah', icon: '📜', sections: [
        { h: 'Definisi', p: '<b>Bahasa:</b> Ziarah (berkunjung).<br><b>Syarak:</b> Berkunjung ke Baitullah untuk melakukan ibadah tertentu (niat ihram, tawaf, sa\'ie, bercukur/bergunting) dengan syarat-syarat tertentu.' },
        { h: 'Hukum', p: 'Wajib <b>sekali seumur hidup</b> bagi orang Islam yang berkemampuan (mazhab Syafie). Umrah yang berikutnya hukumnya sunat.' },
        { h: 'Dalil', arabic: 'baqarah196', p: '"Dan sempurnakanlah ibadah haji dan umrah kerana Allah." (al-Baqarah, 2:196)' },
        { h: 'Masa (Miqat Zamani)', p: 'Umrah boleh dilakukan <b>sepanjang tahun</b>. Berbeza dengan haji yang hanya pada bulan-bulan haji dan mempunyai wukuf di Arafah.' },
      ] },
      { type: 'quiz', title: 'Kuiz Pantas: Definisi & Hukum', passPct: 60, questions: [
        { q: 'Apakah maksud umrah dari segi bahasa?', options: ['Ziarah / berkunjung', 'Berpuasa', 'Berkorban', 'Berhijrah'], answer: 0, explain: 'Umrah dari segi bahasa bermaksud ziarah atau berkunjung.' },
        { q: 'Dalil kewajipan umrah terdapat dalam surah...', options: ['al-Baqarah, ayat 196', 'al-Fatihah, ayat 5', 'al-Ikhlas, ayat 1', 'Yasin, ayat 1'], answer: 0, explain: 'Surah al-Baqarah ayat 196: "Dan sempurnakanlah ibadah haji dan umrah kerana Allah."' },
        { q: 'Bilakah umrah boleh dilakukan?', options: ['Sepanjang tahun', 'Hanya bulan Zulhijjah', 'Hanya bulan Ramadan', 'Hanya hari Jumaat'], answer: 0, explain: 'Miqat zamani umrah ialah sepanjang tahun.' },
      ] },
    ],
  },

  info_hajar: { type: 'info', title: 'Hajar Aswad', icon: '⬛', sections: [
    { p: 'Batu hitam yang terletak di penjuru Kaabah yang menghala ke arah timur (sebahagian sumber menyebutnya penjuru tenggara). Setiap pusingan tawaf <b>bermula dan berakhir</b> di garisan Hajar Aswad.' },
    { h: 'Amalan sunat', p: 'Istilam — menyentuh atau mengucup Hajar Aswad jika mampu tanpa menyakiti orang lain. Jika tidak mampu, memadai berisyarat dengan tangan sambil bertakbir:', arabic: 'istilam' },
  ] },
  info_multazam: { type: 'info', title: 'Multazam & Pintu Kaabah', icon: '🚪', sections: [
    { p: 'Multazam ialah bahagian dinding Kaabah di antara <b>Hajar Aswad dan pintu Kaabah</b>.' },
    { p: 'Ia antara tempat yang mustajab untuk berdoa. Jemaah digalakkan berdoa dengan khusyuk tanpa berasak-asak sehingga menyakiti orang lain.' },
  ] },
  info_hijr: { type: 'info', title: 'Hijr Ismail', icon: '◗', sections: [
    { p: 'Kawasan separuh bulatan yang berdinding rendah di sisi Kaabah (sebelah utara). Sebahagian kawasannya adalah <b>sebahagian daripada Kaabah</b>.' },
    { h: 'Hukum berkaitan tawaf', p: 'Tawaf mesti dilakukan <b>di luar Hijr Ismail</b>. Jika seseorang tawaf melalui dalam Hijr Ismail, pusingan itu tidak sah kerana dia tidak mengelilingi keseluruhan Kaabah. Dia perlu kembali ke garisan Hajar Aswad dan mengulang pusingan tersebut.' },
  ] },
  info_yamani: { type: 'info', title: 'Rukun Yamani', icon: '◢', sections: [
    { p: 'Penjuru Kaabah yang menghala ke arah negeri Yaman. Sunat menyentuhnya dengan tangan semasa tawaf jika mampu.' },
    { h: 'Doa sunat antara Rukun Yamani dan Hajar Aswad', arabic: 'rabbana', p: '"Wahai Tuhan kami, berikanlah kami kebaikan di dunia dan kebaikan di akhirat, dan peliharalah kami daripada azab neraka." (al-Baqarah, 2:201)' },
  ] },
  info_maqam: { type: 'info', title: 'Maqam Ibrahim', icon: '🔶', sections: [
    { p: 'Batu tempat Nabi Ibrahim a.s. berdiri semasa meninggikan binaan Kaabah. Padanya terdapat kesan tapak kaki baginda.' },
    { h: 'Amalan', arabic: 'baqarah125', p: '"Dan jadikanlah Maqam Ibrahim itu tempat solat." (al-Baqarah, 2:125). Selepas tawaf, sunat menunaikan <b>solat sunat tawaf dua rakaat</b> di belakang Maqam Ibrahim jika mampu.' },
  ] },

  act_kenali_kaabah: {
    type: 'sequence', steps: [
      { type: 'info', title: 'Kaabah — Baitullah', icon: '🕋', sections: [
        { p: 'Kaabah ialah Baitullah (Rumah Allah) dan <b>kiblat</b> umat Islam di seluruh dunia. Atas perintah Allah SWT, Nabi Ibrahim a.s. bersama anaknya Nabi Ismail a.s. <b>meninggikan asas (binaan) Kaabah</b>.' },
        { arabic: 'baqarah127', p: '"Dan (ingatlah) ketika Nabi Ibrahim bersama Nabi Ismail meninggikan asas-asas Baitullah (Kaabah) itu." (al-Baqarah, 2:127)' },
        { p: 'Kaabah diselubungi kain hitam yang dipanggil <b>kiswah</b> dengan jalur bersulam emas. Tawaf dilakukan dengan mengelilingi Kaabah sebanyak tujuh kali.' },
      ] },
      { type: 'match', title: 'Cabaran: Kenali Kaabah', instructions: 'Seret setiap nama ke penerangan yang betul. (Atau ketik nama, kemudian ketik kotak.)', pairs: [
        { left: 'Tempat bermula dan berakhir setiap pusingan tawaf', right: 'Hajar Aswad' },
        { left: 'Dinding antara Hajar Aswad dan pintu Kaabah; tempat mustajab berdoa', right: 'Multazam' },
        { left: 'Kawasan separuh bulatan; tawaf mesti di luarnya', right: 'Hijr Ismail' },
        { left: 'Penjuru menghala ke Yaman; sunat disentuh ketika tawaf', right: 'Rukun Yamani' },
        { left: 'Batu tempat Nabi Ibrahim a.s. berdiri; solat sunat tawaf di belakangnya', right: 'Maqam Ibrahim' },
      ], explain: 'Mengenali kawasan sekitar Kaabah membantu kita melaksanakan tawaf dengan betul dan tertib.' },
    ],
  },

  quiz_m1: {
    type: 'sequence', steps: [
      { type: 'info', title: 'Hikmah Ibadah Umrah', icon: '✨', sections: [
        { h: 'Menghapuskan dosa', arabic: 'hadisUmrah', p: '"Umrah ke umrah berikutnya menghapuskan dosa-dosa (kecil) antara keduanya." (Riwayat al-Bukhari dan Muslim)' },
        { list: [
          'Menyucikan jiwa dan meningkatkan ketakwaan kepada Allah SWT.',
          'Mengeratkan ukhuwah sesama Muslim dari seluruh dunia.',
          'Mengingati sejarah pengorbanan Nabi Ibrahim a.s., Siti Hajar dan Nabi Ismail a.s.',
          'Melatih kesabaran, disiplin dan ketaatan.',
          'Menunjukkan persamaan taraf manusia di sisi Allah — semua memakai pakaian ihram yang sama.',
        ] },
      ] },
      { type: 'quiz', title: 'Kuiz Misi 1: Pengenalan Umrah', passPct: 60, questions: [
        { q: 'Apakah hukum umrah bagi orang Islam yang berkemampuan menurut mazhab Syafie?', options: ['Wajib sekali seumur hidup', 'Sunat', 'Harus', 'Wajib setiap tahun'], answer: 0, explain: 'Umrah wajib sekali seumur hidup bagi yang mampu; selebihnya sunat.' },
        { q: 'Pakaian ihram yang sama dipakai oleh semua jemaah menunjukkan hikmah...', options: ['Persamaan taraf manusia di sisi Allah', 'Kekayaan jemaah', 'Fesyen terkini', 'Jemaah dari negara yang sama'], answer: 0, explain: 'Ihram menghapuskan perbezaan pangkat dan kekayaan. Yang membezakan hanyalah takwa.' },
        { q: 'Siapakah yang bersama Nabi Ibrahim a.s. meninggikan asas Kaabah?', options: ['Nabi Ismail a.s.', 'Nabi Musa a.s.', 'Nabi Isa a.s.', 'Nabi Nuh a.s.'], answer: 0, explain: 'Nabi Ibrahim a.s. bersama anaknya Nabi Ismail a.s. meninggikan asas Kaabah (al-Baqarah, 2:127).' },
        { q: 'Di manakah setiap pusingan tawaf bermula?', options: ['Garisan Hajar Aswad', 'Pintu Kaabah', 'Rukun Yamani', 'Maqam Ibrahim'], answer: 0, explain: 'Tawaf bermula dan berakhir di garisan Hajar Aswad.' },
        { q: 'Hadis "Umrah ke umrah berikutnya..." menerangkan hikmah umrah iaitu...', options: ['Menghapuskan dosa antara keduanya', 'Menambah harta', 'Menjadi terkenal', 'Mendapat cuti'], answer: 0, explain: 'Riwayat al-Bukhari dan Muslim: umrah ke umrah berikutnya menghapuskan dosa antara keduanya.' },
      ] },
    ],
  },

  // ============================ MISI 2 ===============================
  dlg_rukun: {
    type: 'dialogue', speaker: 'Ustaz Hakim', role: 'Mutawwif', avatar: 'ustaz2',
    lines: [
      { text: 'Assalamualaikum! Saya Ustaz Hakim, mutawwif di Masjidil Haram. Hari ini kita belajar RUKUN UMRAH.' },
      { text: 'Rukun ialah perkara yang MESTI dilakukan. Jika ditinggalkan, umrah TIDAK SAH dan tidak boleh diganti dengan dam.' },
      { text: 'Rukun umrah ada LIMA: (1) Niat ihram, (2) Tawaf, (3) Sa\'ie, (4) Bercukur atau bergunting, dan (5) Tertib — iaitu melakukannya mengikut susunan.' },
      { text: 'Tawaf: mengelilingi Kaabah 7 kali, bermula dan berakhir di Hajar Aswad, dengan Kaabah di sebelah KIRI. Mesti suci daripada hadas dan najis serta menutup aurat.' },
      { text: 'Sa\'ie: berjalan antara bukit Safa dan Marwah 7 kali, bermula di Safa dan berakhir di Marwah, selepas tawaf yang sah.' },
      { text: 'Semak kefahaman: Jika seseorang tidak melakukan sa\'ie, apakah hukum umrahnya?', choices: [
        { text: 'Umrahnya tidak sah', correct: true, reply: 'Betul! Sa\'ie adalah rukun. Rukun tidak boleh diganti dengan dam.' },
        { text: 'Sah tetapi perlu bayar dam', correct: false, reply: 'Tidak. Dam hanya untuk meninggalkan perkara WAJIB. Sa\'ie ialah RUKUN, jadi umrahnya tidak sah.' },
        { text: 'Sah tanpa apa-apa', correct: false, reply: 'Tidak. Sa\'ie ialah rukun umrah — meninggalkannya menyebabkan umrah tidak sah.' },
      ] },
      { text: 'Sekarang, susun rukun umrah di papan "Tertib Rukun Umrah" di sebelah saya.' },
    ],
  },

  act_order_rukun: {
    type: 'order', title: 'Tertib Rukun Umrah', instructions: 'Susun empat amalan rukun umrah mengikut tertib yang betul. (Tertib itu sendiri ialah rukun yang kelima!)',
    items: ['Niat ihram', 'Tawaf', 'Sa\'ie', 'Bercukur atau bergunting'],
    explain: 'Tertib (mengikut susunan) adalah rukun kelima. Niat ihram → Tawaf → Sa\'ie → Bercukur/bergunting.',
  },

  tawaf_brief: { type: 'info', title: 'Simulasi Tawaf', icon: '🔄', sections: [
    { h: 'Syarat-syarat tawaf', list: [
      'Suci daripada hadas kecil, hadas besar dan najis.',
      'Menutup aurat.',
      'Menjadikan Kaabah di sebelah <b>kiri</b> (arah lawan jam).',
      'Bermula di garisan Hajar Aswad dengan <b>badan selari dengan Hajar Aswad</b>, dan berakhir di garisan yang sama.',
      'Badan tidak menghadap atau membelakangi Kaabah ketika bergerak.',
      'Cukup tujuh pusingan dengan yakin.',
      'Di dalam Masjidil Haram, dengan <b>seluruh badan di luar Kaabah</b>: di luar <b>Hijr Ismail</b> dan di luar <b>Syazarwan</b> (tapak binaan di kaki dinding Kaabah).',
      'Tidak memalingkan tawaf kepada tujuan lain (contohnya semata-mata mengejar atau mencari seseorang).',
    ] },
    { h: 'Sunat bagi lelaki', p: '<b>Idtiba\'</b> — membuka bahu kanan (kain rida\' diletak di bawah ketiak kanan) semasa tawaf dan sa\'ie. <b>Ramal</b> — berlari-lari anak pada tiga pusingan pertama. (Tekan <b>Shift</b> / tolak joystick sepenuhnya untuk berlari.)' },
    { h: 'Bagi wanita', p: 'Wanita <b>tidak</b> disunatkan idtiba\' dan ramal. Wanita berjalan seperti biasa dengan tenang dan menjaga aurat.' },
    { h: 'Dalam simulasi', p: 'Jika anda masuk ke dalam Hijr Ismail, pusingan itu <b>tidak sah</b> dan perlu diulang dari Hajar Aswad.' },
    { h: 'Misi', p: 'Lakukan <b>7 pusingan</b> mengelilingi Kaabah. Kaunter pusingan dipaparkan di skrin.' },
  ] },

  saie_brief: { type: 'info', title: 'Simulasi Sa\'ie', icon: '⛰️', sections: [
    { arabic: 'baqarah158', p: '"Sesungguhnya Safa dan Marwah adalah sebahagian daripada syiar agama Allah." (al-Baqarah, 2:158)' },
    { h: 'Sejarah', p: 'Sa\'ie mengingati Siti Hajar yang berulang-alik antara Safa dan Marwah mencari air untuk anaknya, Nabi Ismail a.s., sehingga Allah memancarkan air zamzam.' },
    { h: 'Syarat-syarat sa\'ie', list: [
      'Dilakukan selepas tawaf yang sah.',
      'Bermula di <b>Safa</b> dan berakhir di <b>Marwah</b>.',
      'Cukup 7 kali: Safa → Marwah dikira 1, Marwah → Safa dikira 2, dan seterusnya.',
      'Dilakukan di tempat sa\'ie (Mas\'a).',
    ] },
    { h: 'Sunat', p: 'Lelaki sunat berlari-lari anak antara dua <b>lampu hijau</b>, manakala wanita berjalan seperti biasa. Lelaki juga sunat meneruskan <b>idtiba\'</b> semasa sa\'ie. Sa\'ie tidak disyaratkan berwuduk, tetapi sunat berwuduk.' },
  ] },

  act_tahallul: {
    type: 'sequence', steps: [
      { type: 'quiz', title: 'Tahallul', passPct: 100, questions: [
        { situation: 'Anda telah selesai sa\'ie di Marwah. Encik Rahman (tukang gunting) bertanya kepada anda.', q: 'Apakah kadar minimum rambut yang perlu dicukur atau digunting untuk tahallul?', options: ['Sekurang-kurangnya tiga helai rambut kepala', 'Sehelai bulu kening', 'Semua rambut wajib dicukur', 'Tidak perlu, cukup dengan mandi'], answer: 0, explain: 'Tahallul dengan bercukur atau bergunting sekurang-kurangnya tiga helai rambut kepala. Bagi lelaki, bercukur lebih afdal; bagi wanita, memadai menggunting sedikit (kira-kira sehujung jari).' },
      ] },
      { type: 'choice', title: 'Pilih Cara Tahallul', prompt: 'Bagaimanakah anda mahu bertahallul? (Kedua-duanya sah.)', options: [
        { text: 'Bercukur (afdal bagi lelaki)', desc: 'Rambut dicukur keseluruhannya.', effect: 'shave' },
        { text: 'Bergunting', desc: 'Menggunting sebahagian rambut (sekurang-kurangnya 3 helai).', effect: 'trim' },
      ] },
      { type: 'info', title: 'Alhamdulillah — Umrah Selesai!', icon: '🌙', sections: [
        { p: 'Dengan bertahallul, selesailah rukun umrah anda. Umrah hanya mempunyai <b>satu tahallul</b>, maka semua larangan ihram kini telah terangkat.' },
      ] },
    ],
  },

  // Versi watak perempuan (dipilih secara automatik jika pemain memilih watak perempuan).
  act_tahallul_p: {
    type: 'sequence', steps: [
      { type: 'quiz', title: 'Tahallul (Wanita)', passPct: 100, questions: [
        { situation: 'Anda telah selesai sa\'ie di Marwah. Ustazah Aisyah mengingatkan anda tentang tahallul.', q: 'Bagaimanakah cara tahallul yang betul bagi wanita?', options: ['Menggunting sedikit rambut, kira-kira sekadar hujung jari', 'Bercukur seluruh kepala', 'Tidak perlu tahallul', 'Cukup dengan menanggalkan tudung'], answer: 0, explain: 'Wanita tidak disunatkan bercukur. Memadai menggunting sedikit rambut (sekurang-kurangnya tiga helai), kira-kira sekadar hujung jari, dan aurat tetap dijaga.' },
      ] },
      { type: 'choice', title: 'Bertahallul', prompt: 'Gunting sedikit rambut anda untuk bertahallul.', options: [
        { text: 'Gunting rambut sekadar hujung jari', desc: 'Dilakukan di tempat tertutup supaya aurat terjaga.', effect: 'trim' },
      ] },
      { type: 'info', title: 'Alhamdulillah — Umrah Selesai!', icon: '🌙', sections: [
        { p: 'Dengan bertahallul, selesailah rukun umrah anda. Umrah hanya mempunyai <b>satu tahallul</b>, maka semua larangan ihram kini telah terangkat.' },
      ] },
    ],
  },

  quiz_m2: {
    type: 'quiz', title: 'Kuiz Misi 2: Rukun Umrah', passPct: 60, questions: [
      { q: 'Berapakah bilangan rukun umrah?', options: ['5', '3', '6', '13'], answer: 0, explain: 'Niat ihram, tawaf, sa\'ie, bercukur/bergunting dan tertib.' },
      { q: 'Manakah BUKAN rukun umrah?', options: ['Wukuf di Arafah', 'Tawaf', 'Sa\'ie', 'Niat ihram'], answer: 0, explain: 'Wukuf di Arafah ialah rukun HAJI, bukan rukun umrah.' },
      { q: 'Ketika tawaf, Kaabah mesti berada di sebelah...', options: ['Kiri', 'Kanan', 'Hadapan', 'Belakang'], answer: 0, explain: 'Kaabah di sebelah kiri — iaitu bergerak arah lawan jam.' },
      { q: 'Sa\'ie bermula di ... dan berakhir di ...', options: ['Safa, Marwah', 'Marwah, Safa', 'Safa, Safa', 'Hajar Aswad, Marwah'], answer: 0, explain: 'Sa\'ie bermula di Safa dan berakhir di Marwah.' },
      { q: 'Selepas Safa→Marwah, perjalanan Marwah→Safa dikira kali yang ke-berapa?', options: ['Kedua', 'Pertama', 'Tidak dikira', 'Ketiga'], answer: 0, explain: 'Setiap perjalanan sehala dikira satu kali. Safa→Marwah ialah kali pertama, Marwah→Safa ialah kali kedua, dan seterusnya sehingga kali ketujuh berakhir di Marwah.' },
      { q: 'Apakah syarat sa\'ie yang berkaitan dengan tawaf?', options: ['Dilakukan selepas tawaf yang sah', 'Dilakukan sebelum tawaf', 'Dilakukan serentak dengan tawaf', 'Tiada kaitan'], answer: 0, explain: 'Sa\'ie mesti dilakukan selepas tawaf yang sah.' },
      { q: 'Semasa tawaf, seluruh badan jemaah mesti berada di luar...', options: ['Hijr Ismail dan Syazarwan', 'Masjidil Haram', 'Kawasan Mataf', 'Maqam Ibrahim'], answer: 0, explain: 'Hijr Ismail dan Syazarwan (tapak binaan di kaki dinding Kaabah) adalah sebahagian daripada Kaabah. Seluruh badan mesti berada di luarnya.' },
      { q: 'Seorang jemaah tawaf melalui dalam Hijr Ismail. Pusingan itu...', options: ['Tidak sah dan perlu diulang', 'Sah dan lebih afdal', 'Sah tetapi makruh', 'Sah jika berlari'], answer: 0, explain: 'Sebahagian Hijr Ismail termasuk dalam Kaabah. Tawaf mesti di luar Hijr Ismail.' },
    ],
  },

  // ============================ MISI 3 ===============================
  dlg_wajib: {
    type: 'dialogue', speaker: 'Ustazah Aisyah', role: 'Pembimbing Ibadah', avatar: 'ustazah',
    lines: [
      { text: 'Assalamualaikum. Saya Ustazah Aisyah. Mari kita fahami perbezaan RUKUN, WAJIB dan SUNAT umrah.' },
      { text: 'Wajib umrah ada DUA: (1) Berihram dari miqat, dan (2) Meninggalkan perkara-perkara yang dilarang semasa ihram.' },
      { text: 'Jika WAJIB ditinggalkan, umrah tetap SAH, tetapi dikenakan DAM (denda), dan dia berdosa jika sengaja.' },
      { text: 'Contohnya dam kerana tidak berihram dari miqat ialah DAM TARTIB DAN TAQDIR: menyembelih seekor kambing. Jika tidak mampu, gantinya berpuasa 10 hari — 3 hari semasa di Tanah Suci dan 7 hari selepas pulang ke tanah air.' },
      { text: 'Jika RUKUN ditinggalkan, umrah TIDAK SAH dan tidak boleh diganti dengan dam. Manakala SUNAT pula, jika dilakukan mendapat pahala, jika ditinggalkan tidak berdosa dan tidak dikenakan dam.' },
      { text: 'Semak kefahaman: Seseorang melintasi miqat tanpa berihram, kemudian berniat di Makkah. Apakah hukum umrahnya?', choices: [
        { text: 'Sah, tetapi wajib membayar dam', correct: true, reply: 'Tepat! Berihram dari miqat ialah perkara WAJIB. Meninggalkannya dikenakan dam, tetapi umrah tetap sah.' },
        { text: 'Tidak sah sama sekali', correct: false, reply: 'Kurang tepat. Berihram dari miqat ialah WAJIB, bukan rukun. Umrah sah tetapi wajib dam.' },
        { text: 'Sah tanpa apa-apa denda', correct: false, reply: 'Tidak. Meninggalkan perkara wajib dikenakan dam.' },
      ] },
      { text: 'Sekarang, cuba kelaskan amalan-amalan umrah di papan "Rukun, Wajib atau Sunat?".' },
    ],
  },

  act_cat_wajib: {
    type: 'categorize', title: 'Rukun, Wajib atau Sunat?', instructions: 'Seret setiap amalan ke kategori yang betul.',
    categories: [{ id: 'rukun', label: 'Rukun' }, { id: 'wajib', label: 'Wajib' }, { id: 'sunat', label: 'Sunat' }],
    items: [
      { text: 'Niat ihram', cat: 'rukun' },
      { text: 'Tawaf', cat: 'rukun' },
      { text: 'Sa\'ie', cat: 'rukun' },
      { text: 'Bercukur / bergunting', cat: 'rukun' },
      { text: 'Tertib', cat: 'rukun' },
      { text: 'Berihram dari miqat', cat: 'wajib' },
      { text: 'Meninggalkan larangan ihram', cat: 'wajib' },
      { text: 'Mandi sunat ihram', cat: 'sunat' },
      { text: 'Bertalbiah', cat: 'sunat' },
      { text: 'Solat sunat tawaf', cat: 'sunat' },
      { text: 'Minum air zamzam', cat: 'sunat' },
    ],
    explain: 'Rukun: tidak sah jika ditinggalkan. Wajib: sah tetapi dikenakan dam. Sunat: berpahala jika dilakukan, tiada dosa atau dam jika ditinggalkan.',
  },

  scn_pakcik: {
    type: 'quiz', title: 'Cabaran Situasi: Pak Cik Hamid', passPct: 66, questions: [
      { situation: 'Pak Cik Hamid: "Nak, pak cik terlupa berniat ihram ketika melintasi miqat. Pak cik baru berniat di hotel di Makkah."', q: 'Apakah nasihat yang tepat?', options: ['Umrah pak cik sah, tetapi pak cik wajib membayar dam', 'Umrah pak cik tidak sah, pak cik kena balik ke Malaysia', 'Tiada apa-apa masalah', 'Pak cik perlu tawaf 14 pusingan'], answer: 0, explain: 'Berihram dari miqat ialah wajib umrah. Meninggalkannya: umrah sah tetapi dikenakan dam. Damnya seekor kambing; jika tidak mampu, berpuasa 10 hari (3 hari di Tanah Suci, 7 hari selepas pulang). (Sekiranya dia kembali ke miqat sebelum memulakan amalan umrah, gugur damnya.)' },
      { situation: 'Pak Cik Hamid: "Kawan pak cik pula hanya tawaf 6 pusingan sahaja kerana penat, kemudian terus sa\'ie."', q: 'Apakah hukum tawaf kawannya?', options: ['Tawafnya tidak sah kerana tidak cukup 7 pusingan', 'Sah kerana sudah hampir cukup', 'Sah jika bayar dam', 'Sah kerana sa\'ie sudah dibuat'], answer: 0, explain: 'Tujuh pusingan ialah syarat sah tawaf. Tawaf ialah rukun, tidak boleh diganti dengan dam. Sa\'ie selepasnya juga tidak sah kerana sa\'ie mesti selepas tawaf yang sah.' },
      { situation: 'Pak Cik Hamid: "Pak cik tak sempat minum air zamzam selepas tawaf tadi."', q: 'Apakah kesannya?', options: ['Tiada dosa dan tiada dam, cuma terlepas pahala sunat', 'Umrah tidak sah', 'Wajib bayar dam', 'Perlu ulang tawaf'], answer: 0, explain: 'Minum air zamzam ialah amalan sunat.' },
    ],
  },

  scn_salmah: {
    type: 'quiz', title: 'Cabaran Situasi: Soalan Kak Salmah', passPct: 75, questions: [
      { situation: 'Kak Salmah: "Akak datang haid sebelum sampai di miqat. Boleh ke akak berihram umrah?"', q: 'Apakah jawapan yang tepat?', options: ['Boleh berihram, tetapi tidak boleh tawaf sehingga suci dan mandi wajib', 'Tidak boleh berihram langsung', 'Boleh berihram dan terus tawaf', 'Wajib pulang ke Malaysia'], answer: 0, explain: 'Wanita haid sah berihram (malah sunat mandi ihram). Dia boleh melakukan amalan lain, tetapi tidak boleh tawaf (dan tidak boleh berada di dalam masjid) sehingga suci dan mandi wajib. Sa\'ie pula hanya selepas tawaf yang sah.' },
      { situation: 'Kak Salmah: "Suami akak terbatal wuduk ketika pusingan ke-4 tawaf. Macam mana?"', q: 'Apakah yang perlu dilakukan menurut pendapat muktamad mazhab Syafie?', options: ['Ambil wuduk semula, kemudian sambung pusingan yang berbaki dari tempat wuduk terbatal', 'Teruskan tawaf tanpa wuduk', 'Tawafnya batal, wajib ulang umrah', 'Bayar dam dan teruskan'], answer: 0, explain: 'Suci daripada hadas ialah syarat tawaf. Menurut pendapat muktamad mazhab Syafie, dia mengambil wuduk semula dan menyambung (bina\') baki tawaf dari tempat wuduknya terbatal kerana berturut-turut (muwalat) dalam tawaf hukumnya sunat. Jika dia memulakan semula dari awal, itu lebih baik.' },
      { situation: 'Kak Salmah: "Lepas tawaf tadi akak terbatal wuduk. Kena ambil wuduk dulu ke sebelum sa\'ie?"', q: 'Apakah hukum berwuduk ketika sa\'ie?', options: ['Sunat sahaja; sa\'ie sah tanpa wuduk', 'Wajib; sa\'ie tidak sah tanpa wuduk', 'Haram berwuduk', 'Wajib mandi wajib'], answer: 0, explain: 'Suci daripada hadas bukan syarat sah sa\'ie. Sa\'ie sah tanpa wuduk, tetapi sunat berwuduk.' },
      { situation: 'Kak Salmah: "Masa tawaf sangat sesak, kulit tangan akak tersentuh tangan lelaki bukan mahram."', q: 'Apakah hukum wuduknya menurut mazhab Syafie?', options: ['Wuduk terbatal; ambil wuduk semula dan sambung baki tawaf', 'Wuduk tidak terbatal langsung', 'Tawaf wajib diulang dari awal', 'Umrahnya tidak sah'], answer: 0, explain: 'Menurut mazhab Syafie, bersentuhan kulit lelaki dan wanita bukan mahram tanpa lapik membatalkan wuduk. Dia perlu mengambil wuduk semula dan menyambung baki tawaf. Dalam kesesakan yang sukar dielakkan, sebahagian ulama membenarkan bertaqlid kepada pendapat mazhab lain — rujuk pembimbing ibadah.' },
    ],
  },

  quiz_m3: {
    type: 'quiz', title: 'Kuiz Misi 3: Wajib Umrah', passPct: 60, questions: [
      { q: 'Berapakah bilangan perkara wajib umrah?', options: ['2', '5', '3', '7'], answer: 0, explain: 'Berihram dari miqat dan meninggalkan larangan ihram.' },
      { q: 'Apakah akibat meninggalkan perkara WAJIB umrah?', options: ['Umrah sah tetapi dikenakan dam', 'Umrah tidak sah', 'Tiada kesan', 'Perlu ulang umrah tahun depan'], answer: 0, explain: 'Meninggalkan wajib dikenakan dam; umrah tetap sah.' },
      { q: 'Manakah contoh dam?', options: ['Menyembelih seekor kambing', 'Membaca al-Quran', 'Berpuasa sunat Isnin', 'Bersalaman'], answer: 0, explain: 'Dam ialah denda yang dikenakan, contohnya menyembelih seekor kambing di Tanah Haram.' },
      { q: 'Pak Cik Hamid dikenakan dam kerana tidak berihram dari miqat, tetapi tidak mampu menyembelih kambing. Apakah gantinya?', options: ['Berpuasa 10 hari: 3 hari di Tanah Suci dan 7 hari selepas pulang', 'Gugur dam, tiada apa-apa', 'Mengulang umrah', 'Berpuasa 3 hari sahaja'], answer: 0, explain: 'Dam meninggalkan miqat ialah dam tartib dan taqdir. Jika tidak mampu menyembelih seekor kambing, gantinya berpuasa 10 hari: 3 hari semasa di Tanah Suci dan 7 hari selepas pulang ke tanah air.' },
      { q: 'Manakah pasangan yang BETUL?', options: ['Tawaf — Rukun', 'Berihram dari miqat — Sunat', 'Bertalbiah — Rukun', 'Sa\'ie — Wajib'], answer: 0, explain: 'Tawaf ialah rukun. Berihram dari miqat = wajib, talbiah = sunat, sa\'ie = rukun.' },
      { q: 'Perbezaan utama rukun dan wajib umrah ialah...', options: ['Rukun tidak boleh diganti dengan dam, wajib boleh diganti dengan dam', 'Kedua-duanya boleh diganti dengan dam', 'Wajib lebih penting daripada rukun', 'Tiada perbezaan'], answer: 0, explain: 'Rukun mesti dilakukan; wajib yang ditinggalkan ditampung dengan dam.' },
    ],
  },

  // ============================ MISI 4 ===============================
  act_syarat: {
    type: 'sequence', steps: [
      { type: 'info', title: 'Syarat Wajib Umrah', icon: '✅', sections: [
        { list: [
          '<b>Islam</b>',
          '<b>Baligh</b> — kanak-kanak sah umrahnya tetapi wajib menunaikan umrah sekali lagi selepas baligh jika mampu.',
          '<b>Berakal</b>',
          '<b>Merdeka</b>',
          '<b>Berkemampuan (istita\'ah)</b> — ada bekalan dan perbelanjaan, kenderaan, perjalanan yang aman, sihat tubuh badan; bagi wanita, ditemani suami, mahram atau sekumpulan wanita yang thiqah (dipercayai).',
        ] },
      ] },
      { type: 'quiz', title: 'Kuiz: Syarat Wajib Umrah', passPct: 60, questions: [
        { q: 'Pilih SEMUA syarat wajib umrah.', multi: true, options: ['Islam', 'Baligh', 'Berakal', 'Merdeka', 'Berkemampuan', 'Pernah ke luar negara', 'Berumur 40 tahun'], answer: [0, 1, 2, 3, 4], explain: 'Syarat wajib umrah: Islam, baligh, berakal, merdeka dan berkemampuan.' },
        { q: 'Seorang kanak-kanak berumur 10 tahun mengerjakan umrah bersama ibu bapanya. Umrahnya...', options: ['Sah, tetapi dia wajib menunaikan umrah lagi selepas baligh jika mampu', 'Tidak sah', 'Sah dan menggugurkan kewajipan umrahnya', 'Haram'], answer: 0, explain: 'Umrah kanak-kanak sah, tetapi tidak menggugurkan kewajipan umrah selepas baligh.' },
        { q: 'Manakah contoh "berkemampuan"?', options: ['Mempunyai bekalan, kesihatan dan perjalanan yang aman', 'Mempunyai kereta mewah', 'Pandai berbahasa Arab', 'Mempunyai ramai kawan'], answer: 0, explain: 'Istita\'ah merangkumi harta, kesihatan, kenderaan dan keselamatan perjalanan.' },
      ] },
    ],
  },

  dlg_miqat: {
    type: 'dialogue', speaker: 'Ustaz Zaid', role: 'Pegawai Miqat', avatar: 'ustaz3',
    lines: [
      { text: 'Assalamualaikum! Saya Ustaz Zaid. Ini ialah Zon Miqat (simulasi). Miqat bermaksud had masa dan tempat untuk memulakan ihram.' },
      { text: 'MIQAT ZAMANI ialah had masa. Bagi umrah, ia sepanjang tahun.' },
      { text: 'MIQAT MAKANI ialah had tempat untuk berniat ihram. Contohnya Zulhulaifah (Bir Ali) bagi penduduk Madinah, al-Juhfah bagi Syam dan Mesir, Qarnul Manazil bagi Najd, Yalamlam bagi Yaman dan Zatu \'Irq bagi Iraq.' },
      { text: 'Bagi penduduk Makkah atau yang sudah berada di Makkah, mereka mesti keluar ke Tanah Halal untuk berihram umrah. Dalam mazhab Syafie, yang paling afdal ialah Ji\'ranah, kemudian Tan\'im, kemudian Hudaibiyah.' },
      { text: 'Jemaah Malaysia yang terbang terus ke Jeddah perlu berniat ihram di dalam kapal terbang apabila melintasi kawasan miqat, mengikut makluman pihak penerbangan dan pembimbing ibadah.' },
      { text: 'Semak kefahaman: Apakah yang dimaksudkan dengan miqat makani?', choices: [
        { text: 'Had tempat untuk memulakan ihram', correct: true, reply: 'Betul! Miqat makani = tempat. Miqat zamani = masa.' },
        { text: 'Had masa untuk memulakan ihram', correct: false, reply: 'Itu miqat zamani. Miqat makani ialah had TEMPAT.' },
        { text: 'Tempat bercukur', correct: false, reply: 'Bukan. Miqat makani ialah had tempat untuk memulakan ihram.' },
      ] },
      { text: 'Bagus. Sekarang lihat Papan Peta Miqat dan padankan setiap kawasan dengan miqatnya.' },
    ],
  },

  act_match_miqat: {
    type: 'match', title: 'Peta Miqat Makani', instructions: 'Padankan kawasan / jemaah dengan miqat makani yang betul.',
    pairs: [
      { left: 'Penduduk Madinah', right: 'Zulhulaifah (Bir Ali)' },
      { left: 'Penduduk Syam, Mesir dan Maghribi', right: 'Al-Juhfah' },
      { left: 'Penduduk Najd', right: 'Qarnul Manazil' },
      { left: 'Penduduk Yaman', right: 'Yalamlam' },
      { left: 'Penduduk Iraq', right: 'Zatu \'Irq' },
      { left: 'Penduduk Makkah (untuk umrah)', right: 'Tanah Halal (cth. Ji\'ranah, Tan\'im)' },
    ],
    explain: 'Miqat makani ditetapkan oleh Rasulullah SAW. Penduduk Makkah yang hendak berumrah mesti keluar ke Tanah Halal.',
  },

  act_niat: {
    type: 'sequence', steps: [
      { type: 'order', title: 'Persediaan Ihram di Miqat', instructions: 'Susun langkah persediaan dan permulaan ihram mengikut urutan yang betul.',
        items: ['Membersihkan diri (memotong kuku, menggunting misai, membuang bulu ketiak)', 'Mandi sunat ihram', 'Memakai wangian pada badan (bukan pada kain ihram)', 'Memakai pakaian ihram', 'Solat sunat ihram dua rakaat', 'Berniat ihram umrah', 'Bertalbiah'],
        explain: 'Sunat membersihkan diri dan mandi sunat ihram, memakai wangian pada badan SEBELUM berniat, memakai pakaian ihram dan solat sunat ihram. Kemudian berniat ihram di miqat dan bertalbiah. Selepas berniat, memakai wangian menjadi larangan ihram.' },
      { type: 'info', title: 'Lafaz Niat Umrah', icon: '🤲', sections: [
        { arabic: 'niat', p: 'Niat sebenar ialah di dalam hati ketika berada di miqat. Melafazkannya untuk membantu hati adalah sunat.' },
      ] },
      { type: 'quiz', title: 'Lafaz Niat Umrah', passPct: 100, questions: [
        { q: 'Manakah lafaz niat umrah yang betul?', arabicOptions: true, options: [ARABIC.niat, 'نَوَيْتُ الصَّوْمَ غَدًا لِلَّهِ تَعَالَى', 'نَوَيْتُ الْوُضُوءَ لِلَّهِ تَعَالَى'], answer: 0, explain: 'Bacaan: "Nawaitul \'umrata wa ahramtu biha lillahi ta\'ala." Maksudnya: "Sahaja aku berniat umrah dan berihram dengannya kerana Allah Taala." Niat sebenar ialah di dalam hati; melafazkannya adalah sunat.' },
      ] },
      { type: 'info', title: 'Talbiah', icon: '📢', sections: [
        { arabic: 'talbiah', p: 'Sunat bertalbiah selepas berniat ihram dan diteruskan sehingga memulakan tawaf.' },
        { h: 'Cara bertalbiah', list: ['<b>Lelaki</b> sunat menguatkan suara ketika bertalbiah.', '<b>Wanita</b> memperlahankan suara (sekadar didengar oleh diri sendiri).'] },
      ] },
    ],
  },

  quiz_m4: {
    type: 'quiz', title: 'Kuiz Misi 4: Syarat & Miqat', passPct: 60, questions: [
      { q: 'Miqat zamani bagi umrah ialah...', options: ['Sepanjang tahun', 'Bulan Syawal sahaja', '10 Zulhijjah', 'Bulan Ramadan sahaja'], answer: 0, explain: 'Umrah boleh dilakukan sepanjang tahun.' },
      { q: 'Zulhulaifah (Bir Ali) ialah miqat bagi...', options: ['Penduduk Madinah', 'Penduduk Yaman', 'Penduduk Iraq', 'Penduduk Najd'], answer: 0, explain: 'Zulhulaifah ialah miqat bagi penduduk Madinah dan yang melaluinya.' },
      { q: 'Ali tinggal di Makkah dan mahu mengerjakan umrah. Di manakah dia perlu berihram?', options: ['Keluar ke Tanah Halal seperti Tan\'im', 'Di dalam Masjidil Haram', 'Di rumahnya di Makkah', 'Di Jeddah sahaja'], answer: 0, explain: 'Penduduk Makkah yang berumrah mesti keluar ke Tanah Halal untuk berihram.' },
      { q: 'Menurut mazhab Syafie, tempat di Tanah Halal yang PALING AFDAL untuk berihram umrah bagi yang berada di Makkah ialah...', options: ['Ji\'ranah', 'Tan\'im', 'Hudaibiyah', 'Masjidil Haram'], answer: 0, explain: 'Urutan afdal dalam mazhab Syafie: Ji\'ranah, kemudian Tan\'im, kemudian Hudaibiyah. Masjidil Haram berada di Tanah Haram, bukan Tanah Halal.' },
      { q: 'Bilakah talbiah sunat dihentikan bagi jemaah umrah?', options: ['Apabila memulakan tawaf', 'Selepas sa\'ie', 'Selepas tahallul', 'Ketika tiba di Jeddah'], answer: 0, explain: 'Bagi umrah, talbiah dihentikan apabila memulakan tawaf.' },
      { q: 'Bagaimanakah cara wanita bertalbiah?', options: ['Memperlahankan suara', 'Menguatkan suara sekuat-kuatnya', 'Tidak boleh bertalbiah', 'Hanya di dalam hati tanpa lafaz'], answer: 0, explain: 'Lelaki sunat menguatkan suara ketika bertalbiah, manakala wanita memperlahankan suaranya.' },
      { q: 'Apakah hukum melafazkan niat umrah?', options: ['Sunat; niat sebenar di dalam hati', 'Wajib', 'Haram', 'Makruh'], answer: 0, explain: 'Niat di dalam hati. Melafazkan niat untuk membantu hati adalah sunat.' },
    ],
  },

  // ============================ MISI 5 ===============================
  dlg_larangan: {
    type: 'dialogue', speaker: 'Ustazah Aisyah', role: 'Pembimbing Ibadah', avatar: 'ustazah',
    lines: [
      { text: 'Selepas berniat ihram, ada perkara-perkara yang DILARANG. Inilah yang dimaksudkan dengan wajib "meninggalkan larangan ihram".' },
      { text: 'Bagi LELAKI: dilarang memakai pakaian berjahit yang melingkungi tubuh (seperti baju dan seluar), menutup kepala, dan memakai kasut yang menutup jari serta tumit kaki.' },
      { text: 'Bagi WANITA: dilarang menutup muka dan memakai sarung tangan. Wanita tetap memakai pakaian biasa yang menutup aurat.' },
      { text: 'Bagi LELAKI dan WANITA: dilarang memakai wangian, memakai minyak pada rambut atau janggut, memotong atau mencabut rambut dan bulu, memotong kuku, memburu binatang buruan darat, berkahwin atau mengahwinkan, serta bersetubuh atau bermesra dengan syahwat.' },
      { text: 'Melanggar larangan ihram dikenakan dam atau fidyah. Bersetubuh sebelum tahallul pula MEROSAKKAN umrah: umrah itu wajib diteruskan sehingga selesai, wajib diqada, dan dikenakan kaffarah seekor unta (mazhab Syafie). Larangan Tanah Haram juga perlu dijaga, seperti tidak memotong pokok di Tanah Haram.' },
      { text: 'Semak kefahaman: Seorang lelaki berihram memakai kopiah. Hukumnya?', choices: [
        { text: 'Dilarang — lelaki tidak boleh menutup kepala', correct: true, reply: 'Betul! Lelaki dilarang menutup kepala semasa ihram.' },
        { text: 'Dibenarkan', correct: false, reply: 'Tidak. Menutup kepala dengan kopiah, serban atau topi dilarang bagi lelaki berihram.' },
      ] },
      { text: 'Sekarang, periksa Beg Jemaah dan asingkan barang yang dibenarkan dan dilarang.' },
    ],
  },

  act_beg: {
    type: 'categorize', title: 'Beg Jemaah Lelaki Berihram', instructions: 'Seorang jemaah LELAKI sudah berniat ihram. Seret setiap tindakan/barang ke kategori yang betul.',
    categories: [{ id: 'boleh', label: '✔ Dibenarkan' }, { id: 'larang', label: '✖ Dilarang' }],
    items: [
      { text: 'Memakai jam tangan', cat: 'boleh' },
      { text: 'Memakai cermin mata', cat: 'boleh' },
      { text: 'Memakai beg pinggang untuk menyimpan wang', cat: 'boleh' },
      { text: 'Berteduh di bawah payung', cat: 'boleh' },
      { text: 'Memakai selipar yang menampakkan jari dan tumit', cat: 'boleh' },
      { text: 'Memakai minyak wangi', cat: 'larang' },
      { text: 'Memakai kopiah', cat: 'larang' },
      { text: 'Memakai baju-T dan seluar', cat: 'larang' },
      { text: 'Memotong kuku', cat: 'larang' },
      { text: 'Mandi dengan sabun berwangian', cat: 'larang' },
    ],
    explain: 'Barang yang tidak menutup kepala, tidak berwangian dan bukan pakaian berjahit yang melingkungi tubuh secara umumnya dibenarkan.',
  },

  scn_jemaah1: {
    type: 'quiz', title: 'Situasi: Abang Faris', passPct: 100, questions: [
      { situation: 'Abang Faris (sudah berniat ihram) mengeluarkan sebotol minyak wangi: "Bau peluh ni, abang nak sembur sikit minyak wangi pada kain ihram."', q: 'Apakah nasihat anda?', options: ['Jangan, memakai wangian dilarang semasa ihram', 'Boleh, asalkan sedikit', 'Boleh, jika pada kain sahaja', 'Wajib memakai wangian'], answer: 0, explain: 'Memakai wangian pada badan atau pakaian dilarang selepas berniat ihram. Memakai wangian pada badan SEBELUM berniat ihram adalah sunat.' },
    ],
  },
  scn_jemaah2: {
    type: 'quiz', title: 'Situasi: Kak Nurul', passPct: 100, questions: [
      { situation: 'Kak Nurul (sudah berniat ihram): "Akak nak pakai purdah menutup muka dan sarung tangan supaya lebih selesa."', q: 'Apakah nasihat yang tepat?', options: ['Wanita berihram dilarang menutup muka dan memakai sarung tangan', 'Dibenarkan kerana itu aurat', 'Wajib bagi wanita berihram', 'Hanya sarung tangan dilarang'], answer: 0, explain: 'Larangan khusus bagi wanita semasa ihram: menutup muka dan memakai sarung tangan. Wanita tetap menutup aurat dengan pakaian biasa.' },
    ],
  },
  scn_jemaah3: {
    type: 'quiz', title: 'Situasi: Adik Danial', passPct: 100, questions: [
      { situation: 'Adik Danial (lelaki, sudah berniat ihram): "Panasnya! Boleh tak saya berpayung?"', q: 'Apakah jawapan anda?', options: ['Boleh, berpayung tidak dianggap menutup kepala', 'Tidak boleh, sama seperti memakai topi', 'Wajib membayar dam jika berpayung', 'Boleh jika payung berwarna putih sahaja'], answer: 0, explain: 'Berteduh di bawah payung atau bumbung dibenarkan kerana ia tidak melekat dan tidak dianggap menutup kepala.' },
    ],
  },

  quiz_m5: {
    type: 'quiz', title: 'Kuiz Misi 5: Larangan Ihram', passPct: 60, questions: [
      { q: 'Manakah larangan ihram KHUSUS bagi lelaki?', options: ['Menutup kepala', 'Menutup muka', 'Memakai sarung tangan', 'Memakai tudung'], answer: 0, explain: 'Lelaki dilarang menutup kepala dan memakai pakaian berjahit yang melingkungi tubuh.' },
      { q: 'Manakah larangan ihram KHUSUS bagi wanita?', options: ['Menutup muka dan memakai sarung tangan', 'Memakai kain berwarna', 'Memakai stokin', 'Memakai pakaian berjahit'], answer: 0, explain: 'Wanita dilarang menutup muka dan memakai sarung tangan.' },
      { q: 'Manakah dilarang bagi lelaki dan wanita yang berihram?', options: ['Memotong kuku', 'Memakai jam tangan', 'Minum air', 'Berteduh'], answer: 0, explain: 'Memotong kuku, memotong rambut dan memakai wangian dilarang bagi semua yang berihram.' },
      { q: 'Apakah kesan bersetubuh sebelum tahallul dalam umrah?', options: ['Merosakkan umrah', 'Tiada kesan', 'Hanya makruh', 'Mendapat pahala'], answer: 0, explain: 'Bersetubuh sebelum tahallul merosakkan umrah. Menurut mazhab Syafie, umrah yang rosak itu wajib diteruskan sehingga selesai, wajib diqada, dan dikenakan kaffarah seekor unta.' },
      { q: 'Bilakah larangan ihram terangkat bagi jemaah umrah?', options: ['Selepas bertahallul (bercukur/bergunting)', 'Selepas tawaf', 'Selepas solat sunat ihram', 'Selepas sampai di Makkah'], answer: 0, explain: 'Umrah hanya mempunyai satu tahallul. Selepas bercukur/bergunting, semua larangan ihram terangkat.' },
    ],
  },

  // ============================ MISI 6 ===============================
  m6_brief: {
    type: 'dialogue', speaker: 'Ustaz Amin', role: 'Pembimbing Umrah', avatar: 'ustaz',
    lines: [
      { text: 'MasyaAllah, anda telah mempelajari semua asas umrah! Kini tiba CABARAN UMRAH LENGKAP.' },
      { text: 'Lakukan semua rukun umrah mengikut TERTIB: berniat ihram di Zon Miqat, tawaf 7 pusingan, solat sunat tawaf, sa\'ie 7 kali, dan bertahallul.' },
      { text: 'Masa anda direkodkan. Lakukan dengan betul — ketepatan lebih penting daripada kelajuan. Semoga berjaya!' },
    ],
  },

  m6_niat: {
    type: 'quiz', title: 'Berniat Ihram di Miqat', passPct: 100, questions: [
      { situation: 'Anda telah mandi sunat, memakai ihram dan solat sunat ihram di Zon Miqat.', q: 'Apakah yang perlu dilakukan sekarang?', options: ['Berniat ihram umrah, kemudian bertalbiah', 'Terus bercukur', 'Memakai minyak wangi pada kain ihram', 'Terus pergi sa\'ie'], answer: 0, explain: 'Berniat ihram di miqat, kemudian sunat bertalbiah sehingga memulakan tawaf.' },
    ],
  },

  act_solat_tawaf: {
    type: 'quiz', title: 'Solat Sunat Tawaf', passPct: 100, questions: [
      { situation: 'Anda telah selesai 7 pusingan tawaf dan berada di belakang Maqam Ibrahim.', q: 'Berapakah rakaat solat sunat tawaf?', options: ['Dua rakaat', 'Empat rakaat', 'Satu rakaat', 'Tiga rakaat'], answer: 0, explain: 'Solat sunat tawaf dua rakaat, sunat di belakang Maqam Ibrahim jika mampu. Sunat membaca surah al-Kafirun pada rakaat pertama dan al-Ikhlas pada rakaat kedua.' },
    ],
  },

  zamzam: { type: 'info', title: 'Air Zamzam', icon: '💧', sections: [
    { p: 'Air zamzam terpancar dengan izin Allah untuk Nabi Ismail a.s. dan ibunya Siti Hajar. Sunat meminum air zamzam selepas tawaf dan solat sunat tawaf, sambil berdoa.' },
    { p: 'Sunat minum dengan menghadap kiblat dan membaca basmalah. Alhamdulillah, anda telah minum air zamzam!' },
  ] },

  final_exam: {
    type: 'quiz', title: 'Peperiksaan Akhir: Duta Umrah', passPct: 70, count: 10, questions: [
      { q: 'Rukun umrah yang pertama ialah...', options: ['Niat ihram', 'Tawaf', 'Sa\'ie', 'Tahallul'], answer: 0, explain: 'Niat ihram ialah rukun pertama.' },
      { q: 'Manakah susunan rukun umrah yang BETUL?', options: ['Niat → Tawaf → Sa\'ie → Bercukur', 'Tawaf → Niat → Sa\'ie → Bercukur', 'Niat → Sa\'ie → Tawaf → Bercukur', 'Bercukur → Niat → Tawaf → Sa\'ie'], answer: 0, explain: 'Tertib ialah rukun kelima.' },
      { q: 'Wajib umrah ialah...', options: ['Berihram dari miqat dan meninggalkan larangan ihram', 'Tawaf dan sa\'ie', 'Talbiah dan minum zamzam', 'Solat sunat dan doa'], answer: 0, explain: 'Dua perkara wajib umrah.' },
      { q: 'Dalam tawaf, Kaabah berada di sebelah...', options: ['Kiri', 'Kanan', 'Belakang', 'Tidak ditentukan'], answer: 0, explain: 'Kaabah di sebelah kiri.' },
      { q: 'Sa\'ie dilakukan sebanyak...', options: ['7 kali', '3 kali', '5 kali', '14 kali'], answer: 0, explain: 'Tujuh kali, bermula di Safa dan berakhir di Marwah.' },
      { q: 'Kadar minimum bercukur/bergunting untuk tahallul ialah...', options: ['Tiga helai rambut', 'Sehelai rambut', 'Separuh kepala', 'Semua rambut'], answer: 0, explain: 'Sekurang-kurangnya tiga helai rambut kepala.' },
      { q: 'Lelaki berihram dilarang...', options: ['Memakai pakaian berjahit yang melingkungi tubuh', 'Memakai cermin mata', 'Memakai jam tangan', 'Berteduh'], answer: 0, explain: 'Pakaian berjahit yang melingkungi tubuh dilarang bagi lelaki.' },
      { q: 'Penduduk Makkah yang ingin berumrah perlu berihram di...', options: ['Tanah Halal, seperti Tan\'im', 'Masjidil Haram', 'Bukit Safa', 'Mina'], answer: 0, explain: 'Mereka mesti keluar ke Tanah Halal.' },
      { q: 'Solat sunat tawaf sunat dilakukan di...', options: ['Belakang Maqam Ibrahim', 'Atas Bukit Marwah', 'Dalam Hijr Ismail sahaja', 'Hotel'], answer: 0, explain: 'Sunat di belakang Maqam Ibrahim jika mampu.' },
      { q: 'Meninggalkan rukun umrah menyebabkan...', options: ['Umrah tidak sah', 'Dikenakan dam sahaja', 'Tiada kesan', 'Pahala berkurang sahaja'], answer: 0, explain: 'Rukun tidak boleh diganti dengan dam.' },
      { q: 'Sa\'ie mengingati peristiwa...', options: ['Siti Hajar mencari air untuk Nabi Ismail a.s.', 'Hijrah Nabi ke Madinah', 'Perang Badar', 'Pembukaan kota Makkah'], answer: 0, explain: 'Siti Hajar berulang-alik antara Safa dan Marwah.' },
      { q: 'Hukum umrah dalam mazhab Syafie ialah...', options: ['Wajib sekali seumur hidup bagi yang mampu', 'Sunat', 'Harus', 'Makruh'], answer: 0, explain: 'Wajib sekali seumur hidup.' },
      { q: 'Wanita berihram dilarang...', options: ['Menutup muka', 'Memakai tudung', 'Memakai stokin', 'Memakai pakaian berwarna'], answer: 0, explain: 'Wanita dilarang menutup muka dan memakai sarung tangan.' },
      { q: 'Bilangan tahallul dalam umrah ialah...', options: ['Satu', 'Dua', 'Tiga', 'Tiada'], answer: 0, explain: 'Umrah hanya ada satu tahallul.' },
      { q: 'Wanita yang haid dan sudah berihram umrah...', options: ['Tidak boleh tawaf sehingga suci', 'Boleh tawaf seperti biasa', 'Terbatal ihramnya', 'Wajib membayar dam'], answer: 0, explain: 'Suci daripada hadas besar ialah syarat tawaf. Dia menunggu sehingga suci dan mandi wajib.' },
      { q: 'Hukum berwuduk ketika sa\'ie ialah...', options: ['Sunat', 'Wajib', 'Haram', 'Makruh'], answer: 0, explain: 'Sa\'ie sah tanpa wuduk, tetapi sunat berwuduk.' },
      { q: 'Cara tahallul bagi wanita ialah...', options: ['Menggunting sedikit rambut sekadar hujung jari', 'Bercukur seluruh kepala', 'Mencabut tiga helai bulu kening', 'Tidak perlu tahallul'], answer: 0, explain: 'Wanita memadai menggunting sedikit rambut; wanita tidak disunatkan bercukur.' },
    ],
  },
};

// Review text shown when interacting with an object outside an active objective.
export const OBJECT_REVIEW = {
  kaabah: 'act_kenali_kaabah',
  hs_hajar: 'info_hajar', hs_multazam: 'info_multazam', hs_hijr: 'info_hijr', hs_yamani: 'info_yamani', hs_maqam: 'info_maqam',
  board_definisi: 'act_definisi', board_hikmah: 'quiz_m1', board_rukun: 'act_order_rukun', board_wajib: 'act_cat_wajib',
  board_syarat: 'act_syarat', board_miqat: 'act_match_miqat', beg_jemaah: 'act_beg', zamzam: 'zamzam',
  safa: 'saie_brief', marwah: 'saie_brief',
};

export const NPC_IDLE_LINES = {
  ustaz_amin: ['Teruskan usaha! Semak senarai misi dengan menekan butang MISI.', 'Ilmu sebelum amal — fahami dahulu, kemudian laksanakan.'],
  ustaz_hakim: ['Ingat: Kaabah di sebelah kiri semasa tawaf.', 'Rukun tidak boleh diganti dengan dam.'],
  ustazah_aisyah: ['Wajib yang ditinggalkan dikenakan dam.', 'Wanita berihram dilarang menutup muka dan memakai sarung tangan.'],
  ustaz_zaid: ['Miqat zamani umrah ialah sepanjang tahun.', 'Talbiah dihentikan apabila memulakan tawaf.'],
  pakcik_hamid: ['Terima kasih atas nasihat tadi, nak.'],
  jemaah_1: ['Terima kasih! Abang simpan semula minyak wangi ni.'],
  jemaah_2: ['Terima kasih, akak faham sekarang.'],
  jemaah_3: ['Yeay, boleh berpayung!'],
  barber: ['Semoga umrah anda diterima Allah.'],
  kak_salmah: ['Terima kasih, dik. Akak faham sekarang.', 'Ilmu ini penting untuk jemaah wanita.'],
};

export const BADGES = [
  { id: 'b_m1', icon: '🌙', name: 'Langkah Pertama', desc: 'Selesaikan Misi 1: Pengenalan Umrah.' },
  { id: 'b_m2', icon: '🕋', name: 'Pakar Rukun', desc: 'Selesaikan Misi 2: Rukun Umrah.' },
  { id: 'b_m3', icon: '⚖️', name: 'Penjaga Wajib', desc: 'Selesaikan Misi 3: Wajib Umrah.' },
  { id: 'b_m4', icon: '🧭', name: 'Pengembara Miqat', desc: 'Selesaikan Misi 4: Syarat & Miqat.' },
  { id: 'b_m5', icon: '🤍', name: 'Ihram Terpelihara', desc: 'Selesaikan Misi 5: Larangan Ihram.' },
  { id: 'b_m6', icon: '🏅', name: 'Duta Umrah', desc: 'Selesaikan Cabaran Umrah Lengkap.' },
  { id: 'b_explorer', icon: '🗺️', name: 'Penjelajah Haram', desc: 'Lawati kelima-lima kawasan penting sekitar Kaabah.' },
  { id: 'b_tawaf', icon: '🔄', name: 'Tawaf Sempurna', desc: 'Selesaikan tawaf 7 pusingan tanpa salah arah.' },
  { id: 'b_ramal', icon: '🏃', name: 'Ikut Sunnah Tawaf', desc: 'Lelaki: ramal (berlari-lari anak) pada 3 pusingan pertama. Wanita: berjalan seperti biasa dengan tenang.' },
  { id: 'b_saie', icon: '⛰️', name: 'Jejak Siti Hajar', desc: 'Selesaikan sa\'ie 7 kali.' },
  { id: 'b_zamzam', icon: '💧', name: 'Penghilang Dahaga', desc: 'Minum air zamzam.' },
  { id: 'b_perfect', icon: '⭐', name: 'Markah Penuh', desc: 'Dapatkan markah penuh dalam mana-mana kuiz.' },
  { id: 'b_scholar', icon: '📚', name: 'Penuntut Ilmu', desc: 'Jawab 50 soalan dengan betul.' },
];

export const LEVELS = [
  { xp: 0, title: 'Jemaah Baharu' },
  { xp: 200, title: 'Jemaah Berilmu' },
  { xp: 500, title: 'Penuntut Ibadah' },
  { xp: 900, title: 'Pembantu Mutawwif' },
  { xp: 1400, title: 'Pakar Manasik' },
  { xp: 2000, title: 'Mutawwif Muda' },
  { xp: 2700, title: 'Duta Umrah' },
];

// Senarai rujukan yang dipaparkan dalam permainan (menu Rujukan).
export const RUJUKAN = [
  { t: 'Buku Teks Pendidikan Islam Tingkatan 4 (KSSM)', d: 'Kementerian Pendidikan Malaysia / Dewan Bahasa dan Pustaka — bidang Fiqh: Umrah.' },
  { t: 'Dokumen Standard Kurikulum dan Pentaksiran (DSKP) Pendidikan Islam Tingkatan 4', d: 'Kementerian Pendidikan Malaysia.' },
  { t: 'Panduan Ibadah Haji dan Umrah', d: 'Lembaga Tabung Haji (bimbingan manasik umrah).' },
  { t: 'Minhaj al-Talibin', d: 'Imam al-Nawawi — Kitab al-Hajj (mazhab Syafie).' },
  { t: 'Al-Fiqh al-Manhaji \'ala Mazhab al-Imam al-Syafi\'i', d: 'Mustafa al-Khin, Mustafa al-Bugha & Ali al-Syarbaji — bab Haji dan Umrah.' },
  { t: 'Al-Quran al-Karim', d: 'Surah al-Baqarah 2:125, 2:127, 2:158, 2:196 dan 2:201.' },
];
