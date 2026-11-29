/**
 * Mesin Kalkulasi Kimia Komprehensif: Smart pH Calculator
 * Mendukung:
 * - Asam Kuat (termasuk disosiasi bertingkat H₂SO₄ & autoionisasi air untuk larutan sangat encer)
 * - Asam Lemah (metode pendekatan akar & persamaan kuadratik eksak)
 * - Asam Poliprotik (H₃PO₄, H₂CO₃)
 * - Basa Kuat (stoikiometri & larutan encer)
 * - Basa Lemah (Kb & kuadratik)
 * - Garam Netral, Garam Asam (hidrolisis kation), Garam Basa (hidrolisis anion)
 * - Garam Asam Lemah + Basa Lemah
 * - Senyawa Amfoter / Amfiprotik (NaHCO₃, NaH₂PO₄)
 * - Campuran Larutan (Buffer / Penyangga & Netralisasi Stoikiometri)
 * - Pengaruh Suhu terhadap Kw dan pKw
 */

import { formatDesimal, formatNotasiIlmiah, validasiAngkaPositif } from './ph';

/**
 * Menghitung nilai Kw dan pKw berdasarkan suhu larutan (°C)
 * Rumus empiris standar: log10(Kw) ≈ -4470.99 / T(K) + 6.0875 - 0.01706 * T(K)
 */
export function hitungKw(suhuC = 25) {
  const T = Number(suhuC);
  const Tk = (isNaN(T) ? 25 : T) + 273.15;
  // Pendekatan standar IUPAC untuk ketergantungan suhu Kw
  const logKw = -4470.99 / Tk + 6.0875 - 0.01706 * Tk;
  const kw = Math.pow(10, logKw);
  const pKw = -logKw;

  return {
    suhuC: isNaN(T) ? 25 : T,
    suhuK: Tk,
    kw,
    pKw: Math.max(12, Math.min(16, pKw)),
    phNetral: pKw / 2
  };
}

/**
 * Menentukan warna indikator pH berdasarkan nilai pH (0 - 14)
 */
export function getWarnaSkalaPh(ph) {
  if (ph < 3) return '#ef4444'; // Merah tua
  if (ph < 6) return '#f97316'; // Jingga
  if (ph < 7) return '#eab308'; // Kuning
  if (Math.abs(ph - 7) < 0.2) return '#22c55e'; // Hijau netral
  if (ph < 9) return '#06b6d4'; // Cyan
  if (ph < 12) return '#3b82f6'; // Biru
  return '#8b5cf6'; // Ungu pekat
}

/**
 * Generator partikel virtual beaker untuk visualisasi molekuler
 */
export function generatePartikelBeaker(hasil) {
  if (!hasil || !hasil.sukses) return [];

  const partikel = [];
  const totalSlots = 36; // Jumlah partikel representatif dalam beaker virtual

  const ph = hasil.ph;
  const jenis = hasil.kategori || '';

  let ratioH = 0;
  let ratioOH = 0;
  let ratioAnion = 0;
  let ratioKation = 0;
  let ratioMolekul = 0;

  if (jenis.includes('asam_kuat')) {
    // 100% ion terdisosiasi
    ratioH = 0.45;
    ratioAnion = 0.45;
    ratioMolekul = 0;
    ratioOH = 0.05;
    ratioKation = 0.05;
  } else if (jenis.includes('asam_lemah') || jenis.includes('poliprotik')) {
    // Sebagian kecil terdisosiasi (~2-10%)
    ratioMolekul = 0.70;
    ratioH = 0.12;
    ratioAnion = 0.12;
    ratioOH = 0.03;
    ratioKation = 0.03;
  } else if (jenis.includes('basa_kuat')) {
    // 100% terdisosiasi basa
    ratioOH = 0.45;
    ratioKation = 0.45;
    ratioMolekul = 0;
    ratioH = 0.05;
    ratioAnion = 0.05;
  } else if (jenis.includes('basa_lemah')) {
    ratioMolekul = 0.70;
    ratioOH = 0.12;
    ratioKation = 0.12;
    ratioH = 0.03;
    ratioAnion = 0.03;
  } else if (jenis.includes('garam_asam')) {
    ratioKation = 0.35;
    ratioAnion = 0.35;
    ratioH = 0.15;
    ratioMolekul = 0.12;
    ratioOH = 0.03;
  } else if (jenis.includes('garam_basa')) {
    ratioKation = 0.35;
    ratioAnion = 0.35;
    ratioOH = 0.15;
    ratioMolekul = 0.12;
    ratioH = 0.03;
  } else if (jenis.includes('buffer')) {
    ratioMolekul = 0.45;
    ratioAnion = 0.40;
    ratioH = ph < 7 ? 0.10 : 0.03;
    ratioOH = ph >= 7 ? 0.10 : 0.03;
    ratioKation = 0.05;
  } else {
    // Netral
    ratioKation = 0.45;
    ratioAnion = 0.45;
    ratioH = 0.05;
    ratioOH = 0.05;
  }

  const countH = Math.max(1, Math.round(totalSlots * ratioH));
  const countOH = Math.max(1, Math.round(totalSlots * ratioOH));
  const countAnion = Math.max(1, Math.round(totalSlots * ratioAnion));
  const countKation = Math.max(1, Math.round(totalSlots * ratioKation));
  const countMolekul = Math.max(0, Math.round(totalSlots * ratioMolekul));

  // Teks simbol
  const kationSimbol = hasil.kation || 'Kation⁺';
  const anionSimbol = hasil.anion || 'Anion⁻';
  const molekulSimbol = hasil.rumusFormat || hasil.rumus || 'Senyawa';

  for (let i = 0; i < countH; i++) {
    partikel.push({ tipe: 'h_plus', label: 'H⁺ / H₃O⁺', simbol: 'H⁺', warna: '#ef4444' });
  }
  for (let i = 0; i < countOH; i++) {
    partikel.push({ tipe: 'oh_minus', label: 'OH⁻', simbol: 'OH⁻', warna: '#3b82f6' });
  }
  for (let i = 0; i < countAnion; i++) {
    partikel.push({ tipe: 'anion', label: anionSimbol, simbol: anionSimbol, warna: '#10b981' });
  }
  for (let i = 0; i < countKation; i++) {
    partikel.push({ tipe: 'kation', label: kationSimbol, simbol: kationSimbol, warna: '#f59e0b' });
  }
  for (let i = 0; i < countMolekul; i++) {
    partikel.push({ tipe: 'molekul', label: molekulSimbol, simbol: molekulSimbol, warna: '#8b5cf6' });
  }

  return partikel;
}

/**
 * 1. KALKULASI SENYAWA TUNGGAL LENGKAP
 */
