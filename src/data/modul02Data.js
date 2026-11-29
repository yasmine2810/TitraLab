/**
 * Data Resmi Modul 02: Kekuatan Asam Basa dan Perhitungan pH
 * Kimia SMA/MA Kelas XI (Fase F)
 */

export const modul02Meta = {
  nomor: 'Modul 02',
  nomorUrut: '02',
  judul: 'Kekuatan Asam Basa dan Perhitungan pH',
  durasi: '45 Menit',
  tingkat: 'Menengah',
  kategori: 'Kalkulasi dan Molekuler',
  simulasiRujukan: 'PhET Acid-Base Solutions',
  linkSimulasi: 'https://phet.colorado.edu/en/simulations/acid-base-solutions',
  embedSimulasi: 'https://phet.colorado.edu/sims/html/acid-base-solutions/latest/acid-base-solutions_all.html'
};

export const capaianPembelajaranModul02 = 
  "Menganalisis kesetimbangan kimia dan penerapannya; menjelaskan daya hantar listrik dan sifat koligatif larutan.";

export const tujuanPembelajaranModul02 = [
  "Menjelaskan karakteristik asam kuat, asam lemah, basa kuat, dan basa lemah berdasarkan kemampuan ionisasinya.",
  "Menganalisis hubungan derajat ionisasi (α) dengan kekuatan asam dan basa.",
  "Menjelaskan konsep tetapan ionisasi asam (Ka) dan basa (Kb) serta hubungannya dengan kekuatan asam dan basa.",
  "Menghitung konsentrasi ion H⁺ dan OH⁻ pada larutan asam dan basa.",
  "Menentukan nilai pH dan pOH larutan asam kuat, asam lemah, basa kuat, dan basa lemah.",
  "Menganalisis hubungan pembentukan ion dengan daya hantar listrik larutan."
];

// Tabel Perbandingan Tetapan Ka dan Kb
export const tabelKaKbData = [
  {
    jenis: 'Asam Kuat',
    zat: 'Asam Klorida (HCl)',
    reaksi: 'HCl(aq) → H⁺(aq) + Cl⁻(aq)',
    tetapan: 'Ka ≫ 1 (Sangat Besar)',
    sifat: 'Terionisasi 100% sempurna dalam air'
  },
  {
    jenis: 'Asam Kuat',
    zat: 'Asam Nitrat (HNO₃)',
    reaksi: 'HNO₃(aq) → H⁺(aq) + NO₃⁻(aq)',
    tetapan: 'Ka ≫ 1 (Sangat Besar)',
    sifat: 'Terionisasi 100% sempurna dalam air'
  },
  {
    jenis: 'Asam Lemah',
    zat: 'Asam Format (HCOOH)',
    reaksi: 'HCOOH(aq) ⇌ H⁺(aq) + HCOO⁻(aq)',
    tetapan: 'Ka = 1,8 × 10⁻⁴',
    sifat: 'Asam lemah organik, ionisasi sebagian'
  },
  {
    jenis: 'Asam Lemah',
    zat: 'Asam Asetat (CH₃COOH)',
    reaksi: 'CH₃COOH(aq) ⇌ H⁺(aq) + CH₃COO⁻(aq)',
    tetapan: 'Ka = 1,8 × 10⁻⁵',
    sifat: 'Ionisasi parsial (~1,3% pada 0,1 M)'
  },
  {
    jenis: 'Asam Lemah',
    zat: 'Asam Sianida (HCN)',
    reaksi: 'HCN(aq) ⇌ H⁺(aq) + CN⁻(aq)',
    tetapan: 'Ka = 6,2 × 10⁻¹⁰',
    sifat: 'Asam sangat lemah, derajat ionisasi sangat kecil'
  },
  {
    jenis: 'Basa Kuat',
    zat: 'Natrium Hidroksida (NaOH)',
    reaksi: 'NaOH(aq) → Na⁺(aq) + OH⁻(aq)',
    tetapan: 'Kb ≫ 1 (Sangat Besar)',
    sifat: 'Basa kuat monovalen, ionisasi sempurna'
  },
  {
    jenis: 'Basa Kuat',
    zat: 'Barium Hidroksida (Ba(OH)₂)',
    reaksi: 'Ba(OH)₂(aq) → Ba²⁺(aq) + 2OH⁻(aq)',
    tetapan: 'Kb ≫ 1 (Sangat Besar)',
    sifat: 'Basa kuat divalen, menghasilkan 2 ion OH⁻'
  },
  {
    jenis: 'Basa Lemah',
    zat: 'Amonia (NH₃)',
    reaksi: 'NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)',
    tetapan: 'Kb = 1,8 × 10⁻⁵',
    sifat: 'Basa lemah, molekul netral mendominasi'
  }
];

