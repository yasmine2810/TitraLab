import React, { useState, useEffect } from 'react';
import { 
  modul01Meta,
  capaianPembelajaranModul01,
  tujuanPembelajaranModul01,
  contohBahanSehariHari,
  acidBaseChallengeItems,
  daftarIndikatorBuatan,
  daftarIndikatorAlami,
  latihanSoalModul01,
  glosariumModul01,
  referensiModul01 
} from '../data/modul01Data';
import { markModuleCompleted } from '../utils/storage';

/**
 * Halaman Materi Lengkap Modul 01: Konsep Asam Basa dan Indikator
 * Kimia SMA/MA Kelas XI (Fase F)
 * 
 * Layout & Struktur Terpadu:
 * - Header Dinamis & Progress Bar Terpadu
 * - Capaian Pembelajaran (CP) & Tujuan Pembelajaran (TP) Banner Card
 * - Layout Dua Kolom: Sticky TOC Sidebar + Alur Materi
 * - 5 Bagian Materi Kimia Interaktif Terpadu
 * - Rangkuman Inti Modul 01
 * - Evaluasi Pembelajaran Interaktif (10 Butir Soal + Umpan Balik Instan)
 * - Jembatan Lab Virtual (PhET pH Scale: Basics)
 * - Glosarium & Referensi Ilmiah Resmi
 */
