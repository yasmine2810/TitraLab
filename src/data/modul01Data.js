/**
 * Data Lengkap Modul 01: Konsep Asam Basa dan Indikator
 * Standar Kurikulum Kimia SMA/MA Kelas XI (Fase F)
 * Sesuai panduan ilmiah: Naimi (2024), OpenStax (2023), IUPAC, dan Kemendikbud (2021)
 */

// 1. Data Contoh Bahan Sehari-hari (Materi 01)
export const contohBahanSehariHari = [
  {
    id: 'jeruk',
    nama: 'Buah Jeruk / Lemon',
    kandungan: 'Asam Sitrat (C₆H₈O₇)',
    sifat: 'Asam',
    pH: '2,2 – 2,5',
    icon: '🍋',
    penjelasan: 'Mengandung asam sitrat alami yang melepaskan ion H⁺ dalam air, memberikan rasa masam khas dan memerahkan kertas lakmus biru.'
  },
  {
    id: 'cuka',
    nama: 'Cuka Dapur',
    kandungan: 'Asam Asetat (CH₃COOH)',
    sifat: 'Asam',
    pH: '2,4 – 2,8',
    icon: '🍶',
    penjelasan: 'Larutan asam asetat encer (~5%) yang terionisasi sebagian (asam lemah) dalam air menghasilkan ion H₃O⁺ dan CH₃COO⁻.'
  },
  {
    id: 'sabun',
    nama: 'Sabun Mandi / Detergen',
    kandungan: 'Garam Natrium Stearat & Basa Lemah',
    sifat: 'Basa',
    pH: '9,0 – 10,0',
    icon: '🧼',
    penjelasan: 'Bersifat basa licin di kulit, melepaskan ion OH⁻ melalui hidrolisis anion asam lemak, serta membirukan kertas lakmus merah.'
  },
  {
    id: 'soda-kue',
    nama: 'Soda Kue (Baking Soda)',
    kandungan: 'Natrium Bikarbonat (NaHCO₃)',
    sifat: 'Basa Lemah',
    pH: '8,3 – 8,5',
    icon: '🧁',
    penjelasan: 'Garam yang dalam air terhidrolisis parsial menghasilkan ion bikarbonat (HCO₃⁻) dan hidroksida (OH⁻), bersifat basa lembut.'
  },
  {
    id: 'air-murni',
    nama: 'Air Murni (Akuades)',
    kandungan: 'H₂O Murni',
    sifat: 'Netral',
    pH: '7,0 pada 25°C',
    icon: '💧',
    penjelasan: 'Air murni mengalami autoionisasi membentuk ion H⁺ dan OH⁻ dengan konsentrasi seimbang sama besar (10⁻⁷ M).'
  },
  {
    id: 'tomat',
    nama: 'Jus Tomat',
    kandungan: 'Asam Malat & Asam Sitrat',
    sifat: 'Asam',
    pH: '4,0 – 4,4',
    icon: '🍅',
    penjelasan: 'Mengandung asam organik lemah yang memberikan sifat asam sedang pada jus tomat.'
  }
];

// 2. Data Tantangan Interaktif "Acid or Base Challenge" (Materi 01)
export const acidBaseChallengeItems = [
  {
    id: 'item-1',
    nama: 'Air Lemon Segar',
    kategoriBenar: 'asam',
    penjelasan: 'Air lemon mengandung asam sitrat dengan pH sekitar 2,2, tergolong asam karena [H⁺] > [OH⁻].'
  },
  {
    id: 'item-2',
    nama: 'Larutan Sabun Mandi',
    kategoriBenar: 'basa',
    penjelasan: 'Sabun mengandung garam basa yang dalam air melepaskan ion OH⁻, memiliki pH > 7 dan terasa licin.'
  },
  {
    id: 'item-3',
    nama: 'Air Murni (Akuades 25°C)',
    kategoriBenar: 'netral',
    penjelasan: 'Akuades pada 25°C memiliki [H⁺] = [OH⁻] = 10⁻⁷ M sehingga pH tepat bernilai 7,0.'
  },
  {
    id: 'item-4',
    nama: 'Cuka Makan (CH₃COOH)',
    kategoriBenar: 'asam',
    penjelasan: 'Cuka dapur mengandung asam asetat yang memerahkan kertas lakmus biru, ber-pH ~2,5.'
  },
  {
    id: 'item-5',
    nama: 'Soda Kue (NaHCO₃)',
    kategoriBenar: 'basa',
    penjelasan: 'Larutan soda kue melepaskan sedikit ion OH⁻ dari hidrolisis bikarbonat, memiliki pH ~8,4 (basa lemah).'
  },
  {
    id: 'item-6',
    nama: 'Air Laut Alami',
    kategoriBenar: 'basa',
    penjelasan: 'Air laut mengandung ion bikarbonat dan karbonat terlarut dengan pH alami antara 7,8 – 8,3 (sedikit basa).'
  }
];

