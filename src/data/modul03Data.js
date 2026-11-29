/**
 * Data Resmi Modul 03: Titrasi Asam Basa
 * Kimia SMA/MA Kelas XI (Fase F)
 */

export const modul03Meta = {
  nomor: 'Modul 03',
  nomorUrut: '03',
  judul: 'Titrasi Asam Basa',
  durasi: '50 Menit',
  tingkat: 'Praktikum Virtual',
  kategori: 'Praktikum Virtual',
  simulasiRujukan: 'ChemCollective Virtual Lab – Acid/Base Titration',
  linkSimulasi: 'https://chemcollective.org/vlab'
};

export const capaianPembelajaranModul03 = 
  "Menganalisis kesetimbangan kimia dan penerapannya; menjelaskan daya hantar listrik dan sifat koligatif larutan.";

export const tujuanPembelajaranModul03 = [
  "Menjelaskan pengertian, prinsip, dan tujuan titrasi asam basa.",
  "Mengidentifikasi fungsi alat dan bahan yang digunakan dalam titrasi asam basa.",
  "Menjelaskan reaksi netralisasi asam basa berdasarkan persamaan reaksi kimia.",
  "Menghitung konsentrasi larutan analit berdasarkan data volume dan konsentrasi titran.",
  "Membedakan titik ekuivalen dan titik akhir titrasi.",
  "Menentukan indikator asam basa yang sesuai berdasarkan rentang pH perubahan warna.",
  "Menganalisis kurva titrasi berdasarkan perubahan pH terhadap volume titran.",
  "Menginterpretasikan hasil simulasi titrasi untuk menentukan konsentrasi larutan."
];

// Daftar Peralatan dan Bahan Titrasi Asam Basa (Diktum E.2)
export const alatBahanTitrasi = [
  {
    id: 'buret',
    nama: 'Buret',
    ikon: '🧪',
    kategori: 'Alat Utama',
    fungsi: 'Menampung dan mengeluarkan larutan standar (titran) secara bertahap serta mengukur volume larutan yang dikeluarkan dengan presisi tinggi (ketelitian 0,05 mL).',
    penggunaan: 'Bilas dengan titran sebelum diisi, pastikan tidak ada gelembung udara pada ujung cerat kran, dan baca miniskus sejajar dengan mata.'
  },
  {
    id: 'erlenmeyer',
    nama: 'Labu Erlenmeyer',
    ikon: '⚗️',
    kategori: 'Wadah Reaksi',
    fungsi: 'Wadah untuk menampung larutan analit yang dititrasi dan indikator asam basa, dirancang berbentuk kerucut agar larutan dapat digoyang tanpa tumpah.',
    penggunaan: 'Letakkan di atas alas putih tepat di bawah ujung buret, goyangkan labu secara melingkar selama proses penambahan tetes titran.'
  },
  {
    id: 'pipet-volumetrik',
    nama: 'Pipet Volumetrik (Gondok)',
    ikon: '🖊️',
    kategori: 'Alat Ukur Presisi',
    fungsi: 'Mengambil sampel larutan analit dengan volume tertentu yang sangat akurat (misal tepat 25,00 mL) untuk dipindahkan ke erlenmeyer.',
    penggunaan: 'Gunakan ball pipet (filler) untuk menyedot cairan hingga tepat pada tanda tera batas kalibrasi.'
  },
  {
    id: 'statif-klem',
    nama: 'Statif dan Klem Buret',
    ikon: '📐',
    kategori: 'Penyangga',
    fungsi: 'Menjaga dan memegang buret agar tetap tegak lurus vertikal dan stabil selama proses titrasi berlangsung.',
    penggunaan: 'Jepit buret pada bagian tengah dengan klem berlapis karet agar kaca buret tidak tergores atau pecah.'
  },
  {
    id: 'corong',
    nama: 'Corong Kaca',
    ikon: '🔻',
    kategori: 'Alat Bantu',
    fungsi: 'Membantu menuangkan larutan standar ke dalam buret dari bagian atas tanpa ada cairan yang tumpah ke dinding luar.',
    penggunaan: 'Lepaskan corong setelah selesai mengisi buret sebelum pembacaan volume awal dimulai.'
  },
  {
    id: 'gelas-beker',
    nama: 'Gelas Beker',
    ikon: '🥛',
    kategori: 'Penampung',
    fungsi: 'Tempat penampung sementara larutan standar (titran) dan larutan analit sebelum diambil atau dimasukkan ke dalam buret/pipet.',
    penggunaan: 'Beri label jelas nama zat dan konsentrasi pada badan gelas beker agar tidak tertukar.'
  },
  {
    id: 'larutan-asam',
    nama: 'Larutan Asam (HCl)',
    ikon: '🔴',
    kategori: 'Bahan / Analit',
    fungsi: 'Larutan analit yang akan ditentukan konsentrasi molaritasnya melalui analisis volumetri titrasi netralisasi.',
    penggunaan: 'Diambil sebanyak 25,00 mL menggunakan pipet volumetrik dan dimasukkan ke dalam labu erlenmeyer.'
  },
  {
    id: 'larutan-basa',
    nama: 'Larutan Basa Standar (NaOH)',
    ikon: '🔵',
    kategori: 'Bahan / Titran',
    fungsi: 'Larutan standar sekunder yang telah diketahui konsentrasinya (0,10 M) sebagai zat penitrasi di dalam buret.',
    penggunaan: 'Dimasukkan ke dalam buret hingga skala 0,00 mL dan diteteskan perlahan ke erlenmeyer.'
  },
  {
    id: 'indikator-pp',
    nama: 'Indikator Fenolftalein (PP)',
    ikon: '🌸',
    kategori: 'Indikator pH',
    fungsi: 'Menunjukkan titik akhir titrasi melalui perubahan warna dari tidak berwarna menjadi merah muda seulas stabil.',
    penggunaan: 'Cukup ditambahkan 2–3 tetes ke dalam larutan analit di dalam labu erlenmeyer sebelum titrasi dimulai.'
  },
  {
    id: 'akuades',
    nama: 'Akuades (Air Murni)',
    ikon: '💧',
    kategori: 'Pelarut & Pencuci',
    fungsi: 'Mencuci sisa tetesan larutan di dinding dalam erlenmeyer dan membersihkan elektroda atau alat kaca tanpa mengubah jumlah mol zat terlarut.',
    penggunaan: 'Gunakan botol semprot untuk membilas dinding leher erlenmeyer saat mendekati titik akhir.'
  }
];

