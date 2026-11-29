import React, { useState, useEffect } from 'react';
import {
  modul02Meta,
  capaianPembelajaranModul02,
  tujuanPembelajaranModul02,
  tabelKaKbData,
  referensiModul02
} from '../data/modul02Data';
import { markModuleCompleted } from '../utils/storage';

/**
 * Halaman Materi Lengkap Modul 02: Kekuatan Asam Basa dan Perhitungan pH
 * Kimia SMA/MA Kelas XI (Fase F)
 */
export default function Modul02({ 
  onNavigate, 
  completedModules = [], 
  onModuleCompleted,
  sequentialProgress,
  onCompleteStage 
}) {
  // State Navigasi Section & Progress
  const [activeSection, setActiveSection] = useState('materi-1');
  const [completedSections, setCompletedSections] = useState({
    'materi-1': false,
    'materi-2': false,
    'materi-3': false,
    'materi-4': false,
    'materi-5': false,
    'materi-6': false,
    'materi-7': false,
    'rangkuman': false,
    'lab-portal': false,
    'referensi': false
  });

  // State Visualisasi Molekuler (Materi 1)
  const [activeMoleculeTab, setActiveMoleculeTab] = useState('hcl'); // 'hcl' | 'ch3cooh' | 'naoh' | 'nh3'

  // State Kalkulator Derajat Ionisasi (Materi 2)
  const [calcMolAwal, setCalcMolAwal] = useState(0.2);
  const [calcMolTerion, setCalcMolTerion] = useState(0.02);

  // State Visualisasi pH Slider (Materi 4)
  const [sliderPh, setSliderPh] = useState(3.0);

  // State Simulasi Daya Hantar Listrik (Materi 7)
  const [ujiElektrolitZat, setUjiElektrolitZat] = useState('hcl');

  // Hitung persentase progres membaca
  const sectionKeys = ['materi-1', 'materi-2', 'materi-3', 'materi-4', 'materi-5', 'materi-6', 'materi-7', 'rangkuman', 'lab-portal', 'referensi'];
  const completedCount = Object.values(completedSections).filter(Boolean).length;
  const progressPercentage = Math.round((completedCount / sectionKeys.length) * 100);

  // State penyelesaian materi bertahap (Sequential Learning)
  const [isMateriMarkedDone, setIsMateriMarkedDone] = useState(
    () => Boolean(sequentialProgress?.stages?.[2]?.materi)
  );
  
  const isMateriTuntas = isMateriMarkedDone || progressPercentage >= 75 || Boolean(sequentialProgress?.stages?.[2]?.materi);

  const handleTandaiSelesai = () => {
    setIsMateriMarkedDone(true);
    setCompletedSections({
      'materi-1': true,
      'materi-2': true,
      'materi-3': true,
      'materi-4': true,
      'materi-5': true,
      'materi-6': true,
      'materi-7': true,
      'rangkuman': true,
      'lab-portal': true,
      'referensi': true
    });
    if (onCompleteStage) {
      onCompleteStage(2, 'materi');
    }
  };

  const handleLanjutKeSimulasi = () => {
    if (!isMateriTuntas) {
      alert('Selesaikan membaca materi modul terlebih dahulu atau tekan tombol "Tandai Materi Selesai Dibaca".');
      return;
    }
    if (onCompleteStage) {
      onCompleteStage(2, 'materi');
    }
    if (onNavigate) {
      onNavigate('virtual-lab-2');
    } else {
      window.location.hash = '#virtual-lab-2';
    }
  };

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

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  };

  // Kalkulasi Derajat Ionisasi Real-Time
  const hitungAlpha = () => {
    const awal = parseFloat(calcMolAwal);
    const terion = parseFloat(calcMolTerion);
    if (!awal || awal <= 0 || isNaN(terion) || terion < 0) return { alpha: 0, persen: 0 };
    const a = terion / awal;
    return {
      alpha: a.toFixed(4),
      persen: (a * 100).toFixed(2)
    };
  };

  // Helper Sifat pH Slider
  const getPhDetail = (ph) => {
    const val = parseFloat(ph);
    if (val < 7) {
      return {
        sifat: 'Asam',
        warna: '#EF4444',
        hConc: Math.pow(10, -val).toExponential(2),
        ohConc: Math.pow(10, -(14 - val)).toExponential(2),
        keterangan: 'Konsentrasi ion [H⁺] lebih dominan daripada ion [OH⁻]. Semakin kecil nilai pH, larutan semakin bersifat asam kuat.'
      };
    } else if (val === 7) {
      return {
        sifat: 'Netral',
        warna: '#10B981',
        hConc: '1.00e-7',
        ohConc: '1.00e-7',
        keterangan: 'Jumlah ion [H⁺] sama persis dengan ion [OH⁻] = 1,0 × 10⁻⁷ M pada suhu 25 °C (misal air murni).'
      };
    } else {
      return {
        sifat: 'Basa',
        warna: '#3B82F6',
        hConc: Math.pow(10, -val).toExponential(2),
        ohConc: Math.pow(10, -(14 - val)).toExponential(2),
        keterangan: 'Konsentrasi ion hidroksida [OH⁻] lebih dominan daripada ion [H⁺]. Semakin mendekati 14, sifat basa semakin kuat.'
      };
    }
  };

  const isCompleted = completedModules.includes(2) || completedModules.includes('modul-2');

  return (
    <div className="modul-page-container">
      {/* ====================================================================
          1. HEADER MODUL & BREADCRUMB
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
              <span className="badge-tag-number">MODUL 02</span>
              <span className="badge-tag-category">{modul02Meta.kategori}</span>
              <span className="badge-tag-duration">⏱️ {modul02Meta.durasi}</span>
              <span className="badge-tag-difficulty">🎯 {modul02Meta.tingkat}</span>
            </div>
          </div>

          <div className="modul-headline-area">
            <h1 className="modul-main-title">
              Kekuatan Asam Basa dan <span className="text-cyan-glow">Perhitungan pH</span>
            </h1>
            <p className="modul-lead-text">
              Kuasai konsep derajat ionisasi (α), tetapan kesetimbangan asam basa (Ka &amp; Kb), perhitungan kuantitatif konsentrasi ion hidrogen [H⁺], nilai pH larutan, serta kaitannya dengan daya hantar listrik secara molekuler.
            </p>
          </div>

          {/* Progress Bar Dinamis */}
          <div className="modul-progress-box">
            <div className="progress-label-row">
              <span className="progress-title">Progres Membaca Materi Modul 02</span>
              <span className="progress-percent"><strong>{progressPercentage}%</strong> ({completedCount} dari {sectionKeys.length} Bagian Tuntas)</span>
            </div>
            <div className="progress-bar-track" role="progressbar" aria-valuenow={progressPercentage} aria-valuemin="0" aria-valuemax="100">
              <div className="progress-bar-fill" style={{ width: `${progressPercentage}%` }}></div>
            </div>
          </div>
        </div>
      </header>

      {/* ====================================================================
          STEPPER ALUR PEMBELAJARAN BERTAHAP (SEQUENTIAL BREADCRUMB)
          ==================================================================== */}
      <div className="container" style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>
        <div 
          className="sequential-step-card"
          style={{
            background: 'var(--color-surface, #1e293b)',
            border: '1px solid var(--color-border, #334155)',
            borderRadius: '16px',
            padding: '1.25rem 1.5rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Alur Pembelajaran Bertahap • Modul 02: Kekuatan Asam Basa
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted, #94a3b8)' }}>
              Tahap 1 dari 3
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {/* Step 1: Materi (Aktif) */}
            <div 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                background: isMateriTuntas ? 'rgba(34, 197, 94, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                border: isMateriTuntas ? '1px solid #22c55e' : '1px solid var(--color-primary, #38bdf8)'
              }}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: isMateriTuntas ? '#22c55e' : 'var(--color-primary, #38bdf8)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                {isMateriTuntas ? '✓' : '1'}
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 1: Membaca Materi</strong>
                <small style={{ color: isMateriTuntas ? '#22c55e' : 'var(--color-primary, #38bdf8)', fontSize: '0.75rem' }}>
                  {isMateriTuntas ? 'Selesai Dibaca ✓' : `Sedang Dibaca (${progressPercentage}%)`}
                </small>
              </div>
            </div>

            {/* Step 2: Simulasi */}
            <div 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                background: isMateriTuntas ? 'rgba(56, 189, 248, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                border: isMateriTuntas ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid var(--color-border, #334155)',
                cursor: isMateriTuntas ? 'pointer' : 'not-allowed',
                opacity: isMateriTuntas ? 1 : 0.65
              }}
              onClick={() => isMateriTuntas && handleLanjutKeSimulasi()}
              title={isMateriTuntas ? 'Klik untuk menuju simulasi PhET' : 'Selesaikan membaca materi terlebih dahulu'}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: isMateriTuntas ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.1)', color: isMateriTuntas ? 'var(--color-primary, #38bdf8)' : 'var(--color-text-muted, #94a3b8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                {isMateriTuntas ? '▶' : '🔒'}
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 2: Simulasi PhET</strong>
                <small style={{ color: isMateriTuntas ? 'var(--color-primary, #38bdf8)' : 'var(--color-text-muted, #94a3b8)', fontSize: '0.75rem' }}>
                  {isMateriTuntas ? 'Siap Dikerjakan →' : 'Terkunci (Selesaikan Materi)'}
                </small>
              </div>
            </div>

            {/* Step 3: Kuis */}
            <div 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--color-border, #334155)',
                opacity: 0.65
              }}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', color: 'var(--color-text-muted, #94a3b8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                🔒
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 3: Kuis Modul</strong>
                <small style={{ color: 'var(--color-text-muted, #94a3b8)', fontSize: '0.75rem' }}>Terkunci (Setelah Simulasi)</small>
              </div>
            </div>
          </div>
        </div>
      </div>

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
              "{capaianPembelajaranModul02}"
            </p>
            <div className="cp-relevance-note">
              <strong>Fokus Keterkaitan Materi Modul 02:</strong>
              <ul>
                <li>Menganalisis kesetimbangan kimia dan penerapannya pada reaksi ionisasi larutan asam-basa.</li>
                <li>Menjelaskan daya hantar listrik larutan berdasarkan pembentukan partikel ion bebas.</li>
              </ul>
            </div>
          </div>

          <div className="tp-box">
            <h4>Tujuan Pembelajaran (TP) Modul 02:</h4>
            <ol className="tp-list">
              {tujuanPembelajaranModul02.map((tp, idx) => (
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
        <aside className="modul-toc-sidebar" aria-label="Daftar Isi Modul 02">
          <div className="toc-card">
            <div className="toc-header">
              <span className="toc-icon" aria-hidden="true">📖</span>
              <h2 className="toc-title">Daftar Materi Modul 02</h2>
            </div>

            <nav className="toc-list">
              {[
                { id: 'materi-1', num: '01', title: 'Konsep Dasar Kekuatan Asam Basa' },
                { id: 'materi-2', num: '02', title: 'Derajat Ionisasi (α)' },
                { id: 'materi-3', num: '03', title: 'Tetapan Ionisasi (Ka & Kb)' },
                { id: 'materi-4', num: '04', title: 'Konsep Skala pH & pOH' },
                { id: 'materi-5', num: '05', title: 'pH Asam & Basa Kuat' },
                { id: 'materi-6', num: '06', title: 'pH Asam & Basa Lemah' },
                { id: 'materi-7', num: '07', title: 'Daya Hantar Listrik Elektrolit' },
                { id: 'rangkuman', num: '📌', title: 'Rangkuman Materi' },
                { id: 'lab-portal', num: '🔬', title: 'Simulasi Lab Virtual' },
                { id: 'referensi', num: '📚', title: 'Daftar Pustaka' }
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
              <span className="toc-shortcut-title">Lab Virtual Modul 02</span>
              <p className="toc-shortcut-desc">Eksplorasi simulasi PhET Acid-Base Solutions di ruang lab virtual.</p>
              <button
                type="button"
                className="btn-toc-jump-lab"
                onClick={() => onNavigate && onNavigate('virtual-lab-2')}
              >
                🔬 Jalankan Lab Virtual →
              </button>
            </div>
          </div>
        </aside>

        {/* Kolom Kanan: 7 Bagian Materi Lengkap */}
        <main className="modul-content-main">
          {/* ==================================================================
              MATERI 1: KONSEP DASAR KEKUATAN ASAM DAN BASA
              ================================================================== */}
          <section id="materi-1" className="content-card-section" aria-labelledby="h-materi-1">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 01</span>
              <span className="sec-subbadge">Konsep Molekuler</span>
            </div>
            <h2 id="h-materi-1" className="section-heading">Konsep Dasar Kekuatan Asam dan Basa</h2>

            <div className="content-prose">
              <p>
                Kekuatan suatu asam atau basa <strong>tidak ditentukan oleh konsentrasi larutannya</strong> (kepekatan), melainkan ditentukan oleh <strong>kemampuannya melepaskan ion H⁺ atau OH⁻ dalam air (derajat ionisasi)</strong>. Larutan HCl 0,001 M tetap merupakan asam kuat meskipun encer, sedangkan larutan CH₃COOH 1 M tetap merupakan asam lemah meskipun pekat.
              </p>

              <div className="grid-two-col mt-3">
                <div className="definition-box acid-strong">
                  <h4>⚡ Asam Kuat &amp; Basa Kuat</h4>
                  <p>
                    Zat elektrolit kuat yang mengalami <strong>ionisasi sempurna (hampir 100%, α ≈ 1)</strong> dalam pelarut air. Reaksi berlangsung searah (irreversibel) dan praktis tidak menyisakan molekul netral.
                  </p>
                  <ul>
                    <li><strong>Contoh Asam Kuat:</strong> HCl, HNO₃, H₂SO₄, HBr, HI, HClO₄.</li>
                    <li><strong>Contoh Basa Kuat:</strong> NaOH, KOH, Ba(OH)₂, Ca(OH)₂.</li>
                  </ul>
                </div>

                <div className="definition-box acid-weak">
                  <h4>🔄 Asam Lemah &amp; Basa Lemah</h4>
                  <p>
                    Zat elektrolit lemah yang hanya mengalami <strong>ionisasi sebagian (0 &lt; α &lt; 1)</strong> dalam air. Terjadi kesetimbangan dinamis antara molekul yang belum terurai dengan ion-ionnya.
                  </p>
                  <ul>
                    <li><strong>Contoh Asam Lemah:</strong> CH₃COOH (asam cuka), HF, HCN, HCOOH.</li>
                    <li><strong>Contoh Basa Lemah:</strong> NH₃ (amonia), Al(OH)₃, Fe(OH)₃.</li>
                  </ul>
                </div>
              </div>

              {/* Visualisasi Molekuler Interaktif Partikel */}
              <div className="interactive-widget-box mt-4">
                <div className="widget-header">
                  <span className="widget-icon" aria-hidden="true">🔬</span>
                  <div>
                    <h4>Visualisasi Molekuler Partikel dalam Air</h4>
                    <p>Bandingkan jumlah molekul utuh dan ion bebas yang dihasilkan asam/basa kuat vs lemah:</p>
                  </div>
                </div>

                <div className="molecule-tabs-row">
                  <button
                    type="button"
                    className={`btn-tab-molecule ${activeMoleculeTab === 'hcl' ? 'active' : ''}`}
                    onClick={() => setActiveMoleculeTab('hcl')}
                  >
                    HCl (Asam Kuat)
                  </button>
                  <button
                    type="button"
                    className={`btn-tab-molecule ${activeMoleculeTab === 'ch3cooh' ? 'active' : ''}`}
                    onClick={() => setActiveMoleculeTab('ch3cooh')}
                  >
                    CH₃COOH (Asam Lemah)
                  </button>
                  <button
                    type="button"
                    className={`btn-tab-molecule ${activeMoleculeTab === 'naoh' ? 'active' : ''}`}
                    onClick={() => setActiveMoleculeTab('naoh')}
                  >
                    NaOH (Basa Kuat)
                  </button>
                  <button
                    type="button"
                    className={`btn-tab-molecule ${activeMoleculeTab === 'nh3' ? 'active' : ''}`}
                    onClick={() => setActiveMoleculeTab('nh3')}
                  >
                    NH₃ (Basa Lemah)
                  </button>
                </div>

                <div className="molecule-display-stage">
                  {activeMoleculeTab === 'hcl' && (
                    <div className="mol-stage-card">
                      <div className="mol-badge-type kuat">Ionisasi Sempurna (α ≈ 1)</div>
                      <div className="mol-equation">HCl(aq) → H⁺(aq) + Cl⁻(aq)</div>
                      <div className="particles-beaker-box">
                        <div className="particle-tag ion-h">H⁺</div>
                        <div className="particle-tag ion-cl">Cl⁻</div>
                        <div className="particle-tag ion-h">H⁺</div>
                        <div className="particle-tag ion-cl">Cl⁻</div>
                        <div className="particle-tag ion-h">H⁺</div>
                        <div className="particle-tag ion-cl">Cl⁻</div>
                      </div>
                      <p className="mol-explanation">
                        <strong>Analisis Partikel:</strong> Seluruh molekul HCl terurai tuntas menjadi ion H⁺ dan Cl⁻. Tidak ada lagi molekul HCl utuh di dalam air.
                      </p>
                    </div>
                  )}

                  {activeMoleculeTab === 'ch3cooh' && (
                    <div className="mol-stage-card">
                      <div className="mol-badge-type lemah">Ionisasi Sebagian (α ≈ 0,013)</div>
                      <div className="mol-equation">CH₃COOH(aq) ⇌ H⁺(aq) + CH₃COO⁻(aq)</div>
                      <div className="particles-beaker-box">
                        <div className="particle-tag molecule-neutral">CH₃COOH</div>
                        <div className="particle-tag molecule-neutral">CH₃COOH</div>
                        <div className="particle-tag molecule-neutral">CH₃COOH</div>
                        <div className="particle-tag ion-h">H⁺</div>
                        <div className="particle-tag ion-anion">CH₃COO⁻</div>
                        <div className="particle-tag molecule-neutral">CH₃COOH</div>
                      </div>
                      <p className="mol-explanation">
                        <strong>Analisis Partikel:</strong> Sebagian besar partikel tetap berupa molekul netral CH₃COOH. Hanya sekitar 1–2 dari 100 molekul yang melepaskan ion H⁺.
                      </p>
                    </div>
                  )}

                  {activeMoleculeTab === 'naoh' && (
                    <div className="mol-stage-card">
                      <div className="mol-badge-type kuat">Ionisasi Sempurna (α ≈ 1)</div>
                      <div className="mol-equation">NaOH(s) → Na⁺(aq) + OH⁻(aq)</div>
                      <div className="particles-beaker-box">
                        <div className="particle-tag ion-cation">Na⁺</div>
                        <div className="particle-tag ion-oh">OH⁻</div>
                        <div className="particle-tag ion-cation">Na⁺</div>
                        <div className="particle-tag ion-oh">OH⁻</div>
                        <div className="particle-tag ion-cation">Na⁺</div>
                        <div className="particle-tag ion-oh">OH⁻</div>
                      </div>
                      <p className="mol-explanation">
                        <strong>Analisis Partikel:</strong> Kristal ionik NaOH larut dan terdisosiasi penuh menghasilkan konsentrasi ion OH⁻ yang tinggi setara konsentrasi awalnya.
                      </p>
                    </div>
                  )}

                  {activeMoleculeTab === 'nh3' && (
                    <div className="mol-stage-card">
                      <div className="mol-badge-type lemah">Ionisasi Sebagian (Kb = 1,8 × 10⁻⁵)</div>
                      <div className="mol-equation">NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)</div>
                      <div className="particles-beaker-box">
                        <div className="particle-tag molecule-neutral">NH₃</div>
                        <div className="particle-tag molecule-neutral">NH₃</div>
                        <div className="particle-tag ion-cation">NH₄⁺</div>
                        <div className="particle-tag ion-oh">OH⁻</div>
                        <div className="particle-tag molecule-neutral">NH₃</div>
                      </div>
                      <p className="mol-explanation">
                        <strong>Analisis Partikel:</strong> Gas amonia hanya sedikit bereaksi dengan molekul air, sehingga sebagian besar zat tetap berwujud molekul amonia terlarut.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 2: DERAJAT IONISASI (α)
              ================================================================== */}
          <section id="materi-2" className="content-card-section" aria-labelledby="h-materi-2">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 02</span>
              <span className="sec-subbadge">Parameter Kuantitatif</span>
            </div>
            <h2 id="h-materi-2" className="section-heading">Derajat Ionisasi (α)</h2>

            <div className="content-prose">
              <p>
                <strong>Derajat ionisasi (α)</strong> adalah perbandingan antara jumlah mol zat yang mengalami ionisasi dengan jumlah mol zat mula-mula yang dilarutkan ke dalam air. Nilai α berkisar antara 0 sampai 1:
              </p>

              <div className="formula-highlight-box">
                <div className="formula-title">Rumus Derajat Ionisasi dan Persentase Ionisasi:</div>
                <div className="formula-display">
                  α = (mol zat terionisasi) / (mol zat mula-mula)
                </div>
                <div className="formula-display">
                  %α = α × 100%
                </div>
                <div className="formula-caption">
                  • <strong>Asam/Basa Kuat:</strong> α ≈ 1 (%α ≈ 100%)<br />
                  • <strong>Asam/Basa Lemah:</strong> 0 &lt; α &lt; 1 (%α &lt; 100%, umumnya &lt; 5%)
                </div>
              </div>

              {/* Contoh Soal dan Pembahasan Bertahap */}
              <div className="example-solution-box mt-3">
                <span className="example-badge">Contoh Soal Langkah demi Langkah</span>
                <h4>Perhitungan Derajat Ionisasi Asam Lemah</h4>
                <p className="example-question">
                  Sebanyak 0,2 mol suatu asam lemah dilarutkan dalam air. Setelah mencapai kesetimbangan dinamis, terukur bahwa sebanyak 0,02 mol asam mengalami ionisasi. Tentukan nilai derajat ionisasi (α) dan persentase ionisasinya!
                </p>
                <div className="solution-steps">
                  <div className="step-row">
                    <span className="step-label">Langkah 1:</span>
                    <p>Identifikasi data yang diketahui: Mol mula-mula = 0,2 mol; Mol terionisasi = 0,02 mol.</p>
                  </div>
                  <div className="step-row">
                    <span className="step-label">Langkah 2:</span>
                    <p>Substitusikan ke persamaan: α = 0,02 / 0,2 = <strong>0,10</strong>.</p>
                  </div>
                  <div className="step-row">
                    <span className="step-label">Langkah 3:</span>
                    <p>Hitung persentase ionisasi: %α = 0,10 × 100% = <strong>10%</strong>.</p>
                  </div>
                </div>
              </div>

              {/* Kalkulator Interaktif Derajat Ionisasi */}
              <div className="interactive-widget-box mt-4">
                <div className="widget-header">
                  <span className="widget-icon" aria-hidden="true">🧮</span>
                  <div>
                    <h4>Kalkulator Interaktif Derajat Ionisasi (α)</h4>
                    <p>Ubah nilai mol zat mula-mula dan mol yang terionisasi untuk melihat perubahan derajat ionisasi:</p>
                  </div>
                </div>

                <div className="calc-inputs-grid">
                  <div className="calc-input-group">
                    <label htmlFor="mol-mula">Mol Mula-mula (mol):</label>
                    <input
                      id="mol-mula"
                      type="number"
                      step="0.05"
                      min="0.01"
                      value={calcMolAwal}
                      onChange={(e) => setCalcMolAwal(e.target.value)}
                      className="calc-input"
                    />
                  </div>

                  <div className="calc-input-group">
                    <label htmlFor="mol-terion">Mol Terionisasi (mol):</label>
                    <input
                      id="mol-terion"
                      type="number"
                      step="0.01"
                      min="0"
                      value={calcMolTerion}
                      onChange={(e) => setCalcMolTerion(e.target.value)}
                      className="calc-input"
                    />
                  </div>
                </div>

                {(() => {
                  const res = hitungAlpha();
                  return (
                    <div className="calc-result-badge mt-3">
                      <span>Derajat Ionisasi (α): <strong>{res.alpha}</strong></span>
                      <span className="mx-2">•</span>
                      <span>Persentase Ionisasi (%α): <strong>{res.persen}%</strong></span>
                    </div>
                  );
                })()}
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 3: TETAPAN IONISASI ASAM (Ka) DAN BASA (Kb)
              ================================================================== */}
          <section id="materi-3" className="content-card-section" aria-labelledby="h-materi-3">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 03</span>
              <span className="sec-subbadge">Kesetimbangan Kimia</span>
            </div>
            <h2 id="h-materi-3" className="section-heading">Tetapan Ionisasi Asam (Ka) dan Basa (Kb)</h2>

            <div className="content-prose">
              <p>
                Karena asam dan basa lemah mengalami ionisasi sebagian, reaksi penguraiannya membentuk <strong>kesetimbangan dinamis</strong>. Posisi kesetimbangan dinyatakan oleh tetapan kesetimbangan ionisasi: <strong>Ka</strong> (untuk asam) dan <strong>Kb</strong> (untuk basa).
              </p>

              <div className="grid-two-col mt-3">
                <div className="formula-highlight-box">
                  <div className="formula-title">Kesetimbangan Asam Lemah:</div>
                  <div className="formula-display">HA(aq) ⇌ H⁺(aq) + A⁻(aq)</div>
                  <div className="formula-display">Ka = ([H⁺] · [A⁻]) / [HA]</div>
                  <div className="formula-caption">
                    Contoh: CH₃COOH ⇌ H⁺ + CH₃COO⁻<br />
                    Ka = [H⁺][CH₃COO⁻] / [CH₃COOH]
                  </div>
                </div>

                <div className="formula-highlight-box">
                  <div className="formula-title">Kesetimbangan Basa Lemah:</div>
                  <div className="formula-display">B(aq) + H₂O(l) ⇌ BH⁺(aq) + OH⁻(aq)</div>
                  <div className="formula-display">Kb = ([BH⁺] · [OH⁻]) / [B]</div>
                  <div className="formula-caption">
                    Contoh: NH₃ + H₂O ⇌ NH₄⁺ + OH⁻<br />
                    Kb = [NH₄⁺][OH⁻] / [NH₃]
                  </div>
                </div>
              </div>

              <div className="concept-callout mt-3">
                <strong>💡 Hubungan Nilai Ka/Kb dengan Kekuatan Asam/Basa:</strong>
                <p>
                  Semakin <strong>besar nilai Ka</strong>, semakin banyak ion H⁺ yang dihasilkan pada konsentrasi yang sama, sehingga sifat asam semakin kuat. Sebaliknya, semakin <strong>besar nilai Kb</strong>, semakin banyak ion OH⁻ yang terbentuk, sehingga sifat basa semakin kuat.
                </p>
              </div>

              {/* Tabel Perbandingan Nilai Ka dan Kb */}
              <div className="table-responsive mt-4">
                <table className="modul-table">
                  <thead>
                    <tr>
                      <th>Kategori Zat</th>
                      <th>Nama Senyawa</th>
                      <th>Persamaan Reaksi Ionisasi</th>
                      <th>Nilai Tetapan Ionisasi</th>
                      <th>Karakteristik Ionisasi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tabelKaKbData.map((row, idx) => (
                      <tr key={idx}>
                        <td><span className={`badge-pill ${row.jenis.toLowerCase().includes('kuat') ? 'tag-kuat' : 'tag-lemah'}`}>{row.jenis}</span></td>
                        <td><strong>{row.zat}</strong></td>
                        <td><code>{row.reaksi}</code></td>
                        <td><strong className="text-cyan">{row.tetapan}</strong></td>
                        <td>{row.sifat}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 4: KONSEP pH DAN pOH
              ================================================================== */}
          <section id="materi-4" className="content-card-section" aria-labelledby="h-materi-4">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 04</span>
              <span className="sec-subbadge">Skala Kuantitatif</span>
            </div>
            <h2 id="h-materi-4" className="section-heading">Konsep Skala pH dan pOH</h2>

            <div className="content-prose">
              <p>
                Derajat keasaman larutan dinyatakan dengan skala <strong>pH (potential of Hydrogen)</strong> dan <strong>pOH</strong>, yang merupakan fungsi logaritma negatif dari konsentrasi ion hidrogen dan ion hidroksida:
              </p>

              <div className="formula-highlight-box">
                <div className="formula-title">Persamaan Matematis pH, pOH, dan Tetapan Air (Kw):</div>
                <div className="formula-display">pH = −log [H⁺] &nbsp;&nbsp;|&nbsp;&nbsp; pOH = −log [OH⁻]</div>
                <div className="formula-display">Kw = [H⁺][OH⁻] = 1,0 × 10⁻¹⁴ (pada 25 °C)</div>
                <div className="formula-display">pH + pOH = 14 &nbsp;⟹&nbsp; pH = 14 − pOH</div>
              </div>

              {/* Slider Visualisasi Skala pH Interaktif */}
              <div className="interactive-widget-box mt-4">
                <div className="widget-header">
                  <span className="widget-icon" aria-hidden="true">🌈</span>
                  <div>
                    <h4>Visualisasi Skala pH Interaktif (0 – 14)</h4>
                    <p>Geser nilai pH untuk mengamati konsentrasi ion [H⁺], ion [OH⁻], dan klasifikasi sifat larutan:</p>
                  </div>
                </div>

                <div className="ph-slider-container">
                  <div className="slider-header-row">
                    <label htmlFor="ph-range-modul2">Nilai pH Terpilih: <strong style={{ color: getPhDetail(sliderPh).warna }}>{parseFloat(sliderPh).toFixed(1)}</strong></label>
                    <span className="ph-badge-status" style={{ backgroundColor: getPhDetail(sliderPh).warna }}>
                      {getPhDetail(sliderPh).sifat}
                    </span>
                  </div>

                  <input
                    id="ph-range-modul2"
                    type="range"
                    min="0"
                    max="14"
                    step="0.1"
                    value={sliderPh}
                    onChange={(e) => setSliderPh(e.target.value)}
                    className="ph-interactive-range"
                  />

                  <div className="ph-spectrum-ticks">
                    <span>pH 0 (Asam Kuat)</span>
                    <span>pH 7 (Netral)</span>
                    <span>pH 14 (Basa Kuat)</span>
                  </div>

                  {(() => {
                    const detail = getPhDetail(sliderPh);
                    return (
                      <div className="ph-info-card-display mt-3" style={{ borderLeftColor: detail.warna }}>
                        <div className="ph-conc-row">
                          <div className="conc-item">
                            <span className="conc-label">Konsentrasi [H⁺]:</span>
                            <span className="conc-val">{detail.hConc} M</span>
                          </div>
                          <div className="conc-item">
                            <span className="conc-label">Konsentrasi [OH⁻]:</span>
                            <span className="conc-val">{detail.ohConc} M</span>
                          </div>
                          <div className="conc-item">
                            <span className="conc-label">Nilai pOH:</span>
                            <span className="conc-val">{(14 - parseFloat(sliderPh)).toFixed(1)}</span>
                          </div>
                        </div>
                        <p className="ph-conc-desc mt-2">{detail.keterangan}</p>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 5: PERHITUNGAN pH ASAM KUAT DAN BASA KUAT
              ================================================================== */}
          <section id="materi-5" className="content-card-section" aria-labelledby="h-materi-5">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 05</span>
              <span className="sec-subbadge">Kalkulasi Kuantitatif</span>
            </div>
            <h2 id="h-materi-5" className="section-heading">Perhitungan pH Asam Kuat dan Basa Kuat</h2>

            <div className="content-prose">
              <p>
                Karena asam kuat dan basa kuat terionisasi sempurna (α = 1), konsentrasi ion hidrogen [H⁺] atau hidroksida [OH⁻] dapat ditentukan langsung dari <strong>molaritas larutan dikalikan valensinya</strong> (jumlah ion H⁺ atau OH⁻ per molekul).
              </p>

              <div className="grid-two-col mt-3">
                <div className="formula-highlight-box">
                  <div className="formula-title">Asam Kuat:</div>
                  <div className="formula-display">[H⁺] = a × M</div>
                  <div className="formula-display">pH = −log [H⁺]</div>
                  <div className="formula-caption">a = valensi asam (jumlah H⁺ dilepaskan per molekul, misal HCl = 1, H₂SO₄ = 2)</div>
                </div>

                <div className="formula-highlight-box">
                  <div className="formula-title">Basa Kuat:</div>
                  <div className="formula-display">[OH⁻] = b × M</div>
                  <div className="formula-display">pOH = −log [OH⁻] &nbsp;⟹&nbsp; pH = 14 − pOH</div>
                  <div className="formula-caption">b = valensi basa (jumlah OH⁻ dilepaskan, misal NaOH = 1, Ba(OH)₂ = 2)</div>
                </div>
              </div>

              {/* Contoh Perhitungan Asam Kuat & Basa Kuat */}
              <div className="example-solution-box mt-3">
                <span className="example-badge">Contoh 1: Asam Kuat Monoprotik</span>
                <h4>Hitung pH Larutan HCl 0,01 M</h4>
                <div className="solution-steps">
                  <div className="step-row">
                    <span className="step-label">Langkah 1:</span>
                    <p>HCl adalah asam kuat monovalen (a = 1). Maka [H⁺] = 1 × 0,01 M = 10⁻² M.</p>
                  </div>
                  <div className="step-row">
                    <span className="step-label">Langkah 2:</span>
                    <p>Hitung pH: pH = −log [H⁺] = −log(10⁻²) = <strong>2,0</strong>.</p>
                  </div>
                </div>
              </div>

              <div className="example-solution-box mt-3">
                <span className="example-badge">Contoh 2: Basa Kuat Diprotik</span>
                <h4>Hitung pH Larutan Ba(OH)₂ 0,005 M</h4>
                <div className="solution-steps">
                  <div className="step-row">
                    <span className="step-label">Langkah 1:</span>
                    <p>Ba(OH)₂ melepaskan 2 ion OH⁻ (b = 2). Maka [OH⁻] = 2 × 0,005 M = 0,01 M = 10⁻² M.</p>
                  </div>
                  <div className="step-row">
                    <span className="step-label">Langkah 2:</span>
                    <p>Hitung pOH: pOH = −log(10⁻²) = 2,0.</p>
                  </div>
                  <div className="step-row">
                    <span className="step-label">Langkah 3:</span>
                    <p>Hitung pH: pH = 14 − pOH = 14 − 2,0 = <strong>12,0</strong>.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 6: PERHITUNGAN pH ASAM LEMAH DAN BASA LEMAH
              ================================================================== */}
          <section id="materi-6" className="content-card-section" aria-labelledby="h-materi-6">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 06</span>
              <span className="sec-subbadge">Kesetimbangan Ionik</span>
            </div>
            <h2 id="h-materi-6" className="section-heading">Perhitungan pH Asam Lemah dan Basa Lemah</h2>

            <div className="content-prose">
              <p>
                Pada asam dan basa lemah, konsentrasi [H⁺] atau [OH⁻] tidak sama dengan konsentrasi awal zat karena hanya sebagian kecil yang terurai. Kita menggunakan <strong>pendekatan ionisasi kecil</strong> (asumsi [HA] pada kesetimbangan ≈ konsentrasi awal M):
              </p>

              <div className="grid-two-col mt-3">
                <div className="formula-highlight-box">
                  <div className="formula-title">Asam Lemah (Pendekatan):</div>
                  <div className="formula-display">[H⁺] ≈ √(Ka × M) &nbsp;atau&nbsp; [H⁺] = α × M</div>
                  <div className="formula-caption">
                    Catatan: Pendekatan ini valid jika nilai derajat ionisasi α &lt; 5% (atau konsentrasi M / Ka &gt; 400).
                  </div>
                </div>

                <div className="formula-highlight-box">
                  <div className="formula-title">Basa Lemah (Pendekatan):</div>
                  <div className="formula-display">[OH⁻] ≈ √(Kb × M) &nbsp;atau&nbsp; [OH⁻] = α × M</div>
                  <div className="formula-caption">
                    pOH = −log[OH⁻] kemudian pH = 14 − pOH.
                  </div>
                </div>
              </div>

              {/* Contoh Soal Asam Lemah */}
              <div className="example-solution-box mt-3">
                <span className="example-badge">Contoh Soal Asam Lemah</span>
                <h4>Hitung pH Larutan CH₃COOH 0,1 M (Ka = 10⁻⁵)</h4>
                <div className="solution-steps">
                  <div className="step-row">
                    <span className="step-label">Langkah 1:</span>
                    <p>Hitung konsentrasi ion hidrogen: [H⁺] = √(Ka × M) = √(10⁻⁵ × 0,1) = √(10⁻⁶) = 10⁻³ M.</p>
                  </div>
                  <div className="step-row">
                    <span className="step-label">Langkah 2:</span>
                    <p>Uji validitas asumsi: α = [H⁺] / M = 10⁻³ / 0,1 = 0,01 = 1% (&lt; 5%, asumsi terpenuhi sempurna).</p>
                  </div>
                  <div className="step-row">
                    <span className="step-label">Langkah 3:</span>
                    <p>Hitung pH: pH = −log(10⁻³) = <strong>3,0</strong>.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 7: HUBUNGAN KEKUATAN ASAM BASA DENGAN DAYA HANTAR LISTRIK
              ================================================================== */}
          <section id="materi-7" className="content-card-section" aria-labelledby="h-materi-7">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 07</span>
              <span className="sec-subbadge">Sifat Elektrolit</span>
            </div>
            <h2 id="h-materi-7" className="section-heading">Hubungan Kekuatan Asam Basa dengan Daya Hantar Listrik</h2>

            <div className="content-prose">
              <p>
                Daya hantar listrik suatu larutan bergantung pada <strong>jumlah ion bebas per satuan volume</strong> yang dapat bergerak membawa muatan listrik di antara dua elektroda:
              </p>

              <div className="grid-three-col mt-3">
                <div className="conductivity-card strong">
                  <div className="cond-icon">💡✨</div>
                  <h4>Elektrolit Kuat</h4>
                  <p>Asam kuat &amp; basa kuat (misal HCl, NaOH). Terionisasi sempurna menghasilkan banyak ion bebas. <strong>Lampu menyala sangat terang</strong> dan terbentuk banyak gelembung gas di elektroda.</p>
                </div>

                <div className="conductivity-card weak">
                  <div className="cond-icon">💡</div>
                  <h4>Elektrolit Lemah</h4>
                  <p>Asam lemah &amp; basa lemah (misal CH₃COOH, NH₃). Hanya terionisasi sedikit sehingga ion pembawa muatan sedikit. <strong>Lampu menyala redup</strong> atau hanya menghasilkan sedikit gelembung.</p>
                </div>

                <div className="conductivity-card none">
                  <div className="cond-icon">🔌❌</div>
                  <h4>Nonelektrolit</h4>
                  <p>Zat yang tidak membentuk ion sama sekali dalam air (misal larutan gula C₁₂H₂₂O₁₁, urea). <strong>Lampu tidak menyala</strong> dan tidak ada gelembung gas.</p>
                </div>
              </div>

              {/* Uji Virtual Daya Hantar Listrik */}
              <div className="interactive-widget-box mt-4">
                <div className="widget-header">
                  <span className="widget-icon" aria-hidden="true">⚡</span>
                  <div>
                    <h4>Simulasi Uji Daya Hantar Listrik Larutan</h4>
                    <p>Pilih sampel larutan untuk mengamati nyala lampu dan intensitas gelembung pada elektroda:</p>
                  </div>
                </div>

                <div className="circuit-selector-row">
                  <button
                    type="button"
                    className={`btn-circuit-choice ${ujiElektrolitZat === 'hcl' ? 'active' : ''}`}
                    onClick={() => setUjiElektrolitZat('hcl')}
                  >
                    Larutan HCl 0,1 M (Asam Kuat)
                  </button>
                  <button
                    type="button"
                    className={`btn-circuit-choice ${ujiElektrolitZat === 'ch3cooh' ? 'active' : ''}`}
                    onClick={() => setUjiElektrolitZat('ch3cooh')}
                  >
                    Larutan CH₃COOH 0,1 M (Asam Lemah)
                  </button>
                  <button
                    type="button"
                    className={`btn-circuit-choice ${ujiElektrolitZat === 'air' ? 'active' : ''}`}
                    onClick={() => setUjiElektrolitZat('air')}
                  >
                    Air Murni / Akuades
                  </button>
                </div>

                <div className="circuit-display-stage">
                  <div className="circuit-visual-box">
                    <div className={`lightbulb-graphic ${ujiElektrolitZat === 'hcl' ? 'lamp-bright' : ujiElektrolitZat === 'ch3cooh' ? 'lamp-dim' : 'lamp-off'}`}>
                      💡
                    </div>
                    <div className="electrodes-beaker">
                      <div className="electrode left"></div>
                      <div className="electrode right"></div>
                      <div className="beaker-liquid-fill">
                        {ujiElektrolitZat === 'hcl' && <span className="bubble-anim banyak">Gelembung Gas Melimpah</span>}
                        {ujiElektrolitZat === 'ch3cooh' && <span className="bubble-anim sedikit">Sedikit Gelembung Gas</span>}
                        {ujiElektrolitZat === 'air' && <span className="bubble-anim none">Tidak Ada Gelembung</span>}
                      </div>
                    </div>
                  </div>

                  <div className="circuit-info-box">
                    {ujiElektrolitZat === 'hcl' && (
                      <div className="info-detail-lamp">
                        <strong className="text-cyan">Lampu Menyala Sangat Terang (Elektrolit Kuat)</strong>
                        <p>HCl 0,1 M terionisasi 100% menghasilkan [H⁺] = 0,1 M dan [Cl⁻] = 0,1 M. Kerapatan ion bebas tinggi memfasilitasi arus listrik optimal.</p>
                      </div>
                    )}
                    {ujiElektrolitZat === 'ch3cooh' && (
                      <div className="info-detail-lamp">
                        <strong className="text-amber">Lampu Menyala Redup (Elektrolit Lemah)</strong>
                        <p>CH₃COOH 0,1 M hanya terionisasi ~1,3%, menghasilkan [H⁺] ≈ 0,0013 M. Partikel pembawa muatan sedikit sehingga hambatan larutan lebih besar.</p>
                      </div>
                    )}
                    {ujiElektrolitZat === 'air' && (
                      <div className="info-detail-lamp">
                        <strong className="text-muted">Lampu Mati (Nonelektrolit / Konduktor Sangat Buruk)</strong>
                        <p>Konsentrasi ion pada air murni hanya 10⁻⁷ M, terlalu kecil untuk dapat menyalakan lampu penguji standar.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              RANGKUMAN MODUL 02 (Diktum C.3)
              ================================================================== */}
          <section id="rangkuman" className="content-card-section" aria-labelledby="h-rangkuman">
            <div className="section-badge-row">
              <span className="sec-badge">RANGKUMAN</span>
              <span className="sec-subbadge">Intisari Materi Modul 02</span>
            </div>
            <h2 id="h-rangkuman" className="section-heading">Rangkuman Materi Pembelajaran</h2>

            <div className="summary-bullets-box">
              <ul>
                <li>
                  <strong>Kekuatan Asam &amp; Basa:</strong> Ditentukan oleh derajat ionisasinya dalam air, bukan oleh kepekatan konsentrasi larutan.
                </li>
                <li>
                  <strong>Asam &amp; Basa Kuat:</strong> Mengalami ionisasi sempurna (α ≈ 1) menghasilkan ion dalam jumlah maksimal tanpa molekul sisa.
                </li>
                <li>
                  <strong>Asam &amp; Basa Lemah:</strong> Mengalami ionisasi sebagian (0 &lt; α &lt; 1) dan berada dalam kesetimbangan dinamis dengan tetapan Ka atau Kb.
                </li>
                <li>
                  <strong>Tetapan Ka &amp; Kb:</strong> Ukuran kuantitatif kekuatan asam/basa. Semakin besar Ka atau Kb, semakin kuat asam atau basa tersebut.
                </li>
                <li>
                  <strong>Skala pH:</strong> Parameter logaritmik derajat keasaman; pH = −log [H⁺], pOH = −log [OH⁻], dan pH + pOH = 14 pada suhu 25 °C.
                </li>
                <li>
                  <strong>Perhitungan pH:</strong> Asam kuat menggunakan [H⁺] = a × M; asam lemah menggunakan pendekatan [H⁺] ≈ √(Ka × M) jika asumsi α &lt; 5% terpenuhi.
                </li>
                <li>
                  <strong>Daya Hantar Listrik:</strong> Larutan asam kuat dan basa kuat merupakan elektrolit kuat (lampu terang), sedangkan asam lemah dan basa lemah adalah elektrolit lemah (lampu redup).
                </li>
              </ul>
            </div>
          </section>

          {/* ==================================================================
              PINTASAN & JEMBATAN SIMULASI LAB VIRTUAL MODUL 02 (Diktum D)
              ================================================================== */}
          <section id="lab-portal" className="content-card-section lab-bridge-card" aria-labelledby="h-lab-portal">
            <div className="section-badge-row">
              <span className="sec-badge">PRAKTIKUM VIRTUAL</span>
              <span className="sec-subbadge">PhET Acid-Base Solutions</span>
            </div>

            <div className="lab-bridge-content">
              <div className="lab-bridge-icon" aria-hidden="true">🔬</div>
              <div className="lab-bridge-text">
                <h2 id="h-lab-portal" className="lab-bridge-title">
                  Simulasi Lab Virtual: Kekuatan Asam Basa
                </h2>
                <p className="lab-bridge-desc">
                  Setelah mempelajari materi kekuatan asam basa di atas, silakan lanjutkan ke <strong>Simulasi Laboratorium Virtual (Halaman Selanjutnya)</strong>. Anda akan membandingkan jumlah partikel ion pada HCl vs CH₃COOH, menguji basa kuat vs lemah pada simulasi PhET Acid-Base Solutions, serta menyelesaikan <strong>Uji Pemahaman (5 Soal)</strong> yang disediakan tepat setelah kegiatan simulasi virtual lab.
                </p>

                <div className="lab-bridge-actions" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  {isMateriTuntas ? (
                    <button
                      type="button"
                      className="btn btn-hero-primary btn-launch-lab-blue"
                      onClick={handleLanjutKeSimulasi}
                    >
                      <span aria-hidden="true">🚀</span> Lanjut ke Tahap 2: Mengerjakan Simulasi →
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ background: '#22c55e', color: '#fff', borderColor: '#22c55e', fontWeight: 600 }}
                        onClick={handleTandaiSelesai}
                      >
                        <span aria-hidden="true">✓</span> Tandai Materi Selesai Dibaca
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled
                        style={{ opacity: 0.6, cursor: 'not-allowed' }}
                        title="Selesaikan membaca materi untuk membuka tombol simulasi"
                      >
                        <span>🔒 Tahap 2 Simulasi Terkunci ({progressPercentage}% dibaca)</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => scrollToSection('referensi')}
                  >
                    <span aria-hidden="true">📚</span> Daftar Pustaka ↓
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              REFERENSI & DAFTAR PUSTAKA RESMI
              ================================================================== */}
          <section id="referensi" className="content-card-section" aria-labelledby="h-ref">
            <h3 id="h-ref" className="block-title">Daftar Pustaka &amp; Rujukan Resmi</h3>
            <ol className="referensi-list">
              {referensiModul02.map((ref, idx) => (
                <li key={idx} className="referensi-item">
                  <p>
                    <strong>{ref.penulis}</strong> ({ref.tahun}). <em>{ref.judul}</em>. {ref.institusi}.{' '}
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
          </section>
        </main>
      </div>
    </div>
  );
}