// 3. Data Indikator Buatan (Materi 03)
export const daftarIndikatorBuatan = [
  {
    nama: 'Metil Jingga (Methyl Orange)',
    singkatan: 'MO',
    rentangPH: '3,1 – 4,4',
    warnaAsam: '#ef4444', // Merah
    warnaAsamLabel: 'Merah',
    warnaBasa: '#eab308', // Kuning
    warnaBasaLabel: 'Kuning',
    catatan: 'Cocok digunakan untuk titrasi asam kuat dengan basa kuat atau asam kuat dengan basa lemah.'
  },
  {
    nama: 'Metil Merah (Methyl Red)',
    singkatan: 'MR',
    rentangPH: '4,4 – 6,2',
    warnaAsam: '#dc2626', // Merah
    warnaAsamLabel: 'Merah',
    warnaBasa: '#facc15', // Kuning
    warnaBasaLabel: 'Kuning',
    catatan: 'Mengalami perubahan warna dari merah ke kuning pada rentang transisi pH asam mendekati netral.'
  },
  {
    nama: 'Bromtimol Biru (Bromthymol Blue)',
    singkatan: 'BTB',
    rentangPH: '6,0 – 7,6',
    warnaAsam: '#facc15', // Kuning
    warnaAsamLabel: 'Kuning',
    warnaBasa: '#2563eb', // Biru
    warnaBasaLabel: 'Biru',
    catatan: 'Pada pH netral (sekitar 7,0) campuran warna menghasilkan hijau botol yang khas.'
  },
  {
    nama: 'Fenolftalein (Phenolphthalein)',
    singkatan: 'PP',
    rentangPH: '8,2 – 10,0',
    warnaAsam: '#ffffff', // Tidak Berwarna
    warnaAsamLabel: 'Tidak Berwarna (Bening)',
    warnaBasa: '#ec4899', // Merah Muda / Magenta
    warnaBasaLabel: 'Merah Muda (Magenta)',
    catatan: 'Sangat sering digunakan dalam titrasi asam kuat-basa kuat dan asam lemah-basa kuat karena perubahan warnanya sangat tegas.'
  }
];

