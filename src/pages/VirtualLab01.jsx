import React, { useState, useRef } from 'react';
import { markModuleCompleted } from '../utils/storage';

/**
 * Halaman Virtual Laboratory Modul 01: Konsep Asam Basa dan Indikator
 * 
 * Standar Kurikulum Kimia SMA/MA Kelas XI (Fase F)
 * Sesuai Dokumen Spesifikasi:
 * - D. Header Virtual Laboratory
 * - E. Informasi Praktikum (3 Kartu Info)
 * - F. Tujuan Praktikum (Tujuan Eksperimen)
 * - G. Panduan Penggunaan Laboratorium (5 Langkah)
 * - H. Area Utama Simulasi PhET (pH Scale: Basics)
 * - I. Panduan Eksplorasi Simulasi (3 Aktivitas)
 * - J. Uji Pemahaman Hasil Eksperimen (5 Soal Pilihan Ganda + Kunci & Pembahasan)
 * - K. Hasil dan Refleksi Praktikum
 * 
 * Bebas dari LKPD digital, form identitas, tabel pengamatan, maupun form pengumpulan laporan.
 */

// 5 Butir Soal Uji Pemahaman Hasil Eksperimen
const evaluasiLabSoal = [
  {
    id: 1,
    pertanyaan: 'Larutan dengan pH 3 termasuk kategori apa?',
    pilihan: [
      { key: 'A', label: 'Asam' },
      { key: 'B', label: 'Basa' },
      { key: 'C', label: 'Netral' },
      { key: 'D', label: 'Tidak dapat ditentukan' }
    ],
    kunci: 'A',
    pembahasan: 'Pada suhu 25 °C, larutan dengan nilai pH < 7 dikategorikan sebagai larutan asam karena konsentrasi ion hidrogen [H⁺] lebih besar dibandingkan ion hidroksida [OH⁻].'
  },
  {
    id: 2,
    pertanyaan: 'Larutan dengan pH 7 pada suhu 25°C memiliki sifat apa?',
    pilihan: [
      { key: 'A', label: 'Asam' },
      { key: 'B', label: 'Basa' },
      { key: 'C', label: 'Netral' },
      { key: 'D', label: 'Sangat asam' }
    ],
    kunci: 'C',
    pembahasan: 'Pada suhu 25 °C, nilai pH tepat 7 menunjukkan kondisi netral di mana konsentrasi ion [H⁺] sama persis dengan ion [OH⁻], yaitu sebesar 1,0 × 10⁻⁷ M (seperti pada air murni / akuades).'
  },
  {
    id: 3,
    pertanyaan: 'Bagaimana hubungan konsentrasi ion H+ dengan nilai pH?',
    pilihan: [
      { key: 'A', label: 'Berbanding terbalik' },
      { key: 'B', label: 'Berbanding lurus' },
      { key: 'C', label: 'Tidak berhubungan' },
      { key: 'D', label: 'Selalu tetap' }
    ],
    kunci: 'A',
    pembahasan: 'Berdasarkan persamaan matematis pH = −log [H⁺], hubungan antara konsentrasi ion hidrogen [H⁺] dengan nilai pH adalah berbanding terbalik secara logaritmik. Semakin tinggi konsentrasi [H⁺], maka nilai pH akan semakin rendah.'
  },
  {
    id: 4,
    pertanyaan: 'Jika konsentrasi ion H+ meningkat, bagaimana perubahan nilai pH?',
    pilihan: [
      { key: 'A', label: 'Meningkat' },
      { key: 'B', label: 'Menurun' },
      { key: 'C', label: 'Tetap' },
      { key: 'D', label: 'Menjadi netral' }
    ],
    kunci: 'B',
    pembahasan: 'Ketika konsentrasi ion H⁺ dalam larutan bertambah, larutan menjadi semakin asam, sehingga nilai logaritma negatif (−log [H⁺]) akan mengecil yang berarti nilai pH menurun.'
  },
  {
    id: 5,
    pertanyaan: 'Apa fungsi skala pH?',
    pilihan: [
      { key: 'A', label: 'Menentukan massa larutan' },
      { key: 'B', label: 'Mengidentifikasi tingkat keasaman atau kebasaan larutan' },
      { key: 'C', label: 'Menentukan volume larutan' },
      { key: 'D', label: 'Mengukur suhu larutan' }
    ],
    kunci: 'B',
    pembahasan: 'Skala pH (potential of Hydrogen) diciptakan oleh Søren Sørensen untuk mengidentifikasi dan mengukur tingkat keasaman atau kebasaan suatu larutan secara kuantitatif dalam rentang standar 0 hingga 14.'
  }
];

