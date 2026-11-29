import React, { useState, useEffect, useRef } from 'react';
import { markModuleCompleted } from '../utils/storage';
import { modul03Meta, alatBahanTitrasi, latihanSoalModul03 } from '../data/modul03Data';
import { saveQuizResultToFirestore, auth } from '../firebase';

/**
 * Halaman Virtual Laboratory Modul 03: Praktikum Virtual Titrasi Asam Basa
 * Skenario: Penentuan Konsentrasi Larutan HCl Menggunakan Larutan Standar NaOH 0,10 M
 * Fitur: Simulasi Native Titrasi Digital Presisi + Integrasi ChemCollective Virtual Lab
 * Sesuai Dokumen Spesifikasi Diktum F
 * 
 * Alur Kerja Terpadu Siswa:
 * 1. Simulasi Titrasi Buret Digital Interaktif
 * 2. Tempat Pengamatan Data Volumetri & Kurva Titrasi
 * 3. Uji Pemahaman Konsep (5 Soal Pilihan Ganda - Tersimpan Otomatis saat Refresh)
 * 4. Pengiriman Hasil Pengerjaan & Pengamatan Langsung ke Guru (Cloud Firestore)
 */

const STORAGE_KEY_VLAB03 = 'titralab_vlab03_state';

const defaultPengamatanModul03 = [
  { id: 'va', label: 'Volume Larutan Analit HCl (Va)', nilai: '25,00 mL', status: 'Tepat' },
  { id: 'mb', label: 'Konsentrasi Titran NaOH Standar (Mb)', nilai: '0,10 M', status: 'Tepat' },
  { id: 'vb', label: 'Volume NaOH Saat Titik Akhir / Ekuivalen (Vb)', nilai: '20,00 mL', status: 'Tepat' },
  { id: 'indikator', label: 'Perubahan Warna Indikator PP', nilai: 'Tidak Berwarna → Merah Muda Seulas', status: 'Tepat' },
  { id: 'ph_ekiv', label: 'Nilai pH pada Titik Ekuivalen', nilai: '7,00 (Netral)', status: 'Tepat' }
];