// 4. Data Indikator Alami (Materi 03)
export const daftarIndikatorAlami = [
  {
    id: 'telang',
    nama: 'Bunga Telang (Clitoria ternatea)',
    pigmen: 'Antosianin (Ternatin)',
    warnaAsal: '#2563eb', // Biru tua
    warnaAsam: '#d946ef', // Merah keunguan / magenta
    warnaNetral: '#3b82f6', // Biru terang
    warnaBasa: '#10b981', // Hijau toska hingga kuning pucat
    penjelasan: 'Kaya pigmen ternatin (turunan delfinidin). Dalam suasana asam struktur molekul antosianin membentuk kation flavilium yang berwarna merah muda/keunguan, sedangkan dalam suasana basa berubah menjadi bentuk kuinonoid hijau.'
  },
  {
    id: 'kubis-ungu',
    nama: 'Kubis Ungu (Red Cabbage)',
    pigmen: 'Sianidin-3-glukosida (Antosianin)',
    warnaAsal: '#7c3aed', // Ungu
    warnaAsam: '#ef4444', // Merah cerah
    warnaNetral: '#8b5cf6', // Ungu
    warnaBasa: '#10b981', // Hijau kekuningan
    penjelasan: 'Sangat peka terhadap spektrum pH luas: merah pekat pada pH < 2, merah muda pada pH 3-4, ungu pada pH netral 7, biru pada pH 8, hijau pada pH 9-11, dan kuning pada pH > 12.'
  },
  {
    id: 'kunyit',
    nama: 'Kunyit (Curcuma longa)',
    pigmen: 'Kurkuminoid (Kurkumin)',
    warnaAsal: '#eab308', // Kuning kunyit
    warnaAsam: '#facc15', // Kuning terang stabil
    warnaNetral: '#eab308', // Kuning
    warnaBasa: '#b91c1c', // Merah kecokelatan pekat
    penjelasan: 'Kurkumin mengalami deprotonasi pada gugus fenolik dalam kondisi basa (pH > 8,5), mengubah warnanya secara dramatis menjadi merah bata/kecokelatan.'
  },
  {
    id: 'bunga-sepatu',
    nama: 'Kembang Sepatu (Hibiscus rosa-sinensis)',
    pigmen: 'Antosianin (Sianidin)',
    warnaAsal: '#dc2626', // Merah marun
    warnaAsam: '#f43f5e', // Merah terang
    warnaNetral: '#991b1b', // Merah gelap
    warnaBasa: '#047857', // Hijau gelap
    penjelasan: 'Ekstrak mahkota bunga sepatu merah menghasilkan warna merah cerah saat ditetesi larutan asam dan berubah menjadi hijau gelap dalam suasana basa kuat.'
  }
];

