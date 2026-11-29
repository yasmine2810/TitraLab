/**
 * Database Senyawa Kimia Komprehensif untuk Smart pH Calculator
 * Menyimpan data senyawa asam, basa, garam, dan amfoter lengkap dengan:
 * - Rumus kimia (standar & Unicode)
 * - Nama senyawa bahasa Indonesia baku
 * - Klasifikasi / Kategori senyawa
 * - Tetapan ionisasi (Ka, Kb, Ka1, Ka2, Ka3)
 * - Valensi ionisasi
 * - Persamaan reaksi ionisasi / hidrolisis
 * - Deskripsi & aplikasi kehidupan sehari-hari
 */

export const DATABASE_SENYAWA = [
  // ==========================================
  // 1. ASAM KUAT
  // ==========================================
  {
    id: 'hcl',
    rumus: 'HCl',
    rumusFormat: 'HCl',
    nama: 'Asam Klorida',
    alias: ['klorida', 'asam lambung', 'hidrogen klorida'],
    kategori: 'asam_kuat',
    kategoriLabel: 'Asam Kuat',
    valensi: 1,
    reaksi: 'HCl(aq) → H⁺(aq) + Cl⁻(aq)',
    deskripsi: 'Asam kuat monoprotik yang terionisasi 100% sempurna dalam air. Merupakan komponen utama asam lambung manusia dan pereaksi laboratorium penting.',
    kation: 'H⁺',
    anion: 'Cl⁻',
    contohMolaritas: '0,01'
  },
  {
    id: 'hno3',
    rumus: 'HNO3',
    rumusFormat: 'HNO₃',
    nama: 'Asam Nitrat',
    alias: ['nitrat', 'asam sendawa'],
    kategori: 'asam_kuat',
    kategoriLabel: 'Asam Kuat',
    valensi: 1,
    reaksi: 'HNO₃(aq) → H⁺(aq) + NO₃⁻(aq)',
    deskripsi: 'Asam kuat monoprotik dan oksidator kuat. Banyak digunakan dalam sintesis pupuk amonium nitrat dan industri bahan peledak.',
    kation: 'H⁺',
    anion: 'NO₃⁻',
    contohMolaritas: '0,05'
  },
  {
    id: 'h2so4',
    rumus: 'H2SO4',
    rumusFormat: 'H₂SO₄',
    nama: 'Asam Sulfat',
    alias: ['sulfat', 'air aki', 'oleum'],
    kategori: 'asam_kuat_poliprotik',
    kategoriLabel: 'Asam Kuat Diprotik',
    valensi: 2,
    ka2: 1.2e-2, // Ka2 untuk HSO4-
    reaksi: 'Tahap 1: H₂SO₄(aq) → H⁺(aq) + HSO₄⁻(aq) (sempurna)\nTahap 2: HSO₄⁻(aq) ⇌ H⁺(aq) + SO₄²⁻(aq) (Ka₂ = 1,2 × 10⁻²)',
    deskripsi: 'Asam diprotik dengan disosiasi tahap pertama sempurna dan disosiasi tahap kedua memiliki kesetimbangan dengan Ka₂ = 1,2 × 10⁻². Digunakan sebagai elektrolit aki kendaraan.',
    kation: 'H⁺',
    anion: 'SO₄²⁻',
    contohMolaritas: '0,02'
  },
  {
    id: 'hbr',
    rumus: 'HBr',
    rumusFormat: 'HBr',
    nama: 'Asam Bromida',
    alias: ['hidrogen bromida', 'bromida'],
    kategori: 'asam_kuat',
    kategoriLabel: 'Asam Kuat',
    valensi: 1,
    reaksi: 'HBr(aq) → H⁺(aq) + Br⁻(aq)',
    deskripsi: 'Asam halida yang sangat kuat, terionisasi sempurna dalam larutan air.',
    kation: 'H⁺',
    anion: 'Br⁻',
    contohMolaritas: '0,01'
  },
  {
    id: 'hi',
    rumus: 'HI',
    rumusFormat: 'HI',
    nama: 'Asam Iodida',
    alias: ['hidrogen iodida', 'iodida'],
    kategori: 'asam_kuat',
    kategoriLabel: 'Asam Kuat',
    valensi: 1,
    reaksi: 'HI(aq) → H⁺(aq) + I⁻(aq)',
    deskripsi: 'Salah satu asam halida terkuat karena jari-jari ion iodida yang besar memudahkan pelepasan proton H⁺.',
    kation: 'H⁺',
    anion: 'I⁻',
    contohMolaritas: '0,01'
  },
  {
    id: 'hclo4',
    rumus: 'HClO4',
    rumusFormat: 'HClO₄',
    nama: 'Asam Perklorat',
    alias: ['perklorat'],
    kategori: 'asam_kuat',
    kategoriLabel: 'Asam Kuat (Super Asam)',
    valensi: 1,
    reaksi: 'HClO₄(aq) → H⁺(aq) + ClO₄⁻(aq)',
    deskripsi: 'Asam anorganik sangat kuat dengan sifat oksidator pada konsentrasi pekat.',
    kation: 'H⁺',
    anion: 'ClO₄⁻',
    contohMolaritas: '0,01'
  },

  // ==========================================
  // 2. ASAM LEMAH MONOPROTIK
  // ==========================================
  {
    id: 'ch3cooh',
    rumus: 'CH3COOH',
    rumusFormat: 'CH₃COOH',
    nama: 'Asam Asetat',
    alias: ['asam cuka', 'cuka', 'etanoat', 'asam etanoat'],
    kategori: 'asam_lemah',
    kategoriLabel: 'Asam Lemah Monoprotik',
    valensi: 1,
    ka: 1.8e-5,
    reaksi: 'CH₃COOH(aq) ⇌ H⁺(aq) + CH₃COO⁻(aq)',
    deskripsi: 'Asam karboksilat sederhana yang terkandung dalam cuka dapur (sekitar 4-8%). Memiliki tetapan ionisasi Ka = 1,8 × 10⁻⁵.',
    kation: 'H⁺',
    anion: 'CH₃COO⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'hcooh',
    rumus: 'HCOOH',
    rumusFormat: 'HCOOH',
    nama: 'Asam Format',
    alias: ['asam semut', 'metanoat', 'asam metanoat'],
    kategori: 'asam_lemah',
    kategoriLabel: 'Asam Lemah Monoprotik',
    valensi: 1,
    ka: 1.8e-4,
    reaksi: 'HCOOH(aq) ⇌ H⁺(aq) + HCOO⁻(aq)',
    deskripsi: 'Asam karboksilat paling sederhana, ditemukan secara alami pada sengatan semut dan lebah.',
    kation: 'H⁺',
    anion: 'HCOO⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'hf',
    rumus: 'HF',
    rumusFormat: 'HF',
    nama: 'Asam Fluorida',
    alias: ['hidrogen fluorida', 'fluorida'],
    kategori: 'asam_lemah',
    kategoriLabel: 'Asam Lemah Monoprotik',
    valensi: 1,
    ka: 6.8e-4,
    reaksi: 'HF(aq) ⇌ H⁺(aq) + F⁻(aq)',
    deskripsi: 'Asam halida yang bersifat lemah karena ikatan H-F sangat kuat akibat elektronegativitas fluor yang tinggi. Mampu mengukir kaca.',
    kation: 'H⁺',
    anion: 'F⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'hcn',
    rumus: 'HCN',
    rumusFormat: 'HCN',
    nama: 'Asam Sianida',
    alias: ['hidrogen sianida', 'sianida'],
    kategori: 'asam_lemah',
    kategoriLabel: 'Asam Lemah Monoprotik',
    valensi: 1,
    ka: 6.2e-10,
    reaksi: 'HCN(aq) ⇌ H⁺(aq) + CN⁻(aq)',
    deskripsi: 'Asam sangat lemah dan senyawa beracun yang ditemukan dalam kadar kecil pada biji tanaman tertentu (seperti singkong karet).',
    kation: 'H⁺',
    anion: 'CN⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'hno2',
    rumus: 'HNO2',
    rumusFormat: 'HNO₂',
    nama: 'Asam Nitrit',
    alias: ['nitrit'],
    kategori: 'asam_lemah',
    kategoriLabel: 'Asam Lemah Monoprotik',
    valensi: 1,
    ka: 4.5e-4,
    reaksi: 'HNO₂(aq) ⇌ H⁺(aq) + NO₂⁻(aq)',
    deskripsi: 'Asam lemah yang tidak stabil dan biasanya dibuat in situ dalam reaksi diazotasi industri pewarna.',
    kation: 'H⁺',
    anion: 'NO₂⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'c6h5cooh',
    rumus: 'C6H5COOH',
    rumusFormat: 'C₆H₅COOH',
    nama: 'Asam Benzoat',
    alias: ['benzoat', 'asam benzenakarboksilat'],
    kategori: 'asam_lemah',
    kategoriLabel: 'Asam Lemah Aromatik',
    valensi: 1,
    ka: 6.3e-5,
    reaksi: 'C₆H₅COOH(aq) ⇌ H⁺(aq) + C₆H₅COO⁻(aq)',
    deskripsi: 'Asam aromatik yang garam natriumnya banyak digunakan sebagai bahan pengawet makanan.',
    kation: 'H⁺',
    anion: 'C₆H₅COO⁻',
    contohMolaritas: '0,05'
  },

  // ==========================================
  // 3. ASAM POLIPROTIK
  // ==========================================
  {
    id: 'h3po4',
    rumus: 'H3PO4',
    rumusFormat: 'H₃PO₄',
    nama: 'Asam Fosfat',
    alias: ['ortofosfat', 'asam ortofosfat'],
    kategori: 'asam_poliprotik',
    kategoriLabel: 'Asam Triprotik',
    valensi: 3,
    ka1: 7.5e-3,
    ka2: 6.2e-8,
    ka3: 4.8e-13,
    reaksi: 'Tahap 1: H₃PO₄ ⇌ H⁺ + H₂PO₄⁻ (Ka₁ = 7,5 × 10⁻³)\nTahap 2: H₂PO₄⁻ ⇌ H⁺ + HPO₄²⁻ (Ka₂ = 6,2 × 10⁻⁸)\nTahap 3: HPO₄²⁻ ⇌ H⁺ + PO₄³⁻ (Ka₃ = 4,8 × 10⁻¹³)',
    deskripsi: 'Asam triprotik dengan tiga tetapan ionisasi bertingkat. Digunakan sebagai pengatur keasaman minuman cola dan pupuk fosfat.',
    kation: 'H⁺',
    anion: 'PO₄³⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'h2co3',
    rumus: 'H2CO3',
    rumusFormat: 'H₂CO₃',
    nama: 'Asam Karbonat',
    alias: ['karbonat', 'air soda'],
    kategori: 'asam_poliprotik',
    kategoriLabel: 'Asam Diprotik Lemah',
    valensi: 2,
    ka1: 4.3e-7,
    ka2: 5.6e-11,
    reaksi: 'Tahap 1: H₂CO₃ ⇌ H⁺ + HCO₃⁻ (Ka₁ = 4,3 × 10⁻⁷)\nTahap 2: HCO₃⁻ ⇌ H⁺ + CO₃²⁻ (Ka₂ = 5,6 × 10⁻¹¹)',
    deskripsi: 'Terbentuk dari pelarutan gas CO₂ dalam air. Merupakan sistem penyangga utama pengatur pH darah manusia (pH 7,35 - 7,45).',
    kation: 'H⁺',
    anion: 'CO₃²⁻',
    contohMolaritas: '0,05'
  },
  {
    id: 'h2c2o4',
    rumus: 'H2C2O4',
    rumusFormat: 'H₂C₂O₄',
    nama: 'Asam Oksalat',
    alias: ['oksalat'],
    kategori: 'asam_poliprotik',
    kategoriLabel: 'Asam Diprotik',
    valensi: 2,
    ka1: 5.9e-2,
    ka2: 6.4e-5,
    reaksi: 'Tahap 1: H₂C₂O₄ ⇌ H⁺ + HC₂O₄⁻ (Ka₁ = 5,9 × 10⁻²)\nTahap 2: HC₂O₄⁻ ⇌ H⁺ + C₂O₄²⁻ (Ka₂ = 6,4 × 10⁻⁵)',
    deskripsi: 'Asam diprotik organik yang ditemukan dalam bayam dan belimbing. Digunakan sebagai penghilang karat dan pemutih kayu.',
    kation: 'H⁺',
    anion: 'C₂O₄²⁻',
    contohMolaritas: '0,05'
  },
  {
    id: 'h2s',
    rumus: 'H2S',
    rumusFormat: 'H₂S',
    nama: 'Asam Sulfida',
    alias: ['hidrogen sulfida', 'gas telur busuk'],
    kategori: 'asam_poliprotik',
    kategoriLabel: 'Asam Diprotik Sangat Lemah',
    valensi: 2,
    ka1: 9.1e-8,
    ka2: 1.2e-13,
    reaksi: 'Tahap 1: H₂S ⇌ H⁺ + HS⁻ (Ka₁ = 9,1 × 10⁻⁸)\nTahap 2: HS⁻ ⇌ H⁺ + S²⁻ (Ka₂ = 1,2 × 10⁻¹³)',
    deskripsi: 'Gas berbau khas telur busuk yang terlarut dalam air sebagai asam diprotik lemah.',
    kation: 'H⁺',
    anion: 'S²⁻',
    contohMolaritas: '0,1'
  },

  // ==========================================
  // 4. BASA KUAT
  // ==========================================
  {
    id: 'naoh',
    rumus: 'NaOH',
    rumusFormat: 'NaOH',
    nama: 'Natrium Hidroksida',
    alias: ['soda api', 'kaustik soda', 'sodium hidroksida'],
    kategori: 'basa_kuat',
    kategoriLabel: 'Basa Kuat Monovalen',
    valensi: 1,
    reaksi: 'NaOH(aq) → Na⁺(aq) + OH⁻(aq)',
    deskripsi: 'Basa kuat yang terdisosiasi 100% sempurna menghasilkan ion OH⁻. Banyak digunakan dalam pembuatan sabun, pembersih pipa tersumbat, dan industri kertas.',
    kation: 'Na⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,01'
  },
  {
    id: 'koh',
    rumus: 'KOH',
    rumusFormat: 'KOH',
    nama: 'Kalium Hidroksida',
    alias: ['potas api', 'potassium hidroksida'],
    kategori: 'basa_kuat',
    kategoriLabel: 'Basa Kuat Monovalen',
    valensi: 1,
    reaksi: 'KOH(aq) → K⁺(aq) + OH⁻(aq)',
    deskripsi: 'Basa kuat monovalen dengan kelarutan tinggi, umum digunakan dalam baterai alkalin dan pembuatan sabun cair lembut.',
    kation: 'K⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,01'
  },
  {
    id: 'ba_oh_2',
    rumus: 'Ba(OH)2',
    rumusFormat: 'Ba(OH)₂',
    nama: 'Barium Hidroksida',
    alias: ['barium hidroksida', 'barita'],
    kategori: 'basa_kuat',
    kategoriLabel: 'Basa Kuat Divalen',
    valensi: 2,
    reaksi: 'Ba(OH)₂(aq) → Ba²⁺(aq) + 2OH⁻(aq)',
    deskripsi: 'Basa kuat divalen; setiap mol Ba(OH)₂ melepaskan 2 mol ion OH⁻ dalam larutan.',
    kation: 'Ba²⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,02'
  },
  {
    id: 'ca_oh_2',
    rumus: 'Ca(OH)2',
    rumusFormat: 'Ca(OH)₂',
    nama: 'Kalsium Hidroksida',
    alias: ['air kapur', 'kapur sirih', 'kapur tohor padam'],
    kategori: 'basa_kuat',
    kategoriLabel: 'Basa Kuat Divalen',
    valensi: 2,
    reaksi: 'Ca(OH)₂(aq) → Ca²⁺(aq) + 2OH⁻(aq)',
    deskripsi: 'Air kapur jenuh yang melepaskan 2 ion OH⁻ per molekul disosiasi. Larutannya sering digunakan untuk menguji keberadaan gas CO₂.',
    kation: 'Ca²⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,01'
  },
  {
    id: 'sr_oh_2',
    rumus: 'Sr(OH)2',
    rumusFormat: 'Sr(OH)₂',
    nama: 'Stronsium Hidroksida',
    alias: ['strontium hidroksida'],
    kategori: 'basa_kuat',
    kategoriLabel: 'Basa Kuat Divalen',
    valensi: 2,
    reaksi: 'Sr(OH)₂(aq) → Sr²⁺(aq) + 2OH⁻(aq)',
    deskripsi: 'Basa kuat dari golongan alkali tanah dengan dua gugus hidroksida terionisasi sempurna.',
    kation: 'Sr²⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,01'
  },
  {
    id: 'lioh',
    rumus: 'LiOH',
    rumusFormat: 'LiOH',
    nama: 'Litium Hidroksida',
    alias: ['lithium hidroksida'],
    kategori: 'basa_kuat',
    kategoriLabel: 'Basa Kuat Monovalen',
    valensi: 1,
    reaksi: 'LiOH(aq) → Li⁺(aq) + OH⁻(aq)',
    deskripsi: 'Basa kuat yang digunakan pada sistem penyerap gas karbondioksida di wahana luar angkasa dan kapal selam.',
    kation: 'Li⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,01'
  },

  // ==========================================
  // 5. BASA LEMAH
  // ==========================================
  {
    id: 'nh3',
    rumus: 'NH3',
    rumusFormat: 'NH₃',
    nama: 'Amonia (Amonium Hidroksida)',
    alias: ['nh4oh', 'amoniak', 'ammonia', 'NH₄OH'],
    kategori: 'basa_lemah',
    kategoriLabel: 'Basa Lemah Monoprotik',
    valensi: 1,
    kb: 1.8e-5,
    reaksi: 'NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)',
    deskripsi: 'Basa lemah nitrogen yang dalam air membentuk kesetimbangan ion amonium dan hidroksida dengan Kb = 1,8 × 10⁻⁵. Digunakan dalam pembersih kaca dan produksi pupuk urea.',
    kation: 'NH₄⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'ch3nh2',
    rumus: 'CH3NH2',
    rumusFormat: 'CH₃NH₂',
    nama: 'Metilamina',
    alias: ['metil amina', 'monometilamina'],
    kategori: 'basa_lemah',
    kategoriLabel: 'Basa Lemah Organik',
    valensi: 1,
    kb: 4.4e-4,
    reaksi: 'CH₃NH₂(aq) + H₂O(l) ⇌ CH₃NH₃⁺(aq) + OH⁻(aq)',
    deskripsi: 'Amina primer alifatik yang memiliki sifat basa lebih kuat dibanding amonia karena efek dorongan elektron oleh gugus metil.',
    kation: 'CH₃NH₃⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'c2h5nh2',
    rumus: 'C2H5NH2',
    rumusFormat: 'C₂H₅NH₂',
    nama: 'Etilamina',
    alias: ['etil amina'],
    kategori: 'basa_lemah',
    kategoriLabel: 'Basa Lemah Organik',
    valensi: 1,
    kb: 5.6e-4,
    reaksi: 'C₂H₅NH₂(aq) + H₂O(l) ⇌ C₂H₅NH₃⁺(aq) + OH⁻(aq)',
    deskripsi: 'Basa lemah organik turunan amonia dengan rantai etil.',
    kation: 'C₂H₅NH₃⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'c5h5n',
    rumus: 'C5H5N',
    rumusFormat: 'C₅H₅N',
    nama: 'Piridina',
    alias: ['pyridine'],
    kategori: 'basa_lemah',
    kategoriLabel: 'Basa Lemah Heterosiklik',
    valensi: 1,
    kb: 1.7e-9,
    reaksi: 'C₅H₅N(aq) + H₂O(l) ⇌ C₅H₅NH⁺(aq) + OH⁻(aq)',
    deskripsi: 'Senyawa cincin aromatik heterosiklik dengan pasangan elektron bebas pada atom nitrogen.',
    kation: 'C₅H₅NH⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'c6h5nh2',
    rumus: 'C6H5NH2',
    rumusFormat: 'C₆H₅NH₂',
    nama: 'Anilina',
    alias: ['fenilamina', 'aniline'],
    kategori: 'basa_lemah',
    kategoriLabel: 'Basa Lemah Aromatik',
    valensi: 1,
    kb: 4.3e-10,
    reaksi: 'C₆H₅NH₂(aq) + H₂O(l) ⇌ C₆H₅NH₃⁺(aq) + OH⁻(aq)',
    deskripsi: 'Basa nitrogen aromatik yang sangat lemah karena pasangan elektron bebas nitrogen beresonansi ke dalam cincin benzena.',
    kation: 'C₆H₅NH₃⁺',
    anion: 'OH⁻',
    contohMolaritas: '0,05'
  },

  // ==========================================
  // 6. GARAM NETRAL (Tidak Terhidrolisis)
  // ==========================================
  {
    id: 'nacl',
    rumus: 'NaCl',
    rumusFormat: 'NaCl',
    nama: 'Natrium Klorida',
    alias: ['garam dapur', 'sodium klorida'],
    kategori: 'garam_netral',
    kategoriLabel: 'Garam Netral (Asam Kuat + Basa Kuat)',
    reaksi: 'NaCl(aq) → Na⁺(aq) + Cl⁻(aq)\nIon Na⁺ dan Cl⁻ tidak bereaksi dengan air (tidak terhidrolisis).',
    deskripsi: 'Garam dari asam kuat (HCl) dan basa kuat (NaOH). Baik kation maupun anionnya merupakan konjugat yang sangat stabil sehingga tidak mengalami hidrolisis. Larutannya bersifat netral (pH = 7,00 pada 25 °C).',
    kation: 'Na⁺',
    anion: 'Cl⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'kno3',
    rumus: 'KNO3',
    rumusFormat: 'KNO₃',
    nama: 'Kalium Nitrat',
    alias: ['sendawa', 'potassium nitrat'],
    kategori: 'garam_netral',
    kategoriLabel: 'Garam Netral',
    reaksi: 'KNO₃(aq) → K⁺(aq) + NO₃⁻(aq)\nTidak terhidrolisis dalam air.',
    deskripsi: 'Garam dari basa kuat KOH dan asam kuat HNO₃. Larutan bersifat netral.',
    kation: 'K⁺',
    anion: 'NO₃⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'kcl',
    rumus: 'KCl',
    rumusFormat: 'KCl',
    nama: 'Kalium Klorida',
    alias: ['potasium klorida'],
    kategori: 'garam_netral',
    kategoriLabel: 'Garam Netral',
    reaksi: 'KCl(aq) → K⁺(aq) + Cl⁻(aq)\nTidak terhidrolisis dalam air.',
    deskripsi: 'Garam netral penyusun pupuk kalium dan pengganti garam dapur rendah natrium.',
    kation: 'K⁺',
    anion: 'Cl⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'na2so4',
    rumus: 'Na2SO4',
    rumusFormat: 'Na₂SO₄',
    nama: 'Natrium Sulfat',
    alias: ['sodium sulfat', 'garam glauber'],
    kategori: 'garam_netral',
    kategoriLabel: 'Garam Netral',
    reaksi: 'Na₂SO₄(aq) → 2Na⁺(aq) + SO₄²⁻(aq)\nTidak terhidrolisis secara signifikan.',
    deskripsi: 'Garam netral dari NaOH dan H₂SO₄, banyak dipakai dalam deterjen bubuk.',
    kation: 'Na⁺',
    anion: 'SO₄²⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'bacl2',
    rumus: 'BaCl2',
    rumusFormat: 'BaCl₂',
    nama: 'Barium Klorida',
    alias: ['barium chloride'],
    kategori: 'garam_netral',
    kategoriLabel: 'Garam Netral',
    reaksi: 'BaCl₂(aq) → Ba²⁺(aq) + 2Cl⁻(aq)\nTidak terhidrolisis.',
    deskripsi: 'Garam dari basa kuat Ba(OH)₂ dan asam kuat HCl.',
    kation: 'Ba²⁺',
    anion: 'Cl⁻',
    contohMolaritas: '0,05'
  },

  // ==========================================
  // 7. GARAM ASAM (Hidrolisis Kation)
  // ==========================================
  {
    id: 'nh4cl',
    rumus: 'NH4Cl',
    rumusFormat: 'NH₄Cl',
    nama: 'Amonium Klorida',
    alias: ['salmiak', 'ammonium chloride'],
    kategori: 'garam_asam',
    kategoriLabel: 'Garam Asam (Hidrolisis Parsial)',
    kb: 1.8e-5, // Kb dari NH3 konjugat
    valensiKation: 1,
    reaksi: 'Ionisasi: NH₄Cl(aq) → NH₄⁺(aq) + Cl⁻(aq)\nHidrolisis Kation: NH₄⁺(aq) + H₂O(l) ⇌ NH₃(aq) + H₃O⁺(aq)\nIon Cl⁻ tidak terhidrolisis.',
    deskripsi: 'Garam dari asam kuat (HCl) dan basa lemah (NH₃). Kation NH₄⁺ mengalami hidrolisis parsial menghasilkan ion hidronium (H₃O⁺) sehingga larutan bersifat asam (pH < 7).',
    kation: 'NH₄⁺',
    anion: 'Cl⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'nh4_2so4',
    rumus: '(NH4)2SO4',
    rumusFormat: '(NH₄)₂SO₄',
    nama: 'Amonium Sulfat',
    alias: ['pupuk za', 'ammonium sulfate'],
    kategori: 'garam_asam',
    kategoriLabel: 'Garam Asam (Divalen Kation)',
    kb: 1.8e-5,
    valensiKation: 2, // 2 kation NH4+ per molekul garam
    reaksi: 'Ionisasi: (NH₄)₂SO₄(aq) → 2NH₄⁺(aq) + SO₄²⁻(aq)\nHidrolisis: NH₄⁺(aq) + H₂O(l) ⇌ NH₃(aq) + H₃O⁺(aq)',
    deskripsi: 'Garam pupuk ZA yang melepaskan 2 ion NH₄⁺ terhidrolisis per molekul garam. Konsentrasi kation hidrolisis adalah 2 × M garam.',
    kation: 'NH₄⁺',
    anion: 'SO₄²⁻',
    contohMolaritas: '0,05'
  },
  {
    id: 'ch3nh3cl',
    rumus: 'CH3NH3Cl',
    rumusFormat: 'CH₃NH₃Cl',
    nama: 'Metilamonium Klorida',
    alias: ['metilamina hidroklorida'],
    kategori: 'garam_asam',
    kategoriLabel: 'Garam Asam Organik',
    kb: 4.4e-4,
    valensiKation: 1,
    reaksi: 'CH₃NH₃⁺(aq) + H₂O(l) ⇌ CH₃NH₂(aq) + H₃O⁺(aq)',
    deskripsi: 'Garam dari asam kuat HCl dan basa lemah CH₃NH₂. Larutannya bersifat asam karena hidrolisis kation.',
    kation: 'CH₃NH₃⁺',
    anion: 'Cl⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'alcl3',
    rumus: 'AlCl3',
    rumusFormat: 'AlCl₃',
    nama: 'Aluminium Klorida',
    alias: ['aluminium chloride'],
    kategori: 'garam_asam',
    kategoriLabel: 'Garam Asam Anorganik',
    kb: 1.4e-5, // ka Al3+ terhidrasi ~ 1.4e-5
    valensiKation: 1,
    reaksi: '[Al(H₂O)₆]³⁺(aq) + H₂O(l) ⇌ [Al(H₂O)₅(OH)]²⁺(aq) + H₃O⁺(aq)',
    deskripsi: 'Kation Al³⁺ dengan densitas muatan tinggi menarik elektron dari molekul air hidrasi menghasilkan larutan yang bersifat asam.',
    kation: 'Al³⁺',
    anion: 'Cl⁻',
    contohMolaritas: '0,05'
  },

  // ==========================================
  // 8. GARAM BASA (Hidrolisis Anion)
  // ==========================================
  {
    id: 'ch3coona',
    rumus: 'CH3COONa',
    rumusFormat: 'CH₃COONa',
    nama: 'Natrium Asetat',
    alias: ['sodium asetat', 'natrium etanoat'],
    kategori: 'garam_basa',
    kategoriLabel: 'Garam Basa (Hidrolisis Parsial)',
    ka: 1.8e-5, // Ka dari CH3COOH
    valensiAnion: 1,
    reaksi: 'Ionisasi: CH₃COONa(aq) → Na⁺(aq) + CH₃COO⁻(aq)\nHidrolisis Anion: CH₃COO⁻(aq) + H₂O(l) ⇌ CH₃COOH(aq) + OH⁻(aq)\nIon Na⁺ tidak terhidrolisis.',
    deskripsi: 'Garam dari basa kuat (NaOH) dan asam lemah (CH₃COOH). Anion asetat mengikat proton air dan melepaskan ion OH⁻, menjadikan larutan bersifat basa (pH > 7).',
    kation: 'Na⁺',
    anion: 'CH₃COO⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'na2co3',
    rumus: 'Na2CO3',
    rumusFormat: 'Na₂CO₃',
    nama: 'Natrium Karbonat',
    alias: ['soda abu', 'sodium karbonat', 'washing soda'],
    kategori: 'garam_basa',
    kategoriLabel: 'Garam Basa Kuat (Hidrolisis Anion Diprotik)',
    ka: 5.6e-11, // Ka2 dari H2CO3
    valensiAnion: 1,
    reaksi: 'Ionisasi: Na₂CO₃(aq) → 2Na⁺(aq) + CO₃²⁻(aq)\nHidrolisis Anion: CO₃²⁻(aq) + H₂O(l) ⇌ HCO₃⁻(aq) + OH⁻(aq)',
    deskripsi: 'Garam dari basa kuat NaOH dan asam lemah H₂CO₃. Anion CO₃²⁻ mengalami hidrolisis menghasilkan larutan yang sangat basa.',
    kation: 'Na⁺',
    anion: 'CO₃²⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'naf',
    rumus: 'NaF',
    rumusFormat: 'NaF',
    nama: 'Natrium Fluorida',
    alias: ['sodium fluorida'],
    kategori: 'garam_basa',
    kategoriLabel: 'Garam Basa',
    ka: 6.8e-4, // Ka HF
    valensiAnion: 1,
    reaksi: 'F⁻(aq) + H₂O(l) ⇌ HF(aq) + OH⁻(aq)',
    deskripsi: 'Garam yang digunakan dalam pasta gigi untuk memperkuat email gigi. Larutannya sedikit basa akibat hidrolisis F⁻.',
    kation: 'Na⁺',
    anion: 'F⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'kcn',
    rumus: 'KCN',
    rumusFormat: 'KCN',
    nama: 'Kalium Sianida',
    alias: ['potasium sianida'],
    kategori: 'garam_basa',
    kategoriLabel: 'Garam Basa',
    ka: 6.2e-10, // Ka HCN
    valensiAnion: 1,
    reaksi: 'CN⁻(aq) + H₂O(l) ⇌ HCN(aq) + OH⁻(aq)',
    deskripsi: 'Garam beracun dari basa kuat KOH dan asam lemah HCN. Larutannya bersifat basa kuat karena Ka HCN sangat kecil.',
    kation: 'K⁺',
    anion: 'CN⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'kno2',
    rumus: 'KNO2',
    rumusFormat: 'KNO₂',
    nama: 'Kalium Nitrit',
    alias: ['potassium nitrit'],
    kategori: 'garam_basa',
    kategoriLabel: 'Garam Basa',
    ka: 4.5e-4,
    valensiAnion: 1,
    reaksi: 'NO₂⁻(aq) + H₂O(l) ⇌ HNO₂(aq) + OH⁻(aq)',
    deskripsi: 'Garam pengawet pangan dari KOH dan HNO₂. Larutannya bersifat basa.',
    kation: 'K⁺',
    anion: 'NO₂⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'hcoona',
    rumus: 'HCOONa',
    rumusFormat: 'HCOONa',
    nama: 'Natrium Format',
    alias: ['sodium format', 'natrium metanoat'],
    kategori: 'garam_basa',
    kategoriLabel: 'Garam Basa',
    ka: 1.8e-4,
    valensiAnion: 1,
    reaksi: 'HCOO⁻(aq) + H₂O(l) ⇌ HCOOH(aq) + OH⁻(aq)',
    deskripsi: 'Garam dari NaOH dan HCOOH yang larutannya bersifat sedikit basa.',
    kation: 'Na⁺',
    anion: 'HCOO⁻',
    contohMolaritas: '0,1'
  },

  // ==========================================
  // 9. GARAM ASAM LEMAH + BASA LEMAH
  // ==========================================
  {
    id: 'nh4ch3coo',
    rumus: 'NH4CH3COO',
    rumusFormat: 'NH₄CH₃COO',
    nama: 'Amonium Asetat',
    alias: ['ammonium asetat', 'ch3coonh4'],
    kategori: 'garam_lemah_lemah',
    kategoriLabel: 'Garam Asam Lemah & Basa Lemah',
    ka: 1.8e-5, // Ka CH3COOH
    kb: 1.8e-5, // Kb NH3
    reaksi: 'Kation: NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺\nAnion: CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻\n[H⁺] = √((Kw × Ka) / Kb)',
    deskripsi: 'Kedua ion kation dan anion terhidrolisis bersamaan. Karena Ka asam asetat (1,8 × 10⁻⁵) sama persis dengan Kb amonia (1,8 × 10⁻⁵), larutan memiliki pH netral tepat 7,00 pada 25 °C terlepas dari konsentrasinya.',
    kation: 'NH₄⁺',
    anion: 'CH₃COO⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'nh4cn',
    rumus: 'NH4CN',
    rumusFormat: 'NH₄CN',
    nama: 'Amonium Sianida',
    alias: ['ammonium sianida'],
    kategori: 'garam_lemah_lemah',
    kategoriLabel: 'Garam Asam Lemah & Basa Lemah',
    ka: 6.2e-10, // Ka HCN
    kb: 1.8e-5,  // Kb NH3
    reaksi: 'Kation: NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺\nAnion: CN⁻ + H₂O ⇌ HCN + OH⁻\nKarena Kb > Ka, larutan bersifat basa.',
    deskripsi: 'Kedua ion terhidrolisis. Karena nilai Kb amonia (1,8 × 10⁻⁵) jauh lebih besar daripada Ka asam sianida (6,2 × 10⁻¹⁰), larutan bersifat basa (pH > 7).',
    kation: 'NH₄⁺',
    anion: 'CN⁻',
    contohMolaritas: '0,1'
  },

  // ==========================================
  // 10. SENYAWA AMFOTER / AMFIPROTIK
  // ==========================================
  {
    id: 'nahco3',
    rumus: 'NaHCO3',
    rumusFormat: 'NaHCO₃',
    nama: 'Natrium Bikarbonat',
    alias: ['baking soda', 'soda kue', 'sodium bikarbonat', 'natrium hidrogen karbonat'],
    kategori: 'amfoter',
    kategoriLabel: 'Garam Amfiprotik (Amfoter)',
    ka1: 4.3e-7,  // Ka1 H2CO3
    ka2: 5.6e-11, // Ka2 H2CO3
    reaksi: 'Sebagai Asam: HCO₃⁻(aq) ⇌ H⁺(aq) + CO₃²⁻(aq) (Ka₂)\nSebagai Basa: HCO₃⁻(aq) + H₂O(l) ⇌ H₂CO₃(aq) + OH⁻(aq) (Kb = Kw/Ka₁)\n[H⁺] ≈ √(Ka₁ × Ka₂)',
    deskripsi: 'Ion bikarbonat (HCO₃⁻) dapat bertindak sebagai donor proton (asam Brønsted) sekaligus akseptor proton (basa Brønsted). pH dihitung dengan [H⁺] ≈ √(Ka₁ × Ka₂) menghasilkan pH ≈ 8,31 (sedikit basa).',
    kation: 'Na⁺',
    anion: 'HCO₃⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'nah2po4',
    rumus: 'NaH2PO4',
    rumusFormat: 'NaH₂PO₄',
    nama: 'Natrium Dihidrogen Fosfat',
    alias: ['monosodium fosfat', 'sodium dihidrogen fosfat'],
    kategori: 'amfoter',
    kategoriLabel: 'Garam Amfiprotik (Amfoter)',
    ka1: 7.5e-3,  // Ka1 H3PO4
    ka2: 6.2e-8,  // Ka2 H3PO4
    reaksi: 'H₂PO₄⁻ dapat mendonorkan H⁺ menjadi HPO₄²⁻ (Ka₂) atau menerima H⁺ menjadi H₃PO₄ (Kb = Kw/Ka₁).\n[H⁺] ≈ √(Ka₁ × Ka₂)',
    deskripsi: 'Ion H₂PO₄⁻ bersifat amfiprotik. Nilai pH ditentukan oleh pasangan Ka₁ dan Ka₂ dari asam fosfat, menghasilkan larutan yang bersifat sedikit asam (pH ≈ 4,67).',
    kation: 'Na⁺',
    anion: 'H₂PO₄⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'na2hpo4',
    rumus: 'Na2HPO4',
    rumusFormat: 'Na₂HPO₄',
    nama: 'Dinatrium Hidrogen Fosfat',
    alias: ['disodium fosfat', 'dinatrium fosfat'],
    kategori: 'amfoter',
    kategoriLabel: 'Garam Amfiprotik (Amfoter)',
    ka1: 6.2e-8,  // Ka2 H3PO4
    ka2: 4.8e-13, // Ka3 H3PO4
    reaksi: 'HPO₄²⁻ dapat mendonorkan H⁺ menjadi PO₄³⁻ (Ka₃) atau menerima H⁺ menjadi H₂PO₄⁻ (Kb = Kw/Ka₂).\n[H⁺] ≈ √(Ka₂ × Ka₃)',
    deskripsi: 'Ion HPO₄²⁻ bertindak sebagai spesi amfiprotik kedua pada sistem fosfat. Dihitung dengan √(Ka₂ × Ka₃) menghasilkan larutan sedikit basa (pH ≈ 9,77).',
    kation: 'Na⁺',
    anion: 'HPO₄²⁻',
    contohMolaritas: '0,1'
  },
  {
    id: 'khco3',
    rumus: 'KHCO3',
    rumusFormat: 'KHCO₃',
    nama: 'Kalium Bikarbonat',
    alias: ['potasium bikarbonat'],
    kategori: 'amfoter',
    kategoriLabel: 'Garam Amfiprotik (Amfoter)',
    ka1: 4.3e-7,
    ka2: 5.6e-11,
    reaksi: 'HCO₃⁻ bertindak sebagai spesi amfoter dalam air.\n[H⁺] ≈ √(Ka₁ × Ka₂)',
    deskripsi: 'Sumber ion bikarbonat alternatif yang digunakan dalam pembuatan kue bebas natrium dan alat pemadam kebakaran kering.',
    kation: 'K⁺',
    anion: 'HCO₃⁻',
    contohMolaritas: '0,1'
  }
];