export function hitungSmartPh({ senyawa, konsentrasiM, suhuC = 25, customData = null }) {
  // Validasi konsentrasi
  const mVal = validasiAngkaPositif(konsentrasiM, 'Konsentrasi Molaritas (M)');
  if (!mVal.valid) return { sukses: false, galat: mVal.pesan };
  const M = mVal.nilai;

  // Data temperatur & Kw
  const kwData = hitungKw(suhuC);
  const { kw, pKw } = kwData;

  // Tentukan parameter senyawa (dari database atau input custom)
  const data = customData || senyawa;
  if (!data) {
    return {
      sukses: false,
      galat: 'Senyawa kimia belum dipilih atau tidak dikenali. Pilih senyawa dari daftar atau gunakan mode Senyawa Kustom.'
    };
  }

  const kategori = data.kategori || 'asam_kuat';
  const valensi = data.valensi || 1;
  const ka = data.ka || data.ka1 || null;
  const kb = data.kb || null;
  const rumusFormat = data.rumusFormat || data.rumus || 'Senyawa';
  const nama = data.nama || 'Larutan';

  let hPlus = 0;
  let ohMinus = 0;
  let ph = 7;
  let pOH = 7;
  let derajatIonisasi = 1; // 100% untuk kuat
  let metode = '';
  const langkahHitung = [];
  let tabelIce = null;

  // Langkah 1: Identifikasi Senyawa
  langkahHitung.push({
    langkah: 'Langkah 1: Identifikasi Senyawa & Sifat Kimia',
    deskripsi: `${nama} (${rumusFormat}) diklasifikasikan sebagai ${data.kategoriLabel || kategori}. Reaksi yang terjadi dalam air:`,
    rumus: data.reaksi || `${rumusFormat} dalam pelarut air`
  });

  // Langkah 2: Parameter Lingkungan (Suhu & Kw)
  langkahHitung.push({
    langkah: 'Langkah 2: Data Kondisi & Tetapan Air (Kw)',
    deskripsi: `Suhu larutan = ${formatDesimal(kwData.suhuC, 1)} °C; Nilai Kw = ${formatNotasiIlmiah(kw)}; pKw = ${formatDesimal(pKw, 2)}`
  });

  // =========================================================================
  // KASUS A: ASAM KUAT MONOPROTIK / POLIPROTIK SEDERHANA
  // =========================================================================
  if (kategori === 'asam_kuat') {
    const a = valensi;
    const hKuat = a * M;

    // Periksa apakah larutan sangat encer (<= 1e-6 M) yang memerlukan autoionisasi air
    if (hKuat <= 1e-6) {
      // [H+]^2 - (a*M)*[H+] - Kw = 0
      hPlus = (hKuat + Math.sqrt(Math.pow(hKuat, 2) + 4 * kw)) / 2;
      metode = 'Asam Kuat Encer (Koreksi Autoionisasi Air)';
      langkahHitung.push({
        langkah: 'Langkah 3: Perhitungan Konsentrasi [H⁺] (Larutan Sangat Encer)',
        deskripsi: `Karena konsentrasi asam sangat encer (${formatNotasiIlmiah(hKuat)} M ≤ 10⁻⁶ M), sumbangan ion H⁺ dari autoionisasi air harus diperhitungkan menggunakan persamaan kuadratik: [H⁺]² − (a×M)[H⁺] − Kw = 0.`,
        rumus: '[H⁺] = ((a×M) + √((a×M)² + 4Kw)) / 2',
        substitusi: `[H⁺] = (${formatNotasiIlmiah(hKuat)} + √(${formatNotasiIlmiah(Math.pow(hKuat, 2))} + ${formatNotasiIlmiah(4 * kw)})) / 2 = ${formatNotasiIlmiah(hPlus)} M`
      });
    } else {
      hPlus = hKuat;
      metode = 'Asam Kuat Terionisasi Sempurna';
      langkahHitung.push({
        langkah: 'Langkah 3: Menghitung Konsentrasi Ion [H⁺]',
        deskripsi: `Asam kuat mengalami ionisasi 100% sempurna (α = 1). Konsentrasi [H⁺] dihitung dari valensi asam (a) dikalikan molaritas:`,
        rumus: '[H⁺] = a × M',
        substitusi: `[H⁺] = ${a} × ${formatDesimal(M, 4)} M = ${formatNotasiIlmiah(hPlus)} M`
      });
    }

    ph = -Math.log10(hPlus);
    pOH = pKw - ph;
    ohMinus = kw / hPlus;
    derajatIonisasi = 1;

    tabelIce = {
      judul: `Tabel Kesetimbangan Ionisasi Sempurna ${rumusFormat}`,
      kolom: [rumusFormat, 'H⁺', data.anion || 'A⁻'],
      mula: [`${formatDesimal(M, 4)} M`, '0 M', '0 M'],
      reaksi: [`-${formatDesimal(M, 4)} M`, `+${formatNotasiIlmiah(hPlus)} M`, `+${formatNotasiIlmiah(hPlus)} M`],
      setimbang: ['≈ 0 M (Habis)', `${formatNotasiIlmiah(hPlus)} M`, `${formatNotasiIlmiah(hPlus)} M`]
    };
  }

  // =========================================================================
  // KASUS B: ASAM KUAT POLIPROTIK (H₂SO₄) DENGAN KESETIMBANGAN Ka2
  // =========================================================================
  else if (kategori === 'asam_kuat_poliprotik') {
    metode = 'Asam Kuat Diprotik (Disosiasi Tahap 1 Sempurna + Tahap 2 Ka₂)';
    const ka2 = data.ka2 || 1.2e-2;

    // Tahap 1: H2SO4 -> H+ + HSO4- (sempurna: [H+]1 = M, [HSO4-] = M)
    // Tahap 2: HSO4- <=> H+ + SO4(2-), Ka2 = (M + x)*x / (M - x)
    // x^2 + (M + Ka2)*x - Ka2*M = 0
    const A = 1;
    const B = M + ka2;
    const C = -ka2 * M;
    const x = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);

    hPlus = M + x;
    ph = -Math.log10(hPlus);
    pOH = pKw - ph;
    ohMinus = kw / hPlus;
    derajatIonisasi = hPlus / (2 * M);

    langkahHitung.push({
      langkah: 'Langkah 3: Analisis Disosiasi Bertingkat H₂SO₄',
      deskripsi: `• Tahap 1 (Sempurna): H₂SO₄ → H⁺ + HSO₄⁻ menghasilkan [H⁺]₁ = ${formatDesimal(M, 4)} M dan [HSO₄⁻] = ${formatDesimal(M, 4)} M.\n• Tahap 2 (Kesetimbangan): HSO₄⁻ ⇌ H⁺ + SO₄²⁻ dengan Ka₂ = ${formatNotasiIlmiah(ka2)}.\nPersamaan kesetimbangan: Ka₂ = ([H⁺]₁ + x)(x) / (M − x), menghasilkan persamaan kuadrat: x² + (M + Ka₂)x − Ka₂×M = 0.`
    });

    langkahHitung.push({
      langkah: 'Langkah 4: Penyelesaian Nilai x (Disosiasi Tahap Kedua)',
      rumus: 'x² + (M + Ka₂)x − Ka₂×M = 0',
      substitusi: `Didapatkan x = [SO₄²⁻] = ${formatNotasiIlmiah(x)} M, sehingga total [H⁺] = M + x = ${formatDesimal(M, 4)} + ${formatNotasiIlmiah(x)} = ${formatNotasiIlmiah(hPlus)} M.`
    });

    tabelIce = {
      judul: 'Tabel ICE Disosiasi Tahap 2 (HSO₄⁻ ⇌ H⁺ + SO₄²⁻)',
      kolom: ['HSO₄⁻', 'H⁺ (Total)', 'SO₄²⁻'],
      mula: [`${formatDesimal(M, 4)} M`, `${formatDesimal(M, 4)} M (dari tahap 1)`, '0 M'],
      reaksi: [`-${formatNotasiIlmiah(x)} M`, `+${formatNotasiIlmiah(x)} M`, `+${formatNotasiIlmiah(x)} M`],
      setimbang: [`${formatNotasiIlmiah(M - x)} M`, `${formatNotasiIlmiah(hPlus)} M`, `${formatNotasiIlmiah(x)} M`]
    };
  }

  // =========================================================================
  // KASUS C: ASAM LEMAH (MONOPROTIK)
  // =========================================================================
  else if (kategori === 'asam_lemah') {
    const KaVal = ka || 1.8e-5;
    metode = 'Asam Lemah Monoprotik (Kesetimbangan Ka)';

    // Pendekatan sederhana SMA: [H+] ≈ sqrt(Ka * M)
    const hApprox = Math.sqrt(KaVal * M);
    const alphaApprox = hApprox / M;

    // Penyelesaian kuadratik eksak: x^2 + Ka*x - Ka*M = 0
    const xExact = (-KaVal + Math.sqrt(Math.pow(KaVal, 2) + 4 * KaVal * M)) / 2;

    // Jika alpha > 0.05 (5%), pendekatan kurang akurat, gunakan eksak
    const pakaiEksak = alphaApprox > 0.05;
    hPlus = pakaiEksak ? xExact : hApprox;
    derajatIonisasi = hPlus / M;

    ph = -Math.log10(hPlus);
    pOH = pKw - ph;
    ohMinus = kw / hPlus;

    langkahHitung.push({
      langkah: 'Langkah 3: Perhitungan Konsentrasi [H⁺]',
      deskripsi: `Asam lemah hanya terionisasi sebagian dalam air dengan tetapan Ka = ${formatNotasiIlmiah(KaVal)}. Nilai derajat ionisasi α = √(Ka/M) = ${formatDesimal(derajatIonisasi * 100, 2)}%. ${pakaiEksak ? 'Karena α > 5%, perhitungan menggunakan rumus kuadratik eksak kesetimbangan.' : 'Karena α ≤ 5%, rumus pendekatan kesetimbangan SMA dapat digunakan dengan sangat akurat.'}`,
      rumus: pakaiEksak ? '[H⁺] = (−Ka + √(Ka² + 4×Ka×M)) / 2' : '[H⁺] = √(Ka × M)',
      substitusi: `[H⁺] = ${formatNotasiIlmiah(hPlus)} M`
    });

    tabelIce = {
      judul: `Tabel Kesetimbangan ICE untuk ${rumusFormat}`,
      kolom: [rumusFormat, 'H⁺', data.anion || 'A⁻'],
      mula: [`${formatDesimal(M, 4)} M`, '0 M', '0 M'],
      reaksi: [`-${formatNotasiIlmiah(hPlus)} M`, `+${formatNotasiIlmiah(hPlus)} M`, `+${formatNotasiIlmiah(hPlus)} M`],
      setimbang: [`${formatNotasiIlmiah(M - hPlus)} M`, `${formatNotasiIlmiah(hPlus)} M`, `${formatNotasiIlmiah(hPlus)} M`]
    };
  }

  // =========================================================================
  // KASUS D: ASAM POLIPROTIK (H₃PO₄, H₂CO₃)
  // =========================================================================
  else if (kategori === 'asam_poliprotik') {
    const ka1 = data.ka1 || 7.5e-3;
    const ka2 = data.ka2 || 6.2e-8;
    const ka3 = data.ka3 || null;
    metode = 'Asam Poliprotik (Dominansi Ka₁)';

    // Menggunakan penyelesaian eksak kuadratik pada ionisasi tahap pertama
    const x1 = (-ka1 + Math.sqrt(ka1 * ka1 + 4 * ka1 * M)) / 2;
    hPlus = x1;
    derajatIonisasi = hPlus / M;

    ph = -Math.log10(hPlus);
    pOH = pKw - ph;
    ohMinus = kw / hPlus;

    langkahHitung.push({
      langkah: 'Langkah 3: Penentuan Dominansi Ionisasi Tahap Pertama (Ka₁)',
      deskripsi: `Pada asam poliprotik, Ka₁ (${formatNotasiIlmiah(ka1)}) bernilai jauh lebih besar daripada Ka₂ (${formatNotasiIlmiah(ka2)}), umumnya dengan rasio > 10⁴. Oleh karena itu, konsentrasi ion H⁺ total dalam larutan praktis didominasi secara penuh oleh disosiasi tahap pertama.`,
      rumus: '[H⁺] ≈ (−Ka₁ + √(Ka₁² + 4×Ka₁×M)) / 2',
      substitusi: `[H⁺] = ${formatNotasiIlmiah(hPlus)} M`
    });

    langkahHitung.push({
      langkah: 'Langkah 4: Analisis Spesies Hasil Disosiasi Lanjutan',
      deskripsi: `• Konsentrasi spesi konjugat tahap 2 [Anion²⁻] ≈ Ka₂ = ${formatNotasiIlmiah(ka2)} M\n${ka3 ? `• Konsentrasi spesi [PO₄³⁻] = (Ka₃ × [HPO₄²⁻]) / [H⁺] ≈ ${formatNotasiIlmiah((ka3 * ka2) / hPlus)} M` : ''}`
    });

    tabelIce = {
      judul: `Tabel Kesetimbangan Tahap Pertama ${rumusFormat}`,
      kolom: [rumusFormat, 'H⁺', 'Anion Tahap 1'],
      mula: [`${formatDesimal(M, 4)} M`, '0 M', '0 M'],
      reaksi: [`-${formatNotasiIlmiah(hPlus)} M`, `+${formatNotasiIlmiah(hPlus)} M`, `+${formatNotasiIlmiah(hPlus)} M`],
      setimbang: [`${formatNotasiIlmiah(M - hPlus)} M`, `${formatNotasiIlmiah(hPlus)} M`, `${formatNotasiIlmiah(hPlus)} M`]
    };
  }

  // =========================================================================
  // KASUS E: BASA KUAT
  // =========================================================================
  else if (kategori === 'basa_kuat') {
    const b = valensi;
    const ohKuat = b * M;

    if (ohKuat <= 1e-6) {
      ohMinus = (ohKuat + Math.sqrt(Math.pow(ohKuat, 2) + 4 * kw)) / 2;
      metode = 'Basa Kuat Encer (Koreksi Autoionisasi Air)';
      langkahHitung.push({
        langkah: 'Langkah 3: Perhitungan Konsentrasi [OH⁻] (Larutan Sangat Encer)',
        deskripsi: `Karena konsentrasi basa sangat encer (${formatNotasiIlmiah(ohKuat)} M ≤ 10⁻⁶ M), sumbangan ion OH⁻ dari air diperhitungkan:`,
        rumus: '[OH⁻] = ((b×M) + √((b×M)² + 4Kw)) / 2',
        substitusi: `[OH⁻] = ${formatNotasiIlmiah(ohMinus)} M`
      });
    } else {
      ohMinus = ohKuat;
      metode = 'Basa Kuat Terionisasi Sempurna';
      langkahHitung.push({
        langkah: 'Langkah 3: Menghitung Konsentrasi Ion [OH⁻]',
        deskripsi: `Basa kuat terionisasi 100% sempurna menghasilkan ion OH⁻ sesuai valensinya (b = ${b}):`,
        rumus: '[OH⁻] = b × M',
        substitusi: `[OH⁻] = ${b} × ${formatDesimal(M, 4)} M = ${formatNotasiIlmiah(ohMinus)} M`
      });
    }

    pOH = -Math.log10(ohMinus);
    ph = pKw - pOH;
    hPlus = kw / ohMinus;
    derajatIonisasi = 1;

    tabelIce = {
      judul: `Tabel Kesetimbangan Ionisasi Basa Kuat ${rumusFormat}`,
      kolom: [rumusFormat, data.kation || 'Kation⁺', 'OH⁻'],
      mula: [`${formatDesimal(M, 4)} M`, '0 M', '0 M'],
      reaksi: [`-${formatDesimal(M, 4)} M`, `+${formatNotasiIlmiah(M)} M`, `+${formatNotasiIlmiah(ohMinus)} M`],
      setimbang: ['≈ 0 M (Habis)', `${formatNotasiIlmiah(M)} M`, `${formatNotasiIlmiah(ohMinus)} M`]
    };
  }

  // =========================================================================
  // KASUS F: BASA LEMAH
  // =========================================================================
  else if (kategori === 'basa_lemah') {
    const KbVal = kb || 1.8e-5;
    metode = 'Basa Lemah (Kesetimbangan Kb)';

    const ohApprox = Math.sqrt(KbVal * M);
    const alphaApprox = ohApprox / M;
    const xExact = (-KbVal + Math.sqrt(Math.pow(KbVal, 2) + 4 * KbVal * M)) / 2;

    const pakaiEksak = alphaApprox > 0.05;
    ohMinus = pakaiEksak ? xExact : ohApprox;
    derajatIonisasi = ohMinus / M;

    pOH = -Math.log10(ohMinus);
    ph = pKw - pOH;
    hPlus = kw / ohMinus;

    langkahHitung.push({
      langkah: 'Langkah 3: Menghitung Konsentrasi Ion [OH⁻]',
      deskripsi: `Basa lemah terionisasi sebagian dengan tetapan Kb = ${formatNotasiIlmiah(KbVal)}. Derajat ionisasi α = ${formatDesimal(derajatIonisasi * 100, 2)}%.`,
      rumus: pakaiEksak ? '[OH⁻] = (−Kb + √(Kb² + 4×Kb×M)) / 2' : '[OH⁻] = √(Kb × M)',
      substitusi: `[OH⁻] = ${formatNotasiIlmiah(ohMinus)} M`
    });

    tabelIce = {
      judul: `Tabel ICE Basa Lemah ${rumusFormat}`,
      kolom: [rumusFormat, data.kation || 'BH⁺', 'OH⁻'],
      mula: [`${formatDesimal(M, 4)} M`, '0 M', '0 M'],
      reaksi: [`-${formatNotasiIlmiah(ohMinus)} M`, `+${formatNotasiIlmiah(ohMinus)} M`, `+${formatNotasiIlmiah(ohMinus)} M`],
      setimbang: [`${formatNotasiIlmiah(M - ohMinus)} M`, `${formatNotasiIlmiah(ohMinus)} M`, `${formatNotasiIlmiah(ohMinus)} M`]
    };
  }

  // =========================================================================
  // KASUS G: GARAM NETRAL (Asam Kuat + Basa Kuat)
  // =========================================================================
  else if (kategori === 'garam_netral') {
    metode = 'Garam Netral (Tidak Mengalami Hidrolisis)';
    hPlus = Math.sqrt(kw);
    ohMinus = Math.sqrt(kw);
    ph = pKw / 2;
    pOH = pKw / 2;
    derajatIonisasi = 0;

    langkahHitung.push({
      langkah: 'Langkah 3: Analisis Reaksi Hidrolisis',
      deskripsi: `Garam ${rumusFormat} terbentuk dari kation basa kuat dan anion asam kuat. Keduanya memiliki afinitas yang sangat rendah terhadap H⁺ maupun OH⁻ dari air, sehingga TIDAK mengalami hidrolisis sama sekali.`,
      rumus: '[H⁺] = [OH⁻] = √Kw',
      substitusi: `[H⁺] = √(${formatNotasiIlmiah(kw)}) = ${formatNotasiIlmiah(hPlus)} M`
    });
  }

  // =========================================================================
  // KASUS H: GARAM ASAM (Hidrolisis Kation)
  // =========================================================================
  else if (kategori === 'garam_asam') {
    metode = 'Garam Asam (Hidrolisis Parsial Kation)';
    const kbBasa = data.kb || 1.8e-5;
    const vKation = data.valensiKation || 1;
    const mKation = M * vKation;

    // Kh = Kw / Kb
    const kh = kw / kbBasa;
    // [H+] = sqrt(Kh * [Kation]) = sqrt((Kw / Kb) * M_kation)
    hPlus = Math.sqrt(kh * mKation);
    ph = -Math.log10(hPlus);
    pOH = pKw - ph;
    ohMinus = kw / hPlus;
    const derajatHidrolisis = hPlus / mKation;

    langkahHitung.push({
      langkah: 'Langkah 3: Tetapan Hidrolisis Kation (Kh)',
      deskripsi: `Kation dari basa lemah mengalami hidrolisis parsial menghasilkan ion H₃O⁺. Tetapan hidrolisis dihitung dari hubungan Kh = Kw / Kb.`,
      rumus: 'Kh = Kw / Kb',
      substitusi: `Kh = ${formatNotasiIlmiah(kw)} / ${formatNotasiIlmiah(kbBasa)} = ${formatNotasiIlmiah(kh)}`
    });

    langkahHitung.push({
      langkah: 'Langkah 4: Menghitung Konsentrasi [H⁺] & Derajat Hidrolisis',
      deskripsi: `Konsentrasi kation terhidrolisis = ${vKation} × ${formatDesimal(M, 4)} M = ${formatDesimal(mKation, 4)} M. Derajat hidrolisis (h) = ${formatDesimal(derajatHidrolisis * 100, 3)}%.`,
      rumus: '[H⁺] = √((Kw / Kb) × [Kation])',
      substitusi: `[H⁺] = √(${formatNotasiIlmiah(kh)} × ${formatDesimal(mKation, 4)}) = ${formatNotasiIlmiah(hPlus)} M`
    });

    tabelIce = {
      judul: `Tabel Kesetimbangan Hidrolisis Kation (${data.kation || 'Kation⁺'})`,
      kolom: [data.kation || 'Kation⁺', 'Basa Konjugat', 'H⁺'],
      mula: [`${formatDesimal(mKation, 4)} M`, '0 M', '0 M'],
      reaksi: [`-${formatNotasiIlmiah(hPlus)} M`, `+${formatNotasiIlmiah(hPlus)} M`, `+${formatNotasiIlmiah(hPlus)} M`],
      setimbang: [`${formatNotasiIlmiah(mKation - hPlus)} M`, `${formatNotasiIlmiah(hPlus)} M`, `${formatNotasiIlmiah(hPlus)} M`]
    };
  }

  // =========================================================================
  // KASUS I: GARAM BASA (Hidrolisis Anion)
  // =========================================================================
  else if (kategori === 'garam_basa') {
    metode = 'Garam Basa (Hidrolisis Parsial Anion)';
    const kaAsam = data.ka || 1.8e-5;
    const vAnion = data.valensiAnion || 1;
    const mAnion = M * vAnion;

    // Kh = Kw / Ka
    const kh = kw / kaAsam;
    // [OH-] = sqrt((Kw / Ka) * M_anion)
    ohMinus = Math.sqrt(kh * mAnion);
    pOH = -Math.log10(ohMinus);
    ph = pKw - pOH;
    hPlus = kw / ohMinus;
    const derajatHidrolisis = ohMinus / mAnion;

    langkahHitung.push({
      langkah: 'Langkah 3: Tetapan Hidrolisis Anion (Kh)',
      deskripsi: `Anion dari asam lemah mengikat proton air dan melepaskan ion OH⁻. Tetapan hidrolisis anion Kh = Kw / Ka.`,
      rumus: 'Kh = Kw / Ka',
      substitusi: `Kh = ${formatNotasiIlmiah(kw)} / ${formatNotasiIlmiah(kaAsam)} = ${formatNotasiIlmiah(kh)}`
    });

    langkahHitung.push({
      langkah: 'Langkah 4: Menghitung Konsentrasi [OH⁻] & Derajat Hidrolisis',
      deskripsi: `Konsentrasi anion terhidrolisis = ${vAnion} × ${formatDesimal(M, 4)} M = ${formatDesimal(mAnion, 4)} M. Derajat hidrolisis (h) = ${formatDesimal(derajatHidrolisis * 100, 3)}%.`,
      rumus: '[OH⁻] = √((Kw / Ka) × [Anion])',
      substitusi: `[OH⁻] = √(${formatNotasiIlmiah(kh)} × ${formatDesimal(mAnion, 4)}) = ${formatNotasiIlmiah(ohMinus)} M`
    });

    tabelIce = {
      judul: `Tabel Kesetimbangan Hidrolisis Anion (${data.anion || 'Anion⁻'})`,
      kolom: [data.anion || 'Anion⁻', 'Asam Konjugat', 'OH⁻'],
      mula: [`${formatDesimal(mAnion, 4)} M`, '0 M', '0 M'],
      reaksi: [`-${formatNotasiIlmiah(ohMinus)} M`, `+${formatNotasiIlmiah(ohMinus)} M`, `+${formatNotasiIlmiah(ohMinus)} M`],
      setimbang: [`${formatNotasiIlmiah(mAnion - ohMinus)} M`, `${formatNotasiIlmiah(ohMinus)} M`, `${formatNotasiIlmiah(ohMinus)} M`]
    };
  }

  // =========================================================================
  // KASUS J: GARAM ASAM LEMAH + BASA LEMAH
  // =========================================================================
  else if (kategori === 'garam_lemah_lemah') {
    metode = 'Garam Asam Lemah & Basa Lemah (Hidrolisis Total)';
    const kaVal = data.ka || 1.8e-5;
    const kbVal = data.kb || 1.8e-5;

    // [H+] = sqrt((Kw * Ka) / Kb)
    hPlus = Math.sqrt((kw * kaVal) / kbVal);
    ph = -Math.log10(hPlus);
    pOH = pKw - ph;
    ohMinus = kw / hPlus;

    langkahHitung.push({
      langkah: 'Langkah 3: Perhitungan [H⁺] Hidrolisis Total',
      deskripsi: `Kedua ion (kation dan anion) mengalami hidrolisis secara serentak. Nilai pH larutan TIDAK bergantung pada konsentrasi garam, melainkan hanya ditentukan oleh perbandingan nilai Ka dan Kb.`,
      rumus: '[H⁺] = √((Kw × Ka) / Kb)',
      substitusi: `[H⁺] = √(((${formatNotasiIlmiah(kw)}) × (${formatNotasiIlmiah(kaVal)})) / (${formatNotasiIlmiah(kbVal)})) = ${formatNotasiIlmiah(hPlus)} M`
    });
  }

  // =========================================================================
  // KASUS K: SENYAWA AMFOTER / AMFIPROTIK (NaHCO₃, NaH₂PO₄)
  // =========================================================================
  else if (kategori === 'amfoter') {
    metode = 'Senyawa Amfiprotik / Amfoter (Kesetimbangan Bertingkat)';
    const ka1Val = data.ka1 || 4.3e-7;
    const ka2Val = data.ka2 || 5.6e-11;

    // [H+] ≈ sqrt(Ka1 * Ka2)
    hPlus = Math.sqrt(ka1Val * ka2Val);
    ph = -Math.log10(hPlus);
    pOH = pKw - ph;
    ohMinus = kw / hPlus;

    langkahHitung.push({
      langkah: 'Langkah 3: Analisis Kesetimbangan Spesi Amfiprotik',
      deskripsi: `Ion amfiprotik seperti ${data.anion || 'HA⁻'} dapat berlaku sebagai asam (melepas proton dengan Ka₂) maupun sebagai basa (menangkap proton dari air dengan Kb = Kw/Ka₁). Untuk rentang konsentrasi moderat, konsentrasi [H⁺] dihitung secara mandiri dari konsentrasi larutan:`,
      rumus: '[H⁺] ≈ √(Ka₁ × Ka₂)',
      substitusi: `[H⁺] = √(${formatNotasiIlmiah(ka1Val)} × ${formatNotasiIlmiah(ka2Val)}) = ${formatNotasiIlmiah(hPlus)} M`
    });
  }

  // Langkah Penutup: Penentuan pH dan pOH
  langkahHitung.push({
    langkah: 'Langkah Terakhir: Penentuan Derajat Keasaman (pH & pOH)',
    deskripsi: `Berdasarkan konsentrasi ion yang terhitung dan kesetimbangan air pada suhu ${formatDesimal(kwData.suhuC, 1)} °C (pKw = ${formatDesimal(pKw, 2)}):`,
    rumus: 'pH = −log [H⁺]  dan  pOH = pKw − pH',
    substitusi: `pH = −log(${formatNotasiIlmiah(hPlus)}) = ${formatDesimal(ph, 2)}  |  pOH = ${formatDesimal(pKw, 2)} − ${formatDesimal(ph, 2)} = ${formatDesimal(pOH, 2)}`
  });

  return {
    sukses: true,
    senyawa: data,
    nama,
    rumus: data.rumus,
    rumusFormat,
    kategori,
    kategoriLabel: data.kategoriLabel || kategori,
    konsentrasiM: M,
    suhuC: kwData.suhuC,
    kw,
    pKw,
    ph: Math.max(0, Math.min(14, ph)),
    pOH: Math.max(0, Math.min(14, pOH)),
    hPlus,
    ohMinus,
    derajatIonisasi,
    metode,
    langkahHitung,
    tabelIce,
    kation: data.kation,
    anion: data.anion,
    deskripsi: data.deskripsi
  };
}