export default function VirtualLab01({ onNavigate, completedModules = [], onModuleCompleted }) {
  // State Evaluasi 5 Soal
  const [currentSoalIndex, setCurrentSoalIndex] = useState(0);
  const [jawabanUser, setJawabanUser] = useState({});
  const [isEvaluasiSelesai, setIsEvaluasiSelesai] = useState(false);
  const [skorEvaluasi, setSkorEvaluasi] = useState(0);

  // State Simulasi
  const [simulasiDimuat, setSimulasiDimuat] = useState(true);
  const [praktikumTuntas, setPraktikumTuntas] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const simRef = useRef(null);
  const panduanRef = useRef(null);

  // Navigasi scroll halus ke area simulasi
  const handleScrollToSim = () => {
    if (simRef.current) {
      simRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Navigasi scroll halus ke panduan
  const handleScrollToPanduan = () => {
    if (panduanRef.current) {
      panduanRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Handler memilih jawaban soal
  const handlePilihJawaban = (soalIdx, key) => {
    if (isEvaluasiSelesai) return;
    setJawabanUser(prev => ({
      ...prev,
      [soalIdx]: key
    }));
  };

  // Handler periksa jawaban dan hitung skor
  const handlePeriksaEvaluasi = () => {
    let benar = 0;
    evaluasiLabSoal.forEach((soal, idx) => {
      if (jawabanUser[idx] === soal.kunci) {
        benar += 1;
      }
    });
    const hasilSkor = Math.round((benar / evaluasiLabSoal.length) * 100);
    setSkorEvaluasi(hasilSkor);
    setIsEvaluasiSelesai(true);
  };

  // Handler ulangi evaluasi
  const handleResetEvaluasi = () => {
    setJawabanUser({});
    setIsEvaluasiSelesai(false);
    setSkorEvaluasi(0);
    setCurrentSoalIndex(0);
  };

  // Handler menyelesaikan praktikum
  const handleSelesaikanPraktikum = () => {
    const updated = markModuleCompleted(1);
    if (onModuleCompleted) {
      onModuleCompleted(updated);
    }
    setPraktikumTuntas(true);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  const isModulCompleted = completedModules.includes(1) || completedModules.includes('modul-1') || praktikumTuntas;

  return (
    <div className="vlab-page-container">
      {/* Toast Notifikasi Praktikum Selesai */}
      {showToast && (
        <div className="vlab-toast-notification" role="status" aria-live="polite">
          <span className="toast-icon" aria-hidden="true">🎉</span>
          <div className="toast-text">
            <strong>Praktikum Berhasil Diselesaikan!</strong>
            <p>Progres Modul 01 telah diperbarui dan tercatat pada sistem belajar Anda.</p>
          </div>
        </div>
      )}

      {/* ====================================================================
          1. HEADER VIRTUAL LABORATORY (Diktum D)
          ==================================================================== */}
      <header className="vlab-header-hero">
        <div className="container vlab-header-inner">
          {/* Baris Navigasi Atas */}
          <div className="vlab-top-nav-bar">
            <button
              type="button"
              className="vlab-back-button"
              onClick={() => onNavigate && onNavigate('modul')}
              aria-label="Kembali ke Modul 01"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Kembali ke Modul 01</span>
            </button>

            <div className="vlab-badges-group">
              <span className="vlab-badge vlab-badge-modul">MODUL 01</span>
              <span className="vlab-badge vlab-badge-lab">VIRTUAL LABORATORY</span>
              <span className="vlab-badge vlab-badge-phet">PhET Simulation</span>
              <span className="vlab-badge vlab-badge-chem">Chemistry Laboratory</span>
              <span className="vlab-badge vlab-badge-interactive">Interactive Simulation</span>
            </div>
          </div>

          {/* Judul & Deskripsi Utama */}
          <div className="vlab-hero-content">
            <h1 className="vlab-main-title">
              Laboratorium Virtual <span className="text-cyan-glow">Asam Basa</span>
            </h1>
            <p className="vlab-hero-desc">
              Selamat datang di Laboratorium Virtual Asam Basa. Pada kegiatan ini, kamu akan mengeksplorasi karakteristik larutan asam, basa, dan netral melalui simulasi interaktif untuk memahami hubungan antara konsentrasi ion hidrogen dan nilai pH.
            </p>
          </div>
        </div>
      </header>

      {/* Konten Utama Terstruktur */}
      <main className="container vlab-content-flow">
        {/* ====================================================================
            2. INFORMASI PRAKTIKUM (Diktum E - 3 Kartu Info)
            ==================================================================== */}
        <section className="vlab-info-cards-grid" aria-label="Informasi Praktikum">
          {/* Kartu 1: Durasi */}
          <article className="vlab-info-card">
            <div className="vlab-info-icon-wrapper icon-duration" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </div>
            <div className="vlab-info-body">
              <span className="vlab-info-label">Durasi Praktikum</span>
              <strong className="vlab-info-val">30–40 Menit</strong>
            </div>
          </article>

          {/* Kartu 2: Tingkat Kesulitan */}
          <article className="vlab-info-card">
            <div className="vlab-info-icon-wrapper icon-difficulty" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m12 14 4-4"></path>
                <path d="M3.34 19a10 10 0 1 1 17.32 0"></path>
              </svg>
            </div>
            <div className="vlab-info-body">
              <span className="vlab-info-label">Tingkat Kesulitan</span>
              <strong className="vlab-info-val">Dasar (Kelas XI SMA)</strong>
            </div>
          </article>

          {/* Kartu 3: Jenis Kegiatan */}
          <article className="vlab-info-card">
            <div className="vlab-info-icon-wrapper icon-activity" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 2v7.31"></path>
                <path d="M14 9.3V1.99"></path>
                <path d="M8.5 2h7"></path>
                <path d="M14 9.3a6.5 6.5 0 1 1-4 0"></path>
                <circle cx="12" cy="17" r="1"></circle>
              </svg>
            </div>
            <div className="vlab-info-body">
              <span className="vlab-info-label">Jenis Kegiatan</span>
              <strong className="vlab-info-val">Simulasi Interaktif</strong>
            </div>
          </article>
        </section>

        {/* ====================================================================
            3. TUJUAN PRAKTIKUM (Diktum F - Card "Tujuan Eksperimen")
            ==================================================================== */}
        <section className="vlab-card-block" aria-labelledby="tujuan-eksperimen-title">
          <div className="vlab-card-head-row">
            <div className="vlab-card-icon-pill" aria-hidden="true">🎯</div>
            <div>
              <span className="vlab-card-eyebrow">Capaian Pembelajaran</span>
              <h2 id="tujuan-eksperimen-title" className="vlab-card-title">Tujuan Eksperimen</h2>
            </div>
          </div>

          <p className="vlab-card-desc">
            Setelah melakukan eksplorasi melalui simulasi laboratorium virtual, peserta didik diharapkan mampu:
          </p>

          <ol className="vlab-goals-list">
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">1</span>
              <p>Mengidentifikasi sifat larutan asam, basa, dan netral berdasarkan nilai pH.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">2</span>
              <p>Menjelaskan hubungan konsentrasi ion hidrogen dengan nilai pH.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">3</span>
              <p>Menganalisis perubahan nilai pH berdasarkan perubahan konsentrasi larutan.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">4</span>
              <p>Menginterpretasikan hasil pengamatan dari simulasi PhET.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">5</span>
              <p>Menghubungkan konsep asam basa dengan fenomena dalam kehidupan sehari-hari.</p>
            </li>
          </ol>
        </section>

        {/* ====================================================================
            4. PANDUAN PENGGUNAAN LABORATORIUM (Diktum G - 5 Kartu Langkah)
            ==================================================================== */}
        <section 
          className="vlab-card-block" 
          id="panduan-eksperimen" 
          ref={panduanRef}
          aria-labelledby="panduan-title"
        >
          <div className="vlab-card-head-row">
            <div className="vlab-card-icon-pill" aria-hidden="true">📋</div>
            <div>
              <span className="vlab-card-eyebrow">Alur Kerja Praktikum</span>
              <h2 id="panduan-title" className="vlab-card-title">Panduan Sebelum Memulai Eksperimen</h2>
            </div>
          </div>

          <p className="vlab-card-desc">
            Ikuti lima langkah terstruktur berikut agar eksperimen virtual berjalan efektif dan memperoleh pemahaman konsep yang optimal:
          </p>

          <div className="vlab-steps-grid">
            {/* Langkah 1 */}
            <article className="vlab-step-card">
              <div className="step-card-header">
                <span className="step-badge">LANGKAH 1</span>
                <span className="step-icon" aria-hidden="true">📖</span>
              </div>
              <h3 className="step-title">Persiapkan Eksperimen</h3>
              <p className="step-desc">
                Baca tujuan praktikum dan pahami konsep dasar asam basa sebelum menjalankan simulasi.
              </p>
            </article>

            {/* Langkah 2 */}
            <article className="vlab-step-card">
              <div className="step-card-header">
                <span className="step-badge">LANGKAH 2</span>
                <span className="step-icon" aria-hidden="true">🚀</span>
              </div>
              <h3 className="step-title">Buka Simulasi</h3>
              <p className="step-desc">
                Klik tombol "Mulai Simulasi" untuk membuka simulasi PhET interaktif pada area lab.
              </p>
            </article>

            {/* Langkah 3 */}
            <article className="vlab-step-card">
              <div className="step-card-header">
                <span className="step-badge">LANGKAH 3</span>
                <span className="step-icon" aria-hidden="true">🧪</span>
              </div>
              <h3 className="step-title">Lakukan Eksplorasi</h3>
              <p className="step-desc">
                Amati sifat larutan dan perubahan nilai pH melalui simulasi yang sedang berjalan.
              </p>
            </article>

            {/* Langkah 4 */}
            <article className="vlab-step-card">
              <div className="step-card-header">
                <span className="step-badge">LANGKAH 4</span>
                <span className="step-icon" aria-hidden="true">🔍</span>
              </div>
              <h3 className="step-title">Amati Hasil</h3>
              <p className="step-desc">
                Bandingkan nilai pH dan karakteristik larutan yang ditampilkan pada sensor alat ukur.
              </p>
            </article>

            {/* Langkah 5 */}
            <article className="vlab-step-card">
              <div className="step-card-header">
                <span className="step-badge">LANGKAH 5</span>
                <span className="step-icon" aria-hidden="true">💡</span>
              </div>
              <h3 className="step-title">Analisis Hasil</h3>
              <p className="step-desc">
                Gunakan hasil eksplorasi laboratorium untuk menjawab pertanyaan evaluasi pemahaman.
              </p>
            </article>
          </div>
        </section>

        {/* ====================================================================
            5. AREA UTAMA SIMULASI PhET (Diktum H)
            ==================================================================== */}
        <section 
          className="vlab-simulation-showcase" 
          id="area-simulasi" 
          ref={simRef}
          aria-labelledby="simulasi-heading"
        >
          {/* Header Simulasi */}
          <div className="vlab-sim-header">
            <div className="sim-title-group">
              <span className="sim-eyebrow">PHET INTERACTIVE SIMULATION</span>
              <h2 id="simulasi-heading" className="sim-name">pH Scale: Basics</h2>
              <span className="sim-source">
                Sumber Resmi: <strong>University of Colorado Boulder</strong>
              </span>
            </div>

            {/* Tombol Aksi Simulasi */}
            <div className="sim-actions-toolbar">
              <button
                type="button"
                className="btn-sim-action btn-sim-start"
                onClick={handleScrollToSim}
                title="Mulai Eksplorasi Simulasi"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>Mulai Simulasi</span>
              </button>

              <button
                type="button"
                className="btn-sim-action btn-sim-guide"
                onClick={handleScrollToPanduan}
                title="Lihat Panduan Penggunaan"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                <span>Panduan Penggunaan</span>
              </button>

              <a
                href="https://phet.colorado.edu/en/simulations/ph-scale-basics"
                target="_blank"
                rel="noreferrer"
                className="btn-sim-action btn-sim-external"
                title="Buka simulasi di tab baru peramban"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <line x1="10" y1="14" x2="21" y2="3"></line>
                </svg>
                <span>Buka di Tab Baru</span>
              </a>
            </div>
          </div>

          {/* Deskripsi Simulasi */}
          <div className="sim-description-box">
            <p>
              Melalui simulasi ini, peserta didik dapat mengeksplorasi skala pH dan memahami perbedaan karakteristik larutan asam, basa, dan netral berdasarkan nilai pH serta konsentrasi ion hidrogen.
            </p>
          </div>

          {/* Kotak Iframe Simulasi PhET Interaktif */}
          <div className="vlab-iframe-container">
            <iframe
              src="https://phet.colorado.edu/sims/html/ph-scale-basics/latest/ph-scale-basics_all.html"
              title="PhET Interactive Simulation - pH Scale: Basics"
              className="vlab-iframe-element"
              allowFullScreen
              loading="lazy"
            ></iframe>
          </div>

          {/* Atribusi Resmi PhET */}
          <div className="sim-attribution-footer">
            <div className="attr-icon" aria-hidden="true">🔬</div>
            <div className="attr-text">
              <strong>Atribusi Lisensi PhET:</strong> Simulasi disediakan secara resmi oleh PhET Interactive Simulations, University of Colorado Boulder, di bawah lisensi Creative Commons Attribution (CC-BY). Kunjungi situs resmi di{' '}
              <a href="https://phet.colorado.edu" target="_blank" rel="noreferrer" className="attr-link">
                phet.colorado.edu
              </a>.
            </div>
          </div>
        </section>

        {/* ====================================================================
            6. PANDUAN EKSPLORASI SIMULASI (Diktum I - 3 Aktivitas)
            ==================================================================== */}
        <section className="vlab-card-block" aria-labelledby="eksplorasi-title">
          <div className="vlab-card-head-row">
            <div className="vlab-card-icon-pill" aria-hidden="true">🧭</div>
            <div>
              <span className="vlab-card-eyebrow">Instruksi Eksperimen</span>
              <h2 id="eksplorasi-title" className="vlab-card-title">Petunjuk Eksplorasi</h2>
            </div>
          </div>

          <p className="vlab-card-desc">
            Lakukan tiga kegiatan eksplorasi berikut secara bertahap pada simulasi PhET di atas untuk mengamati prinsip keasaman secara langsung:
          </p>

          <div className="vlab-activities-grid">
            {/* Aktivitas 1 */}
            <article className="vlab-activity-card">
              <div className="activity-card-header">
                <span className="activity-badge">AKTIVITAS 1</span>
                <div className="activity-icon-wrap" aria-hidden="true">🧪</div>
              </div>
              <h3 className="activity-name">Mengenal Sifat Larutan</h3>
              <p className="activity-summary">
                Identifikasi sifat larutan sehari-hari berdasarkan nilai pH yang diukur dengan sensor simulasi.
              </p>
              <div className="activity-instructions-list">
                <span className="inst-label">Instruksi Pengamatan:</span>
                <ul>
                  <li>Pilih larutan yang tersedia dalam simulasi (seperti air aki, kopi, darah, air liur, atau sabun pencuci).</li>
                  <li>Amati nilai pH yang ditampilkan pada layar pH meter sensor.</li>
                  <li>Identifikasi apakah larutan bersifat asam, basa, atau netral.</li>
                  <li>Bandingkan karakteristik masing-masing larutan secara berdampingan.</li>
                </ul>
              </div>
            </article>

            {/* Aktivitas 2 */}
            <article className="vlab-activity-card">
              <div className="activity-card-header">
                <span className="activity-badge">AKTIVITAS 2</span>
                <div className="activity-icon-wrap" aria-hidden="true">💧</div>
              </div>
              <h3 className="activity-name">Mengamati Perubahan Konsentrasi</h3>
              <p className="activity-summary">
                Periksa efek pengenceran air murni terhadap konsentrasi partikel ion dan nilai pH larutan.
              </p>
              <div className="activity-instructions-list">
                <span className="inst-label">Instruksi Pengamatan:</span>
                <ul>
                  <li>Ubah konsentrasi larutan melalui kontrol keran air yang tersedia pada simulasi.</li>
                  <li>Amati perubahan konsentrasi ion hidrogen dalam volume beker.</li>
                  <li>Perhatikan perubahan nilai pH saat larutan diencerkan dengan air (pH 7,0).</li>
                  <li>Bandingkan kondisi larutan sebelum dan sesudah perubahan volume air.</li>
                </ul>
              </div>
            </article>

            {/* Aktivitas 3 */}
            <article className="vlab-activity-card">
              <div className="activity-card-header">
                <span className="activity-badge">AKTIVITAS 3</span>
                <div className="activity-icon-wrap" aria-hidden="true">📊</div>
              </div>
              <h3 className="activity-name">Menganalisis Hubungan pH</h3>
              <p className="activity-summary">
                Temukan pola hubungan matematis antara konsentrasi ion hidrogen dengan nilai skala pH.
              </p>
              <div className="activity-instructions-list">
                <span className="inst-label">Instruksi Pengamatan:</span>
                <ul>
                  <li>Bandingkan beberapa nilai pH dari larutan sangat asam hingga sangat basa.</li>
                  <li>Identifikasi hubungan konsentrasi H⁺ dengan nilai pH (semakin pekat H⁺, nilai pH semakin kecil).</li>
                  <li>Tentukan karakteristik larutan berdasarkan hasil eksplorasi laboratorium virtual.</li>
                </ul>
              </div>
            </article>
          </div>
        </section>

        {/* ====================================================================
            7. UJI PEMAHAMAN HASIL EKSPERIMEN (Diktum J - 5 Soal Pilihan Ganda)
            ==================================================================== */}
        <section className="vlab-card-block" aria-labelledby="uji-pemahaman-title">
          <div className="vlab-card-head-row">
            <div className="vlab-card-icon-pill" aria-hidden="true">📝</div>
            <div>
              <span className="vlab-card-eyebrow">Evaluasi Praktikum</span>
              <h2 id="uji-pemahaman-title" className="vlab-card-title">Uji Pemahaman Hasil Eksperimen</h2>
            </div>
          </div>

          <p className="vlab-card-desc">
            Ujilah pemahaman Anda dari hasil eksperimen PhET dengan menjawab 5 pertanyaan pilihan ganda di bawah ini:
          </p>

          <div className="vlab-quiz-container">
            {/* Baris Meta Soal & Grid Nomor Soal */}
            <div className="vlab-quiz-meta-bar">
              <span className="vlab-quiz-status-pill">
                Soal <strong>{currentSoalIndex + 1}</strong> dari {evaluasiLabSoal.length}
              </span>

              <div className="vlab-qnum-nav-grid" role="group" aria-label="Nomor Soal Evaluasi">
                {evaluasiLabSoal.map((s, idx) => {
                  const isCurrent = currentSoalIndex === idx;
                  const isAnswered = jawabanUser[idx] !== undefined;
                  const isCorrect = isEvaluasiSelesai && jawabanUser[idx] === s.kunci;
                  const isWrong = isEvaluasiSelesai && isAnswered && !isCorrect;

                  let qnumClass = 'vlab-btn-qnum';
                  if (isCurrent) qnumClass += ' is-active';
                  if (isAnswered && !isEvaluasiSelesai) qnumClass += ' is-answered';
                  if (isCorrect) qnumClass += ' is-correct';
                  if (isWrong) qnumClass += ' is-wrong';

                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={qnumClass}
                      onClick={() => setCurrentSoalIndex(idx)}
                      aria-label={`Pindah ke soal nomor ${idx + 1}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kotak Pertanyaan Aktif */}
            {(() => {
              const soalAktif = evaluasiLabSoal[currentSoalIndex];
              const jawabanTerpilih = jawabanUser[currentSoalIndex];

              return (
                <div className="vlab-quiz-card-body">
                  <h3 className="vlab-question-stem">
                    {currentSoalIndex + 1}. {soalAktif.pertanyaan}
                  </h3>

                  {/* Daftar Pilihan A, B, C, D */}
                  <div className="vlab-options-list" role="radiogroup" aria-labelledby={`soal-${soalAktif.id}`}>
                    {soalAktif.pilihan.map((opt) => {
                      const isSelected = jawabanTerpilih === opt.key;
                      let optionClass = 'vlab-option-btn';
                      if (isSelected) optionClass += ' is-selected';

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          className={optionClass}
                          onClick={() => handlePilihJawaban(currentSoalIndex, opt.key)}
                          disabled={isEvaluasiSelesai}
                          role="radio"
                          aria-checked={isSelected}
                        >
                          <span className="option-marker">{opt.key}</span>
                          <span className="option-text">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Feedback Langsung setelah Evaluasi Selesai */}
                  {isEvaluasiSelesai && (
                    <div className={`vlab-question-feedback-box ${jawabanTerpilih === soalAktif.kunci ? 'fb-correct' : 'fb-wrong'}`}>
                      <div className="feedback-status-head">
                        {jawabanTerpilih === soalAktif.kunci ? (
                          <>
                            <span className="fb-icon" aria-hidden="true">✓</span>
                            <strong>Jawaban Anda Benar!</strong>
                          </>
                        ) : (
                          <>
                            <span className="fb-icon" aria-hidden="true">✕</span>
                            <strong>Jawaban Belum Tepat. Kunci Jawaban: {soalAktif.kunci}</strong>
                          </>
                        )}
                      </div>
                      <p className="feedback-explanation">
                        <strong>Pembahasan:</strong> {soalAktif.pembahasan}
                      </p>
                    </div>
                  )}

                  {/* Footer Navigasi Soal */}
                  <div className="vlab-quiz-footer-nav">
                    <button
                      type="button"
                      className="btn-quiz-step"
                      onClick={() => setCurrentSoalIndex(prev => Math.max(0, prev - 1))}
                      disabled={currentSoalIndex === 0}
                    >
                      ← Sebelumnya
                    </button>

                    <div className="footer-action-right">
                      {currentSoalIndex < evaluasiLabSoal.length - 1 ? (
                        <button
                          type="button"
                          className="btn-quiz-step"
                          onClick={() => setCurrentSoalIndex(prev => Math.min(evaluasiLabSoal.length - 1, prev + 1))}
                        >
                          Selanjutnya →
                        </button>
                      ) : (
                        !isEvaluasiSelesai && (
                          <button
                            type="button"
                            className="btn-quiz-submit"
                            onClick={handlePeriksaEvaluasi}
                            disabled={Object.keys(jawabanUser).length < evaluasiLabSoal.length}
                          >
                            Periksa Jawaban &amp; Tampilkan Skor
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Banner Skor Hasil Evaluasi Saat Selesai */}
            {isEvaluasiSelesai && (
              <div className="vlab-quiz-summary-banner">
                <div className="summary-left">
                  <span className="summary-label">Skor Uji Pemahaman:</span>
                  <div className="summary-score-value">{skorEvaluasi} <span className="score-max">/ 100</span></div>
                  <p className="summary-note">
                    {skorEvaluasi >= 80 
                      ? 'Luar biasa! Kamu telah menguasai konsep dasar skala pH dan ionisasi melalui simulasi PhET.'
                      : 'Bagus! Pelajari pembahasan di atas atau ulangi simulasi untuk memperdalam pemahaman.'}
                  </p>
                </div>
                <div className="summary-right">
                  <button
                    type="button"
                    className="btn-repeat-quiz"
                    onClick={handleResetEvaluasi}
                  >
                    🔄 Ulangi Uji Pemahaman
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ====================================================================
            8. HASIL DAN REFLEKSI PRAKTIKUM (Diktum K)
            ==================================================================== */}
        <section className="vlab-card-block" aria-labelledby="refleksi-title">
          <div className="vlab-card-head-row">
            <div className="vlab-card-icon-pill" aria-hidden="true">🌱</div>
            <div>
              <span className="vlab-card-eyebrow">Sintesis Pembelajaran</span>
              <h2 id="refleksi-title" className="vlab-card-title">Hasil dan Refleksi Praktikum</h2>
            </div>
          </div>

          <p className="vlab-card-desc">
            Tinjau pencapaian eksperimen laboratorium virtual Anda dan renungkan konsep yang telah dipelajari:
          </p>

          {/* Status Penyelesaian & Skor */}
          <div className="vlab-results-overview-grid">
            <div className="overview-card">
              <span className="overview-card-label">Status Eksplorasi Lab</span>
              <div className="overview-status-indicator">
                <span className="indicator-dot green" aria-hidden="true"></span>
                <strong>Eksplorasi Selesai Dilakukan</strong>
              </div>
              <small className="overview-card-sub">Simulasi PhET pH Scale telah diuji</small>
            </div>

            <div className="overview-card">
              <span className="overview-card-label">Skor Evaluasi Terakhir</span>
              <div className="overview-score-display">
                {isEvaluasiSelesai ? `${skorEvaluasi} / 100` : 'Belum Selesai'}
              </div>
              <small className="overview-card-sub">
                {isEvaluasiSelesai ? 'Tersimpan otomatis' : 'Kerjakan kuis 5 soal di atas'}
              </small>
            </div>

            <div className="overview-card">
              <span className="overview-card-label">Status Kelulusan Modul</span>
              <div className="overview-status-indicator">
                <span className={`indicator-dot ${isModulCompleted ? 'green' : 'amber'}`} aria-hidden="true"></span>
                <strong>{isModulCompleted ? 'Modul 01 Tuntas ✓' : 'Siap Dituntaskan'}</strong>
              </div>
              <small className="overview-card-sub">Klik tombol "Selesaikan Praktikum"</small>
            </div>
          </div>

          {/* Ringkasan Pemahaman Materi */}
          <div className="vlab-summary-box">
            <h3 className="summary-box-title">Ringkasan Pemahaman Materi Praktikum:</h3>
            <ul className="summary-bullets">
              <li>
                <strong>Rentang Skala pH:</strong> Pada suhu 25 °C, skala pH berkisar dari 0 hingga 14, di mana nilai pH &lt; 7 menunjukkan sifat asam, pH = 7 bersifat netral, dan pH &gt; 7 bersifat basa.
              </li>
              <li>
                <strong>Korelasi Ion Hidrogen:</strong> Nilai pH berbanding terbalik secara logaritmik dengan konsentrasi ion hidrogen $[\text{H}^+]$. Peningkatan konsentrasi $[\text{H}^+]$ menurunkan nilai pH larutan.
              </li>
              <li>
                <strong>Efek Pengenceran:</strong> Penambahan air netral (pH 7,0) ke dalam larutan asam akan menaikkan pH menuju 7, sedangkan pada larutan basa akan menurunkan pH mendekati 7.
              </li>
              <li>
                <strong>Relevansi Sehari-hari:</strong> Sifat asam-basa cairan tubuh, bahan makanan, produk pembersih, dan air minum dapat diidentifikasi secara kuantitatif melalui pengukuran nilai pH.
              </li>
            </ul>
          </div>

          {/* Tiga Pertanyaan Refleksi (Sebagai Bahan Perenungan) */}
          <div className="vlab-reflection-prompts-card">
            <h3 className="reflection-title">Pertanyaan Refleksi Diri:</h3>
            <p className="reflection-subtitle">
              Gunakan pertanyaan refleksi berikut sebagai bahan perenungan mandiri untuk memperdalam pemahaman konsep:
            </p>
            <div className="reflection-questions-list">
              <div className="reflection-q-item">
                <span className="q-badge" aria-hidden="true">1</span>
                <p>Apa konsep baru yang kamu pahami setelah melakukan simulasi laboratorium virtual ini?</p>
              </div>
              <div className="reflection-q-item">
                <span className="q-badge" aria-hidden="true">2</span>
                <p>Bagian mana dari simulasi PhET yang paling membantu pemahamanmu mengenai konsentrasi ion dan pH?</p>
              </div>
              <div className="reflection-q-item">
                <span className="q-badge" aria-hidden="true">3</span>
                <p>Bagaimana penerapan konsep pH ini dapat kamu temukan pada fenomena lingkungan dan kehidupan sehari-hari?</p>
              </div>
            </div>
          </div>

          {/* Tiga Tombol Aksi Navigasi & Penyelesaian Praktikum (Diktum K & L) */}
          <div className="vlab-action-buttons-toolbar">
            <button
              type="button"
              className="btn-vlab-action btn-vlab-back"
              onClick={() => onNavigate && onNavigate('modul')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Kembali ke Modul 01</span>
            </button>

            <button
              type="button"
              className="btn-vlab-action btn-vlab-material"
              onClick={() => onNavigate && onNavigate('modul-1')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
              </svg>
              <span>Lihat Materi Pembelajaran</span>
            </button>

            <button
              type="button"
              className="btn-vlab-action btn-vlab-complete"
              onClick={handleSelesaikanPraktikum}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>Selesaikan Praktikum</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