// Tabel Indikator Asam Basa dan Trayek pH (Diktum E.6)
export const tabelIndikatorTitrasi = [
  {
    nama: 'Metil Jingga (Methyl Orange)',
    trayek: '3,1 – 4,4',
    warnaAsam: '#ef4444',
    warnaBasa: '#eab308',
    perubahan: 'Merah → Kuning',
    cocokUntuk: 'Titrasi Asam Kuat dengan Basa Kuat atau Basa Lemah dengan Asam Kuat'
  },
  {
    nama: 'Metil Merah (Methyl Red)',
    trayek: '4,4 – 6,2',
    warnaAsam: '#dc2626',
    warnaBasa: '#f59e0b',
    perubahan: 'Merah → Kuning',
    cocokUntuk: 'Titrasi Basa Lemah dengan Asam Kuat (Titik Ekuivalen pada pH asam)'
  },
  {
    nama: 'Bromtimol Biru (Bromothymol Blue)',
    trayek: '6,0 – 7,6',
    warnaAsam: '#eab308',
    warnaBasa: '#2563eb',
    perubahan: 'Kuning → Biru',
    cocokUntuk: 'Titrasi Asam Kuat dengan Basa Kuat (Titik Ekuivalen tepat pH 7)'
  },
  {
    nama: 'Fenolftalein (Phenolphthalein - PP)',
    trayek: '8,3 – 10,0',
    warnaAsam: 'rgba(255, 255, 255, 0.2)',
    warnaBasa: '#f43f5e',
    perubahan: 'Tidak Berwarna → Merah Muda',
    cocokUntuk: 'Titrasi Asam Kuat dengan Basa Kuat & Asam Lemah dengan Basa Kuat'
  }
];

