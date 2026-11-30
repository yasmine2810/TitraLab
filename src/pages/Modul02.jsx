import React, { useState, useEffect } from 'react';
import {
  modul02Meta,
  capaianPembelajaranModul02,
  tujuanPembelajaranModul02,
  tabelKaKbData,
  referensiModul02
} from '../data/modul02Data';
import { saveLocalModuleActivities, getLocalModuleActivities } from '../utils/storage';
import { saveModuleActivitiesToFirestore, getModuleActivitiesFromFirestore } from '../firebase';

/**
 * Halaman Materi Lengkap Modul 02: Kekuatan Asam Basa dan Perhitungan pH
 * Kimia SMA/MA Kelas XI (Fase F)
 */
export default function Modul02({ 
  onNavigate, 
  completedModules = [], 
  onModuleCompleted,
  currentUser,
  sequentialProgress,
  onCompleteStage 
}) {
  const activeUid = currentUser?.uid || 'guest';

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

  // State Aktivitas 01: Visualisasi Molekuler (Materi 01/02)
  const [activeMoleculeTab, setActiveMoleculeTab] = useState('hcl'); // 'hcl' | 'ch3cooh' | 'naoh' | 'nh3'
  const [act1Answer, setAct1Answer] = useState(null);
  const [act1Feedback, setAct1Feedback] = useState(null);

  // State Aktivitas 02: Kalkulator & Uji Derajat Ionisasi (Materi 02)
  const [calcMolAwal, setCalcMolAwal] = useState(0.2);
  const [calcMolTerion, setCalcMolTerion] = useState(0.02);
  const [act2Answer, setAct2Answer] = useState(null);
  const [act2Feedback, setAct2Feedback] = useState(null);

  // State Aktivitas 03: Visualisasi Skala pH & Latihan Kw (Materi 04)
  const [sliderPh, setSliderPh] = useState(3.0);
  const [act3Answer, setAct3Answer] = useState(null);
  const [act3Feedback, setAct3Feedback] = useState(null);

  // State Aktivitas 04: Simulasi Daya Hantar Listrik (Materi 07)
  const [ujiElektrolitZat, setUjiElektrolitZat] = useState('hcl');
  const [act4Answer, setAct4Answer] = useState(null);
  const [act4Feedback, setAct4Feedback] = useState(null);

  // 1. Pulihkan data aktivitas terisolasi per-UID siswa saat komponen dimount atau user berganti
  useEffect(() => {
    const applyActivities = (d) => {
      if (!d) return;
      if (d.activeMoleculeTab) setActiveMoleculeTab(d.activeMoleculeTab);
      if (d.act1Answer !== undefined) setAct1Answer(d.act1Answer);
      if (d.act1Feedback !== undefined) setAct1Feedback(d.act1Feedback);
      if (typeof d.calcMolAwal === 'number') setCalcMolAwal(d.calcMolAwal);
      if (typeof d.calcMolTerion === 'number') setCalcMolTerion(d.calcMolTerion);
      if (d.act2Answer !== undefined) setAct2Answer(d.act2Answer);
      if (d.act2Feedback !== undefined) setAct2Feedback(d.act2Feedback);
      if (typeof d.sliderPh === 'number' || typeof d.sliderPh === 'string') setSliderPh(d.sliderPh);
      if (d.act3Answer !== undefined) setAct3Answer(d.act3Answer);
      if (d.act3Feedback !== undefined) setAct3Feedback(d.act3Feedback);
      if (d.ujiElektrolitZat) setUjiElektrolitZat(d.ujiElektrolitZat);
      if (d.act4Answer !== undefined) setAct4Answer(d.act4Answer);
      if (d.act4Feedback !== undefined) setAct4Feedback(d.act4Feedback);
    };

    // Reset ke kondisi awal bersih
    setActiveMoleculeTab('hcl');
    setAct1Answer(null);
    setAct1Feedback(null);
    setCalcMolAwal(0.2);
    setCalcMolTerion(0.02);
    setAct2Answer(null);
    setAct2Feedback(null);
    setSliderPh(3.0);
    setAct3Answer(null);
    setAct3Feedback(null);
    setUjiElektrolitZat('hcl');
    setAct4Answer(null);
    setAct4Feedback(null);

    // Cek cache lokal per-UID
    const localData = getLocalModuleActivities(activeUid, 2);
    if (localData) {
      applyActivities(localData);
    }

    // Sinkronkan data remote dari Firestore jika tersedia
    if (activeUid && activeUid !== 'guest') {
      getModuleActivitiesFromFirestore(activeUid, 2).then((remoteData) => {
        if (remoteData) {
          applyActivities(remoteData);
          saveLocalModuleActivities(activeUid, 2, remoteData);
        }
      });
    }
  }, [activeUid]);

  // Helper simpan aktivitas ke localStorage terisolasi per-UID & Firestore
  const simpanAktivitasKeStorage = (overrides = {}) => {
    try {
      const payload = {
        activeMoleculeTab,
        act1Answer,
        act1Feedback,
        calcMolAwal,
        calcMolTerion,
        act2Answer,
        act2Feedback,
        sliderPh,
        act3Answer,
        act3Feedback,
        ujiElektrolitZat,
        act4Answer,
        act4Feedback,
        ...overrides
      };
      saveLocalModuleActivities(activeUid, 2, payload);
      if (activeUid && activeUid !== 'guest') {
        saveModuleActivitiesToFirestore(activeUid, 2, payload);
      }
    } catch (e) {
      console.warn('Gagal menyimpan aktivitas Modul 02:', e);
    }
  };

  // Status evaluasi kelengkapan 4 Aktivitas Wajib Modul 02
  const isAct1Done = act1Feedback !== null;
  const isAct1InProgress = !isAct1Done && (act1Answer !== null || activeMoleculeTab !== 'hcl');

  const isAct2Done = act2Feedback !== null;
  const isAct2InProgress = !isAct2Done && (act2Answer !== null || calcMolAwal !== 0.2 || calcMolTerion !== 0.02);

  const isAct3Done = act3Feedback !== null;
  const isAct3InProgress = !isAct3Done && (act3Answer !== null || sliderPh !== 3.0);

  const isAct4Done = act4Feedback !== null;
  const isAct4InProgress = !isAct4Done && (act4Answer !== null || ujiElektrolitZat !== 'hcl');

  const totalActivities = 4;
  const completedActivitiesCount = [isAct1Done, isAct2Done, isAct3Done, isAct4Done].filter(Boolean).length;
  const activitiesProgressPct = Math.round((completedActivitiesCount / totalActivities) * 100);
  const isAllActivitiesDone = completedActivitiesCount === totalActivities;

  // Gerbang Simulasi: Terbuka HANYA jika seluruh aktivitas telah selesai diperiksa
  const isSimulasiUnlocked = isAllActivitiesDone || Boolean(sequentialProgress?.stages?.[2]?.materi);

  // Sinkronkan penyelesaian materi ke sistem sekuensial saat seluruh aktivitas tuntas
  useEffect(() => {
    if (isAllActivitiesDone && onCompleteStage) {
      onCompleteStage(2, 'materi');
    }
  }, [isAllActivitiesDone]);

  // Daftar aktivitas untuk pelacakan alur
  const activitiesList = [
    { id: 'act-1', num: 'Aktivitas 01', name: 'Analisis Partikel Molekuler', isDone: isAct1Done, isInProgress: isAct1InProgress },
    { id: 'act-2', num: 'Aktivitas 02', name: 'Uji Derajat Ionisasi (α)', isDone: isAct2Done, isInProgress: isAct2InProgress },
    { id: 'act-3', num: 'Aktivitas 03', name: 'Eksplorasi Skala pH & Kw', isDone: isAct3Done, isInProgress: isAct3InProgress },
    { id: 'act-4', num: 'Aktivitas 04', name: 'Uji Daya Hantar Listrik', isDone: isAct4Done, isInProgress: isAct4InProgress }
  ];
  const firstIncompleteAct = activitiesList.find(a => !a.isDone);

  // Hitung persentase progres membaca
  const sectionKeys = ['materi-1', 'materi-2', 'materi-3', 'materi-4', 'materi-5', 'materi-6', 'materi-7', 'rangkuman', 'lab-portal', 'referensi'];
  const completedCount = Object.values(completedSections).filter(Boolean).length;
  const progressPercentage = Math.round((completedCount / sectionKeys.length) * 100);

  const handleLanjutKeSimulasi = () => {
    if (!isSimulasiUnlocked) {
      alert(`Tahap Simulasi PhET masih terkunci! Anda wajib menyelesaikan seluruh 4 aktivitas pembelajaran pada Modul 02 dan memastikan jawabannya telah diperiksa (${completedActivitiesCount}/${totalActivities} Selesai).`);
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

  const scrollToActivity = (actId) => {
    const el = document.getElementById(actId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Handlers evaluasi aktivitas
  const handleSelectAct1 = (opt) => {
    setAct1Answer(opt.id);
    setAct1Feedback(opt);
    setCompletedSections((prev) => ({ ...prev, 'materi-1': true }));
    simpanAktivitasKeStorage({ act1Answer: opt.id, act1Feedback: opt });
  };

  const handleSelectAct2 = (opt) => {
    setAct2Answer(opt.id);
    setAct2Feedback(opt);
    setCompletedSections((prev) => ({ ...prev, 'materi-2': true }));
    simpanAktivitasKeStorage({ act2Answer: opt.id, act2Feedback: opt });
  };

  const handleSelectAct3 = (opt) => {
    setAct3Answer(opt.id);
    setAct3Feedback(opt);
    setCompletedSections((prev) => ({ ...prev, 'materi-4': true }));
    simpanAktivitasKeStorage({ act3Answer: opt.id, act3Feedback: opt });
  };

  const handleSelectAct4 = (opt) => {
    setAct4Answer(opt.id);
    setAct4Feedback(opt);
    setCompletedSections((prev) => ({ ...prev, 'materi-7': true }));
    simpanAktivitasKeStorage({ act4Answer: opt.id, act4Feedback: opt });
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
                background: isAllActivitiesDone ? 'rgba(34, 197, 94, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                border: isAllActivitiesDone ? '1px solid #22c55e' : '1px solid var(--color-primary, #38bdf8)'
              }}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: isAllActivitiesDone ? '#22c55e' : 'var(--color-primary, #38bdf8)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                {isAllActivitiesDone ? '✓' : '1'}
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 1: Membaca Materi</strong>
                <small style={{ color: isAllActivitiesDone ? '#22c55e' : 'var(--color-primary, #38bdf8)', fontSize: '0.75rem' }}>
                  {isAllActivitiesDone ? 'Seluruh Aktivitas Selesai ✓' : `Aktivitas Selesai (${completedActivitiesCount}/${totalActivities})`}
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
                background: isSimulasiUnlocked ? 'rgba(56, 189, 248, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                border: isSimulasiUnlocked ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid var(--color-border, #334155)',
                cursor: isSimulasiUnlocked ? 'pointer' : 'not-allowed',
                opacity: isSimulasiUnlocked ? 1 : 0.65
              }}
              onClick={() => isSimulasiUnlocked && handleLanjutKeSimulasi()}
              title={isSimulasiUnlocked ? 'Klik untuk menuju simulasi PhET' : 'Selesaikan seluruh 4 aktivitas pembelajaran wajib terlebih dahulu'}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: isSimulasiUnlocked ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.1)', color: isSimulasiUnlocked ? 'var(--color-primary, #38bdf8)' : 'var(--color-text-muted, #94a3b8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                {isSimulasiUnlocked ? '▶' : '🔒'}
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 2: Simulasi PhET</strong>
                <small style={{ color: isSimulasiUnlocked ? 'var(--color-primary, #38bdf8)' : 'var(--color-text-muted, #94a3b8)', fontSize: '0.75rem' }}>
                  {isSimulasiUnlocked ? 'Siap Dikerjakan →' : 'Terkunci (Selesaikan Aktivitas)'}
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
                disabled={!isSimulasiUnlocked}
                style={{ opacity: isSimulasiUnlocked ? 1 : 0.5, cursor: isSimulasiUnlocked ? 'pointer' : 'not-allowed' }}
                onClick={() => isSimulasiUnlocked && handleLanjutKeSimulasi()}
              >
                {isSimulasiUnlocked ? '🔬 Jalankan Lab Virtual →' : '🔒 Simulasi Terkunci'}
              </button>
            </div>
          </div>
        </aside>

        {/* Kolom Kanan: 7 Bagian Materi Lengkap */}
        <main className="modul-content-main">
          {/* ====================================================================
              BANNER ALUR & PROGRES AKTIVITAS PEMBELAJARAN WAJIB
              ==================================================================== */}
          <div className="module-activity-tracker-banner" id="aktivitas-tracker">
            <div className="tracker-header-row">
              <div className="tracker-title-wrap">
                <div className="tracker-icon-badge" aria-hidden="true">📋</div>
                <div>
                  <h3>Tahapan Aktivitas Pembelajaran Wajib Modul 02</h3>
                  <p>Selesaikan dan periksa seluruh 4 aktivitas berikut untuk membuka akses ke Simulasi PhET</p>
                </div>
              </div>
              <div className={`tracker-stat-pill ${isAllActivitiesDone ? 'is-complete' : ''}`}>
                <span>{isAllActivitiesDone ? '✓ Seluruh Aktivitas Selesai' : `${completedActivitiesCount} dari ${totalActivities} Selesai`}</span>
                <strong>({activitiesProgressPct}%)</strong>
              </div>
            </div>

            <div className="tracker-progress-track" role="progressbar" aria-valuenow={activitiesProgressPct} aria-valuemin="0" aria-valuemax="100">
              <div className="tracker-progress-fill" style={{ width: `${activitiesProgressPct}%` }}></div>
            </div>

            <div className="tracker-steps-grid">
              {activitiesList.map((act) => (
                <div 
                  key={act.id}
                  className={`tracker-step-item ${act.isDone ? 'is-completed' : (act.isInProgress ? 'is-in-progress' : '')}`}
                  onClick={() => scrollToActivity(act.id)}
                >
                  <div className="tracker-step-left">
                    <span className="tracker-step-num">{act.num}</span>
                    <span className="tracker-step-name">{act.name}</span>
                  </div>
                  <span className={`activity-status-badge ${act.isDone ? 'badge-completed' : (act.isInProgress ? 'badge-in-progress' : 'badge-not-started')}`}>
                    <span className="status-dot"></span>
                    {act.isDone ? 'Selesai' : (act.isInProgress ? 'Dikerjakan' : 'Belum')}
                  </span>
                </div>
              ))}
            </div>

            {/* Baris Informasi Status */}
            {!isAllActivitiesDone ? (
              <div className="tracker-alert-notice notice-locked">
                <div>
                  <strong>🔒 Tahap Simulasi PhET Terkunci:</strong> Anda masih memiliki {totalActivities - completedActivitiesCount} aktivitas yang belum diselesaikan dan diperiksa.
                </div>
                {firstIncompleteAct && (
                  <button 
                    type="button" 
                    className="btn-tracker-jump"
                    onClick={() => scrollToActivity(firstIncompleteAct.id)}
                  >
                    Lompat ke {firstIncompleteAct.num} ↓
                  </button>
                )}
              </div>
            ) : (
              <div className="tracker-alert-notice notice-unlocked">
                <div>
                  <strong>🎉 Seluruh Aktivitas Selesai Diperiksa!</strong> Anda sekarang dapat mengakses Tahap 2: Simulasi PhET di laboratorium virtual.
                </div>
                <button 
                  type="button" 
                  className="btn-tracker-jump"
                  style={{ background: '#10B981', color: '#fff' }}
                  onClick={handleLanjutKeSimulasi}
                >
                  Buka Simulasi PhET Sekarang →
                </button>
              </div>
            )}
          </div>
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

              {/* AKTIVITAS 01: VISUALISASI MOLEKULER PARTIKEL (AKTIVITAS PEMBELAJARAN WAJIB) */}
              <div 
                className={`activity-stage-card mt-4 ${isAct1Done ? 'status-completed' : (isAct1InProgress ? 'status-in-progress' : 'status-not-started')}`}
                id="act-1"
              >
                <div className="activity-stage-header">
                  <div className="activity-stage-left">
                    <span className="activity-stage-pill">AKTIVITAS 01</span>
                    <h3 className="activity-stage-title">Analisis Visualisasi Molekuler Partikel dalam Air</h3>
                  </div>
                  <span className={`activity-status-badge ${isAct1Done ? 'badge-completed' : (isAct1InProgress ? 'badge-in-progress' : 'badge-not-started')}`}>
                    <span className="status-dot"></span>
                    {isAct1Done ? 'Selesai Diperiksa ✓' : (isAct1InProgress ? 'Sedang Dikerjakan' : 'Belum Dimulai')}
                  </span>
                </div>

                <div className="activity-instruction-box">
                  <strong>🎯 Instruksi Pembelajaran:</strong>
                  <p>
                    Klik tab molekul di bawah untuk membandingkan jumlah partikel ion bebas dan molekul utuh pada asam/basa kuat vs lemah. Setelah mengamati, jawab pertanyaan analisis di bagian bawah kartu untuk memvalidasi pemahaman Anda.
                  </p>
                </div>

                <div className="molecule-tabs-row">
                  <button
                    type="button"
                    className={`btn-tab-molecule ${activeMoleculeTab === 'hcl' ? 'active' : ''}`}
                    onClick={() => {
                      setActiveMoleculeTab('hcl');
                      simpanAktivitasKeStorage({ activeMoleculeTab: 'hcl' });
                    }}
                  >
                    HCl (Asam Kuat)
                  </button>
                  <button
                    type="button"
                    className={`btn-tab-molecule ${activeMoleculeTab === 'ch3cooh' ? 'active' : ''}`}
                    onClick={() => {
                      setActiveMoleculeTab('ch3cooh');
                      simpanAktivitasKeStorage({ activeMoleculeTab: 'ch3cooh' });
                    }}
                  >
                    CH₃COOH (Asam Lemah)
                  </button>
                  <button
                    type="button"
                    className={`btn-tab-molecule ${activeMoleculeTab === 'naoh' ? 'active' : ''}`}
                    onClick={() => {
                      setActiveMoleculeTab('naoh');
                      simpanAktivitasKeStorage({ activeMoleculeTab: 'naoh' });
                    }}
                  >
                    NaOH (Basa Kuat)
                  </button>
                  <button
                    type="button"
                    className={`btn-tab-molecule ${activeMoleculeTab === 'nh3' ? 'active' : ''}`}
                    onClick={() => {
                      setActiveMoleculeTab('nh3');
                      simpanAktivitasKeStorage({ activeMoleculeTab: 'nh3' });
                    }}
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

                {/* Bagian Soal Evaluasi Aktivitas 01 */}
                <div className="activity-eval-section mt-4" style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--color-border, #334155)' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase' }}>
                    Pertanyaan Analisis Aktivitas 01
                  </span>
                  <p style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--color-text-primary, #f8fafc)' }}>
                    Berdasarkan visualisasi molekuler di atas, manakah kesimpulan yang paling tepat mengenai perbedaan keadaan partikel HCl (asam kuat) dan CH₃COOH (asam lemah) dalam air?
                  </p>

                  <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.8rem' }}>
                    {[
                      {
                        id: 'a',
                        text: 'HCl terionisasi sempurna (α ≈ 1) melepaskan ion H⁺ dan Cl⁻ bebas dalam jumlah maksimal, sedangkan CH₃COOH sebagian besar tetap berbentuk molekul netral utuh (α ≈ 0,013).',
                        benar: true,
                        alasan: 'Tepat sekali! HCl sebagai asam kuat terurai 100% menjadi ion bebas, sedangkan CH₃COOH sebagai asam lemah hanya terurai sebagian kecil sehingga larutannya didominasi molekul netral.'
                      },
                      {
                        id: 'b',
                        text: 'HCl dan CH₃COOH sama-sama terurai 100% menjadi ion, tetapi massa molekul HCl lebih berat sehingga lebih asam.',
                        benar: false,
                        alasan: 'Kurang tepat. Kekuatan asam ditentukan oleh derajat ionisasinya (α), bukan oleh massa molekul. CH₃COOH hanya terionisasi sebagian kecil (α ≈ 1,3%).'
                      },
                      {
                        id: 'c',
                        text: 'CH₃COOH tidak dapat larut dalam air sehingga sama sekali tidak ada ion yang terbentuk.',
                        benar: false,
                        alasan: 'Keliru. CH₃COOH larut sempurna dalam air membentuk larutan homogen, namun molekulnya hanya sedikit yang terionisasi menjadi ion H⁺ dan CH₃COO⁻.'
                      }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectAct1(opt)}
                        style={{
                          textAlign: 'left',
                          padding: '0.8rem 1rem',
                          borderRadius: '10px',
                          border: act1Answer === opt.id 
                            ? (opt.benar ? '2px solid #22c55e' : '2px solid #ef4444')
                            : '1px solid var(--color-border, #334155)',
                          background: act1Answer === opt.id 
                            ? (opt.benar ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)')
                            : 'rgba(255, 255, 255, 0.02)',
                          color: 'var(--color-text-primary, #f8fafc)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.75rem',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <span style={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%', 
                          background: act1Answer === opt.id ? (opt.benar ? '#22c55e' : '#ef4444') : 'rgba(255, 255, 255, 0.1)', 
                          color: act1Answer === opt.id ? '#000' : 'var(--color-text-primary, #f8fafc)',
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          fontWeight: 'bold', 
                          fontSize: '0.8rem',
                          flexShrink: 0
                        }}>
                          {act1Answer === opt.id ? (opt.benar ? '✓' : '✕') : opt.id.toUpperCase()}
                        </span>
                        <span style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>{opt.text}</span>
                      </button>
                    ))}
                  </div>

                  {act1Feedback && (
                    <div style={{
                      marginTop: '1rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: act1Feedback.benar ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                      border: act1Feedback.benar ? '1px solid #22c55e' : '1px solid #ef4444',
                      color: 'var(--color-text-primary, #f8fafc)',
                      fontSize: '0.9rem'
                    }}>
                      <strong>{act1Feedback.benar ? '✅ Jawaban Benar!' : '❌ Evaluasi Jawaban:'}</strong> {act1Feedback.alasan}
                    </div>
                  )}
                </div>

                <div className="activity-stage-footer">
                  <span className="footer-status-text">
                    Status: {isAct1Done ? 'Telah diperiksa dan tersimpan di progres belajar' : 'Silakan amati visualisasi dan pilih jawaban'}
                  </span>
                  {firstIncompleteAct && firstIncompleteAct.id !== 'act-1' && (
                    <button 
                      type="button" 
                      className="btn-next-stage"
                      onClick={() => scrollToActivity(firstIncompleteAct.id)}
                    >
                      Lanjut ke {firstIncompleteAct.num} →
                    </button>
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

              {/* AKTIVITAS 02: KALKULATOR & UJI DERAJAT IONISASI (AKTIVITAS PEMBELAJARAN WAJIB) */}
              <div 
                className={`activity-stage-card mt-4 ${isAct2Done ? 'status-completed' : (isAct2InProgress ? 'status-in-progress' : 'status-not-started')}`}
                id="act-2"
              >
                <div className="activity-stage-header">
                  <div className="activity-stage-left">
                    <span className="activity-stage-pill">AKTIVITAS 02</span>
                    <h3 className="activity-stage-title">Kalkulator &amp; Uji Derajat Ionisasi (α)</h3>
                  </div>
                  <span className={`activity-status-badge ${isAct2Done ? 'badge-completed' : (isAct2InProgress ? 'badge-in-progress' : 'badge-not-started')}`}>
                    <span className="status-dot"></span>
                    {isAct2Done ? 'Selesai Diperiksa ✓' : (isAct2InProgress ? 'Sedang Dikerjakan' : 'Belum Dimulai')}
                  </span>
                </div>

                <div className="activity-instruction-box">
                  <strong>🎯 Instruksi Pembelajaran:</strong>
                  <p>
                    Ubah nilai mol zat mula-mula dan mol yang terionisasi pada formulir di bawah untuk melihat kalkulasi nilai α dan %α secara langsung. Kemudian, selesaikan pertanyaan uji perhitungan untuk mengonfirmasi pemahaman rumus derajat ionisasi.
                  </p>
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
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setCalcMolAwal(val);
                        simpanAktivitasKeStorage({ calcMolAwal: val });
                      }}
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
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setCalcMolTerion(val);
                        simpanAktivitasKeStorage({ calcMolTerion: val });
                      }}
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

                {/* Bagian Soal Evaluasi Aktivitas 02 */}
                <div className="activity-eval-section mt-4" style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--color-border, #334155)' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase' }}>
                    Pertanyaan Pemahaman Aktivitas 02
                  </span>
                  <p style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--color-text-primary, #f8fafc)' }}>
                    Jika sebanyak 0,2 mol suatu asam lemah dilarutkan ke dalam air dan menghasilkan 0,02 mol ion H⁺ pada keadaan setimbang, berapakah nilai derajat ionisasi (α) dan persentase ionisasinya?
                  </p>

                  <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.8rem' }}>
                    {[
                      {
                        id: 'a',
                        text: 'α = 0,10 dan %α = 10% (Perhitungan: α = 0,02 / 0,2 = 0,10 → %α = 0,10 × 100% = 10%)',
                        benar: true,
                        alasan: 'Tepat sekali! Derajat ionisasi adalah hasil bagi mol terionisasi terhadap mol mula-mula (0,02 / 0,2 = 0,10 atau 10%).'
                      },
                      {
                        id: 'b',
                        text: 'α = 0,01 dan %α = 1%',
                        benar: false,
                        alasan: 'Kurang tepat. Pembagian 0,02 dengan 0,2 menghasilkan 0,10, bukan 0,01.'
                      },
                      {
                        id: 'c',
                        text: 'α = 1,00 dan %α = 100%',
                        benar: false,
                        alasan: 'Keliru. Nilai α = 1 hanya berlaku untuk asam/basa kuat yang terionisasi sempurna 100%.'
                      }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectAct2(opt)}
                        style={{
                          textAlign: 'left',
                          padding: '0.8rem 1rem',
                          borderRadius: '10px',
                          border: act2Answer === opt.id 
                            ? (opt.benar ? '2px solid #22c55e' : '2px solid #ef4444')
                            : '1px solid var(--color-border, #334155)',
                          background: act2Answer === opt.id 
                            ? (opt.benar ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)')
                            : 'rgba(255, 255, 255, 0.02)',
                          color: 'var(--color-text-primary, #f8fafc)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.75rem',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <span style={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%', 
                          background: act2Answer === opt.id ? (opt.benar ? '#22c55e' : '#ef4444') : 'rgba(255, 255, 255, 0.1)', 
                          color: act2Answer === opt.id ? '#000' : 'var(--color-text-primary, #f8fafc)',
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          fontWeight: 'bold', 
                          fontSize: '0.8rem',
                          flexShrink: 0
                        }}>
                          {act2Answer === opt.id ? (opt.benar ? '✓' : '✕') : opt.id.toUpperCase()}
                        </span>
                        <span style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>{opt.text}</span>
                      </button>
                    ))}
                  </div>

                  {act2Feedback && (
                    <div style={{
                      marginTop: '1rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: act2Feedback.benar ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                      border: act2Feedback.benar ? '1px solid #22c55e' : '1px solid #ef4444',
                      color: 'var(--color-text-primary, #f8fafc)',
                      fontSize: '0.9rem'
                    }}>
                      <strong>{act2Feedback.benar ? '✅ Jawaban Benar!' : '❌ Evaluasi Jawaban:'}</strong> {act2Feedback.alasan}
                    </div>
                  )}
                </div>

                <div className="activity-stage-footer">
                  <span className="footer-status-text">
                    Status: {isAct2Done ? 'Telah diperiksa dan tersimpan di progres belajar' : 'Silakan gunakan kalkulator dan pilih jawaban kuis'}
                  </span>
                  {firstIncompleteAct && firstIncompleteAct.id !== 'act-2' && (
                    <button 
                      type="button" 
                      className="btn-next-stage"
                      onClick={() => scrollToActivity(firstIncompleteAct.id)}
                    >
                      Lanjut ke {firstIncompleteAct.num} →
                    </button>
                  )}
                </div>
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

              {/* AKTIVITAS 03: EKSPLORASI SKALA pH & Kw (AKTIVITAS PEMBELAJARAN WAJIB) */}
              <div 
                className={`activity-stage-card mt-4 ${isAct3Done ? 'status-completed' : (isAct3InProgress ? 'status-in-progress' : 'status-not-started')}`}
                id="act-3"
              >
                <div className="activity-stage-header">
                  <div className="activity-stage-left">
                    <span className="activity-stage-pill">AKTIVITAS 03</span>
                    <h3 className="activity-stage-title">Eksplorasi Skala pH &amp; Hubungan [H⁺] dengan [OH⁻]</h3>
                  </div>
                  <span className={`activity-status-badge ${isAct3Done ? 'badge-completed' : (isAct3InProgress ? 'badge-in-progress' : 'badge-not-started')}`}>
                    <span className="status-dot"></span>
                    {isAct3Done ? 'Selesai Diperiksa ✓' : (isAct3InProgress ? 'Sedang Dikerjakan' : 'Belum Dimulai')}
                  </span>
                </div>

                <div className="activity-instruction-box">
                  <strong>🎯 Instruksi Pembelajaran:</strong>
                  <p>
                    Geser nilai pH pada slider interaktif di bawah untuk mengamati perubahan konsentrasi ion [H⁺], ion [OH⁻], dan nilai pOH. Kemudian selesaikan pertanyaan evaluasi konsep kesetimbangan air (Kw = 10⁻¹⁴) di bagian bawah.
                  </p>
                </div>

                <div className="ph-slider-container">
                  <div className="slider-header-row">
                    <label htmlFor="ph-range-modul2">Nilai pH Terpilih: <strong style={{ color: getPhDetail(sliderPh).warna }}>{parseFloat(sliderPh).toFixed(1)}</strong></label>
                    <span className="ph-badge-status" style={{ backgroundColor: getPhDetail(sliderPh).warna, color: '#ffffff' }}>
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
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setSliderPh(val);
                      simpanAktivitasKeStorage({ sliderPh: val });
                    }}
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

                {/* Bagian Soal Evaluasi Aktivitas 03 */}
                <div className="activity-eval-section mt-4" style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--color-border, #334155)' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase' }}>
                    Pertanyaan Pemahaman Aktivitas 03
                  </span>
                  <p style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--color-text-primary, #f8fafc)' }}>
                    Berdasarkan visualisasi skala pH di atas, jika suatu larutan pembersih lantai memiliki nilai pH = 11,0 pada suhu 25 °C (Kw = 1,0 × 10⁻¹⁴), berapakah konsentrasi ion [OH⁻] dan nilai pOH larutan tersebut?
                  </p>

                  <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.8rem' }}>
                    {[
                      {
                        id: 'a',
                        text: 'pOH = 3,0 dan [OH⁻] = 1,0 × 10⁻³ M (Karena pH + pOH = 14 → pOH = 14 − 11 = 3,0, sehingga [OH⁻] = 10⁻³ M)',
                        benar: true,
                        alasan: 'Tepat sekali! Mengingat pH + pOH = 14 pada 25 °C, maka pOH = 14 − 11 = 3,0 dan [OH⁻] = 10⁻pOH = 10⁻³ M.'
                      },
                      {
                        id: 'b',
                        text: 'pOH = 11,0 dan [OH⁻] = 1,0 × 10⁻¹¹ M',
                        benar: false,
                        alasan: 'Kurang tepat. Nilai 11,0 adalah pH larutan, sedangkan pOH dihitung dari 14 − pH = 3,0.'
                      },
                      {
                        id: 'c',
                        text: 'pOH = 7,0 dan [OH⁻] = 1,0 × 10⁻⁷ M',
                        benar: false,
                        alasan: 'Keliru. pH = 7,0 adalah kondisi larutan netral murni, bukan larutan dengan pH 11,0.'
                      }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectAct3(opt)}
                        style={{
                          textAlign: 'left',
                          padding: '0.8rem 1rem',
                          borderRadius: '10px',
                          border: act3Answer === opt.id 
                            ? (opt.benar ? '2px solid #22c55e' : '2px solid #ef4444')
                            : '1px solid var(--color-border, #334155)',
                          background: act3Answer === opt.id 
                            ? (opt.benar ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)')
                            : 'rgba(255, 255, 255, 0.02)',
                          color: 'var(--color-text-primary, #f8fafc)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.75rem',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <span style={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%', 
                          background: act3Answer === opt.id ? (opt.benar ? '#22c55e' : '#ef4444') : 'rgba(255, 255, 255, 0.1)', 
                          color: act3Answer === opt.id ? '#000' : 'var(--color-text-primary, #f8fafc)',
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          fontWeight: 'bold', 
                          fontSize: '0.8rem',
                          flexShrink: 0
                        }}>
                          {act3Answer === opt.id ? (opt.benar ? '✓' : '✕') : opt.id.toUpperCase()}
                        </span>
                        <span style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>{opt.text}</span>
                      </button>
                    ))}
                  </div>

                  {act3Feedback && (
                    <div style={{
                      marginTop: '1rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: act3Feedback.benar ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                      border: act3Feedback.benar ? '1px solid #22c55e' : '1px solid #ef4444',
                      color: 'var(--color-text-primary, #f8fafc)',
                      fontSize: '0.9rem'
                    }}>
                      <strong>{act3Feedback.benar ? '✅ Jawaban Benar!' : '❌ Evaluasi Jawaban:'}</strong> {act3Feedback.alasan}
                    </div>
                  )}
                </div>

                <div className="activity-stage-footer">
                  <span className="footer-status-text">
                    Status: {isAct3Done ? 'Telah diperiksa dan tersimpan di progres belajar' : 'Silakan gunakan slider pH dan pilih jawaban kuis'}
                  </span>
                  {firstIncompleteAct && firstIncompleteAct.id !== 'act-3' && (
                    <button 
                      type="button" 
                      className="btn-next-stage"
                      onClick={() => scrollToActivity(firstIncompleteAct.id)}
                    >
                      Lanjut ke {firstIncompleteAct.num} →
                    </button>
                  )}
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

              {/* AKTIVITAS 04: UJI DAYA HANTAR LISTRIK (AKTIVITAS PEMBELAJARAN WAJIB) */}
              <div 
                className={`activity-stage-card mt-4 ${isAct4Done ? 'status-completed' : (isAct4InProgress ? 'status-in-progress' : 'status-not-started')}`}
                id="act-4"
              >
                <div className="activity-stage-header">
                  <div className="activity-stage-left">
                    <span className="activity-stage-pill">AKTIVITAS 04</span>
                    <h3 className="activity-stage-title">Uji Daya Hantar Listrik Larutan Asam Basa</h3>
                  </div>
                  <span className={`activity-status-badge ${isAct4Done ? 'badge-completed' : (isAct4InProgress ? 'badge-in-progress' : 'badge-not-started')}`}>
                    <span className="status-dot"></span>
                    {isAct4Done ? 'Selesai Diperiksa ✓' : (isAct4InProgress ? 'Sedang Dikerjakan' : 'Belum Dimulai')}
                  </span>
                </div>

                <div className="activity-instruction-box">
                  <strong>🎯 Instruksi Pembelajaran:</strong>
                  <p>
                    Pilih sampel larutan (HCl 0,1 M, CH₃COOH 0,1 M, atau Akuades) untuk mengamati nyala lampu dan intensitas pembentukan gelembung gas pada elektroda. Kemudian selesaikan pertanyaan analisis konsep elektrolit di bawah.
                  </p>
                </div>

                <div className="circuit-selector-row">
                  <button
                    type="button"
                    className={`btn-circuit-choice ${ujiElektrolitZat === 'hcl' ? 'active' : ''}`}
                    onClick={() => {
                      setUjiElektrolitZat('hcl');
                      simpanAktivitasKeStorage({ ujiElektrolitZat: 'hcl' });
                    }}
                  >
                    Larutan HCl 0,1 M (Asam Kuat)
                  </button>
                  <button
                    type="button"
                    className={`btn-circuit-choice ${ujiElektrolitZat === 'ch3cooh' ? 'active' : ''}`}
                    onClick={() => {
                      setUjiElektrolitZat('ch3cooh');
                      simpanAktivitasKeStorage({ ujiElektrolitZat: 'ch3cooh' });
                    }}
                  >
                    Larutan CH₃COOH 0,1 M (Asam Lemah)
                  </button>
                  <button
                    type="button"
                    className={`btn-circuit-choice ${ujiElektrolitZat === 'air' ? 'active' : ''}`}
                    onClick={() => {
                      setUjiElektrolitZat('air');
                      simpanAktivitasKeStorage({ ujiElektrolitZat: 'air' });
                    }}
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

                {/* Bagian Soal Evaluasi Aktivitas 04 */}
                <div className="activity-eval-section mt-4" style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--color-border, #334155)' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase' }}>
                    Pertanyaan Pemahaman Aktivitas 04
                  </span>
                  <p style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--color-text-primary, #f8fafc)' }}>
                    Mengapa pada uji daya hantar listrik larutan HCl 0,1 M lampu menyala sangat terang dengan banyak gelembung gas, sedangkan pada larutan CH₃COOH 0,1 M lampu hanya menyala redup?
                  </p>

                  <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.8rem' }}>
                    {[
                      {
                        id: 'a',
                        text: 'Karena HCl adalah elektrolit kuat yang terionisasi sempurna sehingga kerapatan ion bebas pembawa muatan sangat tinggi, sedangkan CH₃COOH adalah elektrolit lemah yang hanya terionisasi sebagian kecil (α ≈ 1,3%).',
                        benar: true,
                        alasan: 'Tepat sekali! Daya hantar listrik ditentukan oleh konsentrasi ion bebas dalam larutan. Karena CH₃COOH adalah elektrolit lemah (hanya ~1,3% yang terionisasi), ion pembawa muatannya jauh lebih sedikit dibanding HCl yang terionisasi 100%.'
                      },
                      {
                        id: 'b',
                        text: 'Karena CH₃COOH adalah senyawa nonelektrolit murni yang sama sekali tidak dapat menghantarkan arus listrik.',
                        benar: false,
                        alasan: 'Kurang tepat. CH₃COOH adalah elektrolit lemah (masih terionisasi sebagian dan menyalakan lampu redup), bukan nonelektrolit seperti larutan gula.'
                      },
                      {
                        id: 'c',
                        text: 'Karena tegangan baterai pada rangkaian uji CH₃COOH sengaja diturunkan oleh alat.',
                        benar: false,
                        alasan: 'Keliru. Sumber tegangan pada kedua pengujian adalah sama; perbedaannya murni disebabkan oleh derajat ionisasi masing-masing zat.'
                      }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectAct4(opt)}
                        style={{
                          textAlign: 'left',
                          padding: '0.8rem 1rem',
                          borderRadius: '10px',
                          border: act4Answer === opt.id 
                            ? (opt.benar ? '2px solid #22c55e' : '2px solid #ef4444')
                            : '1px solid var(--color-border, #334155)',
                          background: act4Answer === opt.id 
                            ? (opt.benar ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)')
                            : 'rgba(255, 255, 255, 0.02)',
                          color: 'var(--color-text-primary, #f8fafc)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.75rem',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <span style={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%', 
                          background: act4Answer === opt.id ? (opt.benar ? '#22c55e' : '#ef4444') : 'rgba(255, 255, 255, 0.1)', 
                          color: act4Answer === opt.id ? '#000' : 'var(--color-text-primary, #f8fafc)',
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          fontWeight: 'bold', 
                          fontSize: '0.8rem',
                          flexShrink: 0
                        }}>
                          {act4Answer === opt.id ? (opt.benar ? '✓' : '✕') : opt.id.toUpperCase()}
                        </span>
                        <span style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>{opt.text}</span>
                      </button>
                    ))}
                  </div>

                  {act4Feedback && (
                    <div style={{
                      marginTop: '1rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: act4Feedback.benar ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                      border: act4Feedback.benar ? '1px solid #22c55e' : '1px solid #ef4444',
                      color: 'var(--color-text-primary, #f8fafc)',
                      fontSize: '0.9rem'
                    }}>
                      <strong>{act4Feedback.benar ? '✅ Jawaban Benar!' : '❌ Evaluasi Jawaban:'}</strong> {act4Feedback.alasan}
                    </div>
                  )}
                </div>

                <div className="activity-stage-footer">
                  <span className="footer-status-text">
                    Status: {isAct4Done ? 'Telah diperiksa dan tersimpan di progres belajar' : 'Silakan lakukan uji elektrolit dan pilih jawaban evaluasi'}
                  </span>
                  {isAllActivitiesDone ? (
                    <button 
                      type="button" 
                      className="btn-next-stage"
                      style={{ background: '#10B981', color: '#fff', borderColor: '#10B981' }}
                      onClick={handleLanjutKeSimulasi}
                    >
                      Buka Simulasi PhET Sekarang →
                    </button>
                  ) : firstIncompleteAct && (
                    <button 
                      type="button" 
                      className="btn-next-stage"
                      onClick={() => scrollToActivity(firstIncompleteAct.id)}
                    >
                      Lanjut ke {firstIncompleteAct.num} →
                    </button>
                  )}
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
              PINTASAN & GERBANG SIMULASI LAB VIRTUAL MODUL 02 (GATEKEEPER)
              ================================================================== */}
          <section id="lab-portal" className={`content-card-section simulation-gatekeeper-card ${isSimulasiUnlocked ? 'is-unlocked' : 'is-locked'}`} aria-labelledby="h-lab-portal">
            <div className="gatekeeper-header">
              <div className="gatekeeper-icon-badge" aria-hidden="true">
                {isSimulasiUnlocked ? '🔓' : '🔒'}
              </div>
              <div>
                <span className="gatekeeper-kicker">
                  {isSimulasiUnlocked ? 'Akses Terbuka • Siap Praktikum Virtual' : 'Akses Terkunci • Selesaikan 4 Aktivitas Wajib'}
                </span>
                <h2 id="h-lab-portal" className="gatekeeper-title">
                  Gerbang Laboratorium Virtual: Kekuatan Asam Basa
                </h2>
              </div>
            </div>

            <p className="gatekeeper-lead">
              Laboratorium Virtual PhET Acid-Base Solutions dirancang untuk memverifikasi secara langsung pemahaman molekuler, derajat ionisasi, skala pH, dan daya hantar listrik yang telah Anda pelajari.
            </p>

            <div className="gatekeeper-checklist-box">
              <span className="checklist-heading">
                Status Penyelesaian 4 Aktivitas Pembelajaran Wajib:
              </span>
              <div className="checklist-items-grid">
                {activitiesList.map((act) => (
                  <div key={act.id} className={`checklist-item ${act.isDone ? 'done' : 'pending'}`}>
                    <span className="check-icon">{act.isDone ? '✓' : '○'}</span>
                    <span className="check-text">{act.num}: {act.name}</span>
                    <span className="check-badge">{act.isDone ? 'Selesai' : 'Belum'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="gatekeeper-action-area">
              {isSimulasiUnlocked ? (
                <div className="gatekeeper-unlocked-flow">
                  <div className="unlocked-msg-box">
                    <strong>🎉 Hebat! Seluruh 4 aktivitas pembelajaran telah selesai diperiksa.</strong>
                    <p>Silakan masuk ke laboratorium virtual untuk memulai simulasi PhET dan mengerjakan Uji Pemahaman 5 Soal di halaman berikutnya.</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-hero-primary btn-launch-sim-unlocked"
                    onClick={handleLanjutKeSimulasi}
                  >
                    <span>🚀 Masuk ke Tahap 2: Simulasi Virtual Lab →</span>
                  </button>
                </div>
              ) : (
                <div className="gatekeeper-locked-flow">
                  <div className="locked-msg-box">
                    <strong>⚠️ Tahap 2: Simulasi PhET masih terkunci.</strong>
                    <p>
                      Anda telah menyelesaikan <strong>{completedActivitiesCount} dari {totalActivities} aktivitas</strong>. Selesaikan dan periksa aktivitas yang belum tuntas di atas untuk membuka kunci akses.
                    </p>
                  </div>
                  <div className="locked-buttons-row">
                    <button
                      type="button"
                      className="btn btn-secondary btn-launch-sim-locked"
                      disabled
                    >
                      <span>🔒 Simulasi Terkunci ({completedActivitiesCount}/{totalActivities} Selesai)</span>
                    </button>
                    {firstIncompleteAct && (
                      <button
                        type="button"
                        className="btn btn-outline btn-jump-incomplete"
                        onClick={() => scrollToActivity(firstIncompleteAct.id)}
                      >
                        Lompat ke {firstIncompleteAct.num} ↑
                      </button>
                    )}
                  </div>
                </div>
              )}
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