/**
 * 2. KALKULASI CAMPURAN LARUTAN (BUFFER / PENYANGGA & NETRALISASI)
 */
export function hitungCampuranPh({
  senyawaAsam,
  konsAsam,
  volAsamMl,
  senyawaBasa,
  konsBasa,
  volBasaMl,
  suhuC = 25
}) {
  const mAsamVal = validasiAngkaPositif(konsAsam, 'Konsentrasi Asam (M)');
  if (!mAsamVal.valid) return { sukses: false, galat: mAsamVal.pesan };

  const vAsamVal = validasiAngkaPositif(volAsamMl, 'Volume Larutan Asam (mL)');
  if (!vAsamVal.valid) return { sukses: false, galat: vAsamVal.pesan };

  const mBasaVal = validasiAngkaPositif(konsBasa, 'Konsentrasi Basa (M)');
  if (!mBasaVal.valid) return { sukses: false, galat: mBasaVal.pesan };

  const vBasaVal = validasiAngkaPositif(volBasaMl, 'Volume Larutan Basa (mL)');
  if (!vBasaVal.valid) return { sukses: false, galat: vBasaVal.pesan };

  const Ma = mAsamVal.nilai;
  const Va = vAsamVal.nilai;
  const Mb = mBasaVal.nilai;
  const Vb = vBasaVal.nilai;
  const Vtot = Va + Vb;

  const kwData = hitungKw(suhuC);
  const { kw, pKw } = kwData;

  const isAsamKuat = senyawaAsam.kategori.includes('kuat');
  const isBasaKuat = senyawaBasa.kategori.includes('kuat');

  const valA = senyawaAsam.valensi || 1;
  const valB = senyawaBasa.valensi || 1;

  // Mol (mmol)
  const mmolAsamTotal = Ma * Va * valA;
  const mmolBasaTotal = Mb * Vb * valB;

  let ph = 7;
  let pOH = 7;
  let hPlus = 1e-7;
  let ohMinus = 1e-7;
  let sifatCampuran = '';
  let rumusTipe = '';
  const langkahHitung = [];
  let tabelIce = null;

  langkahHitung.push({
    langkah: 'Langkah 1: Perhitungan Mol Awal Komponen',
    deskripsi: `Campuran ${Va} mL ${senyawaAsam.nama} ${formatDesimal(Ma, 4)} M dengan ${Vb} mL ${senyawaBasa.nama} ${formatDesimal(Mb, 4)} M.\nVolume Total (V_tot) = ${Va} + ${Vb} = ${formatDesimal(Vtot, 1)} mL`,
    rumus: 'mmol = V (mL) × M (M) × Valensi',
    substitusi: `mmol H⁺ = ${Va} × ${formatDesimal(Ma, 4)} × ${valA} = ${formatDesimal(mmolAsamTotal, 3)} mmol\nmmol OH⁻ = ${Vb} × ${formatDesimal(Mb, 4)} × ${valB} = ${formatDesimal(mmolBasaTotal, 3)} mmol`
  });

  // -------------------------------------------------------------
  // KASUS 1: ASAM KUAT + BASA KUAT
  // -------------------------------------------------------------
  if (isAsamKuat && isBasaKuat) {
    if (Math.abs(mmolAsamTotal - mmolBasaTotal) < 1e-6) {
      // Netral sempurna
      sifatCampuran = 'Netralisasi Sempurna (Garam Netral)';
      hPlus = Math.sqrt(kw);
      ohMinus = Math.sqrt(kw);
      ph = pKw / 2;
      pOH = pKw / 2;
      rumusTipe = '[H⁺] = [OH⁻] = √Kw';

      langkahHitung.push({
        langkah: 'Langkah 2: Reaksi Stoikiometri Netralisasi Sempurna',
        deskripsi: `Jumlah mol H⁺ (${formatDesimal(mmolAsamTotal, 3)} mmol) tepat ekuivalen bereaksi habis dengan mol OH⁻ (${formatDesimal(mmolBasaTotal, 3)} mmol). Garam yang dihasilkan tidak terhidrolisis. Larutan bersifat netral.`,
        rumus: 'pH = pKw / 2',
        substitusi: `pH = ${formatDesimal(pKw, 2)} / 2 = ${formatDesimal(ph, 2)}`
      });
    } else if (mmolAsamTotal > mmolBasaTotal) {
      // Sisa Asam Kuat
      sifatCampuran = 'Kelebihan Asam Kuat';
      const sisaH = mmolAsamTotal - mmolBasaTotal;
      hPlus = sisaH / Vtot;
      ph = -Math.log10(hPlus);
      pOH = pKw - ph;
      ohMinus = kw / hPlus;
      rumusTipe = '[H⁺] = (mmol H⁺ sisa) / V_total';

      langkahHitung.push({
        langkah: 'Langkah 2: Perhitungan Sisa Asam Kuat dalam Campuran',
        deskripsi: `Mol asam lebih banyak dibanding basa. Basa habis bereaksi, tersisa asam kuat sebesar: ${formatDesimal(mmolAsamTotal, 3)} − ${formatDesimal(mmolBasaTotal, 3)} = ${formatDesimal(sisaH, 3)} mmol.`,
        rumus: '[H⁺] = mmol sisa / V_total',
        substitusi: `[H⁺] = ${formatDesimal(sisaH, 3)} mmol / ${formatDesimal(Vtot, 1)} mL = ${formatNotasiIlmiah(hPlus)} M`
      });
    } else {
      // Sisa Basa Kuat
      sifatCampuran = 'Kelebihan Basa Kuat';
      const sisaOH = mmolBasaTotal - mmolAsamTotal;
      ohMinus = sisaOH / Vtot;
      pOH = -Math.log10(ohMinus);
      ph = pKw - pOH;
      hPlus = kw / ohMinus;
      rumusTipe = '[OH⁻] = (mmol OH⁻ sisa) / V_total';

      langkahHitung.push({
        langkah: 'Langkah 2: Perhitungan Sisa Basa Kuat dalam Campuran',
        deskripsi: `Mol basa lebih banyak dibanding asam. Asam habis bereaksi, tersisa basa kuat sebesar: ${formatDesimal(mmolBasaTotal, 3)} − ${formatDesimal(mmolAsamTotal, 3)} = ${formatDesimal(sisaOH, 3)} mmol.`,
        rumus: '[OH⁻] = mmol sisa / V_total',
        substitusi: `[OH⁻] = ${formatDesimal(sisaOH, 3)} mmol / ${formatDesimal(Vtot, 1)} mL = ${formatNotasiIlmiah(ohMinus)} M`
      });
    }
  }

  // -------------------------------------------------------------
  // KASUS 2: ASAM LEMAH + BASA KUAT
  // -------------------------------------------------------------
  else if (!isAsamKuat && isBasaKuat) {
    const Ka = senyawaAsam.ka || 1.8e-5;

    if (mmolAsamTotal > mmolBasaTotal) {
      // BUFFER ASAM (Henderson-Hasselbalch)
      sifatCampuran = 'Larutan Penyangga (Buffer Asam)';
      const sisaAsam = mmolAsamTotal - mmolBasaTotal;
      const molGaram = mmolBasaTotal; // Terbentuk dari basa yang habis

      // [H+] = Ka * (mol asam lemah sisa / mol basa konjugat garam)
      hPlus = Ka * (sisaAsam / molGaram);
      ph = -Math.log10(hPlus);
      pOH = pKw - ph;
      ohMinus = kw / hPlus;
      rumusTipe = '[H⁺] = Ka × (mmol Asam Sisa / mmol Garam Terbentuk)';

      langkahHitung.push({
        langkah: 'Langkah 2: Pembentukan Sistem Larutan Penyangga Asam',
        deskripsi: `Asam lemah bersisa (${formatDesimal(sisaAsam, 3)} mmol) dan bereaksi dengan basa kuat membentuk garam basa konjugat (${formatDesimal(molGaram, 3)} mmol). Campuran ini bekerja sebagai larutan penyangga asam (Buffer Asam).`,
        rumus: '[H⁺] = Ka × (mmol Sisa Asam Lemah / mmol Garam)',
        substitusi: `[H⁺] = ${formatNotasiIlmiah(Ka)} × (${formatDesimal(sisaAsam, 3)} / ${formatDesimal(molGaram, 3)}) = ${formatNotasiIlmiah(hPlus)} M`
      });

      tabelIce = {
        judul: 'Tabel Stoikiometri Reaksi Pembentukan Buffer Asam',
        kolom: ['Asam Lemah (HA)', 'Basa Kuat (OH⁻)', 'Garam (A⁻)'],
        mula: [`${formatDesimal(mmolAsamTotal, 3)} mmol`, `${formatDesimal(mmolBasaTotal, 3)} mmol`, '0 mmol'],
        reaksi: [`-${formatDesimal(mmolBasaTotal, 3)} mmol`, `-${formatDesimal(mmolBasaTotal, 3)} mmol`, `+${formatDesimal(molGaram, 3)} mmol`],
        setimbang: [`${formatDesimal(sisaAsam, 3)} mmol (Sisa)`, '0 mmol (Habis)', `${formatDesimal(molGaram, 3)} mmol`]
      };
    } else if (Math.abs(mmolAsamTotal - mmolBasaTotal) < 1e-6) {
      // HIDROLISIS GARAM BASA
      sifatCampuran = 'Garam Terhidrolisis Parsial (Sifat Basa)';
      const molGaram = mmolAsamTotal;
      const mGaram = molGaram / Vtot;
      const kh = kw / Ka;

      ohMinus = Math.sqrt(kh * mGaram);
      pOH = -Math.log10(ohMinus);
      ph = pKw - pOH;
      hPlus = kw / ohMinus;
      rumusTipe = '[OH⁻] = √((Kw / Ka) × [Garam])';

      langkahHitung.push({
        langkah: 'Langkah 2: Titik Ekuivalen Netralisasi (Hidrolisis Garam Basa)',
        deskripsi: `Kedua asam lemah dan basa kuat bereaksi habis membentuk garam ${formatDesimal(molGaram, 3)} mmol dalam volume ${formatDesimal(Vtot, 1)} mL (M_garam = ${formatDesimal(mGaram, 4)} M). Anion garam mengalami hidrolisis parsial menghasilkan OH⁻.`,
        rumus: '[OH⁻] = √((Kw / Ka) × [Garam])',
        substitusi: `[OH⁻] = √(${formatNotasiIlmiah(kh)} × ${formatDesimal(mGaram, 4)}) = ${formatNotasiIlmiah(ohMinus)} M`
      });
    } else {
      // KELEBIHAN BASA KUAT
      sifatCampuran = 'Kelebihan Basa Kuat (pH didominasi Basa Kuat)';
      const sisaBasa = mmolBasaTotal - mmolAsamTotal;
      ohMinus = sisaBasa / Vtot;
      pOH = -Math.log10(ohMinus);
      ph = pKw - pOH;
      hPlus = kw / ohMinus;
      rumusTipe = '[OH⁻] = (mmol Basa Kuat Sisa) / V_total';

      langkahHitung.push({
        langkah: 'Langkah 2: Kelebihan Basa Kuat Pasca-Netralisasi',
        deskripsi: `Basa kuat tersisa sebanyak ${formatDesimal(sisaBasa, 3)} mmol. Karena ion OH⁻ dari basa kuat jauh lebih dominan dibanding hidrolisis garam, pH ditentukan langsung dari konsentrasi sisa basa kuat.`,
        rumus: '[OH⁻] = mmol sisa / V_total',
        substitusi: `[OH⁻] = ${formatDesimal(sisaBasa, 3)} mmol / ${formatDesimal(Vtot, 1)} mL = ${formatNotasiIlmiah(ohMinus)} M`
      });
    }
  }

  // -------------------------------------------------------------
  // KASUS 3: BASA LEMAH + ASAM KUAT
  // -------------------------------------------------------------
  else if (isAsamKuat && !isBasaKuat) {
    const Kb = senyawaBasa.kb || 1.8e-5;

    if (mmolBasaTotal > mmolAsamTotal) {
      // BUFFER BASA
      sifatCampuran = 'Larutan Penyangga (Buffer Basa)';
      const sisaBasa = mmolBasaTotal - mmolAsamTotal;
      const molGaram = mmolAsamTotal;

      ohMinus = Kb * (sisaBasa / molGaram);
      pOH = -Math.log10(ohMinus);
      ph = pKw - pOH;
      hPlus = kw / ohMinus;
      rumusTipe = '[OH⁻] = Kb × (mmol Basa Sisa / mmol Garam Terbentuk)';

      langkahHitung.push({
        langkah: 'Langkah 2: Pembentukan Sistem Larutan Penyangga Basa',
        deskripsi: `Basa lemah bersisa (${formatDesimal(sisaBasa, 3)} mmol) dan asam kuat habis bereaksi membentuk garam asam konjugat (${formatDesimal(molGaram, 3)} mmol). Menghasilkan Buffer Basa.`,
        rumus: '[OH⁻] = Kb × (mmol Sisa Basa Lemah / mmol Garam)',
        substitusi: `[OH⁻] = ${formatNotasiIlmiah(Kb)} × (${formatDesimal(sisaBasa, 3)} / ${formatDesimal(molGaram, 3)}) = ${formatNotasiIlmiah(ohMinus)} M`
      });
    } else if (Math.abs(mmolAsamTotal - mmolBasaTotal) < 1e-6) {
      // HIDROLISIS GARAM ASAM
      sifatCampuran = 'Garam Terhidrolisis Parsial (Sifat Asam)';
      const molGaram = mmolBasaTotal;
      const mGaram = molGaram / Vtot;
      const kh = kw / Kb;

      hPlus = Math.sqrt(kh * mGaram);
      ph = -Math.log10(hPlus);
      pOH = pKw - ph;
      ohMinus = kw / hPlus;
      rumusTipe = '[H⁺] = √((Kw / Kb) × [Garam])';

      langkahHitung.push({
        langkah: 'Langkah 2: Titik Ekuivalen Netralisasi (Hidrolisis Garam Asam)',
        deskripsi: `Asam kuat dan basa lemah habis bereaksi membentuk garam (${formatDesimal(molGaram, 3)} mmol). Kation garam mengalami hidrolisis parsial menghasilkan ion H⁺.`,
        rumus: '[H⁺] = √((Kw / Kb) × [Garam])',
        substitusi: `[H⁺] = √(${formatNotasiIlmiah(kh)} × ${formatDesimal(mGaram, 4)}) = ${formatNotasiIlmiah(hPlus)} M`
      });
    } else {
      // KELEBIHAN ASAM KUAT
      sifatCampuran = 'Kelebihan Asam Kuat (pH didominasi Asam Kuat)';
      const sisaAsam = mmolAsamTotal - mmolBasaTotal;
      hPlus = sisaAsam / Vtot;
      ph = -Math.log10(hPlus);
      pOH = pKw - ph;
      ohMinus = kw / hPlus;
      rumusTipe = '[H⁺] = (mmol Asam Kuat Sisa) / V_total';

      langkahHitung.push({
        langkah: 'Langkah 2: Kelebihan Asam Kuat Pasca-Netralisasi',
        deskripsi: `Asam kuat tersisa sebesar ${formatDesimal(sisaAsam, 3)} mmol. Nilai pH didominasi oleh kelebihan asam kuat.`,
        rumus: '[H⁺] = mmol sisa / V_total',
        substitusi: `[H⁺] = ${formatDesimal(sisaAsam, 3)} mmol / ${formatDesimal(Vtot, 1)} mL = ${formatNotasiIlmiah(hPlus)} M`
      });
    }
  }

  // -------------------------------------------------------------
  // KASUS 4: ASAM LEMAH + BASA LEMAH
  // -------------------------------------------------------------
  else {
    const Ka = senyawaAsam.ka || 1.8e-5;
    const Kb = senyawaBasa.kb || 1.8e-5;
    sifatCampuran = 'Reaksi Asam Lemah + Basa Lemah';

    hPlus = Math.sqrt((kw * Ka) / Kb);
    ph = -Math.log10(hPlus);
    pOH = pKw - ph;
    ohMinus = kw / hPlus;
    rumusTipe = '[H⁺] = √((Kw × Ka) / Kb)';

    langkahHitung.push({
      langkah: 'Langkah 2: Hidrolisis Total Garam Asam Lemah + Basa Lemah',
      deskripsi: `Campuran menghasilkan larutan garam yang kedua ionnya terhidrolisis simultan. Nilai pH ditentukan oleh perbandingan Ka dan Kb.`,
      rumus: '[H⁺] = √((Kw × Ka) / Kb)',
      substitusi: `[H⁺] = √(((${formatNotasiIlmiah(kw)}) × (${formatNotasiIlmiah(Ka)})) / (${formatNotasiIlmiah(Kb)})) = ${formatNotasiIlmiah(hPlus)} M`
    });
  }

  // Langkah Akhir
  langkahHitung.push({
    langkah: 'Langkah Akhir: Penentuan pH dan pOH Campuran',
    deskripsi: `Hasil akhir derajat keasaman pada suhu ${formatDesimal(kwData.suhuC, 1)} °C:`,
    rumus: 'pH = −log [H⁺]  |  pOH = pKw − pH',
    substitusi: `pH = ${formatDesimal(ph, 2)}  |  pOH = ${formatDesimal(pOH, 2)}`
  });

  return {
    sukses: true,
    mode: 'campuran',
    sifatCampuran,
    rumusTipe,
    senyawaAsam,
    senyawaBasa,
    Ma,
    Va,
    Mb,
    Vb,
    Vtot,
    mmolAsamTotal,
    mmolBasaTotal,
    suhuC: kwData.suhuC,
    kw,
    pKw,
    ph: Math.max(0, Math.min(14, ph)),
    pOH: Math.max(0, Math.min(14, pOH)),
    hPlus,
    ohMinus,
    langkahHitung,
    tabelIce
  };
}