// 5 Butir Soal Uji Pemahaman Modul 02 (Sesuai Diktum C.4)
export const latihanSoalModul02 = [
  {
    id: 1,
    topik: 'Pemahaman Konsep',
    pertanyaan: 'Manakah pernyataan yang tepat mengenai perbedaan asam kuat dan asam lemah?',
    pilihan: [
      { key: 'A', text: 'Asam kuat memiliki konsentrasi lebih tinggi daripada asam lemah.' },
      { key: 'B', text: 'Asam kuat terionisasi hampir sempurna, sedangkan asam lemah terionisasi sebagian dalam air.' },
      { key: 'C', text: 'Asam lemah selalu memiliki nilai pH lebih tinggi daripada asam kuat.' },
      { key: 'D', text: 'Asam kuat tidak menghasilkan ion ketika dilarutkan dalam air.' },
      { key: 'E', text: 'Asam lemah tidak dapat menghantarkan listrik.' }
    ],
    kunci: 'B',
    pembahasan: 'Kekuatan asam ditentukan oleh kemampuannya melepaskan ion H⁺ (derajat ionisasi). Asam kuat terionisasi hampir sempurna (α ≈ 1), sedangkan asam lemah hanya terionisasi sebagian kecil (0 < α < 1) dan berada dalam kesetimbangan dinamis.'
  },
  {
    id: 2,
    topik: 'Derajat Ionisasi',
    pertanyaan: 'Sebanyak 0,2 mol suatu asam lemah dilarutkan dalam air. Setelah mencapai kesetimbangan, diketahui sebanyak 0,02 mol asam mengalami ionisasi. Berapakah derajat ionisasinya?',
    pilihan: [
      { key: 'A', text: '1%' },
      { key: 'B', text: '5%' },
      { key: 'C', text: '10%' },
      { key: 'D', text: '20%' },
      { key: 'E', text: '50%' }
    ],
    kunci: 'C',
    pembahasan: 'Rumus derajat ionisasi: α = mol terionisasi / mol mula-mula = 0,02 / 0,2 = 0,1. Persentase ionisasi = α × 100% = 0,1 × 100% = 10%.'
  },
  {
    id: 3,
    topik: 'Tetapan Ionisasi Asam (Ka)',
    pertanyaan: 'Diketahui dua larutan asam lemah memiliki konsentrasi awal yang sama. Asam A mempunyai nilai Ka sebesar 10⁻³, sedangkan asam B mempunyai nilai Ka sebesar 10⁻⁵. Berdasarkan data tersebut, pernyataan yang benar adalah ...',
    pilihan: [
      { key: 'A', text: 'Asam B lebih kuat daripada asam A.' },
      { key: 'B', text: 'Asam A memiliki kecenderungan ionisasi lebih besar daripada asam B.' },
      { key: 'C', text: 'Kedua asam memiliki kekuatan yang sama.' },
      { key: 'D', text: 'Asam A tidak mengalami ionisasi.' },
      { key: 'E', text: 'Nilai Ka tidak berhubungan dengan kekuatan asam.' }
    ],
    kunci: 'B',
    pembahasan: 'Nilai Ka berbanding lurus dengan kekuatan asam. Karena Ka asam A (10⁻³) > Ka asam B (10⁻⁵), maka asam A memiliki kecenderungan terionisasi lebih banyak dan menghasilkan konsentrasi ion H⁺ yang lebih tinggi dibandingkan asam B pada konsentrasi yang sama.'
  },
  {
    id: 4,
    topik: 'Perhitungan pH Asam Kuat',
    pertanyaan: 'Sebanyak 100 mL larutan HCl memiliki konsentrasi 0,001 M. Jika HCl terionisasi sempurna, berapakah pH larutan tersebut?',
    pilihan: [
      { key: 'A', text: '1' },
      { key: 'B', text: '2' },
      { key: 'C', text: '3' },
      { key: 'D', text: '4' },
      { key: 'E', text: '5' }
    ],
    kunci: 'C',
    pembahasan: 'HCl adalah asam kuat monoprotik (valensi a = 1): [H⁺] = a × M = 1 × 0,001 M = 10⁻³ M. pH = −log [H⁺] = −log(10⁻³) = 3.'
  },
  {
    id: 5,
    topik: 'Perhitungan pH Asam Lemah',
    pertanyaan: 'Suatu larutan CH₃COOH memiliki konsentrasi 0,1 M dan nilai Ka sebesar 10⁻⁵. Dengan menggunakan pendekatan ionisasi kecil, tentukan pH larutan tersebut!',
    pilihan: [
      { key: 'A', text: '2' },
      { key: 'B', text: '3' },
      { key: 'C', text: '4' },
      { key: 'D', text: '5' },
      { key: 'E', text: '6' }
    ],
    kunci: 'B',
    pembahasan: 'Gunakan pendekatan ionisasi kecil: [H⁺] ≈ √(Ka × M) = √(10⁻⁵ × 0,1) = √(10⁻⁶) = 10⁻³ M. Maka pH = −log [H⁺] = −log(10⁻³) = 3.'
  }
];

// Rujukan Pustaka Ilmiah Terverifikasi
export const referensiModul02 = [
  {
    penulis: 'PhET Interactive Simulations',
    tahun: '2023',
    judul: 'Acid-Base Solutions Interactive Simulation',
    institusi: 'University of Colorado Boulder',
    url: 'https://phet.colorado.edu/en/simulations/acid-base-solutions'
  },
  {
    penulis: 'Flowers, P., Theopold, K., Langley, R., & Robinson, W. R.',
    tahun: '2022',
    judul: 'Chemistry 2e: Fundamental Acid-Base Equilibria and Relative Strengths of Acids and Bases',
    institusi: 'OpenStax, Rice University',
    doi: 'https://doi.org/10.19353/openstax.chemistry2e'
  },
  {
    penulis: 'Badan Standar, Kurikulum, dan Asesmen Pendidikan (BSKAP)',
    tahun: '2022',
    judul: 'Capaian Pembelajaran Mata Pelajaran Kimia Fase F (SMA/MA Kelas XI dan XII)',
    institusi: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi Republik Indonesia',
    url: 'https://kurikulum.kemdikbud.go.id'
  }
];