// 5. Data 10 Soal Evaluasi Pembelajaran Modul 01 (Lengkap & Terstandar)
export const evaluasiModul01 = [
  {
    id: 1,
    topik: 'Pengertian Asam dan Basa',
    pertanyaan: 'Berdasarkan sifat makroskopisnya di laboratorium, larutan asam dan basa memiliki karakteristik khas. Pernyataan berikut yang paling tepat mengenai larutan asam adalah...',
    pilihan: [
      { id: 'a', teks: 'Memiliki nilai pH > 7 pada 25°C dan membirukan kertas lakmus merah', benar: false },
      { id: 'b', teks: 'Mengubah warna lakmus biru menjadi merah dan memiliki aktivitas ion [H⁺] > [OH⁻]', benar: true },
      { id: 'c', teks: 'Terasa licin di kulit dan menghasilkan ion OH⁻ bebas sebagai satu-satunya ion dalam air', benar: false },
      { id: 'd', teks: 'Tidak dapat menghantarkan arus listrik meskipun dilarutkan ke dalam akuades', benar: false }
    ],
    pembahasan: 'Larutan asam memiliki aktivitas ion hidrogen [H⁺] lebih besar daripada ion hidroksida [OH⁻], nilai pH < 7 pada suhu 25°C, dan mengubah warna kertas lakmus biru menjadi merah.'
  },
  {
    id: 2,
    topik: 'Teori Arrhenius',
    pertanyaan: 'Menurut teori asam basa Svante Arrhenius, asam didefinisikan sebagai zat yang...',
    pilihan: [
      { id: 'a', teks: 'Mendonorkan pasangan elektron bebas kepada spesi lain', benar: false },
      { id: 'b', teks: 'Menghasilkan ion hidrogen (H⁺ atau H₃O⁺) ketika dilarutkan dalam air', benar: true },
      { id: 'c', teks: 'Menerima proton dari pelarut non-polar', benar: false },
      { id: 'd', teks: 'Menerima pasangan elektron membentuk ikatan kovalen koordinasi', benar: false }
    ],
    pembahasan: 'Teori Arrhenius menyatakan bahwa asam adalah senyawa yang melepaskan/menghasilkan ion H⁺ (atau ion hidronium H₃O⁺) dalam pelarut air (HCl(aq) → H⁺(aq) + Cl⁻(aq)), sedangkan basa melepaskan ion OH⁻.'
  },
  {
    id: 3,
    topik: 'Teori Brønsted-Lowry',
    pertanyaan: 'Perhatikan reaksi kesetimbangan berikut:\nNH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)\nBerdasarkan teori Brønsted-Lowry, spesi yang bertindak sebagai asam dan alasannya adalah...',
    pilihan: [
      { id: 'a', teks: 'NH₃, karena menerima ion H⁺ dari air', benar: false },
      { id: 'b', teks: 'H₂O, karena mendonorkan proton (H⁺) kepada molekul NH₃', benar: true },
      { id: 'c', teks: 'NH₄⁺, karena menerima proton dari ion OH⁻', benar: false },
      { id: 'd', teks: 'OH⁻, karena bertindak sebagai donor proton utama', benar: false }
    ],
    pembahasan: 'Menurut Brønsted-Lowry, asam adalah donor proton (H⁺). Pada reaksi di atas, H₂O mendonorkan H⁺ kepada NH₃ sehingga H₂O bertindak sebagai asam, dan NH₃ yang menerima proton bertindak sebagai basa.'
  },
  {
    id: 4,
    topik: 'Pasangan Asam Basa Konjugasi',
    pertanyaan: 'Pasangan asam-basa konjugasi yang tepat pada reaksi:\nCH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq) adalah...',
    pilihan: [
      { id: 'a', teks: 'CH₃COOH dan H₂O', benar: false },
      { id: 'b', teks: 'CH₃COOH dan CH₃COO⁻', benar: true },
      { id: 'c', teks: 'H₂O dan CH₃COO⁻', benar: false },
      { id: 'd', teks: 'CH₃COOH dan H₃O⁺', benar: false }
    ],
    pembahasan: 'Pasangan asam-basa konjugasi berbeda hanya oleh satu ion H⁺. Asam CH₃COOH setelah melepaskan H⁺ berubah menjadi basa konjugasi CH₃COO⁻. Begitu pula H₂O (basa) dengan H₃O⁺ (asam konjugasi).'
  },
  {
    id: 5,
    topik: 'Teori Lewis',
    pertanyaan: 'Pada pembentukan senyawa kompleks BF₃·NH₃ dari reaksi antara boron trifluorida (BF₃) dan amonia (NH₃), BF₃ bertindak sebagai asam Lewis karena...',
    pilihan: [
      { id: 'a', teks: 'Melepaskan ion H⁺ ke dalam campuran reaksi', benar: false },
      { id: 'b', teks: 'Menerima pasangan elektron bebas (PEB) dari atom nitrogen pada NH₃', benar: true },
      { id: 'c', teks: 'Mendonorkan pasangan elektron bebas kepada atom nitrogen', benar: false },
      { id: 'd', teks: 'Mengalami ionisasi menghasilkan ion F⁻ dan B³⁺', benar: false }
    ],
    pembahasan: 'Teori Gilbert N. Lewis mendefinisikan asam sebagai akseptor pasangan elektron bebas (PEB). Atom boron pada BF₃ memiliki orbital p kosong (hanya 6 elektron valensi) yang siap menerima sepasang elektron dari NH₃.'
  },
  {
    id: 6,
    topik: 'Indikator Alami',
    pertanyaan: 'Ekstrak bunga telang dan kubis ungu dapat digunakan sebagai indikator alami asam basa karena mengandung pigmen...',
    pilihan: [
      { id: 'a', teks: 'Klorofil yang stabil pada segala kondisi asam dan basa', benar: false },
      { id: 'b', teks: 'Antosianin yang mengalami perubahan struktur molekul dan warna akibat perubahan pH', benar: true },
      { id: 'c', teks: 'Karotenoid yang tidak larut dalam air dan mengendap pada suasana netral', benar: false },
      { id: 'd', teks: 'Tanin yang hanya bereaksi dengan logam berat', benar: false }
    ],
    pembahasan: 'Antosianin adalah pigmen alami larut air yang peka terhadap derajat keasaman. Perubahan protonasi pada molekul antosianin mengubah sistem ikatan rangkap terkonjugasi sehingga menyerap panjang gelombang cahaya yang berbeda (menghasilkan warna berbeda).'
  },
  {
    id: 7,
    topik: 'Indikator Buatan',
    pertanyaan: 'Suatu larutan tidak berwarna saat ditetesi indikator fenolftalein (PP), namun menghasilkan warna kuning saat ditetesi bromtimol biru (BTB). Perkiraan rentang pH larutan tersebut adalah...',
    pilihan: [
      { id: 'a', teks: 'pH < 6,0', benar: true },
      { id: 'b', teks: '6,0 < pH < 7,6', benar: false },
      { id: 'c', teks: '7,6 < pH < 8,2', benar: false },
      { id: 'd', teks: 'pH > 10,0', benar: false }
    ],
    pembahasan: 'PP tidak berwarna menandakan pH < 8,2. BTB berwarna kuning menandakan pH < 6,0. Irisan dari kedua hasil pengamatan tersebut adalah pH < 6,0 (bersifat asam).'
  },
  {
    id: 8,
    topik: 'Indikator Universal',
    pertanyaan: 'Keunggulan utama penggunaan kertas indikator universal dibandingkan kertas lakmus merah dan biru adalah...',
    pilihan: [
      { id: 'a', teks: 'Dapat digunakan berkali-kali tanpa perlu dibuang', benar: false },
      { id: 'b', teks: 'Dapat memberikan perkiraan nilai pH secara kuantitatif melalui skala warna 0–14', benar: true },
      { id: 'c', teks: 'Hanya bereaksi dengan larutan yang memiliki konsentrasi di atas 1 M', benar: false },
      { id: 'd', teks: 'Tidak terpengaruh oleh suhu larutan saat pengukuran dilakukan', benar: false }
    ],
    pembahasan: 'Kertas lakmus hanya memberikan informasi kualitatif (asam atau basa), sedangkan indikator universal mengandung campuran zat indikator yang memberikan gradasi warna spesifik pada skala 0–14 sehingga nilai pH larutan dapat diperkirakan.'
  },
  {
    id: 9,
    topik: 'Konsep pH',
    pertanyaan: 'Søren Sørensen mendefinisikan pH sebagai fungsi negatif logaritma konsentrasi ion hidrogen (pH = −log [H⁺]). Apabila konsentrasi ion H⁺ dalam suatu larutan meningkat 100 kali lipat, maka nilai pH larutan akan...',
    pilihan: [
      { id: 'a', teks: 'Naik sebesar 2 satuan', benar: false },
      { id: 'b', teks: 'Turun sebesar 2 satuan', benar: true },
      { id: 'c', teks: 'Naik sebesar 100 satuan', benar: false },
      { id: 'd', teks: 'Turun menjadi separuh dari nilai semula', benar: false }
    ],
    pembahasan: 'Karena skala pH adalah logaritmik terbalik bertetapan 10, peningkatan konsentrasi ion H⁺ sebesar 10² (100 kali) menyebabkan nilai pH berkurang sebesar 2 satuan (−log(10²) = −2).'
  },
  {
    id: 10,
    topik: 'Perhitungan pH',
    pertanyaan: 'Suatu larutan asam klorida (HCl) memiliki konsentrasi ion hidrogen sebesar 1,0 × 10⁻⁴ M. Berapakah nilai pH larutan tersebut dan bagaimana sifatnya?',
    pilihan: [
      { id: 'a', teks: 'pH = 10, bersifat basa', benar: false },
      { id: 'b', teks: 'pH = 4, bersifat asam', benar: true },
      { id: 'c', teks: 'pH = 14, bersifat netral', benar: false },
      { id: 'd', teks: 'pH = 1, bersifat sangat asam', benar: false }
    ],
    pembahasan: 'pH = −log [H⁺] = −log(1,0 × 10⁻⁴) = 4,0. Karena pada suhu 25°C nilai pH < 7, maka larutan tersebut bersifat asam.'
  }
];

