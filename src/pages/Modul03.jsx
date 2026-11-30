import React, { useState, useEffect } from 'react';
import {
  modul03Meta,
  capaianPembelajaranModul03,
  tujuanPembelajaranModul03,
  alatBahanTitrasi,
  tabelIndikatorTitrasi,
  referensiModul03
} from '../data/modul03Data';
import { saveLocalModuleActivities, getLocalModuleActivities } from '../utils/storage';
import { saveModuleActivitiesToFirestore, getModuleActivitiesFromFirestore } from '../firebase';

/**
 * Halaman Materi Lengkap Modul 03: Titrasi Asam Basa
 * Kimia SMA/MA Kelas XI (Fase F)
 */
export default function Modul03({ 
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

  // State Aktivitas 01: Alat & Bahan Titrasi (Materi 02)
  const [selectedAlatId, setSelectedAlatId] = useState('buret');
  const [act1Answer, setAct1Answer] = useState(null);
  const [act1Feedback, setAct1Feedback] = useState(null);

  // State Aktivitas 02: Kalkulator & Latihan Titrasi (Materi 04)
  const [calcVa, setCalcVa] = useState(25.0);
  const [calcVb, setCalcVb] = useState(20.0);
  const [calcMb, setCalcMb] = useState(0.1);
  const [calcValA, setCalcValA] = useState(1);
  const [calcValB, setCalcValB] = useState(1);
  const [act2Answer, setAct2Answer] = useState(null);
  const [act2Feedback, setAct2Feedback] = useState(null);

  // State Aktivitas 03: Pemilihan Indikator Titrasi (Materi 06)
  const [act3Answer, setAct3Answer] = useState(null);
  const [act3Feedback, setAct3Feedback] = useState(null);

  // State Aktivitas 04: Simulator Kurva Titrasi (Materi 07)
  const [titrationCurveType, setTitrationCurveType] = useState('ak-bk'); // 'ak-bk' | 'al-bk' | 'bl-ak'
  const [simVolumeNaOH, setSimVolumeNaOH] = useState(20.0);
  const [act4Answer, setAct4Answer] = useState(null);
  const [act4Feedback, setAct4Feedback] = useState(null);

  // 1. Pulihkan data aktivitas terisolasi per-UID siswa saat komponen dimount atau user berganti
  useEffect(() => {
    const applyActivities = (d) => {
      if (!d) return;
      if (d.selectedAlatId) setSelectedAlatId(d.selectedAlatId);
      if (d.act1Answer !== undefined) setAct1Answer(d.act1Answer);
      if (d.act1Feedback !== undefined) setAct1Feedback(d.act1Feedback);
      if (typeof d.calcVa === 'number') setCalcVa(d.calcVa);
      if (typeof d.calcVb === 'number') setCalcVb(d.calcVb);
      if (typeof d.calcMb === 'number') setCalcMb(d.calcMb);
      if (d.act2Answer !== undefined) setAct2Answer(d.act2Answer);
      if (d.act2Feedback !== undefined) setAct2Feedback(d.act2Feedback);
      if (d.act3Answer !== undefined) setAct3Answer(d.act3Answer);
      if (d.act3Feedback !== undefined) setAct3Feedback(d.act3Feedback);
      if (typeof d.simVolumeNaOH === 'number' || typeof d.simVolumeNaOH === 'string') setSimVolumeNaOH(d.simVolumeNaOH);
      if (d.act4Answer !== undefined) setAct4Answer(d.act4Answer);
      if (d.act4Feedback !== undefined) setAct4Feedback(d.act4Feedback);
    };

    // Reset ke kondisi awal bersih
    setSelectedAlatId('buret');
    setAct1Answer(null);
    setAct1Feedback(null);
    setCalcVa(25.0);
    setCalcVb(20.0);
    setCalcMb(0.1);
    setCalcValA(1);
    setCalcValB(1);
    setAct2Answer(null);
    setAct2Feedback(null);
    setAct3Answer(null);
    setAct3Feedback(null);
    setTitrationCurveType('ak-bk');
    setSimVolumeNaOH(20.0);
    setAct4Answer(null);
    setAct4Feedback(null);

    // Cek cache lokal per-UID
    const localData = getLocalModuleActivities(activeUid, 3);
    if (localData) {
      applyActivities(localData);
    }

    // Sinkronkan data remote dari Firestore jika tersedia
    if (activeUid && activeUid !== 'guest') {
      getModuleActivitiesFromFirestore(activeUid, 3).then((remoteData) => {
        if (remoteData) {
          applyActivities(remoteData);
          saveLocalModuleActivities(activeUid, 3, remoteData);
        }
      });
    }
  }, [activeUid]);

  // Helper simpan aktivitas ke localStorage terisolasi per-UID & Firestore
  const simpanAktivitasKeStorage = (overrides = {}) => {
    try {
      const payload = {
        selectedAlatId,
        act1Answer,
        act1Feedback,
        calcVa,
        calcVb,
        calcMb,
        calcValA,
        calcValB,
        act2Answer,
        act2Feedback,
        act3Answer,
        act3Feedback,
        simVolumeNaOH,
        act4Answer,
        act4Feedback,
        ...overrides
      };
      saveLocalModuleActivities(activeUid, 3, payload);
      if (activeUid && activeUid !== 'guest') {
        saveModuleActivitiesToFirestore(activeUid, 3, payload);
      }
    } catch (e) {
      console.warn('Gagal menyimpan aktivitas Modul 03:', e);
    }
  };

  // Status evaluasi kelengkapan 4 Aktivitas Wajib Modul 03
  const isAct1Done = act1Feedback !== null;
  const isAct1InProgress = !isAct1Done && (act1Answer !== null || selectedAlatId !== 'buret');

  const isAct2Done = act2Feedback !== null;
  const isAct2InProgress = !isAct2Done && (act2Answer !== null || calcVa !== 25.0 || calcVb !== 20.0);

  const isAct3Done = act3Feedback !== null;
  const isAct3InProgress = !isAct3Done && act3Answer !== null;

  const isAct4Done = act4Feedback !== null;
  const isAct4InProgress = !isAct4Done && (act4Answer !== null || simVolumeNaOH !== 20.0);

  const totalActivities = 4;
  const completedActivitiesCount = [isAct1Done, isAct2Done, isAct3Done, isAct4Done].filter(Boolean).length;
  const activitiesProgressPct = Math.round((completedActivitiesCount / totalActivities) * 100);
  const isAllActivitiesDone = completedActivitiesCount === totalActivities;

  // Gerbang Simulasi: Terbuka HANYA jika seluruh aktivitas telah selesai diperiksa
  const isSimulasiUnlocked = isAllActivitiesDone || Boolean(sequentialProgress?.stages?.[3]?.materi);

  // Sinkronkan penyelesaian materi ke sistem sekuensial saat seluruh aktivitas tuntas
  useEffect(() => {
    if (isAllActivitiesDone && onCompleteStage) {
      onCompleteStage(3, 'materi');
    }
  }, [isAllActivitiesDone]);

  // Daftar aktivitas untuk pelacakan alur
  const activitiesList = [
    { id: 'act-1', num: 'Aktivitas 01', name: 'Instrumen Laboratorium Titrasi', isDone: isAct1Done, isInProgress: isAct1InProgress },
    { id: 'act-2', num: 'Aktivitas 02', name: 'Kalkulator & Latihan Titrasi', isDone: isAct2Done, isInProgress: isAct2InProgress },
    { id: 'act-3', num: 'Aktivitas 03', name: 'Pemilihan Indikator Titrasi', isDone: isAct3Done, isInProgress: isAct3InProgress },
    { id: 'act-4', num: 'Aktivitas 04', name: 'Simulator Kurva & Titik Ekuivalen', isDone: isAct4Done, isInProgress: isAct4InProgress }
  ];
  const firstIncompleteAct = activitiesList.find(a => !a.isDone);

  // Tracking Progress Membaca
  const sectionKeys = ['materi-1', 'materi-2', 'materi-3', 'materi-4', 'materi-5', 'materi-6', 'materi-7', 'rangkuman', 'lab-portal', 'referensi'];
  const completedCount = Object.values(completedSections).filter(Boolean).length;
  const progressPercentage = Math.round((completedCount / sectionKeys.length) * 100);

  const handleLanjutKeSimulasi = () => {
    if (!isSimulasiUnlocked) {
      alert(`Tahap Praktikum Virtual masih terkunci! Anda wajib menyelesaikan seluruh 4 aktivitas pembelajaran pada Modul 03 dan memastikan jawabannya telah diperiksa (${completedActivitiesCount}/${totalActivities} Selesai).`);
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
    setCompletedSections((prev) => ({ ...prev, 'materi-2': true }));
    simpanAktivitasKeStorage({ act1Answer: opt.id, act1Feedback: opt });
  };

  const handleSelectAct2 = (opt) => {
    setAct2Answer(opt.id);
    setAct2Feedback(opt);
    setCompletedSections((prev) => ({ ...prev, 'materi-4': true }));
    simpanAktivitasKeStorage({ act2Answer: opt.id, act2Feedback: opt });
  };

  const handleSelectAct3 = (opt) => {
    setAct3Answer(opt.id);
    setAct3Feedback(opt);
    setCompletedSections((prev) => ({ ...prev, 'materi-6': true }));
    simpanAktivitasKeStorage({ act3Answer: opt.id, act3Feedback: opt });
  };

  const handleSelectAct4 = (opt) => {
    setAct4Answer(opt.id);
    setAct4Feedback(opt);
    setCompletedSections((prev) => ({ ...prev, 'materi-7': true }));
    simpanAktivitasKeStorage({ act4Answer: opt.id, act4Feedback: opt });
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
              title={isSimulasiUnlocked ? 'Klik untuk menuju simulasi titrasi laboratorium' : 'Selesaikan seluruh 4 aktivitas pembelajaran wajib terlebih dahulu'}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: isSimulasiUnlocked ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.1)', color: isSimulasiUnlocked ? 'var(--color-primary, #38bdf8)' : 'var(--color-text-muted, #94a3b8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                {isSimulasiUnlocked ? '▶' : '🔒'}
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 2: Simulasi Titrasi</strong>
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
        <main className="modul-content-flow">
          {/* ====================================================================
              BANNER ALUR & PROGRES AKTIVITAS PEMBELAJARAN WAJIB
              ==================================================================== */}
          <div className="module-activity-tracker-banner" id="aktivitas-tracker">
            <div className="tracker-header-row">
              <div className="tracker-title-wrap">
                <div className="tracker-icon-badge" aria-hidden="true">📋</div>
                <div>
                  <h3>Tahapan Aktivitas Pembelajaran Wajib Modul 03</h3>
                  <p>Selesaikan dan periksa seluruh 4 aktivitas berikut untuk membuka akses ke Simulasi Titrasi</p>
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
                  <strong>🔒 Tahap Praktikum Virtual Terkunci:</strong> Anda masih memiliki {totalActivities - completedActivitiesCount} aktivitas yang belum diselesaikan dan diperiksa.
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
                  <strong>🎉 Seluruh Aktivitas Selesai Diperiksa!</strong> Anda sekarang dapat mengakses Tahap 2: Praktikum Virtual Titrasi di laboratorium.
                </div>
                <button 
                  type="button" 
                  className="btn-tracker-jump"
                  style={{ background: '#10B981', color: '#fff' }}
                  onClick={handleLanjutKeSimulasi}
                >
                  Buka Praktikum Virtual Sekarang →
                </button>
              </div>
            )}
          </div>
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

              {/* AKTIVITAS 01: INSTRUMEN LABORATORIUM TITRASI (AKTIVITAS PEMBELAJARAN WAJIB) */}
              <div 
                className={`activity-stage-card mt-4 ${isAct1Done ? 'status-completed' : (isAct1InProgress ? 'status-in-progress' : 'status-not-started')}`}
                id="act-1"
              >
                <div className="activity-stage-header">
                  <div className="activity-stage-left">
                    <span className="activity-stage-pill">AKTIVITAS 01</span>
                    <h3 className="activity-stage-title">Instrumen Laboratorium Titrasi Asam Basa</h3>
                  </div>
                  <span className={`activity-status-badge ${isAct1Done ? 'badge-completed' : (isAct1InProgress ? 'badge-in-progress' : 'badge-not-started')}`}>
                    <span className="status-dot"></span>
                    {isAct1Done ? 'Selesai Diperiksa ✓' : (isAct1InProgress ? 'Sedang Dikerjakan' : 'Belum Dimulai')}
                  </span>
                </div>

                <div className="activity-instruction-box">
                  <strong>🎯 Instruksi Pembelajaran:</strong>
                  <p>
                    Klik kartu alat laboratorium di bawah untuk mempelajari visual, fungsi presisi, dan teknik penggunaannya. Setelah mengeksplorasi, jawab pertanyaan evaluasi fungsi alat di bagian bawah kartu.
                  </p>
                </div>

                {/* Grid Pemilihan Alat */}
                <div className="apparatus-selector-grid mt-3">
                  {alatBahanTitrasi.map((alat) => (
                    <button
                      key={alat.id}
                      type="button"
                      className={`btn-apparatus-card ${selectedAlatId === alat.id ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedAlatId(alat.id);
                        simpanAktivitasKeStorage({ selectedAlatId: alat.id });
                      }}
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

                {/* Bagian Soal Evaluasi Aktivitas 01 */}
                <div className="activity-eval-section mt-4" style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--color-border, #334155)' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase' }}>
                    Pertanyaan Pemahaman Aktivitas 01
                  </span>
                  <p style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--color-text-primary, #f8fafc)' }}>
                    Alat laboratorium volumetri manakah yang berfungsi khusus untuk menampung, mengukur, dan meneteskan larutan standar penitrasi (titran) secara presisi dengan ketelitian hingga 0,01 mL?
                  </p>

                  <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.8rem' }}>
                    {[
                      {
                        id: 'a',
                        text: 'Buret (dilengkapi kran pengatur tetesan presisi dan garis skala 0,1 hingga 0,01 mL)',
                        benar: true,
                        alasan: 'Tepat sekali! Buret adalah instrumen silinder kaca berskala presisi tinggi dengan kran di ujung bawahnya untuk meneteskan larutan titran secara terkontrol.'
                      },
                      {
                        id: 'b',
                        text: 'Gelas Kimia (Beaker Glass)',
                        benar: false,
                        alasan: 'Kurang tepat. Gelas kimia hanya berfungsi sebagai wadah penampung larutan sementara, bukan instrumen volumetri berketelitian tinggi.'
                      },
                      {
                        id: 'c',
                        text: 'Tabung Reaksi (Test Tube)',
                        benar: false,
                        alasan: 'Keliru. Tabung reaksi digunakan untuk pengujian kualitatif reaksi kimia berskala kecil tanpa skala pengukuran volume.'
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
                    Status: {isAct1Done ? 'Telah diperiksa dan tersimpan di progres belajar' : 'Silakan eksplorasi alat titrasi dan pilih jawaban evaluasi'}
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

              {/* AKTIVITAS 02: KALKULATOR & LATIHAN TITRASI (AKTIVITAS PEMBELAJARAN WAJIB) */}
              <div 
                className={`activity-stage-card mt-4 ${isAct2Done ? 'status-completed' : (isAct2InProgress ? 'status-in-progress' : 'status-not-started')}`}
                id="act-2"
              >
                <div className="activity-stage-header">
                  <div className="activity-stage-left">
                    <span className="activity-stage-pill">AKTIVITAS 02</span>
                    <h3 className="activity-stage-title">Kalkulator &amp; Latihan Perhitungan Titrasi</h3>
                  </div>
                  <span className={`activity-status-badge ${isAct2Done ? 'badge-completed' : (isAct2InProgress ? 'badge-in-progress' : 'badge-not-started')}`}>
                    <span className="status-dot"></span>
                    {isAct2Done ? 'Selesai Diperiksa ✓' : (isAct2InProgress ? 'Sedang Dikerjakan' : 'Belum Dimulai')}
                  </span>
                </div>

                <div className="activity-instruction-box">
                  <strong>🎯 Instruksi Pembelajaran:</strong>
                  <p>
                    Ubah nilai volume dan konsentrasi titran pada formulir kalkulator interaktif di bawah untuk melihat kalkulasi molaritas analit secara otomatis. Setelah itu, selesaikan soal latihan perhitungan stoikiometri netralisasi di bawah.
                  </p>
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
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setCalcVa(val);
                        simpanAktivitasKeStorage({ calcVa: val });
                      }}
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
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setCalcVb(val);
                        simpanAktivitasKeStorage({ calcVb: val });
                      }}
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
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setCalcMb(val);
                        simpanAktivitasKeStorage({ calcMb: val });
                      }}
                      className="calc-input"
                    />
                  </div>
                </div>

                <div className="calc-result-badge mt-3">
                  <span>Hasil Molaritas Analit Asam (Ma): <strong className="text-cyan">{hitungMolaritasAnalit()} M</strong></span>
                </div>

                {/* Bagian Soal Evaluasi Aktivitas 02 */}
                <div className="activity-eval-section mt-4" style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--color-border, #334155)' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase' }}>
                    Pertanyaan Pemahaman Aktivitas 02
                  </span>
                  <p style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--color-text-primary, #f8fafc)' }}>
                    Sebanyak 20 mL larutan H₂SO₄ (asam bervalensi a = 2) tepat dinetralkan oleh 30 mL larutan NaOH 0,1 M (basa bervalensi b = 1). Berapakah konsentrasi (Ma) larutan H₂SO₄ tersebut?
                  </p>

                  <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.8rem' }}>
                    {[
                      {
                        id: 'a',
                        text: '0,075 M (Rumus: Ma × Va × a = Mb × Vb × b → Ma × 20 × 2 = 0,1 × 30 × 1 → Ma × 40 = 3,0 → Ma = 0,075 M)',
                        benar: true,
                        alasan: 'Tepat sekali! Karena H₂SO₄ adalah asam diprotik (a = 2), perhitungannya adalah Ma = (0,1 M × 30 mL × 1) / (20 mL × 2) = 3,0 / 40 = 0,075 M.'
                      },
                      {
                        id: 'b',
                        text: '0,150 M',
                        benar: false,
                        alasan: 'Kurang tepat. Angka 0,150 M didapat jika lupa memperhitungkan valensi asam H₂SO₄ yang memiliki 2 ion H⁺ (a = 2).'
                      },
                      {
                        id: 'c',
                        text: '0,300 M',
                        benar: false,
                        alasan: 'Keliru. Periksa kembali substitusi valensi asam dan volume analit pada persamaan titrasi.'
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
                    Status: {isAct2Done ? 'Telah diperiksa dan tersimpan di progres belajar' : 'Silakan gunakan kalkulator dan pilih jawaban latihan'}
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

              {/* AKTIVITAS 03: PEMILIHAN INDIKATOR TITRASI (AKTIVITAS PEMBELAJARAN WAJIB) */}
              <div 
                className={`activity-stage-card mt-4 ${isAct3Done ? 'status-completed' : (isAct3InProgress ? 'status-in-progress' : 'status-not-started')}`}
                id="act-3"
              >
                <div className="activity-stage-header">
                  <div className="activity-stage-left">
                    <span className="activity-stage-pill">AKTIVITAS 03</span>
                    <h3 className="activity-stage-title">Pemilihan Indikator Titrasi Berdasarkan Trayek pH</h3>
                  </div>
                  <span className={`activity-status-badge ${isAct3Done ? 'badge-completed' : (isAct3InProgress ? 'badge-in-progress' : 'badge-not-started')}`}>
                    <span className="status-dot"></span>
                    {isAct3Done ? 'Selesai Diperiksa ✓' : (isAct3InProgress ? 'Sedang Dikerjakan' : 'Belum Dimulai')}
                  </span>
                </div>

                <div className="activity-instruction-box">
                  <strong>🎯 Instruksi Pembelajaran:</strong>
                  <p>
                    Pelajari tabel perbandingan trayek pH dan perubahan warna indikator titrasi di bawah. Pilihlah indikator dengan trayek pH yang berimpit dengan daerah lonjakan kurva di sekitar titik ekuivalen, lalu jawab pertanyaan analisis pemilihan indikator di bagian bawah kartu.
                  </p>
                </div>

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
                            <div className="table-indicator-color-cell">
                              <span 
                                className="indicator-color-chip" 
                                style={{ 
                                  backgroundColor: ind.warnaAsam,
                                  border: (ind.warnaAsam === '#ffffff' || ind.warnaAsam === '#fff') ? '1.5px solid #cbd5e1' : undefined
                                }}
                                title={`Warna Asam`}
                              ></span>
                              <span className="chip-arrow" aria-hidden="true">➔</span>
                              <span 
                                className="indicator-color-chip" 
                                style={{ 
                                  backgroundColor: ind.warnaBasa,
                                  border: (ind.warnaBasa === '#ffffff' || ind.warnaBasa === '#fff') ? '1.5px solid #cbd5e1' : undefined
                                }}
                                title={`Warna Basa`}
                              ></span>
                              <strong className="chip-text">{ind.perubahan}</strong>
                            </div>
                          </td>
                          <td>{ind.cocokUntuk}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Bagian Soal Evaluasi Aktivitas 03 */}
                <div className="activity-eval-section mt-4" style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--color-border, #334155)' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase' }}>
                    Pertanyaan Pemahaman Aktivitas 03
                  </span>
                  <p style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--color-text-primary, #f8fafc)' }}>
                    Pada titrasi larutan asam asetat (CH₃COOH, asam lemah) dengan larutan standar NaOH (basa kuat), titik ekuivalen tercapai pada pH sekitar 8,8 (garam basa terhidrolisis). Manakah indikator yang paling tepat digunakan agar titik akhir titrasi berimpit dengan titik ekuivalen?
                  </p>

                  <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.8rem' }}>
                    {[
                      {
                        id: 'a',
                        text: 'Fenolftalein / PP (Trayek pH 8,3 – 10,0; Tidak Berwarna → Merah Muda Seulas)',
                        benar: true,
                        alasan: 'Tepat sekali! Trayek perubahan pH fenolftalein (8,3 – 10,0) memotong sempurna daerah lonjakan pH di sekitar titik ekuivalen garam basa CH₃COONa (pH ~8,8).'
                      },
                      {
                        id: 'b',
                        text: 'Metil Merah (Trayek pH 4,2 – 6,3; Merah → Kuning)',
                        benar: false,
                        alasan: 'Kurang tepat. Metil merah akan berubah warna terlalu awal (pada kondisi masih asam) jauh sebelum titik ekuivalen tercapai.'
                      },
                      {
                        id: 'c',
                        text: 'Metil Jingga (Trayek pH 3,1 – 4,4; Merah → Kuning)',
                        benar: false,
                        alasan: 'Keliru. Metil jingga cocok untuk titrasi basa lemah dengan asam kuat yang titik ekuivalennya berada pada rentang asam (pH < 7).'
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
                    Status: {isAct3Done ? 'Telah diperiksa dan tersimpan di progres belajar' : 'Silakan amati tabel indikator dan pilih jawaban kuis'}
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

              {/* AKTIVITAS 04: SIMULATOR KURVA TITRASI (AKTIVITAS PEMBELAJARAN WAJIB) */}
              <div 
                className={`activity-stage-card mt-4 ${isAct4Done ? 'status-completed' : (isAct4InProgress ? 'status-in-progress' : 'status-not-started')}`}
                id="act-4"
              >
                <div className="activity-stage-header">
                  <div className="activity-stage-left">
                    <span className="activity-stage-pill">AKTIVITAS 04</span>
                    <h3 className="activity-stage-title">Simulator Dinamis Kurva Titrasi &amp; Titik Ekuivalen</h3>
                  </div>
                  <span className={`activity-status-badge ${isAct4Done ? 'badge-completed' : (isAct4InProgress ? 'badge-in-progress' : 'badge-not-started')}`}>
                    <span className="status-dot"></span>
                    {isAct4Done ? 'Selesai Diperiksa ✓' : (isAct4InProgress ? 'Sedang Dikerjakan' : 'Belum Dimulai')}
                  </span>
                </div>

                <div className="activity-instruction-box">
                  <strong>🎯 Instruksi Pembelajaran:</strong>
                  <p>
                    Geser slider volume larutan NaOH 0,1 M yang ditambahkan dari buret untuk mengamati perubahan pH dan transisi warna indikator fenolftalein. Kemudian selesaikan pertanyaan analisis karakteristik kurva titrasi di bagian bawah kartu.
                  </p>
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
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setSimVolumeNaOH(val);
                      simpanAktivitasKeStorage({ simVolumeNaOH: val });
                    }}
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

                {/* Bagian Soal Evaluasi Aktivitas 04 */}
                <div className="activity-eval-section mt-4" style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--color-border, #334155)' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase' }}>
                    Pertanyaan Pemahaman Aktivitas 04
                  </span>
                  <p style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--color-text-primary, #f8fafc)' }}>
                    Berdasarkan simulator dinamis kurva titrasi di atas, apa yang terjadi pada nilai pH dan penampakan larutan ketika volume NaOH yang ditambahkan tepat mencapai 20,0 mL (titik ekuivalen)?
                  </p>

                  <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.8rem' }}>
                    {[
                      {
                        id: 'a',
                        text: 'pH melonjak tajam mencapai angka 7,0 (netral) dan warna larutan mulai memperlihatkan rona merah muda seulas sebagai tanda tercapainya titik akhir titrasi.',
                        benar: true,
                        alasan: 'Tepat sekali! Pada volume 20,0 mL, seluruh 2,0 mmol ion H⁺ dari HCl tepat dinetralkan oleh 2,0 mmol ion OH⁻ dari NaOH membentuk larutan garam netral (pH 7,0), dan indikator PP mulai berubah warna.'
                      },
                      {
                        id: 'b',
                        text: 'pH larutan turun mendekati 0 dan terbentuk endapan putih pekat di dasar labu erlenmeyer.',
                        benar: false,
                        alasan: 'Kurang tepat. Reaksi asam kuat HCl dengan basa kuat NaOH menghasilkan garam NaCl yang larut sempurna dalam air tanpa endapan, serta pH meningkat menuju netral.'
                      },
                      {
                        id: 'c',
                        text: 'pH larutan tetap bertahan konstan di angka 1,1 tanpa ada perubahan warna sama sekali.',
                        benar: false,
                        alasan: 'Keliru. Penambahan titran di dekat titik ekuivalen memicu lonjakan kurva pH yang sangat curam.'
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
                    Status: {isAct4Done ? 'Telah diperiksa dan tersimpan di progres belajar' : 'Silakan gerakkan slider kurva dan pilih jawaban evaluasi'}
                  </span>
                  {isAllActivitiesDone ? (
                    <button 
                      type="button" 
                      className="btn-next-stage"
                      style={{ background: '#10B981', color: '#fff', borderColor: '#10B981' }}
                      onClick={handleLanjutKeSimulasi}
                    >
                      Buka Praktikum Virtual Sekarang →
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
              PINTASAN & GERBANG PRAKTIKUM VIRTUAL MODUL 03 (GATEKEEPER)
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
                  Gerbang Praktikum Virtual: Titrasi Asam Basa
                </h2>
              </div>
            </div>

            <p className="gatekeeper-lead">
              Laboratorium Virtual Titrasi Asam Basa dirancang untuk mensimulasikan penggunaan buret digital, titran NaOH, pengamatan titik akhir titrasi, plotting kurva netralisasi secara interaktif, dan penentuan konsentrasi analit.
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
                    <p>Silakan masuk ke ruang laboratorium virtual untuk mengoperasikan buret titrasi digital dan menyelesaikan Uji Pemahaman 5 Soal di halaman berikutnya.</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-hero-primary btn-launch-sim-unlocked"
                    onClick={handleLanjutKeSimulasi}
                  >
                    <span>🚀 Masuk ke Tahap 2: Praktikum Virtual Titrasi →</span>
                  </button>
                </div>
              ) : (
                <div className="gatekeeper-locked-flow">
                  <div className="locked-msg-box">
                    <strong>⚠️ Tahap 2: Praktikum Virtual masih terkunci.</strong>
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