/**
 * Normalisasi string query pencarian untuk pencocokan yang fleksibel
 */
export function normalisasiTeks(teks) {
  if (!teks) return '';
  return teks
    .toLowerCase()
    .replace(/[₂²]/g, '2')
    .replace(/[₃³]/g, '3')
    .replace(/[₄⁴]/g, '4')
    .replace(/[₅⁵]/g, '5')
    .replace(/[₆⁶]/g, '6')
    .replace(/[⁺\+]/g, '')
    .replace(/[⁻\-]/g, '')
    .replace(/[\s\(\)]/g, '')
    .trim();
}

/**
 * Mencari senyawa dari database berdasarkan query nama, rumus, atau alias
 */
export function cariSenyawa(query) {
  if (!query || query.trim() === '') return [];
  const qNorm = normalisasiTeks(query);
  const qRaw = query.toLowerCase().trim();

  return DATABASE_SENYAWA.filter((s) => {
    // Cek kecocokan langsung pada rumus
    const rumusNorm = normalisasiTeks(s.rumus);
    const rumusFormatNorm = normalisasiTeks(s.rumusFormat);
    if (rumusNorm.includes(qNorm) || rumusFormatNorm.includes(qNorm)) return true;

    // Cek kecocokan pada nama senyawa
    const namaNorm = s.nama.toLowerCase();
    if (namaNorm.includes(qRaw)) return true;

    // Cek alias
    if (s.alias && s.alias.some(a => a.toLowerCase().includes(qRaw) || normalisasiTeks(a).includes(qNorm))) {
      return true;
    }

    return false;
  });
}

/**
 * Mengidentifikasi senyawa secara presisi dari teks input pengguna
 * Mengembalikan objek senyawa jika ditemukan, atau null jika tidak terdaftar
 */
export function identifikasiSenyawa(input) {
  if (!input || input.trim() === '') return null;
  const inputNorm = normalisasiTeks(input);
  const inputRaw = input.toLowerCase().trim();

  // 1. Coba kecocokan eksak pada rumus atau nama
  const eksak = DATABASE_SENYAWA.find((s) => {
    if (normalisasiTeks(s.rumus) === inputNorm) return true;
    if (normalisasiTeks(s.rumusFormat) === inputNorm) return true;
    if (s.nama.toLowerCase() === inputRaw) return true;
    if (s.alias && s.alias.some(a => a.toLowerCase() === inputRaw || normalisasiTeks(a) === inputNorm)) {
      return true;
    }
    return false;
  });

  if (eksak) return eksak;

  // 2. Jika tidak ada yang eksak, coba awalan rumus yang cocok
  const parsial = DATABASE_SENYAWA.find((s) => {
    return normalisasiTeks(s.rumus).startsWith(inputNorm) || 
           s.nama.toLowerCase().startsWith(inputRaw);
  });

  return parsial || null;
}