// 6. Data Glosarium Modul 01
export const glosariumModul01 = [
  {
    istilah: 'Asam',
    definisi: 'Senyawa yang dalam air meningkatkan konsentrasi ion H⁺ (Arrhenius), bertindak sebagai donor proton (Brønsted-Lowry), atau bertindak sebagai akseptor pasangan elektron (Lewis).'
  },
  {
    istilah: 'Basa',
    definisi: 'Senyawa yang dalam air menghasilkan ion OH⁻ (Arrhenius), bertindak sebagai akseptor proton (Brønsted-Lowry), atau bertindak sebagai donor pasangan elektron bebas (Lewis).'
  },
  {
    istilah: 'Proton (H⁺)',
    definisi: 'Inti atom hidrogen yang kehilangan elektronnya. Dalam larutan air, proton tidak berdiri sendiri melainkan terikat kuat dengan molekul air membentuk ion hidronium (H₃O⁺).'
  },
  {
    istilah: 'Asam Konjugasi',
    definisi: 'Spesi yang terbentuk setelah suatu basa menerima satu proton (H⁺) dari asam menurut teori Brønsted-Lowry.'
  },
  {
    istilah: 'Basa Konjugasi',
    definisi: 'Spesi yang tersisa setelah suatu asam melepaskan/mendonorkan satu proton (H⁺) kepada basa menurut teori Brønsted-Lowry.'
  },
  {
    istilah: 'Indikator Asam Basa',
    definisi: 'Zat asam organik atau basa organik lemah (HIn) yang memiliki warna berbeda dalam bentuk molekul terdisosiasi dan tak-terdisosiasi pada rentang pH tertentu.'
  },
  {
    istilah: 'Antosianin',
    definisi: 'Kelompok pigmen alami larut air dari famili flavonoid yang bertanggung jawab atas warna merah, ungu, dan biru pada tumbuhan (seperti kubis ungu dan bunga telang), sangat peka terhadap perubahan pH.'
  },
  {
    istilah: 'pH (Potenz Hydrogen)',
    definisi: 'Skala logaritmik derajat keasaman larutan encer yang didefinisikan sebagai pH = −log [H⁺], umumnya berkisar 0–14 pada suhu 25°C.'
  },
  {
    istilah: 'Ion Hidronium (H₃O⁺)',
    definisi: 'Kation yang terbentuk dari protonasi molekul air (H₂O + H⁺ → H₃O⁺), merupakan bentuk nyata ion hidrogen dalam larutan berair.'
  },
  {
    istilah: 'Ion Hidroksida (OH⁻)',
    definisi: 'Anion poliatomik bermuatan negatif yang menentukan derajat kebasaan suatu larutan, dengan konsentrasi terkait ke pH melalui tetapan pOH = −log [OH⁻].'
  }
];

