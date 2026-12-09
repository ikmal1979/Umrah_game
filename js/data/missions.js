// Mission definitions. Objectives are completed in order (sequential) so the
// student is guided step by step. Objective types:
//   activity — interact with `target` to open `activity`
//   visit    — interact with every target in `targets` (any order)
//   tawaf    — interact with `target` to start the 7-lap tawaf simulation
//   saie     — interact with `target` to start the 7-leg sa'ie simulation
export const MISSIONS = [
  {
    id: 'm1', num: 1, title: 'Pengenalan Umrah', badge: 'b_m1', start: 'spawn',
    desc: 'Kenali definisi, hukum, dalil dan hikmah umrah serta kawasan penting di sekitar Kaabah.',
    objectives: [
      { id: 'm1_a', type: 'activity', target: 'ustaz_amin', activity: 'dlg_intro', text: 'Bercakap dengan Ustaz Amin', xp: 50 },
      { id: 'm1_b', type: 'activity', target: 'board_definisi', activity: 'act_definisi', text: 'Baca Papan "Definisi & Hukum Umrah"', xp: 60 },
      { id: 'm1_c', type: 'visit', text: 'Terokai 5 kawasan penting sekitar Kaabah', xp: 100, targets: [
        { id: 'hs_hajar', activity: 'info_hajar' }, { id: 'hs_multazam', activity: 'info_multazam' },
        { id: 'hs_hijr', activity: 'info_hijr' }, { id: 'hs_yamani', activity: 'info_yamani' },
        { id: 'hs_maqam', activity: 'info_maqam' }] },
      { id: 'm1_d', type: 'activity', target: 'kaabah', activity: 'act_kenali_kaabah', text: 'Berinteraksi dengan Kaabah: Cabaran "Kenali Kaabah"', xp: 100 },
      { id: 'm1_e', type: 'activity', target: 'board_hikmah', activity: 'quiz_m1', text: 'Papan "Hikmah Umrah" — jawab kuiz Misi 1', xp: 120 },
    ],
  },
  {
    id: 'm2', num: 2, title: 'Rukun Umrah', badge: 'b_m2', start: 'mataf',
    desc: 'Pelajari lima rukun umrah dan laksanakan simulasi tawaf, sa\'ie dan tahallul.',
    objectives: [
      { id: 'm2_a', type: 'activity', target: 'ustaz_hakim', activity: 'dlg_rukun', text: 'Bercakap dengan Ustaz Hakim (Mutawwif)', xp: 50 },
      { id: 'm2_b', type: 'activity', target: 'board_rukun', activity: 'act_order_rukun', text: 'Susun "Tertib Rukun Umrah"', xp: 80 },
      { id: 'm2_c', type: 'tawaf', target: 'hs_hajar', brief: 'tawaf_brief', text: 'Mulakan tawaf di Hajar Aswad — 7 pusingan', xp: 150 },
      { id: 'm2_d', type: 'activity', target: 'hs_maqam', activity: 'act_solat_tawaf', text: 'Solat sunat tawaf di belakang Maqam Ibrahim', xp: 50 },
      { id: 'm2_e', type: 'saie', target: 'safa', brief: 'saie_brief', text: 'Pergi ke Mas\'a dan mulakan sa\'ie di Bukit Safa', xp: 150 },
      { id: 'm2_f', type: 'activity', target: 'barber', activity: 'act_tahallul', text: 'Bertahallul dengan Encik Rahman (berhampiran Marwah)', xp: 60 },
      { id: 'm2_g', type: 'activity', target: 'ustaz_hakim', activity: 'quiz_m2', text: 'Kembali kepada Ustaz Hakim — kuiz Misi 2', xp: 120 },
    ],
  },
  {
    id: 'm3', num: 3, title: 'Wajib Umrah', badge: 'b_m3', start: 'mataf',
    desc: 'Bezakan rukun, wajib dan sunat umrah serta hukum meninggalkannya.',
    objectives: [
      { id: 'm3_a', type: 'activity', target: 'ustazah_aisyah', activity: 'dlg_wajib', text: 'Bercakap dengan Ustazah Aisyah', xp: 50 },
      { id: 'm3_b', type: 'activity', target: 'board_wajib', activity: 'act_cat_wajib', text: 'Papan "Rukun, Wajib atau Sunat?"', xp: 100 },
      { id: 'm3_c', type: 'activity', target: 'pakcik_hamid', activity: 'scn_pakcik', text: 'Bantu Pak Cik Hamid (cabaran situasi)', xp: 90 },
      { id: 'm3_c2', type: 'activity', target: 'kak_salmah', activity: 'scn_salmah', text: 'Jawab soalan Kak Salmah (haid, wuduk & sa\'ie)', xp: 100 },
      { id: 'm3_d', type: 'activity', target: 'ustazah_aisyah', activity: 'quiz_m3', text: 'Kembali kepada Ustazah Aisyah — kuiz Misi 3', xp: 120 },
    ],
  },
  {
    id: 'm4', num: 4, title: 'Syarat & Miqat', badge: 'b_m4', start: 'spawn',
    desc: 'Fahami syarat wajib umrah, miqat zamani dan makani, serta cara berniat ihram.',
    objectives: [
      { id: 'm4_a', type: 'activity', target: 'board_syarat', activity: 'act_syarat', text: 'Papan "Syarat Wajib Umrah"', xp: 80 },
      { id: 'm4_b', type: 'activity', target: 'ustaz_zaid', activity: 'dlg_miqat', text: 'Bercakap dengan Ustaz Zaid di Zon Miqat', xp: 50 },
      { id: 'm4_c', type: 'activity', target: 'board_miqat', activity: 'act_match_miqat', text: 'Papan "Peta Miqat" — padankan miqat', xp: 100 },
      { id: 'm4_d', type: 'activity', target: 'miqat_pavilion', activity: 'act_niat', text: 'Masuk Masjid Miqat: persediaan & niat ihram', xp: 100 },
      { id: 'm4_e', type: 'activity', target: 'ustaz_zaid', activity: 'quiz_m4', text: 'Kembali kepada Ustaz Zaid — kuiz Misi 4', xp: 120 },
    ],
  },
  {
    id: 'm5', num: 5, title: 'Larangan Ihram', badge: 'b_m5', start: 'mataf',
    desc: 'Kenal pasti larangan semasa ihram bagi lelaki, wanita dan kedua-duanya.',
    objectives: [
      { id: 'm5_a', type: 'activity', target: 'ustazah_aisyah', activity: 'dlg_larangan', text: 'Bercakap dengan Ustazah Aisyah tentang larangan ihram', xp: 50 },
      { id: 'm5_b', type: 'activity', target: 'beg_jemaah', activity: 'act_beg', text: 'Periksa "Beg Jemaah" di Dataran Persediaan', xp: 100 },
      { id: 'm5_c', type: 'visit', text: 'Nasihati 3 jemaah di Mataf (cabaran situasi)', xp: 120, targets: [
        { id: 'jemaah_1', activity: 'scn_jemaah1' }, { id: 'jemaah_2', activity: 'scn_jemaah2' }, { id: 'jemaah_3', activity: 'scn_jemaah3' }] },
      { id: 'm5_d', type: 'activity', target: 'ustazah_aisyah', activity: 'quiz_m5', text: 'Kembali kepada Ustazah Aisyah — kuiz Misi 5', xp: 120 },
    ],
  },
  {
    id: 'm6', num: 6, title: 'Cabaran Umrah Lengkap', badge: 'b_m6', start: 'spawn', timed: true,
    desc: 'Laksanakan umrah lengkap mengikut tertib dan lulus peperiksaan akhir untuk menjadi Duta Umrah.',
    objectives: [
      { id: 'm6_a', type: 'activity', target: 'ustaz_amin', activity: 'm6_brief', text: 'Terima taklimat daripada Ustaz Amin', xp: 30 },
      { id: 'm6_b', type: 'activity', target: 'miqat_pavilion', activity: 'm6_niat', text: 'Berniat ihram di Masjid Miqat', xp: 60, effect: 'talbiah' },
      { id: 'm6_c', type: 'tawaf', target: 'hs_hajar', brief: null, text: 'Tawaf 7 pusingan (mula di Hajar Aswad)', xp: 200 },
      { id: 'm6_d', type: 'activity', target: 'hs_maqam', activity: 'act_solat_tawaf', text: 'Solat sunat tawaf di belakang Maqam Ibrahim', xp: 50 },
      { id: 'm6_e', type: 'saie', target: 'safa', brief: null, text: 'Sa\'ie 7 kali (mula di Safa)', xp: 200 },
      { id: 'm6_f', type: 'activity', target: 'barber', activity: 'act_tahallul', text: 'Bertahallul', xp: 60 },
      { id: 'm6_g', type: 'activity', target: 'ustaz_amin', activity: 'final_exam', text: 'Kembali kepada Ustaz Amin — Peperiksaan Akhir', xp: 250 },
    ],
  },
];

export function getMission(id) { return MISSIONS.find((m) => m.id === id); }