// 5 Butir Soal Latihan Interaktif Modul 03 (Sesuai Diktum E.4)
export const latihanSoalModul03 = [
  {
    id: 1,
    topik: 'Konsep Dasar Titrasi',
    pertanyaan: 'Titrasi asam basa merupakan metode analisis volumetri yang bertujuan untuk ...',
    pilihan: [
      { key: 'A', text: 'Menentukan massa jenis suatu larutan.' },
      { key: 'B', text: 'Menentukan konsentrasi larutan berdasarkan reaksi netralisasi.' },
      { key: 'C', text: 'Menentukan titik didih suatu larutan.' },
      { key: 'D', text: 'Mengukur massa zat menggunakan neraca analitik.' },
      { key: 'E', text: 'Menentukan kelarutan suatu zat dalam air.' }
    ],
    kunci: 'B',
    pembahasan: 'Titrasi asam basa adalah metode analisis kuantitatif volumetri yang bertujuan mengukur konsentrasi analit (larutan yang belum diketahui konsentrasinya) dengan mereaksikannya secara terukur bersama larutan standar yang telah diketahui konsentrasinya secara pasti melalui reaksi netralisasi asam-basa.'
  },
  {
    id: 2,
    topik: 'Identifikasi Alat Laboratorium',
    pertanyaan: 'Dalam proses titrasi asam basa, alat yang digunakan untuk mengeluarkan larutan titran secara bertahap sekaligus mengukur volume yang digunakan adalah ...',
    pilihan: [
      { key: 'A', text: 'Erlenmeyer.' },
      { key: 'B', text: 'Gelas beker.' },
      { key: 'C', text: 'Buret.' },
      { key: 'D', text: 'Pipet tetes.' },
      { key: 'E', text: 'Gelas ukur.' }
    ],
    kunci: 'C',
    pembahasan: 'Buret merupakan pipa kaca silindris berskala presisi yang dilengkapi kran pengatur tetesan pada bagian bawahnya, berfungsi menampung dan mengeluarkan larutan standar secara bertahap sekaligus membaca volume titran yang digunakan.'
  },
  {
    id: 3,
    topik: 'Indikator Asam Basa',
    pertanyaan: 'Pada titrasi HCl menggunakan NaOH, indikator fenolftalein (PP) digunakan untuk menunjukkan titik akhir titrasi. Perubahan warna yang diamati adalah ...',
    pilihan: [
      { key: 'A', text: 'Merah menjadi kuning.' },
      { key: 'B', text: 'Biru menjadi merah.' },
      { key: 'C', text: 'Tidak berwarna menjadi merah muda pucat.' },
      { key: 'D', text: 'Kuning menjadi hijau.' },
      { key: 'E', text: 'Merah muda menjadi tidak berwarna.' }
    ],
    kunci: 'C',
    pembahasan: 'Dalam suasana asam (larutan HCl awal di erlenmeyer), indikator fenolftalein tidak berwarna. Tepat ketika seluruh HCl ternetralkan oleh tetesan NaOH berlebih seulas, larutan memasuki rentang pH 8,3 sehingga indikator PP berubah menjadi warna merah muda pucat stabil.'
  },
  {
    id: 4,
    topik: 'Perhitungan Konsentrasi Titrasi',
    pertanyaan: 'Sebanyak 25 mL larutan HCl dititrasi dengan NaOH 0,1 M. Jika volume NaOH yang dibutuhkan untuk mencapai titik ekuivalen adalah 20 mL, berapakah konsentrasi HCl?',
    pilihan: [
      { key: 'A', text: '0,02 M' },
      { key: 'B', text: '0,04 M' },
      { key: 'C', text: '0,06 M' },
      { key: 'D', text: '0,08 M' },
      { key: 'E', text: '0,10 M' }
    ],
    kunci: 'D',
    pembahasan: 'Gunakan persamaan stoikiometri netralisasi: Ma × Va × a = Mb × Vb × b. Karena valensi HCl (a=1) dan NaOH (b=1): Ma × 25 mL = 0,1 M × 20 mL → Ma × 25 = 2,0 → Ma = 2,0 / 25 = 0,08 M.'
  },
  {
    id: 5,
    topik: 'Analisis Titik Ekuivalen',
    pertanyaan: 'Pada titrasi asam kuat dengan basa kuat, titik ekuivalen secara ideal berada pada pH ...',
    pilihan: [
      { key: 'A', text: '2' },
      { key: 'B', text: '5' },
      { key: 'C', text: '7' },
      { key: 'D', text: '9' },
      { key: 'E', text: '12' }
    ],
    kunci: 'C',
    pembahasan: 'Garam yang terbentuk dari reaksi asam kuat (misal HCl) dengan basa kuat (NaOH) adalah garam netral (NaCl) yang ion-ionnya tidak mengalami hidrolisis dengan air. Akibatnya, pada suhu kamar 25 °C titik ekuivalen stoikiometri tercapai tepat pada pH netral 7.'
  }
];

// Rujukan Pustaka Ilmiah Terverifikasi (Diktum H)
export const referensiModul03 = [
  {
    penulis: 'Fernando, L. S. L. K., & Perera, L. H. R.',
    tahun: '2022',
    judul: 'Graphical Application to Assist Students Understand the Basic Concepts in Acid-Base Titrations',
    jurnal: 'Journal of Chemical Education, 99(4), 1547–1552',
    doi: 'https://doi.org/10.1021/acs.jchemed.1c00881'
  },
  {
    penulis: 'Lin, S., Burnett, M. E., & Teichert, M. A.',
    tahun: '2022',
    judul: 'Incorporating Guided-Inquiry Experimental Design into a Traditional Buffer Titration Experiment',
    jurnal: 'Journal of Chemical Education, 99(12), 3906–3914',
    doi: 'https://doi.org/10.1021/acs.jchemed.2c00353'
  },
  {
    penulis: 'ChemCollective Virtual Laboratory',
    tahun: '2023',
    judul: 'Virtual Laboratory: Acid-Base Chemistry and Titrations',
    institusi: 'Carnegie Mellon University',
    url: 'https://chemcollective.org/vlab'
  },
  {
    penulis: 'Badan Standar, Kurikulum, dan Asesmen Pendidikan (BSKAP)',
    tahun: '2022',
    judul: 'Capaian Pembelajaran Mata Pelajaran Kimia Fase F (SMA/MA Kelas XI dan XII)',
    institusi: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi Republik Indonesia',
    url: 'https://kurikulum.kemdikbud.go.id'
  }
];
