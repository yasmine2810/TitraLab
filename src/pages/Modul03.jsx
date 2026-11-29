import React, { useState, useEffect } from 'react';
import {
  modul03Meta,
  capaianPembelajaranModul03,
  tujuanPembelajaranModul03,
  alatBahanTitrasi,
  tabelIndikatorTitrasi,
  referensiModul03
} from '../data/modul03Data';
import { markModuleCompleted } from '../utils/storage';

/**
 * Halaman Materi Lengkap Modul 03: Titrasi Asam Basa
 * Kimia SMA/MA Kelas XI (Fase F)
 */
export default function Modul03({ 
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

  // State Alat Interaktif (Materi 2)
  const [selectedAlatId, setSelectedAlatId] = useState('buret');

  // State Kalkulator Titrasi (Materi 4)
  const [calcVa, setCalcVa] = useState(25.0);
  const [calcVb, setCalcVb] = useState(20.0);
  const [calcMb, setCalcMb] = useState(0.1);
  const [calcValA, setCalcValA] = useState(1);
  const [calcValB, setCalcValB] = useState(1);

  // State Simulator Kurva Titrasi (Materi 7)
  const [titrationCurveType, setTitrationCurveType] = useState('ak-bk'); // 'ak-bk' | 'al-bk' | 'bl-ak'
  const [simVolumeNaOH, setSimVolumeNaOH] = useState(20.0);

  // Tracking Progress
  const sectionKeys = ['materi-1', 'materi-2', 'materi-3', 'materi-4', 'materi-5', 'materi-6', 'materi-7', 'rangkuman', 'lab-portal', 'referensi'];
  const completedCount = Object.values(completedSections).filter(Boolean).length;
  const progressPercentage = Math.round((completedCount / sectionKeys.length) * 100);

  // State penyelesaian materi bertahap (Sequential Learning)
  const [isMateriMarkedDone, setIsMateriMarkedDone] = useState(
    () => Boolean(sequentialProgress?.stages?.[3]?.materi)
  );
  
  const isMateriTuntas = isMateriMarkedDone || progressPercentage >= 75 || Boolean(sequentialProgress?.stages?.[3]?.materi);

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
      onCompleteStage(3, 'materi');
    }
  };

  const handleLanjutKeSimulasi = () => {
    if (!isMateriTuntas) {
      alert('Selesaikan membaca materi modul terlebih dahulu atau tekan tombol "Tandai Materi Selesai Dibaca".');
      return;
    }
    if (onCompleteStage) {
      onCompleteStage(3, 'materi');
    }
    if (onNavigate) {
      onNavigate('virtual-lab-3');
    } else {
      window.location.hash = '#virtual-lab-3';
    }
  };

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

  // Kalkulasi Molaritas Analit Real-Time
  const hitungMolaritasAnalit = () => {
    const va = parseFloat(calcVa);
    const vb = parseFloat(calcVb);
    const mb = parseFloat(calcMb);
    const a = parseFloat(calcValA);
    const b = parseFloat(calcValB);
    if (!va || va <= 0 || !vb || vb < 0 || !mb || mb <= 0) return '0,00';
    const ma = (mb * vb * b) / (va * a);
    return ma.toFixed(3);
  };

  // Kalkulator pH Kurva Titrasi Real-Time (HCl 0,08 M 25 mL + NaOH 0,10 M)
  const getSimulasiKurvaDetail = (vol) => {
    const v = parseFloat(vol);
    const molH = 25.0 * 0.08; // 2,0 mmol
    const molOH = v * 0.10; // mmol

    let currentPh = 7.0;
    let statusText = '';
    let colorHex = 'rgba(255, 255, 255, 0.2)'; // Indikator PP bening

    if (v < 20.0) {
      // Sebelum TE: Asam berlebih
      const sisaMolH = molH - molOH;
      const volTotal = 25.0 + v;
      const hConc = sisaMolH / volTotal;
      currentPh = Math.max(1.1, -Math.log10(hConc));
      statusText = 'Sebelum Titik Ekuivalen (Larutan Asam, Kelebihan H⁺)';
      colorHex = 'rgba(255, 255, 255, 0.2)'; // Tidak berwarna
    } else if (v === 20.0) {
      // Tepat Titik Ekuivalen Stoikiometri
      currentPh = 7.0;
      statusText = 'Tepat Titik Ekuivalen (Mol H⁺ = Mol OH⁻, Garam NaCl Netral)';
      colorHex = 'rgba(244, 63, 94, 0.45)'; // Merah muda seulas mulai terlihat
    } else {
      // Setelah TE: Basa berlebih
      const sisaMolOH = molOH - molH;
      const volTotal = 25.0 + v;
      const ohConc = sisaMolOH / volTotal;
      const pOH = -Math.log10(ohConc);
      currentPh = Math.min(13.0, 14.0 - pOH);
      statusText = 'Setelah Titik Ekuivalen (Kelebihan Basa Kuat OH⁻)';
      colorHex = '#f43f5e'; // Merah muda terang pekat
    }

    return {
      ph: currentPh.toFixed(2),
      status: statusText,
      warnaPP: colorHex
    };
  };

  const activeAlat = alatBahanTitrasi.find(a => a.id === selectedAlatId) || alatBahanTitrasi[0];
  const isCompleted = completedModules.includes(3) || completedModules.includes('modul-3');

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
              <span className="badge-tag-number">MODUL 03</span>
              <span className="badge-tag-category">{modul03Meta.kategori}</span>
              <span className="badge-tag-duration">⏱️ {modul03Meta.durasi}</span>
              <span className="badge-tag-difficulty">🎯 {modul03Meta.tingkat}</span>
            </div>
          </div>

          <div className="modul-headline-area">
            <h1 className="modul-main-title">
              Titrasi Asam Basa: <span className="text-cyan-glow">Analisis Volumetri</span>
            </h1>
            <p className="modul-lead-text">
              Pelajari prinsip analisis kuantitatif volumetri, pengenalan alat laboratorium, mekanisme reaksi netralisasi, perhitungan konsentrasi analit, penentuan titik akhir dan titik ekuivalen, pemilihan indikator, serta interpretasi kurva titrasi.
            </p>
          </div>

          {/* Progress Bar Dinamis */}
          <div className="modul-progress-box">
            <div className="progress-label-row">
              <span className="progress-title">Progres Membaca Materi Modul 03</span>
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
              Alur Pembelajaran Bertahap • Modul 03: Titrasi Asam Basa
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
              title={isMateriTuntas ? 'Klik untuk menuju simulasi titrasi laboratorium' : 'Selesaikan membaca materi terlebih dahulu'}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: isMateriTuntas ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.1)', color: isMateriTuntas ? 'var(--color-primary, #38bdf8)' : 'var(--color-text-muted, #94a3b8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                {isMateriTuntas ? '▶' : '🔒'}
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 2: Simulasi Titrasi</strong>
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
              "{capaianPembelajaranModul03}"
            </p>
            <div className="cp-relevance-note">
              <strong>Keterkaitan Materi Modul 03:</strong>
              <ul>
                <li>Menganalisis kesetimbangan kimia dan penerapannya pada reaksi penetralan asam dan basa.</li>
                <li>Menjelaskan daya hantar listrik dan perubahan konsentrasi ion selama proses titrasi volumetri.</li>
              </ul>
            </div>
          </div>

          <div className="tp-box">
            <h4>Tujuan Pembelajaran (TP) Modul 03:</h4>
            <ol className="tp-list">
              {tujuanPembelajaranModul03.map((tp, idx) => (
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
        <aside className="modul-toc-sidebar" aria-label="Daftar Isi Modul 03">
          <div className="toc-card">
            <div className="toc-header">
              <span className="toc-icon" aria-hidden="true">📖</span>
              <h2 className="toc-title">Daftar Materi Modul 03</h2>
            </div>

            <nav className="toc-list">
              {[
                { id: 'materi-1', num: '01', title: 'Konsep Dasar Titrasi' },
                { id: 'materi-2', num: '02', title: 'Alat & Bahan Titrasi' },
                { id: 'materi-3', num: '03', title: 'Prinsip Reaksi Netralisasi' },
                { id: 'materi-4', num: '04', title: 'Perhitungan Konsentrasi' },
                { id: 'materi-5', num: '05', title: 'Titik Ekuivalen & Titik Akhir' },
                { id: 'materi-6', num: '06', title: 'Indikator Asam Basa' },
                { id: 'materi-7', num: '07', title: 'Kurva Titrasi Asam Basa' },
                { id: 'rangkuman', num: '📌', title: 'Rangkuman Materi' },
                { id: 'lab-portal', num: '🔬', title: 'Praktikum Virtual Titrasi' },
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
              <span className="toc-shortcut-title">Lab Virtual Modul 03</span>
              <p className="toc-shortcut-desc">Simulasi digital buret &amp; erlenmeyer interaktif.</p>
              <button
                type="button"
                className="btn-toc-jump-lab"
                onClick={() => onNavigate && onNavigate('virtual-lab-3')}
              >
                🔬 Jalankan Lab Virtual →
              </button>
            </div>
          </div>
        </aside>

        {/* Kolom Kanan: 7 Bagian Materi Lengkap */}
        <main className="modul-content-flow">
          {/* ==================================================================
              MATERI 1: KONSEP DASAR TITRASI ASAM BASA
              ================================================================== */}
          <section id="materi-1" className="content-card-section" aria-labelledby="h-materi-1">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 01</span>
              <span className="sec-subbadge">Prinsip Analisis Volumetri</span>
            </div>
            <h2 id="h-materi-1" className="section-heading">Konsep Dasar Titrasi Asam Basa</h2>

            <div className="content-prose">
              <p>
                <strong>Titrasi asam basa</strong> adalah metode analisis kimia kuantitatif berbasis <strong>volumetri</strong> yang digunakan untuk menentukan konsentrasi suatu larutan asam atau basa yang belum diketahui (analit), dengan mereaksikannya secara bertahap bersama larutan yang telah diketahui konsentrasinya secara pasti (titran / larutan standar) hingga mencapai titik ekivalen stoikiometri.
              </p>

              <div className="grid-two-col mt-3">
                <div className="definition-box acid-strong">
                  <h4>🧪 Istilah Kunci Analisis Volumetri</h4>
                  <ul>
                    <li><strong>Titran (Penitrasi):</strong> Larutan standar di dalam buret yang konsentrasinya telah diketahui secara akurat.</li>
                    <li><strong>Analit (Titrat):</strong> Larutan di dalam labu erlenmeyer yang akan ditentukan konsentrasi atau kadarnya.</li>
                    <li><strong>Larutan Standar Primer:</strong> Larutan berkemurnian tinggi, stabil, dan tidak higroskopis (misal asam oksalat H₂C₂O₄·2H₂O).</li>
                    <li><strong>Larutan Standar Sekunder:</strong> Larutan yang konsentrasinya harus distandarisasi terlebih dahulu (misal NaOH).</li>
                  </ul>
                </div>

                <div className="definition-box acid-weak">
                  <h4>🥫 Penerapan Nyata: Analisis Asam Cuka</h4>
                  <p>
                    Dalam industri pangan dan laboratorium kendali mutu (QC), titrasi asam basa digunakan untuk mengukur persentase keasaman cuka makan komersial:
                  </p>
                  <div className="formula-display">
                    CH₃COOH(aq) + NaOH(aq) → CH₃COONa(aq) + H₂O(l)
                  </div>
                  <p className="mt-2 text-muted">
                    Dengan mengetahui volume NaOH 0,1 M yang dibutuhkan untuk menetralkan 10 mL sampel cuka encer, kadar asam asetat dapat dihitung dengan ketelitian tinggi.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 2: ALAT DAN BAHAN TITRASI ASAM BASA (Diktum E.2 Interaktif)
              ================================================================== */}
          <section id="materi-2" className="content-card-section" aria-labelledby="h-materi-2">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 02</span>
              <span className="sec-subbadge">Peralatan Laboratorium</span>
            </div>
            <h2 id="h-materi-2" className="section-heading">Alat dan Bahan Titrasi Asam Basa</h2>

            <div className="content-prose">
              <p>
                Pelajari 10 peralatan dan bahan esensial dalam titrasi volumetri. <strong>Klik salah satu alat di bawah</strong> untuk melihat visual, fungsi detail, dan cara penggunaannya:
              </p>

              {/* Grid Pemilihan Alat */}
              <div className="apparatus-selector-grid mt-3">
                {alatBahanTitrasi.map((alat) => (
                  <button
                    key={alat.id}
                    type="button"
                    className={`btn-apparatus-card ${selectedAlatId === alat.id ? 'active' : ''}`}
                    onClick={() => setSelectedAlatId(alat.id)}
                  >
                    <span className="app-icon">{alat.ikon}</span>
                    <strong className="app-name">{alat.nama}</strong>
                    <span className="app-cat">{alat.kategori}</span>
                  </button>
                ))}
              </div>

              {/* Detail Alat Terpilih */}
              <div className="apparatus-detail-box mt-4">
                <div className="app-detail-head">
                  <span className="app-detail-large-icon">{activeAlat.ikon}</span>
                  <div>
                    <span className="badge-pill tag-kuat">{activeAlat.kategori}</span>
                    <h3 className="app-detail-title">{activeAlat.nama}</h3>
                  </div>
                </div>
                <div className="app-detail-body mt-3">
                  <div className="detail-section">
                    <strong>Fungsi Utama:</strong>
                    <p>{activeAlat.fungsi}</p>
                  </div>
                  <div className="detail-section mt-2">
                    <strong>Teknik &amp; Prosedur Penggunaan yang Benar:</strong>
                    <p>{activeAlat.penggunaan}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 3: PRINSIP REAKSI NETRALISASI
              ================================================================== */}
          <section id="materi-3" className="content-card-section" aria-labelledby="h-materi-3">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 03</span>
              <span className="sec-subbadge">Stoikiometri Larutan</span>
            </div>
            <h2 id="h-materi-3" className="section-heading">Prinsip Reaksi Netralisasi</h2>

            <div className="content-prose">
              <p>
                Inti dari titrasi asam basa adalah <strong>reaksi netralisasi</strong>, yaitu penggabungan ion hidrogen (H⁺ / H₃O⁺) dari asam dengan ion hidroksida (OH⁻) dari basa untuk membentuk molekul air netral dan garam:
              </p>

              <div className="formula-highlight-box">
                <div className="formula-title">Persamaan Reaksi Molekuler dan Ion Bersih:</div>
                <div className="formula-display">HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)</div>
                <div className="formula-display">Persamaan Ion Bersih: H⁺(aq) + OH⁻(aq) → H₂O(l)</div>
              </div>

              <div className="concept-callout mt-3">
                <strong>⚠️ Mengapa Titik Ekuivalen Tidak Selalu Berada pada pH 7?</strong>
                <p>
                  Banyak peserta didik mengira reaksi netralisasi selalu menghasilkan pH tepat 7. Hal tersebut <strong>hanya berlaku pada titrasi asam kuat dengan basa kuat</strong> (menghasilkan garam netral yang tidak terhidrolisis). Pada kasus lain:
                </p>
                <ul>
                  <li><strong>Asam Lemah + Basa Kuat (CH₃COOH + NaOH):</strong> Menghasilkan garam basa CH₃COONa. Ion CH₃COO⁻ terhidrolisis parsial menghasilkan OH⁻, sehingga titik ekuivalen berada pada <strong>pH &gt; 7 (sekitar 8,8)</strong>.</li>
                  <li><strong>Basa Lemah + Asam Kuat (NH₃ + HCl):</strong> Menghasilkan garam asam NH₄Cl. Kation NH₄⁺ terhidrolisis melepaskan H⁺, sehingga titik ekuivalen berada pada <strong>pH &lt; 7 (sekitar 5,3)</strong>.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 4: PERHITUNGAN KONSENTRASI MELALUI TITRASI
              ================================================================== */}
          <section id="materi-4" className="content-card-section" aria-labelledby="h-materi-4">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 04</span>
              <span className="sec-subbadge">Kalkulasi Kuantitatif</span>
            </div>
            <h2 id="h-materi-4" className="section-heading">Perhitungan Konsentrasi Larutan melalui Titrasi</h2>

            <div className="content-prose">
              <p>
                Pada titik ekuivalen, jumlah mol ekivalen asam tepat habis bereaksi dengan mol ekivalen basa. Rumus umum titrasi asam basa:
              </p>

              <div className="formula-highlight-box">
                <div className="formula-title">Persamaan Umum Titrasi Volumetri:</div>
                <div className="formula-display">Ma × Va × a = Mb × Vb × b</div>
                <div className="formula-caption">
                  • <strong>Ma, Mb:</strong> Molaritas asam dan basa (M / mol·L⁻¹)<br />
                  • <strong>Va, Vb:</strong> Volume asam dan basa yang digunakan (mL atau L)<br />
                  • <strong>a, b:</strong> Valensi asam (jumlah H⁺) dan valensi basa (jumlah OH⁻)
                </div>
              </div>

              {/* Contoh Soal Perhitungan Langkah demi Langkah */}
              <div className="example-solution-box mt-3">
                <span className="example-badge">Contoh Soal Perhitungan Terstruktur</span>
                <h4>Penentuan Konsentrasi Larutan HCl</h4>
                <p className="example-question">
                  Sebanyak 25 mL larutan HCl dititrasi dengan larutan standar NaOH 0,1 M menggunakan indikator fenolftalein. Volume NaOH yang dibutuhkan hingga mencapai titik akhir titrasi adalah 20 mL. Berapakah konsentrasi HCl tersebut?
                </p>
                <div className="solution-steps">
                  <div className="step-row">
                    <span className="step-label">Langkah 1:</span>
                    <p>Tentukan valensi asam dan basa: HCl (a = 1), NaOH (b = 1).</p>
                  </div>
                  <div className="step-row">
                    <span className="step-label">Langkah 2:</span>
                    <p>Substitusikan nilai ke rumus: Ma × 25 mL × 1 = 0,1 M × 20 mL × 1.</p>
                  </div>
                  <div className="step-row">
                    <span className="step-label">Langkah 3:</span>
                    <p>Selesaikan persamaan: Ma × 25 = 2,0 → Ma = 2,0 / 25 = <strong>0,08 M</strong>.</p>
                  </div>
                </div>
              </div>

              {/* Kalkulator Interaktif Titrasi */}
              <div className="interactive-widget-box mt-4">
                <div className="widget-header">
                  <span className="widget-icon" aria-hidden="true">🧮</span>
                  <div>
                    <h4>Kalkulator Titrasi Asam Basa Interaktif</h4>
                    <p>Masukkan data volume dan konsentrasi titran untuk menghitung molaritas larutan analit:</p>
                  </div>
                </div>

                <div className="calc-inputs-grid">
                  <div className="calc-input-group">
                    <label htmlFor="va-input">Volume Asam Va (mL):</label>
                    <input
                      id="va-input"
                      type="number"
                      step="1"
                      min="1"
                      value={calcVa}
                      onChange={(e) => setCalcVa(e.target.value)}
                      className="calc-input"
                    />
                  </div>
                  <div className="calc-input-group">
                    <label htmlFor="vb-input">Volume Basa Vb (mL):</label>
                    <input
                      id="vb-input"
                      type="number"
                      step="0.5"
                      min="0"
                      value={calcVb}
                      onChange={(e) => setCalcVb(e.target.value)}
                      className="calc-input"
                    />
                  </div>
                  <div className="calc-input-group">
                    <label htmlFor="mb-input">Molaritas Basa Mb (M):</label>
                    <input
                      id="mb-input"
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={calcMb}
                      onChange={(e) => setCalcMb(e.target.value)}
                      className="calc-input"
                    />
                  </div>
                </div>

                <div className="calc-result-badge mt-3">
                  <span>Hasil Molaritas Analit Asam (Ma): <strong className="text-cyan">{hitungMolaritasAnalit()} M</strong></span>
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 5: TITIK EKUIVALEN DAN TITIK AKHIR TITRASI
              ================================================================== */}
          <section id="materi-5" className="content-card-section" aria-labelledby="h-materi-5">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 05</span>
              <span className="sec-subbadge">Prinsip Pengamatan</span>
            </div>
            <h2 id="h-materi-5" className="section-heading">Titik Ekuivalen dan Titik Akhir Titrasi</h2>

            <div className="content-prose">
              <p>
                Dalam titrasi volumetri, sangat penting untuk membedakan antara kondisi stoikiometri teoritis dengan pengamatan visual di laboratorium:
              </p>

              <div className="grid-two-col mt-3">
                <div className="definition-box acid-strong">
                  <h4>🎯 Titik Ekuivalen (TE) — Titik Teoritis</h4>
                  <p>
                    Kondisi teoritis saat jumlah mol ion H⁺ dari asam <strong>tepat ekuivalen secara stoikiometri</strong> dengan jumlah mol ion OH⁻ dari basa. Tidak dapat dilihat dengan mata telanjang tanpa alat sensor pH atau bantuan indikator.
                  </p>
                  <span className="text-cyan">Rumus: mol H⁺ = mol OH⁻</span>
                </div>

                <div className="definition-box acid-weak">
                  <h4>🌸 Titik Akhir Titrasi (TAT) — Titik Visual</h4>
                  <p>
                    Keadaan eksperimental saat <strong>indikator asam-basa mengalami perubahan warna permanen</strong> (bertahan minimal 30 detik saat labu digoyang), yang menandakan bahwa penambahan titran dari buret harus segera dihentikan.
                  </p>
                  <span className="text-pink">PP: Tidak Berwarna → Merah Muda Seulas</span>
                </div>
              </div>

              <p className="mt-3">
                <strong>Ketepatan Analisis:</strong> Pemilihan indikator yang tepat memastikan bahwa <strong>Titik Akhir Titrasi sedekat mungkin dengan Titik Ekuivalen</strong> sehingga galat titrasi dapat diminimalkan sekecil mungkin.
              </p>
            </div>
          </section>

          {/* ==================================================================
              MATERI 6: INDIKATOR ASAM BASA
              ================================================================== */}
          <section id="materi-6" className="content-card-section" aria-labelledby="h-materi-6">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 06</span>
              <span className="sec-subbadge">Pemilihan Indikator</span>
            </div>
            <h2 id="h-materi-6" className="section-heading">Indikator Asam Basa dalam Titrasi</h2>

            <div className="content-prose">
              <p>
                Indikator asam basa adalah asam lemah organik (HIn) yang memiliki warna berbeda dalam bentuk molekul asam (HIn) dan ion basanya (In⁻). Indikator yang dipilih harus memiliki <strong>rentang trayek pH yang memotong daerah lonjakan pH kurva titrasi</strong> di sekitar titik ekuivalen:
              </p>

              <div className="table-responsive mt-3">
                <table className="modul-table">
                  <thead>
                    <tr>
                      <th>Nama Indikator</th>
                      <th>Trayek Perubahan pH</th>
                      <th>Perubahan Warna</th>
                      <th>Kesesuaian Penggunaan Titrasi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tabelIndikatorTitrasi.map((ind, idx) => (
                      <tr key={idx}>
                        <td><strong>{ind.nama}</strong></td>
                        <td><code>{ind.trayek}</code></td>
                        <td>
                          <span className="indicator-color-chip" style={{ backgroundColor: ind.warnaBasa }}></span>
                          <strong>{ind.perubahan}</strong>
                        </td>
                        <td>{ind.cocokUntuk}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ==================================================================
              MATERI 7: KURVA TITRASI ASAM BASA (Diktum E.7 Interaktif)
              ================================================================== */}
          <section id="materi-7" className="content-card-section" aria-labelledby="h-materi-7">
            <div className="section-badge-row">
              <span className="sec-badge">MATERI 07</span>
              <span className="sec-subbadge">Grafik Interaktif</span>
            </div>
            <h2 id="h-materi-7" className="section-heading">Kurva Titrasi Asam Basa</h2>

            <div className="content-prose">
              <p>
                <strong>Kurva titrasi</strong> adalah grafik yang menggambarkan perubahan nilai pH larutan (sumbu Y) terhadap volume larutan standar yang ditambahkan dari buret (sumbu X). Karakteristik kurva memperlihatkan:
              </p>
              <ul>
                <li><strong>Daerah Awal:</strong> Perubahan pH relatif landai saat titran mulai ditambahkan.</li>
                <li><strong>Daerah Lonjakan pH:</strong> Perubahan pH terjadi sangat curam/tajam di sekitar titik ekuivalen hanya dengan penambahan satu atau dua tetes titran.</li>
                <li><strong>Daerah Pasca Ekuivalen:</strong> Perubahan pH kembali melandai karena larutan didominasi oleh kelebihan titran.</li>
              </ul>

              {/* Simulator Grafik Kurva Titrasi Interaktif */}
              <div className="interactive-widget-box mt-4">
                <div className="widget-header">
                  <span className="widget-icon" aria-hidden="true">📈</span>
                  <div>
                    <h4>Simulator Dinamis Kurva Titrasi: HCl 25 mL vs NaOH 0,1 M</h4>
                    <p>Geser volume NaOH yang ditambahkan untuk mengamati titik plot kurva dan warna indikator fenolftalein:</p>
                  </div>
                </div>

                <div className="titration-sim-panel">
                  <div className="slider-header-row">
                    <label htmlFor="titran-vol">Volume NaOH Ditambahkan: <strong className="text-cyan">{parseFloat(simVolumeNaOH).toFixed(1)} mL</strong></label>
                    <span className="badge-pill tag-kuat">Titik Ekuivalen = 20,0 mL</span>
                  </div>

                  <input
                    id="titran-vol"
                    type="range"
                    min="0"
                    max="40"
                    step="0.5"
                    value={simVolumeNaOH}
                    onChange={(e) => setSimVolumeNaOH(e.target.value)}
                    className="ph-interactive-range"
                  />

                  <div className="ph-spectrum-ticks">
                    <span>0 mL (Awal)</span>
                    <span>20 mL (Titik Ekuivalen)</span>
                    <span>40 mL (Kelebihan Basa)</span>
                  </div>

                  {(() => {
                    const detail = getSimulasiKurvaDetail(simVolumeNaOH);
                    return (
                      <div className="curve-realtime-card mt-3">
                        <div className="curve-readout-row">
                          <div className="readout-box">
                            <span className="r-label">Nilai pH Terukur:</span>
                            <span className="r-val text-cyan">{detail.ph}</span>
                          </div>
                          <div className="readout-box">
                            <span className="r-label">Warna Larutan (PP):</span>
                            <div className="color-preview-chip-row">
                              <span className="color-chip-round" style={{ backgroundColor: detail.warnaPP }}></span>
                              <span>{parseFloat(simVolumeNaOH) >= 20.0 ? 'Merah Muda (Titik Akhir)' : 'Tidak Berwarna'}</span>
                            </div>
                          </div>
                        </div>
                        <p className="curve-status-msg mt-2">{detail.status}</p>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================================
              RANGKUMAN MODUL 03 (Diktum E.3)
              ================================================================== */}
          <section id="rangkuman" className="content-card-section" aria-labelledby="h-rangkuman">
            <div className="section-badge-row">
              <span className="sec-badge">RANGKUMAN</span>
              <span className="sec-subbadge">Intisari Materi Modul 03</span>
            </div>
            <h2 id="h-rangkuman" className="section-heading">Rangkuman Materi Pembelajaran</h2>

            <div className="summary-bullets-box">
              <ul>
                <li>
                  <strong>Titrasi Asam Basa:</strong> Metode analisis volumetri kuantitatif untuk menentukan konsentrasi larutan analit menggunakan larutan standar yang telah diketahui konsentrasinya secara akurat.
                </li>
                <li>
                  <strong>Peralatan Presisi:</strong> Buret (mengeluarkan dan mengukur volume titran), labu erlenmeyer (wadah reaksi), dan pipet volumetrik (mengambil sampel analit terukur presisi).
                </li>
                <li>
                  <strong>Reaksi Netralisasi:</strong> Reaksi penggabungan ion H⁺ dan OH⁻ membentuk air netral (H₂O) dan garam.
                </li>
                <li>
                  <strong>Rumus Titrasi:</strong> Ma × Va × a = Mb × Vb × b, di mana perkalian molaritas, volume, dan valensi kedua zat seimbang pada titik ekuivalen.
                </li>
                <li>
                  <strong>Titik Ekuivalen vs Titik Akhir:</strong> Titik ekuivalen adalah kesetaraan stoikiometri teoritis, sedangkan titik akhir titrasi adalah kondisi saat indikator berubah warna permanen secara visual di lab.
                </li>
                <li>
                  <strong>Indikator Titrasi:</strong> Dipilih dengan trayek pH yang berimpit dengan lonjakan kurva titrasi di sekitar titik ekuivalen (fenolftalein sangat ideal untuk titrasi asam kuat-basa kuat).
                </li>
                <li>
                  <strong>Kurva Titrasi:</strong> Menunjukkan kurva sigmoid khas dengan lonjakan pH tajam di sekitar titik ekuivalen.
                </li>
              </ul>
            </div>
          </section>

          {/* ==================================================================
              PINTASAN & JEMBATAN SIMULASI LAB VIRTUAL MODUL 03 (Diktum F)
              ================================================================== */}
          <section id="lab-portal" className="content-card-section lab-bridge-card" aria-labelledby="h-lab-portal">
            <div className="section-badge-row">
              <span className="sec-badge">PRAKTIKUM VIRTUAL</span>
              <span className="sec-subbadge">Simulasi Interaktif Titrasi Asam Basa</span>
            </div>

            <div className="lab-bridge-content">
              <div className="lab-bridge-icon" aria-hidden="true">⚗️</div>
              <div className="lab-bridge-text">
                <h2 id="h-lab-portal" className="lab-bridge-title">
                  Praktikum Virtual: Titrasi Asam Basa
                </h2>
                <p className="lab-bridge-desc">
                  Setelah mempelajari materi stoikiometri titrasi di atas, silakan lanjutkan ke <strong>Praktikum Virtual Titrasi Asam Basa (Halaman Selanjutnya)</strong>. Anda akan mengoperasikan buret digital, meneteskan titran NaOH, mengamati perubahan warna titik akhir titrasi, memplot kurva titrasi, menghitung konsentrasi analit HCl, dan menyelesaikan <strong>Uji Pemahaman (5 Soal)</strong> yang disediakan tepat setelah kegiatan simulasi virtual lab.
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
              REFERENSI & DAFTAR PUSTAKA RESMI (Diktum H)
              ================================================================== */}
          <section id="referensi" className="content-card-section" aria-labelledby="h-ref">
            <h3 id="h-ref" className="block-title">Daftar Pustaka &amp; Rujukan Resmi</h3>
            <ol className="referensi-list">
              {referensiModul03.map((ref, idx) => (
                <li key={idx} className="referensi-item">
                  <p>
                    <strong>{ref.penulis}</strong> ({ref.tahun}). <em>{ref.judul}</em>. {ref.jurnal || ref.institusi}.{' '}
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