// 7. Daftar Referensi Resmi (Diktum H)
export const referensiModul01 = [
  {
    penulis: 'Naimi, W.',
    tahun: '2024',
    judul: 'Teaching Acid–Base Fundamentals and Introducing pH Using Butterfly Pea Flower Tea',
    jurnal: 'Journal of Chemical Education, 101(3), 1373–1378',
    doi: 'https://doi.org/10.1021/acs.jchemed.3c01058'
  },
  {
    penulis: 'OpenStax',
    tahun: '2023',
    judul: 'Chemistry 2e',
    penerbit: 'Rice University',
    url: 'https://openstax.org/books/chemistry-2e/pages/14-1-bronsted-lowry-acids-and-bases'
  },
  {
    penulis: 'International Union of Pure and Applied Chemistry (IUPAC)',
    tahun: '2019',
    judul: 'Compendium of Chemical Terminology: pH (Gold Book)',
    url: 'https://goldbook.iupac.org/terms/view/P04524'
  },
  {
    penulis: 'International Union of Pure and Applied Chemistry (IUPAC)',
    tahun: '2019',
    judul: 'Compendium of Chemical Terminology: Acid-Base Indicator (Gold Book)',
    url: 'https://goldbook.iupac.org/terms/view/A00075'
  },
  {
    penulis: 'Kementerian Pendidikan dan Kebudayaan',
    tahun: '2021',
    judul: 'Modul Belajar Mandiri Kimia: Larutan Asam Basa',
    penerbit: 'Direktorat Jenderal Guru dan Tenaga Kependidikan, Kemdikbudristek RI'
  }
];