export default function Modul01({ onNavigate, completedModules = [], onModuleCompleted }) {
  // State Navigasi Section & Progress
  const [activeSection, setActiveSection] = useState('materi-1');
  const [completedSections, setCompletedSections] = useState({
    'materi-1': false,
    'materi-2': false,
    'materi-3': false,
    'materi-4': false,
    'materi-5': false,
    'rangkuman': false,
    'lab-portal': false,
    'latihan': false,
    'glosarium': false
  });

  // State Aktivitas 1: Acid or Base Challenge (Materi 01)
  const [challengeAnswers, setChallengeAnswers] = useState({});
  const [challengeSubmitted, setChallengeSubmitted] = useState(false);
  const [challengeScore, setChallengeScore] = useState(0);

  // State Aktivitas 2: Teori Asam Basa (Tab & Mini Quiz di Materi 02)
  const [teoriTab, setTeoriTab] = useState('arrhenius'); // 'arrhenius' | 'bronsted' | 'lewis'
  const [teoriQuizAnswer, setTeoriQuizAnswer] = useState(null);
  const [teoriQuizFeedback, setTeoriQuizFeedback] = useState(null);

  // State Aktivitas 3: Color Chemistry Lab (Materi 03)
  const [selectedIndikatorLab, setSelectedIndikatorLab] = useState('telang');
  const [selectedKondisiLab, setSelectedKondisiLab] = useState('netral');

  // State Aktivitas 4: pH Explorer & Latihan Mandiri (Materi 04)
  const [phExplorerVal, setPhExplorerVal] = useState(7.0);
  const [latihanPh1, setLatihanPh1] = useState('');
  const [feedbackLatihanPh1, setFeedbackLatihanPh1] = useState(null);
  const [latihanPh2, setLatihanPh2] = useState('');
  const [feedbackLatihanPh2, setFeedbackLatihanPh2] = useState(null);

  // State Aktivitas 5: Refleksi Penerapan Asam Basa (Materi 05)
  const [refleksiText, setRefleksiText] = useState('');
  const [refleksiSaved, setRefleksiSaved] = useState(false);

  // State Evaluasi Pembelajaran (10 Butir Soal Interaktif)
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isQuizFinished, setIsQuizFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [showAllDiscussion, setShowAllDiscussion] = useState(false);

  // State Pencarian Glosarium
  const [searchGlosarium, setSearchGlosarium] = useState('');

  // Hitung persentase progres membaca materi
  const sectionKeys = [
    'materi-1',
    'materi-2',
    'materi-3',
    'materi-4',
    'materi-5',
    'rangkuman',
    'lab-portal',
    'latihan',
    'glosarium'
  ];
  const completedCount = Object.values(completedSections).filter(Boolean).length;
  const progressPercentage = Math.round((completedCount / sectionKeys.length) * 100);

  // Observer untuk scroll tracking
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
            setCompletedSections((prev) => ({
              ...prev,
              [entry.target.id]: true
            }));
          }
        });
      },
      { threshold: 0.2 }
    );

    sectionKeys.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Smooth Scroll ke Section Tertentu
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
      setCompletedSections((prev) => ({ ...prev, [id]: true }));
    }
  };

  // Handler Tantangan Acid/Base (Materi 01)
  const handleSelectChallenge = (itemId, kategori) => {
    if (challengeSubmitted) return;
    setChallengeAnswers((prev) => ({
      ...prev,
      [itemId]: kategori
    }));
  };

  const handleCheckChallenge = () => {
    let score = 0;
    acidBaseChallengeItems.forEach((item) => {
      if (challengeAnswers[item.id] === item.kategoriBenar) {
        score += 1;
      }
    });
    setChallengeScore(score);
    setChallengeSubmitted(true);
    setCompletedSections((prev) => ({ ...prev, 'materi-1': true }));
  };

  const handleResetChallenge = () => {
    setChallengeAnswers({});
    setChallengeSubmitted(false);
    setChallengeScore(0);
  };

  // Handler Latihan Perhitungan pH (Materi 04)
  const handleCheckLatihan1 = (e) => {
    e.preventDefault();
    const clean = latihanPh1.trim().replace(',', '.');
    if (clean === '3' || clean === '3.0' || clean === '3,0') {
      setFeedbackLatihanPh1({
        benar: true,
        pesan: 'Benar! [H⁺] = 10⁻³ M → pH = −log(10⁻³) = 3,0 (Asam).'
      });
    } else {
      setFeedbackLatihanPh1({
        benar: false,
        pesan: 'Kurang tepat. Gunakan rumus pH = −log [H⁺] = −log(10⁻³). Jawabannya adalah 3.'
      });
    }
  };

  const handleCheckLatihan2 = (e) => {
    e.preventDefault();
    const clean = latihanPh2.trim().replace(',', '.');
    if (clean === '2' || clean === '2.0' || clean === '2,0') {
      setFeedbackLatihanPh2({
        benar: true,
        pesan: 'Tepat sekali! [H⁺] = 0,01 M = 10⁻² M → pH = −log(10⁻²) = 2,0.'
      });
    } else {
      setFeedbackLatihanPh2({
        benar: false,
        pesan: 'Kurang tepat. Ubah 0,01 M menjadi 10⁻² M, sehingga pH = −log(10⁻²) = 2.'
      });
    }
  };

  // Helper Warna Laboratorium Interaktif (Materi 03)
  const getLabColorResult = () => {
    if (selectedIndikatorLab === 'telang') {
      if (selectedKondisiLab === 'sangat-asam') return { color: '#ec4899', name: 'Merah Magenta', desc: 'Antosianin membentuk kation flavilium stabil pada pH rendah.' };
      if (selectedKondisiLab === 'asam-lemah') return { color: '#a855f7', name: 'Ungu Kebiruan', desc: 'Peralihan kation flavilium ke bentuk netral.' };
      if (selectedKondisiLab === 'netral') return { color: '#2563eb', name: 'Biru Tua Khas Telang', desc: 'Bentuk netral antosianin ternatin murni.' };
      if (selectedKondisiLab === 'basa-lemah') return { color: '#0d9488', name: 'Hijau Toska', desc: 'Struktur kuinonoid basa mulai terbentuk.' };
      return { color: '#eab308', name: 'Kuning Kehijauan', desc: 'Basa kuat mendegradasi cincin kuinonoid menjadi bentuk khalkon terbuka.' };
    }
    if (selectedIndikatorLab === 'kubis') {
      if (selectedKondisiLab === 'sangat-asam') return { color: '#ef4444', name: 'Merah Cerah', desc: 'Sianidin-3-glukosida terprotonasi penuh pada pH < 3.' };
      if (selectedKondisiLab === 'asam-lemah') return { color: '#f43f5e', name: 'Merah Muda (Rose)', desc: 'Sebagian molekul sianidin berada dalam bentuk kation.' };
      if (selectedKondisiLab === 'netral') return { color: '#7c3aed', name: 'Ungu Netral', desc: 'Kondisi netral seimbang antara kation dan kuinonoid.' };
      if (selectedKondisiLab === 'basa-lemah') return { color: '#0284c7', name: 'Biru Langit', desc: 'Anion kuinonoid dominan pada pH 8–9.' };
      return { color: '#10b981', name: 'Hijau Cerah', desc: 'Basa kuat mendeprotonasi seluruh gugus fenol antosianin.' };
    }
    if (selectedIndikatorLab === 'kunyit') {
      if (selectedKondisiLab === 'sangat-asam' || selectedKondisiLab === 'asam-lemah' || selectedKondisiLab === 'netral') {
        return { color: '#eab308', name: 'Kuning Kunyit Terang', desc: 'Kurkumin dalam bentuk molekul netral stabil berwarna kuning pada pH < 7,5.' };
      }
      return { color: '#991b1b', name: 'Merah Kecokelatan Pekat', desc: 'Kurkumin mengalami deprotonasi fenolik membentuk ion enolat berwarna merah bata.' };
    }
    // Lakmus
    if (selectedKondisiLab === 'sangat-asam' || selectedKondisiLab === 'asam-lemah') {
      return { color: '#dc2626', name: 'Merah Asam', desc: 'Kertas lakmus memerahkan larutan dengan pH di bawah 7.' };
    }
    if (selectedKondisiLab === 'netral') {
      return { color: '#9333ea', name: 'Ungu / Netral', desc: 'Tidak terjadi perubahan warna signifikan pada pH 7.' };
    }
    return { color: '#1d4ed8', name: 'Biru Basa', desc: 'Kertas lakmus membirukan larutan dengan pH di atas 7.' };
  };

  // Helper Kategori pH Explorer (Materi 04)
  const getPhExplorerData = (ph) => {
    const val = parseFloat(ph);
    if (val < 3.0) {
      return {
        kategori: 'Asam Kuat',
        warna: '#ef4444',
        contoh: 'Asam Lambung, Air Aki (H₂SO₄), Lemon',
        hConcentration: `10^(${-val.toFixed(1)}) M`,
        penjelasan: 'Aktivitas ion hidronium [H⁺] sangat tinggi ([H⁺] ≫ 10⁻³ M). Mengubah lakmus biru menjadi merah pekat.'
      };
    }
    if (val < 7.0) {
      return {
        kategori: 'Asam Lemah',
        warna: '#f59e0b',
        contoh: 'Kopi Hitam, Tomat, Susu Segar, Cuka Encer',
        hConcentration: `10^(${-val.toFixed(1)}) M`,
        penjelasan: 'Larutan terionisasi sebagian dengan konsentrasi [H⁺] sedikit lebih besar dibanding ion [OH⁻].'
      };
    }
    if (val === 7.0) {
      return {
        kategori: 'Netral (Suhu 25°C)',
        warna: '#10b981',
        contoh: 'Air Murni (Akuades), Larutan Garam Dapur (NaCl)',
        hConcentration: '10⁻⁷ M (Tepat Seimbang)',
        penjelasan: 'Konsentrasi ion [H⁺] dan [OH⁻] tepat sama besar (1,0 × 10⁻⁷ M pada 25°C, Kw = 10⁻¹⁴).'
      };
    }
    if (val <= 11.0) {
      return {
        kategori: 'Basa Lemah',
        warna: '#06b6d4',
        contoh: 'Soda Kue (Baking Soda), Air Sabun, Darah Manusia (7,4)',
        hConcentration: `10^(${-val.toFixed(1)}) M`,
        penjelasan: 'Konsentrasi ion hidroksida [OH⁻] lebih besar daripada [H⁺]. Mengubah lakmus merah menjadi biru.'
      };
    }
    return {
      kategori: 'Basa Kuat',
      warna: '#3b82f6',
      contoh: 'Pemutih Pakaian (NaOCl), Pembersih Saluran (NaOH)',
      hConcentration: `10^(${-val.toFixed(1)}) M`,
      penjelasan: 'Aktivitas ion [OH⁻] sangat tinggi ([OH⁻] ≫ 10⁻³ M, [H⁺] sangat kecil). Berbahaya dan bersifat kaustik.'
    };
  };

  // Handler Uji Pemahaman Mandiri (5 Soal Pilihan Ganda)
  const currentQuestion = latihanSoalModul01[currentQuizIdx];
  const correctKey = currentQuestion ? currentQuestion.kunci : '';

  const handleSelectOption = (key) => {
    if (isAnswerChecked) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuizIdx]: key
    }));
  };

  const handleCheckAnswer = () => {
    if (!selectedAnswers[currentQuizIdx]) return;
    setIsAnswerChecked(true);
  };

  const handleNextQuestion = () => {
    if (currentQuizIdx < latihanSoalModul01.length - 1) {
      setCurrentQuizIdx((prev) => prev + 1);
      setIsAnswerChecked(false);
    } else {
      // Hitung skor akhir otomatis (5 soal × 20 poin = 100)
      let benar = 0;
      latihanSoalModul01.forEach((soal, idx) => {
        const userChoice = selectedAnswers[idx];
        if (userChoice === soal.kunci) {
          benar += 1;
        }
      });
      const score = benar * 20;
      setFinalScore(score);
      setIsQuizFinished(true);
      setCompletedSections((prev) => ({ ...prev, latihan: true }));

      // Simpan progres ke storage
      const updated = markModuleCompleted(1);
      if (onModuleCompleted) onModuleCompleted(updated);
    }
  };

  const handleJumpToQuestion = (idx) => {
    setCurrentQuizIdx(idx);
    setIsAnswerChecked(false);
  };

  const handleRestartQuiz = () => {
    setCurrentQuizIdx(0);
    setSelectedAnswers({});
    setIsAnswerChecked(false);
    setIsQuizFinished(false);
    setFinalScore(0);
    setShowAllDiscussion(false);
  };

  // Filter Glosarium
  const filteredGlosarium = glosariumModul01.filter(
    (g) =>
      g.istilah.toLowerCase().includes(searchGlosarium.toLowerCase()) ||
      g.definisi.toLowerCase().includes(searchGlosarium.toLowerCase())
  );

  return (
    <div className="modul-page-container">
      {/* ====================================================================
          1. HEADER MODUL & BREADCRUMB TERPADU
          ==================================================================== */}
      <header className="modul-detail-header">
        <div className="container modul-header-inner">
          <div className="modul-header-nav">
            <button
              type="button"
              className="btn-back-breadcrumb"
              onClick={() => onNavigate && onNavigate('modul')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Kembali ke Daftar Modul</span>
            </button>

            <div className="modul-meta-tags">
              <span className="badge-tag-number">MODUL 01</span>
              <span className="badge-tag-category">{modul01Meta.kategori}</span>
              <span className="badge-tag-duration">⏱️ {modul01Meta.durasi}</span>
              <span className="badge-tag-difficulty">🎯 {modul01Meta.tingkat}</span>
            </div>
          </div>

          <div className="modul-headline-area">
            <h1 className="modul-main-title">
              Konsep Asam Basa dan <span className="text-cyan-glow">Indikator</span>
            </h1>
            <p className="modul-lead-text">
              Pelajari teori asam basa Arrhenius, Brønsted-Lowry, dan Lewis, sifat makroskopis larutan, autoionisasi air, indikator alami dan sintetis, serta pengukuran skala pH dan implementasinya dalam sains dan kehidupan.
            </p>
          </div>

          {/* Progress Bar Dinamis */}
          <div className="modul-progress-box">
            <div className="progress-label-row">
              <span className="progress-title">Progres Membaca Materi Modul 01</span>
              <span className="progress-percent">
                <strong>{progressPercentage}%</strong> ({completedCount} dari {sectionKeys.length} Bagian Tuntas)
              </span>
            </div>
            <div className="progress-bar-track" role="progressbar" aria-valuenow={progressPercentage} aria-valuemin="0" aria-valuemax="100">
              <div className="progress-bar-fill" style={{ width: `${progressPercentage}%` }}></div>
            </div>
          </div>
        </div>
      </header>

      {/* ====================================================================
          2. CAPAIAN PEMBELAJARAN (CP) & TUJUAN PEMBELAJARAN (TP)
          ==================================================================== */}
      <section className="container mt-4">
        <div className="curriculum-banner-card">
          <div className="cp-box">
            <div className="cp-header">
              <span className="badge-curriculum-pill">Capaian Pembelajaran (Fase F)</span>
              <h3>Dasar Capaian Pembelajaran Kurikulum Kimia SMA/MA</h3>
            </div>
            <p className="cp-text">
              "{capaianPembelajaranModul01}"
            </p>
            <div className="cp-relevance-note">
              <strong>Fokus Keterkaitan Materi Modul 01:</strong>
              <ul>
                <li>Menganalisis kesetimbangan kimia dan penerapannya pada reaksi ionisasi larutan asam-basa dan autoionisasi air.</li>
                <li>Menjelaskan daya hantar listrik dan indikator asam basa serta penentuan derajat keasaman larutan (pH).</li>
              </ul>
            </div>
          </div>

          <div className="tp-box">
            <h4>Tujuan Pembelajaran (TP) Modul 01:</h4>
            <ol className="tp-list">
              {tujuanPembelajaranModul01.map((tp, idx) => (
                <li key={idx}>{tp}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. LAYOUT DUA KOLOM: STICKY TOC & KONTEN MATERI LENGKAP
          ==================================================================== */}
      <div className="container modul-layout-grid mt-4">
        {/* Kolom Kiri: Sticky Table of Contents */}
        <aside className="modul-toc-sidebar" aria-label="Daftar Isi Modul 01">
          <div className="toc-card">
            <div className="toc-header">
              <span className="toc-icon" aria-hidden="true">📖</span>
              <h2 className="toc-title">Daftar Materi Modul 01</h2>
            </div>

            <nav className="toc-list" aria-label="Navigasi Section Materi">
              {[
                { id: 'materi-1', num: '01', title: 'Mengenal Asam & Basa' },
                { id: 'materi-2', num: '02', title: 'Teori Asam Basa' },
                { id: 'materi-3', num: '03', title: 'Indikator Asam Basa' },
                { id: 'materi-4', num: '04', title: 'Derajat Keasaman (pH)' },
                { id: 'materi-5', num: '05', title: 'Penerapan Kehidupan' },
                { id: 'rangkuman', num: '📌', title: 'Rangkuman Materi' },
                { id: 'lab-portal', num: '🔬', title: 'Simulasi Lab Virtual' },
                { id: 'latihan', num: '📝', title: 'Uji Pemahaman (5 Soal)' },
                { id: 'glosarium', num: '📚', title: 'Glosarium & Referensi' }
              ].map((item) => {
                const isCurrent = activeSection === item.id;
                const isDone = completedSections[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`toc-link ${isCurrent ? 'active' : ''} ${isDone ? 'is-done' : ''}`}
                    onClick={() => scrollToSection(item.id)}
                  >
                    <span className="toc-status-icon" aria-hidden="true">
                      {isDone ? '✓' : item.num}
                    </span>
                    <span className="toc-label">{item.title}</span>
                  </button>
                );
              })}
            </nav>

            <div className="toc-shortcut-box">
              <span className="toc-shortcut-title">Lab Virtual Modul 01</span>
              <p className="toc-shortcut-desc">Eksplorasi simulasi PhET pH Scale: Basics di ruang lab virtual.</p>
              <button
                type="button"
                className="btn-toc-jump-lab"
                onClick={() => onNavigate && onNavigate('virtual-lab-1')}
              >
                🔬 Jalankan Lab Virtual →
              </button>
            </div>
          </div>
        </aside>

        {/* Kolom Kanan: Single-Page Scrolling Konten Materi Lengkap */}
        <main className="modul-content-flow">
          {/* ==================================================================
              BAGIAN 01: MENGENAL ASAM DAN BASA
              ================================================================== */}
          <section id="materi-1" className="content-card-section" aria-labelledby="heading-materi-1">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 01</span>
              <span className="sec-subbadge">Konsep Fundamental</span>
            </div>

            <h2 id="heading-materi-1" className="section-heading">
              Mengenal Asam dan Basa
            </h2>

            {/* 1.1 Pengertian Asam dan Basa */}
            <div className="content-block">
              <h3 className="block-title">1.1 Pengertian Asam dan Basa</h3>
              <p>
                <strong>Asam</strong> merupakan zat yang dapat meningkatkan konsentrasi atau aktivitas ion hidrogen (H⁺ / H₃O⁺) dalam larutan berair, berasa masam, dan bersifat korosif terhadap logam tertentu. Sebaliknya, <strong>basa</strong> merupakan zat yang dapat menerima proton atau menghasilkan ion hidroksida (OH⁻), terasa licin di kulit, dan berasa pahit.
              </p>
              <p>
                Dalam kehidupan sehari-hari, konsep asam dan basa dapat ditemukan secara langsung pada berbagai bahan makanan, produk kebersihan rumah tangga, dan obat-obatan:
              </p>

              {/* Grid Kartu Ilustrasi Bahan Sehari-hari */}
              <div className="bahan-cards-grid">
                {contohBahanSehariHari.map((b) => (
                  <div key={b.id} className="bahan-card">
                    <div className="bahan-card-head">
                      <span className="bahan-icon" aria-hidden="true">{b.icon}</span>
                      <span className={`bahan-tag ${b.sifat.toLowerCase().includes('asam') ? 'tag-asam' : b.sifat.toLowerCase().includes('basa') ? 'tag-basa' : 'tag-netral'}`}>
                        {b.sifat}
                      </span>
                    </div>
                    <strong className="bahan-nama">{b.nama}</strong>
                    <span className="bahan-kandungan">{b.kandungan}</span>
                    <span className="bahan-ph">Rentang pH: <strong>{b.pH}</strong></span>
                    <p className="bahan-desc">{b.penjelasan}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 1.2 Karakteristik Asam, Basa, dan Netral */}
            <div className="content-block">
              <h3 className="block-title">1.2 Karakteristik Perbandingan Asam, Basa, dan Netral</h3>
              <p>Tabel perbandingan sifat makroskopis dan tingkat ionik pada suhu standar 25°C:</p>

              <div className="table-responsive">
                <table className="modul-table">
                  <thead>
                    <tr>
                      <th scope="col">Parameter</th>
                      <th scope="col" className="col-asam">Larutan Asam</th>
                      <th scope="col" className="col-netral">Larutan Netral</th>
                      <th scope="col" className="col-basa">Larutan Basa</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Nilai pH (pada 25°C)</strong></td>
                      <td className="text-asam">pH &lt; 7</td>
                      <td className="text-netral">pH = 7,0</td>
                      <td className="text-basa">pH &gt; 7</td>
                    </tr>
                    <tr>
                      <td><strong>Aktivitas Ion</strong></td>
                      <td>[H⁺] &gt; [OH⁻]</td>
                      <td>[H⁺] = [OH⁻] = 10⁻⁷ M</td>
                      <td>[OH⁻] &gt; [H⁺]</td>
                    </tr>
                    <tr>
                      <td><strong>Kertas Lakmus Biru</strong></td>
                      <td>Berubah menjadi <span className="highlight-red">Merah</span></td>
                      <td>Tetap Biru</td>
                      <td>Tetap Biru</td>
                    </tr>
                    <tr>
                      <td><strong>Kertas Lakmus Merah</strong></td>
                      <td>Tetap Merah</td>
                      <td>Tetap Merah</td>
                      <td>Berubah menjadi <span className="highlight-blue">Biru</span></td>
                    </tr>
                    <tr>
                      <td><strong>Sensasi Fisik</strong></td>
                      <td>Masam, menusuk, korosif</td>
                      <td>Tawar, tidak bereaksi</td>
                      <td>Pahit, licin (seperti sabun)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 1.3 Kesetimbangan Ion Air (Kw) */}
            <div className="content-block">
              <h3 className="block-title">1.3 Kesetimbangan Autoionisasi Air</h3>
              <p>
                Air murni mengalami autoionisasi (swaswaionisasi) secara dinamis dalam jumlah sangat kecil melalui reaksi kesetimbangan:
              </p>
              
              <div className="formula-box">
                <span className="formula-title">Persamaan Reaksi Autoionisasi Air:</span>
                <code className="formula-display">
                  2H₂O(l) ⇌ H₃O⁺(aq) + OH⁻(aq)
                </code>
                <p className="formula-caption">
                  Atau dituliskan sederhana: H₂O(l) ⇌ H⁺(aq) + OH⁻(aq)
                </p>
              </div>

              <p>
                Tetapan kesetimbangan ion air dinyatakan sebagai <strong>Kw</strong> (Ion Product of Water). Pada suhu 25°C, nilai tetapan adalah:
              </p>

              <div className="formula-box formula-highlight">
                <code className="formula-display">
                  Kw = [H⁺][OH⁻] = 1,0 × 10⁻¹⁴ (pada 25°C)
                </code>
                <p className="formula-caption">
                  Karena [H⁺] = [OH⁻] pada air murni netral, maka [H⁺] = √(1,0 × 10⁻¹⁴) = 1,0 × 10⁻⁷ M.
                </p>
              </div>
            </div>

            {/* 1.4 Aktivitas Pembelajaran: Acid or Base Challenge */}
            <div className="interactive-activity-box">
              <div className="activity-header">
                <span className="activity-icon" aria-hidden="true">🎮</span>
                <div>
                  <h4 className="activity-title">Aktivitas 01: Acid or Base Challenge</h4>
                  <p className="activity-subtitle">Klasifikasikan 6 bahan sehari-hari berikut ke dalam kategori Asam, Netral, atau Basa!</p>
                </div>
              </div>

              <div className="challenge-items-list">
                {acidBaseChallengeItems.map((item) => {
                  const userChoice = challengeAnswers[item.id];
                  const isCorrect = userChoice === item.kategoriBenar;

                  return (
                    <div key={item.id} className={`challenge-item-card ${challengeSubmitted ? (isCorrect ? 'item-correct' : 'item-wrong') : ''}`}>
                      <div className="challenge-item-info">
                        <strong>{item.nama}</strong>
                        {challengeSubmitted && (
                          <span className={`challenge-feedback-badge ${isCorrect ? 'fb-correct' : 'fb-wrong'}`}>
                            {isCorrect ? '✓ Tepat' : `✗ Kategori Benar: ${item.kategoriBenar.toUpperCase()}`}
                          </span>
                        )}
                      </div>

                      <div className="challenge-options-row">
                        {['asam', 'netral', 'basa'].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            className={`btn-challenge-opt ${userChoice === cat ? 'opt-selected' : ''}`}
                            onClick={() => handleSelectChallenge(item.id, cat)}
                            disabled={challengeSubmitted}
                          >
                            {cat === 'asam' ? '🍋 Asam' : cat === 'netral' ? '💧 Netral' : '🧼 Basa'}
                          </button>
                        ))}
                      </div>

                      {challengeSubmitted && (
                        <p className="challenge-explanation-text">
                          💡 <em>{item.penjelasan}</em>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="activity-footer-row">
                {!challengeSubmitted ? (
                  <button
                    type="button"
                    className="btn btn-hero-primary"
                    onClick={handleCheckChallenge}
                    disabled={Object.keys(challengeAnswers).length < acidBaseChallengeItems.length}
                  >
                    Periksa Jawaban ({Object.keys(challengeAnswers).length}/{acidBaseChallengeItems.length})
                  </button>
                ) : (
                  <div className="challenge-score-summary">
                    <span className="score-text">
                      Skor Anda: <strong>{challengeScore} / {acidBaseChallengeItems.length}</strong> Benar
                    </span>
                    <button
                      type="button"
                      className="btn btn-hero-secondary"
                      onClick={handleResetChallenge}
                    >
                      Coba Ulang Tantangan
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ==================================================================
              BAGIAN 02: TEORI ASAM BASA
              ================================================================== */}
          <section id="materi-2" className="content-card-section" aria-labelledby="heading-materi-2">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 02</span>
              <span className="sec-subbadge">Perkembangan Konsep Kimia</span>
            </div>

            <h2 id="heading-materi-2" className="section-heading">
              Teori Asam Basa
            </h2>
            <p>
              Tiga teori utama yang melandasi pemahaman kimia modern mengenai perilaku asam dan basa: teori Svante Arrhenius (1884), Johannes Brønsted - Thomas Lowry (1923), dan Gilbert N. Lewis (1923).
            </p>

            {/* 3 Tab Interaktif Teori */}
            <div className="teori-tabs-wrapper">
              <div className="teori-tab-triggers" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={teoriTab === 'arrhenius'}
                  className={`teori-tab-btn ${teoriTab === 'arrhenius' ? 'active' : ''}`}
                  onClick={() => setTeoriTab('arrhenius')}
                >
                  <span>1. Teori Arrhenius (1884)</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={teoriTab === 'bronsted'}
                  className={`teori-tab-btn ${teoriTab === 'bronsted' ? 'active' : ''}`}
                  onClick={() => setTeoriTab('bronsted')}
                >
                  <span>2. Teori Brønsted-Lowry (1923)</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={teoriTab === 'lewis'}
                  className={`teori-tab-btn ${teoriTab === 'lewis' ? 'active' : ''}`}
                  onClick={() => setTeoriTab('lewis')}
                >
                  <span>3. Teori Lewis (1923)</span>
                </button>
              </div>

              {/* Konten Tab 1: Arrhenius */}
              {teoriTab === 'arrhenius' && (
                <div className="teori-tab-pane">
                  <h3 className="tab-pane-title">Teori Svante Arrhenius (Ionisasi dalam Air)</h3>
                  <div className="concept-definition-box">
                    <p>
                      <strong>Asam Arrhenius:</strong> Senyawa yang melepaskan ion hidrogen (<strong>H⁺</strong> atau H₃O⁺) saat dilarutkan ke dalam air.
                    </p>
                    <p>
                      <strong>Basa Arrhenius:</strong> Senyawa yang melepaskan ion hidroksida (<strong>OH⁻</strong>) saat dilarutkan ke dalam air.
                    </p>
                  </div>

                  <div className="reactions-display-grid">
                    <div className="rxn-card">
                      <span className="rxn-badge-asam">Ionisasi Asam Kuat (HCl)</span>
                      <code>HCl(aq) → H⁺(aq) + Cl⁻(aq)</code>
                      <small>Satu molekul HCl menghasilkan 1 ion H⁺ (Asam Monoprotik).</small>
                    </div>
                    <div className="rxn-card">
                      <span className="rxn-badge-basa">Disosiasi Basa Kuat (NaOH)</span>
                      <code>NaOH(aq) → Na⁺(aq) + OH⁻(aq)</code>
                      <small>Kristal NaOH terurai 100% menjadi ion Na⁺ dan OH⁻ bebas.</small>
                    </div>
                  </div>

                  <div className="limitation-callout">
                    <strong>⚠️ Keterbatasan Teori Arrhenius:</strong>
                    <p>
                      Teori ini terbatas hanya untuk pelarut air (aqueous). Tidak dapat menjelaskan sifat basa zat seperti gas amonia (NH₃) yang tidak mengandung gugus OH⁻ tetapi dapat membirukan lakmus saat bereaksi.
                    </p>
                  </div>
                </div>
              )}

              {/* Konten Tab 2: Brønsted-Lowry */}
              {teoriTab === 'bronsted' && (
                <div className="teori-tab-pane">
                  <h3 className="tab-pane-title">Teori Johannes Brønsted &amp; Thomas Lowry (Transfer Proton)</h3>
                  <div className="concept-definition-box">
                    <p>
                      <strong>Asam Brønsted-Lowry:</strong> Spesi (molekul atau ion) yang bertindak sebagai <strong>donor proton (H⁺)</strong>.
                    </p>
                    <p>
                      <strong>Basa Brønsted-Lowry:</strong> Spesi yang bertindak sebagai <strong>akseptor proton (H⁺)</strong>.
                    </p>
                  </div>

                  <div className="conjugate-diagram-card">
                    <h4 className="diagram-title">Contoh 1: Reaksi HCl dengan Air</h4>
                    <div className="diagram-reaction-flow">
                      <div className="flow-item asam">
                        <span className="species-name">HCl</span>
                        <span className="species-role">Asam</span>
                      </div>
                      <span className="flow-arrow">+</span>
                      <div className="flow-item basa">
                        <span className="species-name">H₂O</span>
                        <span className="species-role">Basa</span>
                      </div>
                      <span className="flow-arrow">⇄</span>
                      <div className="flow-item asam-konj">
                        <span className="species-name">H₃O⁺</span>
                        <span className="species-role">Asam Konjugasi</span>
                      </div>
                      <span className="flow-arrow">+</span>
                      <div className="flow-item basa-konj">
                        <span className="species-name">Cl⁻</span>
                        <span className="species-role">Basa Konjugasi</span>
                      </div>
                    </div>
                    <div className="conjugate-pairs-legend">
                      <span>Pasangan 1: <strong>HCl</strong> (asam) &amp; <strong>Cl⁻</strong> (basa konjugasi)</span>
                      <span>Pasangan 2: <strong>H₂O</strong> (basa) &amp; <strong>H₃O⁺</strong> (asam konjugasi)</span>
                    </div>
                  </div>

                  <div className="conjugate-diagram-card">
                    <h4 className="diagram-title">Contoh 2: Reaksi Amonia (NH₃) dengan Air</h4>
                    <code>NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)</code>
                    <p className="mt-2 text-sm text-secondary">
                      Pada reaksi ini, H₂O mendonorkan H⁺ kepada NH₃ sehingga H₂O bertindak sebagai <strong>asam</strong>, dan menghasilkan <strong>OH⁻</strong> sebagai basa konjugasinya. Ini membuktikan bahwa air bersifat <em>amfiprotik</em> (dapat bertindak sebagai asam maupun basa).
                    </p>
                  </div>
                </div>
              )}

              {/* Konten Tab 3: Lewis */}
              {teoriTab === 'lewis' && (
                <div className="teori-tab-pane">
                  <h3 className="tab-pane-title">Teori Gilbert N. Lewis (Pasangan Elektron Bebas)</h3>
                  <div className="concept-definition-box">
                    <p>
                      <strong>Asam Lewis:</strong> Spesi kimia yang menerima (<strong>akseptor</strong>) pasangan elektron bebas.
                    </p>
                    <p>
                      <strong>Basa Lewis:</strong> Spesi kimia yang memberikan (<strong>donor</strong>) pasangan elektron bebas.
                    </p>
                  </div>

                  <div className="lewis-illustration-card">
                    <h4 className="diagram-title">Pembentukan Ikatan Kovalen Koordinasi (Aduk BF₃·NH₃)</h4>
                    <div className="lewis-reaction-code">
                      <code>BF₃ + :NH₃ → F₃B←:NH₃</code>
                    </div>
                    <div className="lewis-expl-grid">
                      <div className="lewis-part">
                        <strong className="text-cyan">BF₃ (Boron Trifluorida)</strong>
                        <p>Atom B hanya memiliki 6 elektron valensi (oktet tak lengkap) dan memiliki orbital p kosong siap menerima 2 elektron → <strong>Asam Lewis</strong>.</p>
                      </div>
                      <div className="lewis-part">
                        <strong className="text-teal">NH₃ (Amonia)</strong>
                        <p>Atom N memiliki sepasang elektron bebas (:PEB) yang siap didonasikan untuk digunakan bersama → <strong>Basa Lewis</strong>.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2.4 Tabel Perbandingan Teori */}
            <div className="content-block">
              <h3 className="block-title">2.4 Tabel Rangkuman Perbandingan Ketiga Teori</h3>
              <div className="table-responsive">
                <table className="modul-table">
                  <thead>
                    <tr>
                      <th>Aspek Perbandingan</th>
                      <th>Teori Arrhenius (1884)</th>
                      <th>Teori Brønsted-Lowry (1923)</th>
                      <th>Teori Lewis (1923)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Definisi Asam</strong></td>
                      <td>Penghasil ion H⁺ dalam air</td>
                      <td>Donor proton (H⁺)</td>
                      <td>Akseptor pasangan elektron (PEB)</td>
                    </tr>
                    <tr>
                      <td><strong>Definisi Basa</strong></td>
                      <td>Penghasil ion OH⁻ dalam air</td>
                      <td>Akseptor proton (H⁺)</td>
                      <td>Donor pasangan elektron (PEB)</td>
                    </tr>
                    <tr>
                      <td><strong>Fokus Reaksi</strong></td>
                      <td>Ionisasi dalam pelarut air</td>
                      <td>Transfer proton antar spesi</td>
                      <td>Transfer pasangan elektron &amp; ikatan kovalen koordinasi</td>
                    </tr>
                    <tr>
                      <td><strong>Cakupan Teori</strong></td>
                      <td>Terbatas pada larutan berair</td>
                      <td>Lebih luas (larutan air &amp; non-air)</td>
                      <td>Paling luas (termasuk reaksi gas &amp; kompleks)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2.5 Aktivitas Interaktif: Mini Kuis Teori */}
            <div className="interactive-activity-box">
              <div className="activity-header">
                <span className="activity-icon" aria-hidden="true">💡</span>
                <div>
                  <h4 className="activity-title">Aktivitas 02: Uji Cepat Pemahaman Teori Asam Basa</h4>
                  <p className="activity-subtitle">Manakah pernyataan yang tepat mengenai reaksi: HSO₄⁻ + H₂O ⇌ SO₄²⁻ + H₃O⁺?</p>
                </div>
              </div>

              <div className="teori-mini-quiz-options">
                {[
                  { id: 'opt1', text: 'HSO₄⁻ bertindak sebagai basa konjugasi dari SO₄²⁻', benar: false, pembahasan: 'Salah. HSO₄⁻ adalah asam yang mendonorkan H⁺, sedangkan SO₄²⁻ adalah basa konjugasinya.' },
                  { id: 'opt2', text: 'SO₄²⁻ adalah basa konjugasi dari asam HSO₄⁻', benar: true, pembahasan: 'Tepat sekali! Ketika HSO₄⁻ mendonorkan satu H⁺, spesi sisa yang terbentuk adalah SO₄²⁻ (basa konjugasi).' },
                  { id: 'opt3', text: 'H₂O bertindak sebagai asam Brønsted-Lowry', benar: false, pembahasan: 'Kurang tepat. Pada reaksi ini H₂O menerima proton H⁺ menjadi H₃O⁺, sehingga bertindak sebagai basa.' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`btn-teori-opt ${teoriQuizAnswer === opt.id ? (opt.benar ? 'opt-true' : 'opt-false') : ''}`}
                    onClick={() => {
                      setTeoriQuizAnswer(opt.id);
                      setTeoriQuizFeedback(opt);
                    }}
                  >
                    <span>{opt.text}</span>
                  </button>
                ))}
              </div>

              {teoriQuizFeedback && (
                <div className={`teori-feedback-alert ${teoriQuizFeedback.benar ? 'fb-alert-pass' : 'fb-alert-fail'}`}>
                  <strong>{teoriQuizFeedback.benar ? '✓ Jawaban Anda Benar!' : '✗ Kurang Tepat!'}</strong>
                  <p>{teoriQuizFeedback.pembahasan}</p>
                </div>
              )}
            </div>
          </section>

          {/* ==================================================================
              BAGIAN 03: INDIKATOR ASAM BASA
              ================================================================== */}
          <section id="materi-3" className="content-card-section" aria-labelledby="heading-materi-3">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 03</span>
              <span className="sec-subbadge">Indikator &amp; Kimia Warna</span>
            </div>

            <h2 id="heading-materi-3" className="section-heading">
              Indikator Asam Basa
            </h2>

            {/* 3.1 Pengertian Indikator */}
            <div className="content-block">
              <h3 className="block-title">3.1 Pengertian Indikator &amp; Kesetimbangan HIn</h3>
              <p>
                <strong>Indikator asam basa</strong> adalah senyawa organik asam lemah atau basa lemah (disimbolkan sebagai HIn) yang memiliki warna berbeda antara bentuk molekul tak terdisosiasi (HIn) dan bentuk anion terionisasinya (In⁻) bergantung pada konsentrasi ion hidrogen dalam larutan.
              </p>
              
              <div className="formula-box">
                <span className="formula-title">Kesetimbangan Indikator Asam Basa:</span>
                <code className="formula-display">
                  HIn(aq) ⇌ H⁺(aq) + In⁻(aq)
                </code>
                <div className="hin-colors-row">
                  <span className="color-tag hin">Bentuk HIn: Warna Asam</span>
                  <span className="color-tag in-min">Bentuk In⁻: Warna Basa</span>
                </div>
                <p className="formula-caption">
                  Ketika larutan bersifat asam (kelebihan H⁺), kesetimbangan bergeser ke kiri (warna HIn dominan). Ketika larutan bersifat basa (kelebihan OH⁻), ion H⁺ dinetralkan sehingga kesetimbangan bergeser ke kanan (warna In⁻ dominan).
                </p>
              </div>
            </div>

            {/* 3.2 Indikator Buatan (Sintetis) */}
            <div className="content-block">
              <h3 className="block-title">3.2 Empat Indikator Sintetis Laboratorium</h3>
              <div className="indikator-buatan-grid">
                {daftarIndikatorBuatan.map((ind, i) => (
                  <div key={i} className="ind-buatan-card">
                    <div className="ind-head">
                      <strong>{ind.nama}</strong>
                      <span className="ind-badge-ph">Trayek pH: {ind.rentangPH}</span>
                    </div>

                    <div className="ind-color-spectrum">
                      <div className="spec-color" style={{ backgroundColor: ind.warnaAsam }}>
                        <span>{ind.warnaAsamLabel}</span>
                      </div>
                      <span className="spec-arrow">➔</span>
                      <div className="spec-color" style={{ backgroundColor: ind.warnaBasa }}>
                        <span style={{ color: ind.warnaBasa === '#ffffff' ? '#000' : '#fff' }}>
                          {ind.warnaBasaLabel}
                        </span>
                      </div>
                    </div>
                    <p className="ind-note">{ind.catatan}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3.3 Indikator Alami */}
            <div className="content-block">
              <h3 className="block-title">3.3 Indikator Alami Tumbuhan (Antosianin &amp; Kurkumin)</h3>
              <p>
                Banyak tanaman di sekitar kita yang mengandung pigmen organik peka pH yang dapat diekstrak menggunakan air panas atau etanol sebagai alternatif indikator ramah lingkungan:
              </p>

              <div className="indikator-alami-grid">
                {daftarIndikatorAlami.map((alami) => (
                  <div key={alami.id} className="alami-card">
                    <div className="alami-head">
                      <strong className="alami-name">{alami.nama}</strong>
                      <span className="pigmen-tag">🧪 {alami.pigmen}</span>
                    </div>

                    <div className="alami-colors-palette">
                      <div className="palette-col">
                        <span className="pal-label">Suasana Asam</span>
                        <div className="pal-swatch" style={{ backgroundColor: alami.warnaAsam }}></div>
                      </div>
                      <div className="palette-col">
                        <span className="pal-label">Suasana Netral</span>
                        <div className="pal-swatch" style={{ backgroundColor: alami.warnaNetral }}></div>
                      </div>
                      <div className="palette-col">
                        <span className="pal-label">Suasana Basa</span>
                        <div className="pal-swatch" style={{ backgroundColor: alami.warnaBasa }}></div>
                      </div>
                    </div>
                    <p className="alami-desc">{alami.penjelasan}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3.4 Indikator Universal */}
            <div className="content-block">
              <h3 className="block-title">3.4 Indikator Universal &amp; Skala Gradasi Warna pH 0–14</h3>
              <p>
                Indikator universal adalah campuran berbagai indikator yang menghasilkan gradasi warna berbeda pada setiap satuan nilai pH dari 0 hingga 14:
              </p>

              <div className="universal-ph-scale-bar">
                <div className="ph-scale-segments">
                  {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].map((phNum) => {
                    const colors = [
                      '#ef4444','#f87171','#fb923c','#f97316','#facc15','#eab308','#84cc16',
                      '#10b981','#06b6d4','#0284c7','#2563eb','#4f46e5','#7c3aed','#9333ea','#581c87'
                    ];
                    return (
                      <div key={phNum} className="ph-seg" style={{ backgroundColor: colors[phNum] }}>
                        <span>{phNum}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="ph-scale-legend">
                  <span className="leg-red">pH 0-3: Sangat Asam (Merah)</span>
                  <span className="leg-yellow">pH 4-6: Asam (Jingga-Kuning)</span>
                  <span className="leg-green">pH 7: Netral (Hijau)</span>
                  <span className="leg-blue">pH 8-11: Basa (Biru)</span>
                  <span className="leg-purple">pH 12-14: Basa Kuat (Ungu Pekat)</span>
                </div>
              </div>
            </div>

            {/* 3.5 Fitur Interaktif: Color Chemistry Lab */}
            <div className="interactive-activity-box">
              <div className="activity-header">
                <span className="activity-icon" aria-hidden="true">🧪</span>
                <div>
                  <h4 className="activity-title">Aktivitas 03: Color Chemistry Lab</h4>
                  <p className="activity-subtitle">Pilih jenis ekstrak indikator dan atur derajat keasaman larutan untuk melihat simulasi visual perubahan warna!</p>
                </div>
              </div>

              <div className="color-lab-interface">
                <div className="lab-controls-col">
                  <div className="control-group">
                    <label className="ctrl-label">1. Pilih Indikator:</label>
                    <div className="btn-pills-wrap">
                      {[
                        { id: 'telang', label: 'Bunga Telang' },
                        { id: 'kubis', label: 'Kubis Ungu' },
                        { id: 'kunyit', label: 'Ekstrak Kunyit' },
                        { id: 'lakmus', label: 'Kertas Lakmus' }
                      ].map((ind) => (
                        <button
                          key={ind.id}
                          type="button"
                          className={`btn-ctrl-pill ${selectedIndikatorLab === ind.id ? 'active' : ''}`}
                          onClick={() => setSelectedIndikatorLab(ind.id)}
                        >
                          {ind.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group mt-3">
                    <label className="ctrl-label">2. Pilih Kondisi Larutan Uji:</label>
                    <div className="btn-pills-wrap">
                      {[
                        { id: 'sangat-asam', label: 'Sangat Asam (pH 1–2)' },
                        { id: 'asam-lemah', label: 'Asam Lemah (pH 4–5)' },
                        { id: 'netral', label: 'Netral (pH 7)' },
                        { id: 'basa-lemah', label: 'Basa Lemah (pH 8–9)' },
                        { id: 'basa-kuat', label: 'Basa Kuat (pH 12–14)' }
                      ].map((k) => (
                        <button
                          key={k.id}
                          type="button"
                          className={`btn-ctrl-pill ${selectedKondisiLab === k.id ? 'active' : ''}`}
                          onClick={() => setSelectedKondisiLab(k.id)}
                        >
                          {k.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Simulasi Tabung Reaksi Kimia */}
                <div className="lab-beaker-visual-col">
                  {(() => {
                    const result = getLabColorResult();
                    return (
                      <div className="beaker-render-box">
                        <div className="virtual-beaker">
                          <div className="beaker-liquid" style={{ backgroundColor: result.color }}>
                            <div className="liquid-bubble b1"></div>
                            <div className="liquid-bubble b2"></div>
                          </div>
                        </div>

                        <div className="beaker-result-info">
                          <span className="result-color-name" style={{ color: result.color }}>
                            ● {result.name}
                          </span>
                          <p className="result-expl">{result.desc}</p>
                          <small className="disclaimer-text">
                            *Ilustrasi visual kualitatif untuk pembelajaran konsep kimia.
                          </small>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              BAGIAN 04: DERAJAT KEASAMAN (pH)
              ================================================================== */}
          <section id="materi-4" className="content-card-section" aria-labelledby="heading-materi-4">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 04</span>
              <span className="sec-subbadge">Kuantifikasi &amp; Logaritma</span>
            </div>

            <h2 id="heading-materi-4" className="section-heading">
              Derajat Keasaman (pH)
            </h2>

            {/* 4.1 Pengertian pH */}
            <div className="content-block">
              <h3 className="block-title">4.1 Pengertian &amp; Definisi Operasional pH</h3>
              <p>
                Konsep pH pertama kali diperkenalkan oleh biokimiawan Denmark <strong>S.P.L. Sørensen</strong> pada tahun 1909. pH (singkatan dari <em>potenz Hydrogen</em>) merupakan parameter logaritmik negatif dari konsentrasi ion hidrogen:
              </p>

              <div className="formula-box formula-highlight">
                <code className="formula-display">
                  pH = −log [H⁺]
                </code>
                <code className="formula-display mt-2">
                  pOH = −log [OH⁻] &nbsp;|&nbsp; pH + pOH = 14 (pada 25°C)
                </code>
                <p className="formula-caption">
                  Karena menggunakan skala logaritma berbasis 10 terbalik, setiap perubahan 1 satuan pH berarti konsentrasi ion hidrogen berubah sebesar 10 kali lipat.
                </p>
              </div>
            </div>

            {/* 4.3 Hubungan Konsentrasi dengan pH */}
            <div className="content-block">
              <h3 className="block-title">4.3 Hubungan Konsentrasi [H⁺] dengan Nilai pH</h3>
              <div className="table-responsive">
                <table className="modul-table">
                  <thead>
                    <tr>
                      <th>Konsentrasi [H⁺]</th>
                      <th>Perhitungan −log [H⁺]</th>
                      <th>Nilai pH</th>
                      <th>Sifat Larutan (pada 25°C)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>1,0 × 10⁻¹ M (0,1 M)</td>
                      <td>−log (10⁻¹)</td>
                      <td><strong className="text-asam">1,0</strong></td>
                      <td>Asam Kuat</td>
                    </tr>
                    <tr>
                      <td>1,0 × 10⁻² M (0,01 M)</td>
                      <td>−log (10⁻²)</td>
                      <td><strong className="text-asam">2,0</strong></td>
                      <td>Asam Kuat</td>
                    </tr>
                    <tr>
                      <td>1,0 × 10⁻³ M (0,001 M)</td>
                      <td>−log (10⁻³)</td>
                      <td><strong className="text-asam">3,0</strong></td>
                      <td>Asam Sedang</td>
                    </tr>
                    <tr>
                      <td>1,0 × 10⁻⁷ M (0,0000001 M)</td>
                      <td>−log (10⁻⁷)</td>
                      <td><strong className="text-netral">7,0</strong></td>
                      <td>Netral</td>
                    </tr>
                    <tr>
                      <td>1,0 × 10⁻¹⁰ M</td>
                      <td>−log (10⁻¹⁰)</td>
                      <td><strong className="text-basa">10,0</strong></td>
                      <td>Basa Lemah</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4.4 Contoh Perhitungan & Latihan */}
            <div className="content-block">
              <h3 className="block-title">4.4 Contoh Soal &amp; Latihan Mandiri</h3>
              <div className="soal-contoh-card">
                <span className="contoh-badge">Contoh Soal Pembahasan</span>
                <p className="soal-tanya">
                  Suatu larutan memiliki konsentrasi ion hidrogen sebesar 1,0 × 10⁻⁴ M. Tentukan nilai pH dan sifat larutan tersebut!
                </p>
                <div className="soal-jawab-box">
                  <strong>Langkah Penyelesaian:</strong>
                  <p>1. Tuliskan rumus: pH = −log [H⁺]</p>
                  <p>2. Substitusikan nilai: pH = −log (1,0 × 10⁻⁴)</p>
                  <p>3. Hitung logaritma: pH = 4 − log 1 = 4,0</p>
                  <p><strong>Kesimpulan:</strong> pH larutan adalah 4,0 dan bersifat asam (karena pH &lt; 7 pada 25°C).</p>
                </div>
              </div>

              {/* Latihan Interaktif 1 */}
              <div className="latihan-interactive-card mt-3">
                <strong>Latihan 1:</strong>
                <p>Berapakah pH larutan jika diketahui konsentrasi ion [H⁺] = 10⁻³ M?</p>
                <form onSubmit={handleCheckLatihan1} className="latihan-form-row">
                  <input
                    type="text"
                    className="latihan-input"
                    placeholder="Masukkan angka pH (misal: 3)"
                    value={latihanPh1}
                    onChange={(e) => setLatihanPh1(e.target.value)}
                  />
                  <button type="submit" className="btn btn-hero-primary btn-sm">
                    Periksa
                  </button>
                </form>
                {feedbackLatihanPh1 && (
                  <p className={`latihan-feedback ${feedbackLatihanPh1.benar ? 'fb-pass' : 'fb-fail'}`}>
                    {feedbackLatihanPh1.pesan}
                  </p>
                )}
              </div>

              {/* Latihan Interaktif 2 */}
              <div className="latihan-interactive-card mt-3">
                <strong>Latihan 2:</strong>
                <p>Larutan HCl memiliki konsentrasi 0,01 M (terionisasi 100%). Berapakah nilai pH larutan tersebut?</p>
                <form onSubmit={handleCheckLatihan2} className="latihan-form-row">
                  <input
                    type="text"
                    className="latihan-input"
                    placeholder="Masukkan angka pH (misal: 2)"
                    value={latihanPh2}
                    onChange={(e) => setLatihanPh2(e.target.value)}
                  />
                  <button type="submit" className="btn btn-hero-primary btn-sm">
                    Periksa
                  </button>
                </form>
                {feedbackLatihanPh2 && (
                  <p className={`latihan-feedback ${feedbackLatihanPh2.benar ? 'fb-pass' : 'fb-fail'}`}>
                    {feedbackLatihanPh2.pesan}
                  </p>
                )}
              </div>
            </div>

            {/* 4.5 Fitur Interaktif: pH Explorer (Slider 0-14) */}
            <div className="interactive-activity-box">
              <div className="activity-header">
                <span className="activity-icon" aria-hidden="true">🔢</span>
                <div>
                  <h4 className="activity-title">Aktivitas 04: Real-Time pH Explorer</h4>
                  <p className="activity-subtitle">Geser slider pH dari 0 sampai 14 untuk melihat perubahan warna, sifat larutan, dan contoh zat secara langsung!</p>
                </div>
              </div>

              {(() => {
                const dataExplorer = getPhExplorerData(phExplorerVal);
                return (
                  <div className="ph-explorer-panel">
                    <div className="slider-control-row">
                      <label htmlFor="ph-range-slider" className="slider-label">
                        Nilai pH: <strong style={{ color: dataExplorer.warna }}>{parseFloat(phExplorerVal).toFixed(1)}</strong>
                      </label>
                      <input
                        id="ph-range-slider"
                        type="range"
                        min="0"
                        max="14"
                        step="0.1"
                        value={phExplorerVal}
                        onChange={(e) => setPhExplorerVal(e.target.value)}
                        className="ph-slider-input"
                      />
                      <div className="slider-ticks-row">
                        <span>0 (Sangat Asam)</span>
                        <span>7 (Netral)</span>
                        <span>14 (Sangat Basa)</span>
                      </div>
                    </div>

                    <div className="explorer-card-result" style={{ borderLeftColor: dataExplorer.warna }}>
                      <div className="exp-head">
                        <span className="exp-kategori-tag" style={{ backgroundColor: dataExplorer.warna, color: '#fff' }}>
                          {dataExplorer.kategori}
                        </span>
                        <span className="exp-h-calc">[H⁺] = {dataExplorer.hConcentration}</span>
                      </div>
                      <div className="exp-contoh-row">
                        <strong>Contoh Zat Riil:</strong>
                        <span>{dataExplorer.contoh}</span>
                      </div>
                      <p className="exp-detail">{dataExplorer.penjelasan}</p>
                    </div>

                    <button
                      type="button"
                      className="btn btn-hero-secondary btn-sm mt-3"
                      onClick={() => setPhExplorerVal(7.0)}
                    >
                      Reset ke pH 7,0 (Netral)
                    </button>
                  </div>
                );
              })()}
            </div>
          </section>

          {/* ==================================================================
              BAGIAN 05: PENERAPAN ASAM BASA DALAM KEHIDUPAN
              ================================================================== */}
          <section id="materi-5" className="content-card-section" aria-labelledby="heading-materi-5">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 05</span>
              <span className="sec-subbadge">Kontekstual &amp; Kehidupan Nyata</span>
            </div>

            <h2 id="heading-materi-5" className="section-heading">
              Penerapan Asam Basa dalam Kehidupan
            </h2>

            <div className="penerapan-grid">
              <div className="penerapan-card">
                <span className="penerapan-icon">🥫</span>
                <strong className="penerapan-title">1. Bidang Pangan</strong>
                <p>
                  Pengawetan makanan memanfaatkan suasana asam (seperti pengasaman acar dengan asam asetat pH &lt; 4,6) untuk menghambat pertumbuhan bakteri patogen seperti <em>Clostridium botulinum</em>.
                </p>
              </div>

              <div className="penerapan-card">
                <span className="penerapan-icon">🌱</span>
                <strong className="penerapan-title">2. Bidang Pertanian</strong>
                <p>
                  Tanaman memerlukan pH tanah optimal (6,0 – 7,0) agar unsur hara (N, P, K) dapat diserap akar. Tanah yang terlalu masam dinetralkan melalui pengapuran dengan kalsium karbonat (CaCO₃).
                </p>
              </div>

              <div className="penerapan-card">
                <span className="penerapan-icon">🌊</span>
                <strong className="penerapan-title">3. Bidang Lingkungan</strong>
                <p>
                  Pengendalian hujan asam (pH &lt; 5,6) akibat gas sulfur dioksida (SO₂) dan nitrogen oksida (NOx). Pemantauan pH air sungai memastikan kelangsungan hidup ekosistem akuatik.
                </p>
              </div>

              <div className="penerapan-card">
                <span className="penerapan-icon">🩺</span>
                <strong className="penerapan-title">4. Bidang Kesehatan</strong>
                <p>
                  Darah manusia memiliki sistem penyangga asam karbonat-bikarbonat (H₂CO₃/HCO₃⁻) yang menjaga pH darah ketat pada rentang 7,35 – 7,45 untuk mencegah asidosis atau alkalosis fatal.
                </p>
              </div>
            </div>

            {/* Pertanyaan Refleksi Pembelajaran */}
            <div className="refleksi-box">
              <div className="refleksi-head">
                <span className="refleksi-icon" aria-hidden="true">✍️</span>
                <h4>Pertanyaan Refleksi Peserta Didik:</h4>
              </div>
              <p className="refleksi-q">
                "Mengapa pengukuran dan pengendalian pH sangat penting dalam kehidupan sehari-hari, industri pangan, dan kesehatan tubuh manusia?"
              </p>

              <textarea
                className="refleksi-textarea"
                rows="4"
                placeholder="Tuliskan analisis dan pemikiran Anda di sini berdasarkan materi yang telah dipelajari..."
                value={refleksiText}
                onChange={(e) => setRefleksiText(e.target.value)}
              />

              <div className="refleksi-btn-row">
                <button
                  type="button"
                  className="btn btn-hero-primary btn-sm"
                  onClick={() => {
                    if (refleksiText.trim().length > 10) {
                      setRefleksiSaved(true);
                      setCompletedSections((prev) => ({ ...prev, 'materi-5': true }));
                    } else {
                      alert('Tuliskan refleksi Anda minimal 1 kalimat lengkap.');
                    }
                  }}
                >
                  {refleksiSaved ? '✓ Refleksi Tersimpan' : 'Simpan Refleksi'}
                </button>
              </div>

              {refleksiSaved && (
                <div className="refleksi-feedback-point">
                  <strong>Poin Kunci Refleksi Guru:</strong>
                  <p>
                    Pengendalian pH esensial karena sebagian besar proses biologis enzimatis hanya bekerja pada pH sempit, pH menentukan ketersediaan nutrisi tanaman, serta menjaga keamanan produk makanan dari mikroorganisme berbahaya.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* ==================================================================
              BAGIAN 06: RANGKUMAN MATERI MODUL 01
              ================================================================== */}
          <section id="rangkuman" className="content-card-section" aria-labelledby="h-rangkuman">
            <div className="section-badge-row">
              <span className="sec-badge">RANGKUMAN</span>
              <span className="sec-subbadge">Sintesis Inti Pembelajaran</span>
            </div>

            <h2 id="h-rangkuman" className="section-heading">
              Rangkuman Inti Modul 01
            </h2>

            <div className="summary-box">
              <h3 className="summary-title">Intisari Konsep Asam Basa dan Indikator:</h3>
              <ul className="summary-bullets">
                <li>
                  <strong>Sifat Dasar Larutan:</strong> Asam memiliki rasa masam, bersifat korosif, menghasilkan ion H⁺ / H₃O⁺, dan memiliki pH &lt; 7. Basa berasa pahit, licin di kulit, menghasilkan ion OH⁻, dan memiliki pH &gt; 7 pada suhu standar 25°C.
                </li>
                <li>
                  <strong>Kesetimbangan Autoionisasi Air:</strong> Air murni mengalami autoionisasi reversibel <code>2H₂O(l) ⇌ H₃O⁺(aq) + OH⁻(aq)</code> dengan tetapan <code>Kw = [H⁺][OH⁻] = 1,0 × 10⁻¹⁴</code> pada 25°C. Pada kondisi netral, <code>[H⁺] = [OH⁻] = 1,0 × 10⁻⁷ M</code>.
                </li>
                <li>
                  <strong>Tiga Teori Utama Asam Basa:</strong>
                  <ul>
                    <li><em>Arrhenius:</em> Asam menghasilkan ion H⁺ dalam air; Basa menghasilkan ion OH⁻ dalam air (terbatas pelarut air).</li>
                    <li><em>Brønsted-Lowry:</em> Asam bertindak sebagai donor proton (H⁺); Basa bertindak sebagai akseptor proton (H⁺), membentuk pasangan asam-basa konjugasi.</li>
                    <li><em>Lewis:</em> Asam bertindak sebagai akseptor pasangan elektron bebas (PEB); Basa bertindak sebagai donor pasangan elektron bebas, membentuk ikatan kovalen koordinasi.</li>
                  </ul>
                </li>
                <li>
                  <strong>Prinsip Kerja Indikator:</strong> Indikator adalah asam/basa organik lemah dengan kesetimbangan <code>HIn(aq) ⇌ H⁺(aq) + In⁻(aq)</code> di mana bentuk molekul tak terdisosiasi (HIn) dan bentuk anion (In⁻) memiliki panjang gelombang absorpsi (warna) yang kontras.
                </li>
                <li>
                  <strong>Ragam Indikator:</strong> Mencakup indikator sintetis laboratorium (lakmus merah/biru, fenolftalein PP, bromtimol biru BTB, metil merah/jingga), indikator alami berbasis tumbuhan (antosianin bunga telang &amp; kubis ungu, kurkumin kunyit), dan indikator universal (spektrum warna pH 0–14).
                </li>
                <li>
                  <strong>Definisi Skala pH:</strong> Diformulasikan oleh S.P.L. Sørensen secara logaritmik negatif: <code>pH = −log [H⁺]</code> dan <code>pOH = −log [OH⁻]</code> dengan relasi fundamental <code>pH + pOH = 14</code> pada suhu 25°C. Kenaikan 1 unit pH mengindikasikan penurunan konsentrasi ion hidrogen sebanyak 10 kali lipat.
                </li>
              </ul>
            </div>
          </section>

          {/* ==================================================================
              PINTASAN & JEMBATAN SIMULASI LAB VIRTUAL MODUL 01
              ================================================================== */}
          <section id="lab-portal" className="content-card-section lab-bridge-card" aria-labelledby="h-lab-portal">
            <div className="section-badge-row">
              <span className="sec-badge">PRAKTIKUM VIRTUAL</span>
              <span className="sec-subbadge">PhET pH Scale: Basics</span>
            </div>

            <div className="lab-bridge-content">
              <div className="lab-bridge-icon" aria-hidden="true">🔬</div>
              <div className="lab-bridge-text">
                <h2 id="h-lab-portal" className="lab-bridge-title">
                  Simulasi Lab Virtual: Asam Basa dan Indikator
                </h2>
                <p className="lab-bridge-desc">
                  Setelah mempelajari konsep dasar materi di atas, sekarang saatnya membuktikan dan menguji langsung teori kimia melalui <strong>Simulasi Interaktif PhET pH Scale: Basics</strong> di laboratorium virtual. Uji pH berbagai larutan riil (air aki, kopi, susu, pembersih), amati pengaruh pengenceran air secara dinamis, serta analisis hubungan konsentrasi ion [H⁺] dan [OH⁻]. Setelah menyelesaikan simulasi, uji pemahaman Anda pada evaluasi 5 soal di bawah ini!
                </p>

                <div className="lab-bridge-actions">
                  <button
                    type="button"
                    className="btn btn-hero-primary btn-launch-lab-blue"
                    onClick={() => onNavigate && onNavigate('virtual-lab-1')}
                  >
                    <span aria-hidden="true">🚀</span> Jalankan Simulasi Lab Virtual
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              LATIHAN SOAL INTERAKTIF: UJI PEMAHAMAN MODUL 01 (5 BUTIR SOAL)
              ================================================================== */}
          <section id="latihan" className="content-card-section quiz-evaluation-card" aria-labelledby="h-latihan">
            <div className="section-badge-row">
              <span className="sec-badge">UJI PEMAHAMAN</span>
              <span className="sec-subbadge">Uji Pemahaman – Modul 01 (5 Soal)</span>
            </div>

            <h2 id="h-latihan" className="section-heading">
              Uji Pemahaman – Modul 01
            </h2>

            <p className="quiz-intro-desc">
              Ujilah pemahaman Anda setelah mempelajari materi dan mengeksplorasi laboratorium virtual. Jawablah 5 pertanyaan pilihan ganda berikut. Setiap jawaban benar bernilai 20 poin (skor maksimal 100).
            </p>

            <div className="quiz-card-modern">
              {!isQuizFinished ? (
                <div className="quiz-interactive-body">
                  {/* Navigasi Pil Nomor Soal */}
                  <div className="quiz-question-pills-row">
                    {latihanSoalModul01.map((s, idx) => {
                      const isAnswered = selectedAnswers[idx] !== undefined;
                      const isCurrent = idx === currentQuizIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          className={`quiz-pill-btn ${isCurrent ? 'active' : ''} ${isAnswered ? 'done' : ''}`}
                          onClick={() => handleJumpToQuestion(idx)}
                          aria-label={`Pindah ke soal nomor ${idx + 1}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <div className="quiz-top-meta">
                    <span className="quiz-num-badge">
                      Soal {currentQuizIdx + 1} dari {latihanSoalModul01.length}
                    </span>
                    <span className="quiz-topic-pill">
                      {currentQuestion.topik}
                    </span>
                  </div>

                  <h3 className="quiz-question-text">
                    {currentQuestion.pertanyaan}
                  </h3>

                  <div className="quiz-options-list" role="radiogroup">
                    {currentQuestion.pilihan.map((opt) => {
                      const isSelected = selectedAnswers[currentQuizIdx] === opt.key;
                      const isRight = opt.key === correctKey;
                      let optionClass = 'btn-quiz-option';

                      if (isSelected) optionClass += ' selected';
                      if (isAnswerChecked) {
                        if (isRight) optionClass += ' correct';
                        else if (isSelected) optionClass += ' wrong';
                      }

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          className={optionClass}
                          onClick={() => handleSelectOption(opt.key)}
                          role="radio"
                          aria-checked={isSelected}
                        >
                          <span className="opt-key-circle">{opt.key}</span>
                          <span className="opt-text">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Feedback dan Pembahasan saat Jawaban Diperiksa */}
                  {isAnswerChecked && (
                    <div className={`quiz-feedback-banner ${selectedAnswers[currentQuizIdx] === correctKey ? 'correct' : 'wrong'}`}>
                      <div className="feedback-title">
                        {selectedAnswers[currentQuizIdx] === correctKey ? (
                          <><span>✓</span> Jawaban Anda Benar!</>
                        ) : (
                          <><span>✕</span> Jawaban Kurang Tepat. Kunci Jawaban: {correctKey}</>
                        )}
                      </div>
                      <p className="feedback-discussion">
                        <strong>Pembahasan Ilmiah:</strong> {currentQuestion.pembahasan}
                      </p>
                    </div>
                  )}

                  <div className="quiz-controls-footer">
                    {!isAnswerChecked ? (
                      <button
                        type="button"
                        className="btn-quiz-primary"
                        onClick={handleCheckAnswer}
                        disabled={!selectedAnswers[currentQuizIdx]}
                      >
                        Periksa Jawaban
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-quiz-primary"
                        onClick={handleNextQuestion}
                      >
                        {currentQuizIdx < latihanSoalModul01.length - 1 ? 'Soal Berikutnya →' : 'Lihat Hasil Evaluasi →'}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="quiz-result-score-card">
                  <div className="score-hero-badge">
                    <span className="score-number">{finalScore}</span>
                    <span className="score-denom">/ 100</span>
                  </div>
                  <h3 className="score-status-title">
                    {finalScore >= 80
                      ? 'Luar Biasa! Pemahaman Konsep Sangat Baik'
                      : 'Bagus! Pelajari Kembali Pembahasan untuk Hasil Maksimal'}
                  </h3>
                  <p className="score-detail-note">
                    Setiap jawaban benar bernilai 20 poin. Anda berhasil menjawab benar {finalScore / 20} dari {latihanSoalModul01.length} butir soal.
                  </p>

                  <div className="result-actions-row">
                    <button
                      type="button"
                      className="btn-quiz-secondary"
                      onClick={handleRestartQuiz}
                    >
                      🔄 Ulangi Latihan
                    </button>
                    <button
                      type="button"
                      className="btn-quiz-secondary"
                      onClick={() => setShowAllDiscussion((prev) => !prev)}
                    >
                      {showAllDiscussion ? 'Sembunyikan Pembahasan' : '📖 Lihat Semua Pembahasan'}
                    </button>
                    <button
                      type="button"
                      className="btn-quiz-primary"
                      onClick={() => scrollToSection('glosarium')}
                    >
                      Lihat Glosarium &amp; Referensi ↓
                    </button>
                  </div>

                  {/* Accordion Rincian Seluruh Pembahasan */}
                  {showAllDiscussion && (
                    <div className="pembahasan-accordion-list mt-4">
                      <h4 className="pembahasan-list-title">Rincian Pembahasan 5 Soal Uji Pemahaman:</h4>
                      {latihanSoalModul01.map((s, idx) => {
                        const userAns = selectedAnswers[idx];
                        const chosen = s.pilihan.find((p) => p.key === userAns);
                        const right = s.pilihan.find((p) => p.key === s.kunci);
                        const isCorrect = userAns === s.kunci;

                        return (
                          <div key={s.id} className={`pembahasan-item-card ${isCorrect ? 'pass' : 'fail'}`}>
                            <div className="pembahasan-head">
                              <span className="p-num">Soal #{idx + 1}: {s.topik}</span>
                              <span className={`p-badge ${isCorrect ? 'badge-pass' : 'badge-fail'}`}>
                                {isCorrect ? '✓ Benar' : '✗ Kurang Tepat'}
                              </span>
                            </div>
                            <p className="p-question">{s.pertanyaan}</p>
                            <div className="p-answers-compare">
                              <p>Jawaban Anda: <strong className={isCorrect ? 'text-green' : 'text-red'}>{chosen ? `${chosen.key}. ${chosen.text}` : 'Tidak dijawab'}</strong></p>
                              {!isCorrect && (
                                <p>Kunci Jawaban Benar: <strong className="text-green">{right ? `${right.key}. ${right.text}` : s.kunci}</strong></p>
                              )}
                            </div>
                            <div className="p-explanation-box">
                              <strong>Pembahasan Ilmiah:</strong>
                              <p>{s.pembahasan}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* ==================================================================
              BAGIAN 08: GLOSARIUM & REFERENSI ILMIAH RESMI
              ================================================================== */}
          <section id="glosarium" className="content-card-section" aria-labelledby="h-glosarium">
            <div className="section-badge-row">
              <span className="sec-badge">GLOSARIUM &amp; REFERENSI</span>
              <span className="sec-subbadge">Rujukan Ilmiah</span>
            </div>

            <h2 id="h-glosarium" className="section-heading">
              Glosarium Istilah &amp; Daftar Pustaka Resmi
            </h2>

            {/* Glosarium Istilah */}
            <div className="content-block">
              <div className="glosarium-search-head">
                <h3 className="block-title">Glosarium Istilah Kimia Asam Basa</h3>
                <input
                  type="text"
                  className="glosarium-search-input"
                  placeholder="Cari istilah kimia (misal: proton, pH, antosianin)..."
                  value={searchGlosarium}
                  onChange={(e) => setSearchGlosarium(e.target.value)}
                />
              </div>

              <div className="glosarium-cards-grid">
                {filteredGlosarium.map((item, idx) => (
                  <div key={idx} className="glosarium-card">
                    <strong className="glosarium-term">{item.istilah}</strong>
                    <p className="glosarium-def">{item.definisi}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Daftar Referensi Resmi */}
            <div className="content-block mt-4">
              <h3 className="block-title">Daftar Pustaka &amp; Rujukan Resmi</h3>
              <ol className="referensi-list">
                {referensiModul01.map((ref, idx) => (
                  <li key={idx} className="referensi-item">
                    <p>
                      <strong>{ref.penulis}</strong> ({ref.tahun}). <em>{ref.judul}</em>. {ref.jurnal || ref.penerbit}.{' '}
                      {ref.doi && (
                        <a href={ref.doi} target="_blank" rel="noreferrer" className="ref-link">
                          {ref.doi}
                        </a>
                      )}
                      {ref.url && (
                        <a href={ref.url} target="_blank" rel="noreferrer" className="ref-link">
                          {ref.url}
                        </a>
                      )}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