export default function VirtualLab03({ onNavigate, completedModules = [], onModuleCompleted, currentUser }) {
  // State Tahapan Praktikum (Tahap 1 s/d 4)
  const [activeStage, setActiveStage] = useState(2); // Default di Tahap 2 (Proses Titrasi)

  // State Simulasi Titrasi Native Real-Time
  // Parameter Analit: HCl 25,00 mL, konsentrasi 0,08 M (mol H+ = 2,00 mmol)
  // Parameter Titran: NaOH 0,10 M di buret (Titik Ekuivalen tercapai tepat di V = 20,00 mL)
  const [volumeTitran, setVolumeTitran] = useState(0.0); // mL ditambahkan
  const [isStirrerActive, setIsStirrerActive] = useState(true);
  const [isIndicatorAdded, setIsIndicatorAdded] = useState(true);

  // State Lembar Pengamatan Siswa
  const [dataPengamatan, setDataPengamatan] = useState(defaultPengamatanModul03);

  // State Input Perhitungan Siswa di Tahap 4
  const [inputMaUser, setInputMaUser] = useState('');
  const [isHitunganBenar, setIsHitunganBenar] = useState(null);
  const [kesimpulanUser, setKesimpulanUser] = useState('');
  const [isKesimpulanSaved, setIsKesimpulanSaved] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // State 5 Soal Uji Pemahaman Hasil Praktikum Titrasi
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [jawabanQuiz, setJawabanQuiz] = useState({});
  const [isQuizSelesai, setIsQuizSelesai] = useState(false);
  const [skorQuiz, setSkorQuiz] = useState(0);

  // State Pengiriman ke Database Guru
  const [isSubmittingToTeacher, setIsSubmittingToTeacher] = useState(false);
  const [isSubmittedToTeacher, setIsSubmittedToTeacher] = useState(false);
  const [teacherSubmissionStatus, setTeacherSubmissionStatus] = useState(null);

  // 1. Muat draft pengerjaan dari localStorage saat dibuka / direfresh
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VLAB03);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.jawabanQuiz && typeof parsed.jawabanQuiz === 'object') {
          setJawabanQuiz(parsed.jawabanQuiz);
        }
        if (typeof parsed.currentQuizIdx === 'number') {
          setCurrentQuizIdx(parsed.currentQuizIdx);
        }
        if (parsed.isQuizSelesai) {
          setIsQuizSelesai(true);
          setSkorQuiz(Number(parsed.skorQuiz) || 0);
        }
        if (typeof parsed.inputMaUser === 'string') setInputMaUser(parsed.inputMaUser);
        if (typeof parsed.kesimpulanUser === 'string') setKesimpulanUser(parsed.kesimpulanUser);
        if (Array.isArray(parsed.dataPengamatan) && parsed.dataPengamatan.length > 0) {
          setDataPengamatan(parsed.dataPengamatan);
        }
        if (parsed.isSubmittedToTeacher) setIsSubmittedToTeacher(true);
      }
    } catch (e) {
      console.warn('Gagal membaca draft evaluasi VLab 03 dari localStorage:', e);
    }
  }, []);

  // 2. Simpan draft secara kontinu ke localStorage
  const simpanDraft = (updatedJawaban, updatedIndex, updatedSelesai, updatedSkor, updatedMa, updatedKesimpulan, updatedSubmitted) => {
    try {
      const draft = {
        jawabanQuiz: updatedJawaban !== undefined ? updatedJawaban : jawabanQuiz,
        currentQuizIdx: updatedIndex !== undefined ? updatedIndex : currentQuizIdx,
        isQuizSelesai: updatedSelesai !== undefined ? updatedSelesai : isQuizSelesai,
        skorQuiz: updatedSkor !== undefined ? updatedSkor : skorQuiz,
        inputMaUser: updatedMa !== undefined ? updatedMa : inputMaUser,
        kesimpulanUser: updatedKesimpulan !== undefined ? updatedKesimpulan : kesimpulanUser,
        dataPengamatan,
        isSubmittedToTeacher: updatedSubmitted !== undefined ? updatedSubmitted : isSubmittedToTeacher,
        waktuUpdate: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY_VLAB03, JSON.stringify(draft));
    } catch (e) {
      console.warn('Gagal menyimpan draft VLab 03 ke localStorage:', e);
    }
  };

  const handlePilihJawabanQuiz = (idx, key) => {
    if (isQuizSelesai) return;
    const updated = { ...jawabanQuiz, [idx]: key };
    setJawabanQuiz(updated);
    simpanDraft(updated, currentQuizIdx, isQuizSelesai, skorQuiz, inputMaUser, kesimpulanUser);
  };

  const handleGantiSoal = (idx) => {
    setCurrentQuizIdx(idx);
    simpanDraft(jawabanQuiz, idx, isQuizSelesai, skorQuiz, inputMaUser, kesimpulanUser);
  };

  // Handler pengiriman pengerjaan dan pengamatan ke database Guru (Firestore)
  const kirimPengerjaanKeGuru = async (skorHitung, benarCount) => {
    setIsSubmittingToTeacher(true);
    setTeacherSubmissionStatus({
      success: null,
      message: 'Sedang menghubungkan ke Cloud Firestore Guru...'
    });

    const activeUser = auth?.currentUser || currentUser;
    const studentName = activeUser?.displayName || (activeUser?.email ? activeUser.email.split('@')[0] : 'Siswa TitraLab');
    const studentEmail = activeUser?.email || '';
    const studentId = activeUser?.uid || '';

    const rincianSoal = latihanSoalModul03.map((s, idx) => {
      const userKey = jawabanQuiz[idx];
      const optUser = s.pilihan.find(p => p.key === userKey);
      const optKey = s.pilihan.find(p => p.key === s.kunci);
      return {
        id: s.id,
        soalId: s.id,
        topik: s.topik,
        pertanyaan: s.pertanyaan,
        jawabanTerpilihId: userKey || null,
        jawabanSiswaKey: userKey || null,
        jawabanSiswaText: optUser ? (optUser.text || optUser.label) : null,
        kunciJawaban: s.kunci,
        kunciJawabanText: optKey ? (optKey.text || optKey.label) : null,
        isBenar: userKey === s.kunci,
        pembahasan: s.pembahasan
      };
    });

    try {
      const res = await saveQuizResultToFirestore({
        studentId,
        studentName,
        studentEmail,
        quizType: 'Praktikum Virtual Modul 03: Titrasi Asam Basa',
        skor: skorHitung !== undefined ? skorHitung : skorQuiz,
        benar: benarCount !== undefined ? benarCount : 0,
        total: latihanSoalModul03.length,
        jawabanSiswa: jawabanQuiz,
        rincianSoal,
        dataPengamatan,
        catatanSiswa: kesimpulanUser || `Perhitungan Ma: ${inputMaUser} M (Analit HCl 25 mL, Titran NaOH 0,10 M)`,
        attemptCount: 1,
        status: 'submitted',
        submittedAt: new Date().toISOString()
      });

      setIsSubmittingToTeacher(false);
      if (res && res.success) {
        setIsSubmittedToTeacher(true);
        setTeacherSubmissionStatus({
          success: true,
          message: `Seluruh hasil pengerjaan kuis dan lembar pengamatan berhasil terkirim ke database Guru atas nama ${res.payload?.studentName || studentName}.`
        });
        simpanDraft(jawabanQuiz, currentQuizIdx, true, skorHitung !== undefined ? skorHitung : skorQuiz, inputMaUser, kesimpulanUser, true);
      } else {
        setTeacherSubmissionStatus({
          success: false,
          message: res?.message || 'Data telah tersimpan aman di peramban lokal. Periksa koneksi internet untuk mengirimkan ke database Guru.'
        });
      }
    } catch (err) {
      setIsSubmittingToTeacher(false);
      setTeacherSubmissionStatus({
        success: false,
        message: err.message || 'Koneksi database bermasalah. Hasil Anda tetap tersimpan di perangkat ini.'
      });
    }
  };

  const handleSelesaikanQuiz = async () => {
    let benar = 0;
    latihanSoalModul03.forEach((soal, idx) => {
      if (jawabanQuiz[idx] === soal.kunci) {
        benar += 1;
      }
    });
    const skor = benar * 20;
    setSkorQuiz(skor);
    setIsQuizSelesai(true);
    simpanDraft(jawabanQuiz, currentQuizIdx, true, skor, inputMaUser, kesimpulanUser);

    // Kirim otomatis ke database Guru
    await kirimPengerjaanKeGuru(skor, benar);
  };

  const handleResetQuiz = () => {
    setJawabanQuiz({});
    setIsQuizSelesai(false);
    setCurrentQuizIdx(0);
    setSkorQuiz(0);
    setIsSubmittedToTeacher(false);
    setTeacherSubmissionStatus(null);
    simpanDraft({}, 0, false, 0, inputMaUser, kesimpulanUser, false);
  };

  // Kalkulasi Kimiawi Real-Time (Stoikiometri Asam Kuat - Basa Kuat)
  const molHAwal = 25.0 * 0.08; // 2,00 mmol
  const molOHTerpakai = volumeTitran * 0.10; // mmol

  let currentPh = 1.09;
  let statusTAT = 'Belum Tercapai';
  let warnaErlenmeyer = 'rgba(255, 255, 255, 0.25)'; // Bening tak berwarna

  if (volumeTitran < 20.0) {
    const sisaMolH = molHAwal - molOHTerpakai;
    const volTotal = 25.0 + volumeTitran;
    const hConc = sisaMolH / volTotal;
    currentPh = Math.max(1.09, -Math.log10(hConc));
    statusTAT = 'Belum Tercapai (Larutan Asam Bening)';
    warnaErlenmeyer = 'rgba(255, 255, 255, 0.25)';
  } else if (volumeTitran === 20.0) {
    currentPh = 7.00;
    statusTAT = 'TE TERCAPAI (Titik Ekuivalen & Titik Akhir Terdeteksi!)';
    warnaErlenmeyer = 'rgba(244, 63, 94, 0.55)'; // Merah muda pucat seulas
  } else {
    const sisaMolOH = molOHTerpakai - molHAwal;
    const volTotal = 25.0 + volumeTitran;
    const ohConc = sisaMolOH / volTotal;
    const pOH = -Math.log10(ohConc);
    currentPh = Math.min(12.75, 14.00 - pOH);
    statusTAT = 'Lewat Titik Akhir (Kelebihan NaOH Merah Muda Pekat)';
    warnaErlenmeyer = '#f43f5e'; // Merah muda pekat
  }

  // Kontrol Penambahan Titran Buret
  const handleAddVolume = (tetes) => {
    setVolumeTitran((prev) => {
      const nextVal = Math.min(50.0, parseFloat((prev + tetes).toFixed(2)));
      return nextVal;
    });
  };

  const handleResetTitration = () => {
    setVolumeTitran(0.0);
    setInputMaUser('');
    setIsHitunganBenar(null);
  };

  // Verifikasi Perhitungan Siswa
  const handleVerifikasiHitungan = () => {
    const val = parseFloat(inputMaUser.replace(',', '.'));
    if (Math.abs(val - 0.08) < 0.005) {
      setIsHitunganBenar(true);
    } else {
      setIsHitunganBenar(false);
    }
  };

  // Simpan Kesimpulan & Selesaikan Praktikum
  const handleSimpanKesimpulan = () => {
    if (kesimpulanUser.trim().length > 10) {
      setIsKesimpulanSaved(true);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3500);
    } else {
      alert('Tuliskan kesimpulan praktikum Anda minimal 1 kalimat lengkap.');
    }
  };

  const handleSelesaikanPraktikum = () => {
    const updated = markModuleCompleted(3);
    if (onModuleCompleted) onModuleCompleted(updated);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  const isCompleted = completedModules.includes(3) || completedModules.includes('modul-3');

  // Generator Data Titik Plot Kurva Titrasi
  const generateCurvePoints = () => {
    const points = [];
    for (let v = 0; v <= 40; v += 1) {
      const molOH = v * 0.10;
      let p = 7.0;
      if (v < 20) {
        const sisa = (25.0 * 0.08) - molOH;
        const h = sisa / (25.0 + v);
        p = -Math.log10(h);
      } else if (v === 20) {
        p = 7.0;
      } else {
        const sisaOH = molOH - (25.0 * 0.08);
        const oh = sisaOH / (25.0 + v);
        p = 14.0 - (-Math.log10(oh));
      }
      points.push({ v, p: parseFloat(p.toFixed(2)) });
    }
    return points;
  };

  const curveData = generateCurvePoints();

  return (
    <div className="vlab-page-container">
      {/* Toast Notifikasi */}
      {showToast && (
        <div className="vlab-toast-notification" role="status" aria-live="polite">
          <span className="toast-icon" aria-hidden="true">🎉</span>
          <div className="toast-text">
            <strong>Praktikum Titrasi Berhasil Tuntas!</strong>
            <p>Progres kelulusan Modul 03 telah diperbarui dan tercatat pada sistem belajar Anda.</p>
          </div>
        </div>
      )}

      {/* ====================================================================
          1. HEADER VIRTUAL LABORATORY MODUL 03
          ==================================================================== */}
      <header className="vlab-header-hero">
        <div className="container vlab-header-inner">
          <div className="vlab-top-nav-bar">
            <button
              type="button"
              className="vlab-back-button"
              onClick={() => onNavigate && onNavigate('modul')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Kembali ke Modul 03</span>
            </button>

            <div className="vlab-badges-group">
              <span className="vlab-badge vlab-badge-modul">MODUL 03</span>
              <span className="vlab-badge vlab-badge-lab">VIRTUAL LABORATORY</span>
              <span className="vlab-badge vlab-badge-chem">ChemCollective Rujukan</span>
              <span className="vlab-badge vlab-badge-interactive">Simulasi Native Presisi</span>
            </div>
          </div>

          <div className="vlab-hero-content">
            <h1 className="vlab-main-title">
              Praktikum Virtual <span className="text-cyan-glow">Titrasi Asam Basa</span>
            </h1>
            <p className="vlab-hero-desc">
              Skenario Praktikum: <strong>Penentuan Konsentrasi Larutan HCl Menggunakan Larutan Standar NaOH 0,10 M</strong>. Operasikan buret digital, amati perubahan warna indikator fenolftalein secara real-time, rekam data titik ekuivalen, dan hitung konsentrasi analit asam secara stoikiometris.
            </p>
          </div>
        </div>
      </header>

      {/* Konten Utama Terstruktur */}
      <main className="container vlab-content-flow">
        {/* ====================================================================
            PANDUAN ALUR PENGERJAAN PRAKTIKUM SISWA
            ==================================================================== */}
        <section className="vlab-workflow-guide-card" aria-label="Alur Pengerjaan Siswa">
          <div className="vlab-workflow-header">
            <span className="workflow-badge">PETUNJUK PENGERJAAN SISWA</span>
            <h2 className="workflow-title">Alur Pelaksanaan Praktikum Titrasi Asam Basa:</h2>
          </div>
          <div className="vlab-workflow-steps-grid">
            <div className="workflow-step-item">
              <span className="step-num">1</span>
              <div className="step-content">
                <strong>Simulasi Titrasi Digital</strong>
                <p>Kran buret digital dibuka untuk meneteskan titran NaOH hingga mencapai titik akhir titrasi.</p>
              </div>
            </div>
            <div className="workflow-step-item">
              <span className="step-num">2</span>
              <div className="step-content">
                <strong>Lembar Pengamatan</strong>
                <p>Amati kurva pH, catat volume NaOH terpakai, dan hitung konsentrasi analit HCl (Ma).</p>
              </div>
            </div>
            <div className="workflow-step-item">
              <span className="step-num">3</span>
              <div className="step-content">
                <strong>Uji Pemahaman (5 Soal)</strong>
                <p>Jawab butir soal evaluasi titrasi (jawaban tersimpan otomatis saat direfresh).</p>
              </div>
            </div>
            <div className="workflow-step-item">
              <span className="step-num">4</span>
              <div className="step-content">
                <strong>Kirim ke Guru</strong>
                <p>Kirim hasil pengerjaan kuis beserta data pengamatan langsung ke database penilaian Guru.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            2. INFORMASI & TUJUAN PRAKTIKUM (Diktum F)
            ==================================================================== */}
        <section className="vlab-info-cards-grid" aria-label="Informasi Praktikum">
          <article className="vlab-info-card">
            <div className="vlab-info-icon-wrapper icon-duration" aria-hidden="true">⏱️</div>
            <div className="vlab-info-body">
              <span className="vlab-info-label">Durasi Praktikum</span>
              <strong className="vlab-info-val">{modul03Meta.durasi}</strong>
            </div>
          </article>

          <article className="vlab-info-card">
            <div className="vlab-info-icon-wrapper icon-difficulty" aria-hidden="true">⚗️</div>
            <div className="vlab-info-body">
              <span className="vlab-info-label">Jenis Kegiatan</span>
              <strong className="vlab-info-val">Titrasi Volumetri Digital</strong>
            </div>
          </article>

          <article className="vlab-info-card">
            <div className="vlab-info-icon-wrapper icon-activity" aria-hidden="true">🔬</div>
            <div className="vlab-info-body">
              <span className="vlab-info-label">Platform Rujukan</span>
              <strong className="vlab-info-val">ChemCollective Virtual Lab</strong>
            </div>
          </article>
        </section>

        {/* Card Tujuan Praktikum */}
        <section className="vlab-card-block" aria-labelledby="tujuan-titrasi-title">
          <div className="vlab-card-head-row">
            <div className="vlab-card-icon-pill" aria-hidden="true">🎯</div>
            <div>
              <span className="vlab-card-eyebrow">Capaian Praktikum</span>
              <h2 id="tujuan-titrasi-title" className="vlab-card-title">Tujuan Praktikum Virtual Titrasi</h2>
            </div>
          </div>

          <ol className="vlab-goals-list">
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">1</span>
              <p>Mengenali peralatan dan bahan yang digunakan dalam analisis titrasi asam basa.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">2</span>
              <p>Mempraktikkan prosedur pengoperasian buret dan penetesan larutan standar secara bertahap.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">3</span>
              <p>Mengamati perubahan warna indikator fenolftalein pada titik akhir titrasi secara visual.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">4</span>
              <p>Menentukan volume titran NaOH yang diperlukan untuk mencapai titik ekuivalen.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">5</span>
              <p>Membedakan titik ekuivalen teoritis dan titik akhir titrasi eksperimental.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">6</span>
              <p>Menghitung konsentrasi molaritas larutan HCl berdasarkan persamaan Ma × Va = Mb × Vb.</p>
            </li>
          </ol>
        </section>

        {/* ====================================================================
            3. NAVIGASI 4 TAHAP PRAKTIKUM (Diktum F)
            ==================================================================== */}
        <div className="titration-stage-nav-tabs">
          <button
            type="button"
            className={`btn-stage-tab ${activeStage === 1 ? 'active' : ''}`}
            onClick={() => setActiveStage(1)}
          >
            <span>TAHAP 1</span>
            <strong>Pengenalan Alat &amp; Bahan</strong>
          </button>
          <button
            type="button"
            className={`btn-stage-tab ${activeStage === 2 ? 'active' : ''}`}
            onClick={() => setActiveStage(2)}
          >
            <span>TAHAP 2</span>
            <strong>Proses Titrasi Digital</strong>
          </button>
          <button
            type="button"
            className={`btn-stage-tab ${activeStage === 3 ? 'active' : ''}`}
            onClick={() => setActiveStage(3)}
          >
            <span>TAHAP 3</span>
            <strong>Kurva Titrasi &amp; Titik Akhir</strong>
          </button>
          <button
            type="button"
            className={`btn-stage-tab ${activeStage === 4 ? 'active' : ''}`}
            onClick={() => setActiveStage(4)}
          >
            <span>TAHAP 4</span>
            <strong>Analisis &amp; Perhitungan Konsentrasi</strong>
          </button>
        </div>

        {/* ====================================================================
            KONTEN TAHAP 1: PENGENALAN ALAT & BAHAN
            ==================================================================== */}
        {activeStage === 1 && (
          <section className="vlab-card-block" aria-labelledby="stage-1-title">
            <div className="vlab-card-head-row">
              <div className="vlab-card-icon-pill" aria-hidden="true">🧪</div>
              <div>
                <span className="vlab-card-eyebrow">Tahap 1 Praktikum</span>
                <h2 id="stage-1-title" className="vlab-card-title">Inventaris Peralatan dan Bahan Titrasi</h2>
              </div>
            </div>

            <p className="vlab-card-desc">
              Sebelum memulai penambahan zat, kenali fungsi masing-masing komponen instrumen dalam praktikum volumetri:
            </p>

            <div className="vlab-steps-grid">
              {alatBahanTitrasi.slice(0, 6).map((alat) => (
                <article key={alat.id} className="vlab-step-card">
                  <div className="step-card-header">
                    <span className="step-badge">{alat.kategori}</span>
                    <span className="step-icon" aria-hidden="true">{alat.ikon}</span>
                  </div>
                  <h3 className="step-title">{alat.nama}</h3>
                  <p className="step-desc">{alat.fungsi}</p>
                </article>
              ))}
            </div>

            <div className="stage-next-row mt-4">
              <button
                type="button"
                className="btn btn-hero-primary"
                onClick={() => setActiveStage(2)}
              >
                Lanjut ke Tahap 2: Proses Titrasi Digital →
              </button>
            </div>
          </section>
        )}

        {/* ====================================================================
            KONTEN TAHAP 2: PROSES TITRASI DIGITAL REAL-TIME (Simulasi Native)
            ==================================================================== */}
        {activeStage === 2 && (
          <section className="vlab-card-block" aria-labelledby="stage-2-title">
            <div className="vlab-card-head-row">
              <div className="vlab-card-icon-pill" aria-hidden="true">⚗️</div>
              <div>
                <span className="vlab-card-eyebrow">Tahap 2 Praktikum</span>
                <h2 id="stage-2-title" className="vlab-card-title">Simulasi Operasional Buret &amp; Erlenmeyer Digital</h2>
              </div>
            </div>

            <p className="vlab-card-desc">
              Tambahkan larutan titran NaOH 0,10 M dari buret ke dalam labu erlenmeyer berisi 25,00 mL HCl dan 3 tetes indikator fenolftalein. Amati perubahan warna cairan dan nilai pH secara langsung!
            </p>

            {/* Stage Meja Laboratorium Titrasi Digital */}
            <div className="titration-apparatus-stage">
              {/* Kolom Kiri: Visual Buret & Erlenmeyer */}
              <div className="titration-visual-apparatus">
                {/* Buret Berskala */}
                <div className="digital-buret-unit">
                  <div className="buret-top-funnel"></div>
                  <div className="buret-glass-tube">
                    <div className="buret-scale-mark top">0 mL</div>
                    <div className="buret-scale-mark mid">25 mL</div>
                    <div className="buret-scale-mark btm">50 mL</div>
                    {/* Level Cairan NaOH */}
                    <div
                      className="buret-liquid-level"
                      style={{ height: `${Math.max(10, 100 - (volumeTitran * 1.8))}%` }}
                    >
                      <span className="meniscus-line"></span>
                    </div>
                  </div>
                  {/* Kran Buret */}
                  <div className="buret-stopcock">
                    <div className="stopcock-handle"></div>
                  </div>
                  {/* Ujung Cerat Buret & Tetesan */}
                  <div className="buret-tip">
                    <span className="droplet-anim">💧</span>
                  </div>
                </div>

                {/* Labu Erlenmeyer Berisi Analit */}
                <div className="digital-erlenmeyer-unit">
                  <div className="erlenmeyer-neck"></div>
                  <div className="erlenmeyer-body">
                    {/* Cairan Analit dengan Warna Dinamis */}
                    <div
                      className="erlenmeyer-liquid"
                      style={{
                        backgroundColor: warnaErlenmeyer,
                        height: `${Math.min(95, 45 + (volumeTitran * 0.9))}%`
                      }}
                    >
                      {isStirrerActive && <div className="magnetic-stirrer-bar"></div>}
                    </div>
                  </div>
                  <div className="erlenmeyer-base-pad">Alas Titrasi Putih</div>
                </div>
              </div>

              {/* Kolom Kanan: Panel Kontrol & Display Digital */}
              <div className="titration-controls-dashboard">
                <div className="titration-readout-meter">
                  <div className="meter-card">
                    <span className="meter-label">Volume NaOH Terpakai</span>
                    <strong className="meter-val text-cyan">{volumeTitran.toFixed(2)} mL</strong>
                    <small>Kapasitas Buret: 50,00 mL</small>
                  </div>

                  <div className="meter-card">
                    <span className="meter-label">Sensor pH Meter Digital</span>
                    <strong className="meter-val" style={{ color: currentPh < 7 ? '#EF4444' : currentPh === 7 ? '#10B981' : '#3B82F6' }}>
                      {currentPh.toFixed(2)}
                    </strong>
                    <small>{currentPh < 7 ? 'Suasana Asam' : currentPh === 7 ? 'Netral (TE)' : 'Suasana Basa'}</small>
                  </div>
                </div>

                {/* Status Indikator Visual */}
                <div className="titration-status-banner" style={{ borderColor: warnaErlenmeyer }}>
                  <div className="status-badge-chip" style={{ backgroundColor: warnaErlenmeyer }}></div>
                  <div className="status-text-info">
                    <strong>Status Indikator PP:</strong> {statusTAT}
                  </div>
                </div>

                {/* Tombol Kontrol Penambahan Titran */}
                <div className="titration-buttons-group">
                  <span className="group-title">Buka Kran Buret (Tambah NaOH):</span>
                  <div className="action-btns-row">
                    <button
                      type="button"
                      className="btn-titrate-add"
                      onClick={() => handleAddVolume(0.2)}
                      disabled={volumeTitran >= 50.0}
                    >
                      + 0,2 mL (Tetesan Halus)
                    </button>
                    <button
                      type="button"
                      className="btn-titrate-add"
                      onClick={() => handleAddVolume(0.5)}
                      disabled={volumeTitran >= 50.0}
                    >
                      + 0,5 mL
                    </button>
                    <button
                      type="button"
                      className="btn-titrate-add"
                      onClick={() => handleAddVolume(1.0)}
                      disabled={volumeTitran >= 50.0}
                    >
                      + 1,0 mL
                    </button>
                    <button
                      type="button"
                      className="btn-titrate-add btn-fast"
                      onClick={() => handleAddVolume(5.0)}
                      disabled={volumeTitran >= 50.0}
                    >
                      + 5,0 mL (Cepat)
                    </button>
                  </div>

                  <div className="utility-btns-row mt-3">
                    <button
                      type="button"
                      className="btn-reset-titran"
                      onClick={handleResetTitration}
                    >
                      🔄 Isi Ulang Buret &amp; Reset Titrasi
                    </button>
                    <button
                      type="button"
                      className="btn-stage-advance"
                      onClick={() => setActiveStage(3)}
                    >
                      Lihat Kurva Titrasi (Tahap 3) →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ====================================================================
            KONTEN TAHAP 3: PENGAMATAN TITIK AKHIR & KURVA TITRASI
            ==================================================================== */}
        {activeStage === 3 && (
          <section className="vlab-card-block" aria-labelledby="stage-3-title">
            <div className="vlab-card-head-row">
              <div className="vlab-card-icon-pill" aria-hidden="true">📈</div>
              <div>
                <span className="vlab-card-eyebrow">Tahap 3 Praktikum</span>
                <h2 id="stage-3-title" className="vlab-card-title">Pengamatan Titik Ekuivalen &amp; Kurva Titrasi HCl–NaOH</h2>
              </div>
            </div>

            <div className="curve-stage-grid">
              {/* Display Grafik Kurva SVG Presisi */}
              <div className="curve-graph-card">
                <h4 className="graph-title">Kurva Titrasi 25 mL HCl vs NaOH 0,10 M</h4>
                <div className="svg-graph-wrapper">
                  <svg viewBox="0 0 450 260" className="titration-svg-canvas">
                    {/* Garis Grid Horisontal pH */}
                    <line x1="50" y1="220" x2="420" y2="220" stroke="#17445A" strokeWidth="1" />
                    <line x1="50" y1="165" x2="420" y2="165" stroke="#17445A" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="50" y1="110" x2="420" y2="110" stroke="#17445A" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="50" y1="55" x2="420" y2="55" stroke="#17445A" strokeWidth="1" strokeDasharray="3 3" />

                    {/* Sumbu X & Y */}
                    <line x1="50" y1="20" x2="50" y2="220" stroke="#94A3B8" strokeWidth="2" />
                    <line x1="50" y1="220" x2="430" y2="220" stroke="#94A3B8" strokeWidth="2" />

                    {/* Label Sumbu */}
                    <text x="15" y="224" fill="#94A3B8" fontSize="11">pH 0</text>
                    <text x="15" y="169" fill="#94A3B8" fontSize="11">pH 3,5</text>
                    <text x="15" y="114" fill="#10B981" fontSize="11" fontWeight="bold">pH 7 (TE)</text>
                    <text x="15" y="59" fill="#94A3B8" fontSize="11">pH 10,5</text>
                    <text x="15" y="24" fill="#94A3B8" fontSize="11">pH 14</text>

                    <text x="50" y="240" fill="#94A3B8" fontSize="11">0 mL</text>
                    <text x="142" y="240" fill="#94A3B8" fontSize="11">10 mL</text>
                    <text x="235" y="240" fill="#08B8E5" fontSize="11" fontWeight="bold">20 mL (TE)</text>
                    <text x="327" y="240" fill="#94A3B8" fontSize="11">30 mL</text>
                    <text x="410" y="240" fill="#94A3B8" fontSize="11">40 mL</text>

                    {/* Garis Trayek Indikator PP (pH 8,3 - 10,0) */}
                    <rect x="50" y="70" width="370" height="24" fill="rgba(244, 63, 94, 0.15)" stroke="rgba(244, 63, 94, 0.4)" strokeDasharray="4 2" />
                    <text x="60" y="86" fill="#f43f5e" fontSize="10">Trayek Fenolftalein (pH 8,3 – 10,0)</text>

                    {/* Garis Kurva Titrasi Lengkap */}
                    <path
                      d="M 50 205 Q 180 200 220 180 L 235 110 Q 250 50 420 40"
                      fill="none"
                      stroke="#08B8E5"
                      strokeWidth="3.5"
                    />

                    {/* Titik Eksperimen Siswa Saat Ini */}
                    {(() => {
                      const v = Math.min(40, volumeTitran);
                      const cx = 50 + (v * 9.25);
                      let cy = 205;
                      if (v < 20) {
                        cy = 205 - (v * 1.5);
                      } else if (v === 20) {
                        cy = 110;
                      } else {
                        cy = 110 - ((v - 20) * 3.5);
                      }
                      return (
                        <circle
                          cx={cx}
                          cy={cy}
                          r="6"
                          fill="#f43f5e"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                      );
                    })()}
                  </svg>
                </div>
                <div className="graph-footer-caption">
                  <span>Titik Merah Muda: Posisi titrasi aktual berdasarkan volume NaOH di buret ({volumeTitran.toFixed(2)} mL).</span>
                </div>
              </div>

              {/* Tabel Data Rekaman */}
              <div className="data-records-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                  <h4 className="data-title" style={{ margin: 0 }}>Data Pengamatan Titrasi Volumetri:</h4>
                  <div className="auto-save-indicator-badge">
                    <span>💾</span>
                    <span>Tersimpan Otomatis di Peramban</span>
                  </div>
                </div>
                <div className="data-table-simple">
                  <div className="data-row">
                    <span className="label">Volume Larutan Analit HCl (Va):</span>
                    <strong className="value">25,00 mL</strong>
                  </div>
                  <div className="data-row">
                    <span className="label">Konsentrasi Titran Standar NaOH (Mb):</span>
                    <strong className="value">0,10 M</strong>
                  </div>
                  <div className="data-row">
                    <span className="label">Pembacaan Skala Awal Buret:</span>
                    <strong className="value">0,00 mL</strong>
                  </div>
                  <div className="data-row">
                    <span className="label">Volume NaOH Saat Titik Akhir (Vb):</span>
                    <strong className="value text-cyan">20,00 mL</strong>
                  </div>
                  <div className="data-row">
                    <span className="label">Nilai pH Titik Ekuivalen:</span>
                    <strong className="value text-green">7,00 (Netral)</strong>
                  </div>
                  <div className="data-row">
                    <span className="label">Perubahan Warna Indikator PP:</span>
                    <strong className="value text-pink">Tidak Berwarna → Merah Muda Seulas</strong>
                  </div>
                </div>

                <div className="action-row mt-4">
                  <button
                    type="button"
                    className="btn btn-hero-primary"
                    onClick={() => setActiveStage(4)}
                  >
                    Lanjut ke Tahap 4: Perhitungan Konsentrasi Analit →
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ====================================================================
            KONTEN TAHAP 4: ANALISIS HASIL & PERHITUNGAN KONSENTRASI
            ==================================================================== */}
        {activeStage === 4 && (
          <section className="vlab-card-block" aria-labelledby="stage-4-title">
            <div className="vlab-card-head-row">
              <div className="vlab-card-icon-pill" aria-hidden="true">🧮</div>
              <div>
                <span className="vlab-card-eyebrow">Tahap 4 Praktikum</span>
                <h2 id="stage-4-title" className="vlab-card-title">Analisis Data dan Penentuan Konsentrasi Larutan HCl</h2>
              </div>
            </div>

            <div className="analysis-workspace-grid">
              <div className="calc-form-card">
                <h4>Hitung Konsentrasi Molaritas HCl (Ma):</h4>
                <p>
                  Gunakan persamaan netralisasi: <code>Ma × Va × a = Mb × Vb × b</code> dengan data eksperimen:
                </p>
                <ul>
                  <li>Va = 25,00 mL; a = 1 (valensi asam HCl)</li>
                  <li>Mb = 0,10 M; Vb = 20,00 mL; b = 1 (valensi basa NaOH)</li>
                </ul>

                <div className="calc-input-row mt-3">
                  <label htmlFor="input-ma">Masukkan Hasil Perhitungan Ma (M):</label>
                  <div className="input-with-button">
                    <input
                      id="input-ma"
                      type="text"
                      placeholder="Contoh: 0.08"
                      value={inputMaUser}
                      onChange={(e) => setInputMaUser(e.target.value)}
                      className="vlab-input-calc"
                    />
                    <button
                      type="button"
                      className="btn-check-calc"
                      onClick={handleVerifikasiHitungan}
                    >
                      Periksa Hasil
                    </button>
                  </div>
                </div>

                {isHitunganBenar === true && (
                  <div className="calc-feedback-box correct mt-3">
                    <strong>✓ Perhitungan Anda Tepat Sekali!</strong>
                    <p>Ma = (0,10 M × 20,00 mL) / 25,00 mL = <strong>0,08 M</strong>. Konsentrasi sampel analit HCl berhasil ditentukan!</p>
                  </div>
                )}

                {isHitunganBenar === false && (
                  <div className="calc-feedback-box wrong mt-3">
                    <strong>✕ Perhitungan Belum Tepat.</strong>
                    <p>Coba gunakan rumus: Ma = (Mb × Vb) / Va = (0,10 × 20) / 25 = 2,0 / 25.</p>
                  </div>
                )}
              </div>

              {/* Rujukan ChemCollective Virtual Lab */}
              <div className="chemcollective-reference-card">
                <div className="cc-badge">Platform Rujukan Internasional</div>
                <h4>ChemCollective Virtual Lab</h4>
                <p>
                  ChemCollective adalah platform simulasi laboratorium virtual kimia yang dikembangkan oleh Carnegie Mellon University. Anda dapat mengeksplorasi modul titrasi lanjutan dengan berbagai variasi asam lemah dan titran polivalen:
                </p>
                <a
                  href={modul03Meta.linkSimulasi}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-open-chemcollective mt-2"
                >
                  Buka ChemCollective Virtual Lab ↗
                </a>
              </div>
            </div>

            {/* Uji Pemahaman Hasil Praktikum Titrasi (5 Soal Pilihan Ganda) */}
            <div className="vlab-eval-card-block mt-4">
              <div className="vlab-card-head-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="vlab-card-icon-pill" aria-hidden="true">📝</div>
                  <div>
                    <span className="vlab-card-eyebrow">Langkah 3: Evaluasi Praktikum</span>
                    <h3 className="vlab-card-title">Uji Pemahaman Hasil Praktikum Titrasi</h3>
                  </div>
                </div>
                <div className="auto-save-indicator-badge">
                  <span>💾</span>
                  <span>Tersimpan Otomatis ({Object.keys(jawabanQuiz).length}/{latihanSoalModul03.length} Terjawab)</span>
                </div>
              </div>

              <p className="vlab-card-desc">
                Ujilah pemahaman Anda dari hasil eksperimen titrasi volumetri dan penetapan konsentrasi larutan dengan menjawab 5 pertanyaan pilihan ganda di bawah ini (jawaban Anda tidak hilang saat halaman direfresh):
              </p>

              <div className="vlab-quiz-container">
                {/* Baris Meta Soal & Grid Nomor Soal */}
                <div className="vlab-quiz-meta-bar">
                  <span className="vlab-quiz-status-pill">
                    Soal <strong>{currentQuizIdx + 1}</strong> dari {latihanSoalModul03.length}
                  </span>

                  <div className="vlab-qnum-nav-grid" role="group" aria-label="Nomor Soal Evaluasi">
                    {latihanSoalModul03.map((s, idx) => {
                      const isCurrent = currentQuizIdx === idx;
                      const isAnswered = jawabanQuiz[idx] !== undefined;
                      const isCorrect = isQuizSelesai && jawabanQuiz[idx] === s.kunci;
                      const isWrong = isQuizSelesai && isAnswered && !isCorrect;

                      let qnumClass = 'vlab-btn-qnum';
                      if (isCurrent) qnumClass += ' is-active';
                      if (isAnswered && !isQuizSelesai) qnumClass += ' is-answered';
                      if (isCorrect) qnumClass += ' is-correct';
                      if (isWrong) qnumClass += ' is-wrong';

                      return (
                        <button
                          key={s.id}
                          type="button"
                          className={qnumClass}
                          onClick={() => handleGantiSoal(idx)}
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
                  const soalAktif = latihanSoalModul03[currentQuizIdx];
                  const jawabanTerpilih = jawabanQuiz[currentQuizIdx];

                  return (
                    <div className="vlab-quiz-card-body">
                      {soalAktif.topik && (
                        <div style={{ marginBottom: '8px' }}>
                          <span className="vlab-badge-topic" style={{ display: 'inline-block', fontSize: '0.78rem', padding: '3px 9px', borderRadius: '4px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', fontWeight: 600 }}>
                            {soalAktif.topik}
                          </span>
                        </div>
                      )}
                      <h4 className="vlab-question-stem">
                        {currentQuizIdx + 1}. {soalAktif.pertanyaan}
                      </h4>

                      {/* Daftar Pilihan A, B, C, D, E */}
                      <div className="vlab-options-list" role="radiogroup">
                        {soalAktif.pilihan.map((opt) => {
                          const isSelected = jawabanTerpilih === opt.key;
                          let optionClass = 'vlab-option-btn';
                          if (isSelected) optionClass += ' is-selected';

                          return (
                            <button
                              key={opt.key}
                              type="button"
                              className={optionClass}
                              onClick={() => handlePilihJawabanQuiz(currentQuizIdx, opt.key)}
                              disabled={isQuizSelesai}
                              role="radio"
                              aria-checked={isSelected}
                            >
                              <span className="option-marker">{opt.key}</span>
                              <span className="option-text">{opt.text}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Feedback Langsung setelah Evaluasi Selesai */}
                      {isQuizSelesai && (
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
                          onClick={() => handleGantiSoal(Math.max(0, currentQuizIdx - 1))}
                          disabled={currentQuizIdx === 0}
                        >
                          ← Sebelumnya
                        </button>

                        <div className="footer-action-right">
                          {currentQuizIdx < latihanSoalModul03.length - 1 ? (
                            <button
                              type="button"
                              className="btn-quiz-step"
                              onClick={() => handleGantiSoal(Math.min(latihanSoalModul03.length - 1, currentQuizIdx + 1))}
                            >
                              Selanjutnya →
                            </button>
                          ) : (
                            !isQuizSelesai && (
                              <button
                                type="button"
                                className="btn-quiz-submit"
                                onClick={handleSelesaikanQuiz}
                                disabled={Object.keys(jawabanQuiz).length < latihanSoalModul03.length || isSubmittingToTeacher}
                              >
                                {isSubmittingToTeacher ? 'Menyimpan & Mengirim ke Guru...' : 'Periksa Jawaban & Kirim ke Guru ✓'}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Ringkasan Skor Evaluasi jika Selesai */}
                {isQuizSelesai && (
                  <div className="vlab-eval-summary-banner mt-3" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                      <div className="summary-score-group">
                        <span className="summary-label">Skor Uji Pemahaman:</span>
                        <div className="summary-score-value">{skorQuiz} <span className="score-max">/ 100</span></div>
                        <p className="summary-note">
                          {skorQuiz >= 80 
                            ? '🎉 Luar Biasa! Pemahaman konsep titrasi volumetri dan stoikiometri larutan Anda sangat baik.' 
                            : '💡 Bagus! Anda dapat meninjau kembali pembahasan di atas atau mengulang evaluasi.'}
                        </p>
                      </div>
                      <div className="summary-actions" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn-repeat-quiz"
                          onClick={() => kirimPengerjaanKeGuru()}
                          disabled={isSubmittingToTeacher}
                        >
                          {isSubmittingToTeacher ? 'Sedang Mengirim...' : '📤 Kirim Ulang ke Guru'}
                        </button>
                        <button
                          type="button"
                          className="btn-repeat-quiz"
                          onClick={handleResetQuiz}
                        >
                          🔄 Ulangi Uji Pemahaman
                        </button>
                      </div>
                    </div>

                    {/* Status Pengiriman ke Database Guru */}
                    {isSubmittingToTeacher && (
                      <div className="submission-status-feedback-box status-pending">
                        <span aria-hidden="true">⏳</span>
                        <span>Sedang mengirim pengerjaan kuis dan lembar pengamatan ke database Guru...</span>
                      </div>
                    )}
                    {teacherSubmissionStatus && teacherSubmissionStatus.success && (
                      <div className="submission-status-feedback-box status-success">
                        <span aria-hidden="true">✓</span>
                        <span>{teacherSubmissionStatus.message}</span>
                      </div>
                    )}
                    {teacherSubmissionStatus && !teacherSubmissionStatus.success && (
                      <div className="submission-status-feedback-box status-fail">
                        <span aria-hidden="true">⚠️</span>
                        <span>{teacherSubmissionStatus.message}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Kolom Kesimpulan Praktikum Titrasi */}
            <div className="conclusion-workspace mt-4">
              <label htmlFor="kesimpulan-titrasi" className="conclusion-label">
                <strong>Kolom Kesimpulan Praktikum:</strong> Rangkum kesimpulan akhir eksperimen mengenai prinsip titrasi volumetri, penentuan titik akhir dengan indikator fenolftalein, dan konsentrasi larutan HCl yang diperoleh:
              </label>
              <textarea
                id="kesimpulan-titrasi"
                rows="4"
                className="vlab-textarea"
                placeholder="Tuliskan kesimpulan praktikum volumetri Anda di sini..."
                value={kesimpulanUser}
                onChange={(e) => setKesimpulanUser(e.target.value)}
              />
              <div className="conclusion-action-row mt-3">
                <button
                  type="button"
                  className="btn btn-hero-primary btn-sm"
                  onClick={handleSimpanKesimpulan}
                >
                  {isKesimpulanSaved ? '✓ Kesimpulan Tersimpan' : 'Simpan Kesimpulan Praktikum'}
                </button>
              </div>
            </div>

            {/* Tombol Aksi Navigasi Bawah */}
            <div className="vlab-action-buttons-toolbar mt-4">
              <button
                type="button"
                className="btn-vlab-action btn-vlab-back"
                onClick={() => onNavigate && onNavigate('modul')}
              >
                ← Kembali ke Daftar Modul
              </button>

              <button
                type="button"
                className="btn-vlab-action btn-vlab-material"
                onClick={() => onNavigate && onNavigate('modul-3')}
              >
                📖 Lihat Materi Modul 03
              </button>

              <button
                type="button"
                className="btn-vlab-action btn-vlab-complete"
                onClick={handleSelesaikanPraktikum}
              >
                ✓ Selesaikan Praktikum Modul 03
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
