import React, { useState, useEffect, useRef } from 'react';
import { markModuleCompleted } from '../utils/storage';
import { modul02Meta, latihanSoalModul02 } from '../data/modul02Data';
import { saveQuizResultToFirestore, auth } from '../firebase';

/**
 * Halaman Virtual Laboratory Modul 02: Eksplorasi Kekuatan Asam Basa dan pH Larutan
 * Berbasis Simulasi PhET Acid-Base Solutions (University of Colorado Boulder)
 * Sesuai Dokumen Spesifikasi Diktum D
 * 
 * Alur Kerja Terpadu Siswa:
 * 1. Simulasi PhET Acid-Base Solutions
 * 2. Tempat Pengamatan Hasil Eksperimen (Tabel Pengamatan Interaktif)
 * 3. Uji Pemahaman Konsep (5 Soal Pilihan Ganda - Tersimpan Otomatis saat Refresh)
 * 4. Pengiriman Hasil Pengerjaan & Pengamatan Langsung ke Guru (Cloud Firestore)
 */

const STORAGE_KEY_VLAB02 = 'titralab_vlab02_state';

const defaultPengamatanModul02 = [
  { id: 'hcl', jenis: 'Asam Kuat (HCl)', konsentrasi: '0,10 M', ph: '1,00', partikel: 'H₃O⁺ dan Cl⁻ (Ionisasi 100%)', sifat: 'Asam Kuat', lampu: 'Menyala Terang' },
  { id: 'ch3cooh', jenis: 'Asam Lemah (CH₃COOH)', konsentrasi: '0,10 M', ph: '2,88', partikel: 'CH₃COOH (dominan), sedikit H₃O⁺ & CH₃COO⁻', sifat: 'Asam Lemah', lampu: 'Menyala Redup' },
  { id: 'naoh', jenis: 'Basa Kuat (NaOH)', konsentrasi: '0,10 M', ph: '13,00', partikel: 'Na⁺ dan OH⁻ (Ionisasi 100%)', sifat: 'Basa Kuat', lampu: 'Menyala Terang' },
  { id: 'nh3', jenis: 'Basa Lemah (NH₃)', konsentrasi: '0,10 M', ph: '11,12', partikel: 'NH₃ (dominan), sedikit NH₄⁺ & OH⁻', sifat: 'Basa Lemah', lampu: 'Menyala Redup' },
  { id: 'air', jenis: 'Air Murni (H₂O)', konsentrasi: '55,5 M', ph: '7,00', partikel: 'H₂O (dominan), 10⁻⁷ M H₃O⁺ & OH⁻', sifat: 'Netral', lampu: 'Tidak Menyala' }
];

export default function VirtualLab02({ onNavigate, completedModules = [], onModuleCompleted, currentUser }) {
  // State Aktivitas Eksperimen & Tab
  const [activeExpTab, setActiveExpTab] = useState('exp-1'); // 'exp-1' | 'exp-2' | 'exp-3' | 'exp-4'

  // State Tabel Pengamatan Interaktif
  const [dataPengamatan, setDataPengamatan] = useState(defaultPengamatanModul02);

  // State Pertanyaan Analisis & Kesimpulan Praktikum
  const [analisis1, setAnalisis1] = useState('');
  const [analisis2, setAnalisis2] = useState('');
  const [kesimpulanUser, setKesimpulanUser] = useState('');
  const [isKesimpulanTersimpan, setIsKesimpulanTersimpan] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // State 5 Soal Uji Pemahaman Hasil Eksperimen
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [jawabanQuiz, setJawabanQuiz] = useState({});
  const [isQuizSelesai, setIsQuizSelesai] = useState(false);
  const [skorQuiz, setSkorQuiz] = useState(0);

  // State Pengiriman ke Database Guru
  const [isSubmittingToTeacher, setIsSubmittingToTeacher] = useState(false);
  const [isSubmittedToTeacher, setIsSubmittedToTeacher] = useState(false);
  const [teacherSubmissionStatus, setTeacherSubmissionStatus] = useState(null);

  const simRef = useRef(null);
  const panduanRef = useRef(null);
  const pengamatanRef = useRef(null);

  // 1. Muat draft pengerjaan dari localStorage saat dibuka / direfresh
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VLAB02);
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
        if (Array.isArray(parsed.dataPengamatan) && parsed.dataPengamatan.length > 0) {
          setDataPengamatan(parsed.dataPengamatan);
        }
        if (typeof parsed.analisis1 === 'string') setAnalisis1(parsed.analisis1);
        if (typeof parsed.analisis2 === 'string') setAnalisis2(parsed.analisis2);
        if (typeof parsed.kesimpulanUser === 'string') setKesimpulanUser(parsed.kesimpulanUser);
        if (parsed.isSubmittedToTeacher) setIsSubmittedToTeacher(true);
      }
    } catch (e) {
      console.warn('Gagal membaca draft evaluasi VLab 02 dari localStorage:', e);
    }
  }, []);

  // 2. Simpan draft secara kontinu ke localStorage
  const simpanDraft = (updatedJawaban, updatedIndex, updatedSelesai, updatedSkor, updatedPengamatan, updatedA1, updatedA2, updatedKesimpulan, updatedSubmitted) => {
    try {
      const draft = {
        jawabanQuiz: updatedJawaban !== undefined ? updatedJawaban : jawabanQuiz,
        currentQuizIdx: updatedIndex !== undefined ? updatedIndex : currentQuizIdx,
        isQuizSelesai: updatedSelesai !== undefined ? updatedSelesai : isQuizSelesai,
        skorQuiz: updatedSkor !== undefined ? updatedSkor : skorQuiz,
        dataPengamatan: updatedPengamatan !== undefined ? updatedPengamatan : dataPengamatan,
        analisis1: updatedA1 !== undefined ? updatedA1 : analisis1,
        analisis2: updatedA2 !== undefined ? updatedA2 : analisis2,
        kesimpulanUser: updatedKesimpulan !== undefined ? updatedKesimpulan : kesimpulanUser,
        isSubmittedToTeacher: updatedSubmitted !== undefined ? updatedSubmitted : isSubmittedToTeacher,
        waktuUpdate: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY_VLAB02, JSON.stringify(draft));
    } catch (e) {
      console.warn('Gagal menyimpan draft VLab 02 ke localStorage:', e);
    }
  };

  const handlePilihJawabanQuiz = (idx, key) => {
    if (isQuizSelesai) return;
    const updated = { ...jawabanQuiz, [idx]: key };
    setJawabanQuiz(updated);
    simpanDraft(updated, currentQuizIdx, isQuizSelesai, skorQuiz, dataPengamatan, analisis1, analisis2, kesimpulanUser);
  };

  const handleGantiSoal = (idx) => {
    setCurrentQuizIdx(idx);
    simpanDraft(jawabanQuiz, idx, isQuizSelesai, skorQuiz, dataPengamatan, analisis1, analisis2, kesimpulanUser);
  };

  const handleUbahPengamatan = (idx, field, val) => {
    const updated = [...dataPengamatan];
    updated[idx] = { ...updated[idx], [field]: val };
    setDataPengamatan(updated);
    simpanDraft(jawabanQuiz, currentQuizIdx, isQuizSelesai, skorQuiz, updated, analisis1, analisis2, kesimpulanUser);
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

    const rincianSoal = latihanSoalModul02.map((s, idx) => {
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
        quizType: 'Praktikum Virtual Modul 02: Kekuatan Asam Basa',
        skor: skorHitung !== undefined ? skorHitung : skorQuiz,
        benar: benarCount !== undefined ? benarCount : 0,
        total: latihanSoalModul02.length,
        jawabanSiswa: jawabanQuiz,
        rincianSoal,
        dataPengamatan,
        catatanSiswa: kesimpulanUser || `Analisis 1: ${analisis1}\nAnalisis 2: ${analisis2}`,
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
        simpanDraft(jawabanQuiz, currentQuizIdx, true, skorHitung !== undefined ? skorHitung : skorQuiz, dataPengamatan, analisis1, analisis2, kesimpulanUser, true);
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
    latihanSoalModul02.forEach((soal, idx) => {
      if (jawabanQuiz[idx] === soal.kunci) {
        benar += 1;
      }
    });
    const skor = benar * 20;
    setSkorQuiz(skor);
    setIsQuizSelesai(true);
    simpanDraft(jawabanQuiz, currentQuizIdx, true, skor, dataPengamatan, analisis1, analisis2, kesimpulanUser);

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
    simpanDraft({}, 0, false, 0, dataPengamatan, analisis1, analisis2, kesimpulanUser, false);
  };

  const handleScrollToSim = () => {
    if (simRef.current) simRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleScrollToPanduan = () => {
    if (panduanRef.current) panduanRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSimpanKesimpulan = () => {
    if (kesimpulanUser.trim().length > 10) {
      setIsKesimpulanTersimpan(true);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3500);
    } else {
      alert('Tuliskan kesimpulan praktikum Anda minimal 1 kalimat lengkap.');
    }
  };

  const handleSelesaikanPraktikum = () => {
    const updated = markModuleCompleted(2);
    if (onModuleCompleted) onModuleCompleted(updated);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  const isCompleted = completedModules.includes(2) || completedModules.includes('modul-2');

  return (
    <div className="vlab-page-container">
      {/* Toast Notifikasi */}
      {showToast && (
        <div className="vlab-toast-notification" role="status" aria-live="polite">
          <span className="toast-icon" aria-hidden="true">🎉</span>
          <div className="toast-text">
            <strong>Progres Praktikum Berhasil Disimpan!</strong>
            <p>Eksperimen Modul 02 telah tercatat dan dituntaskan pada sistem belajar Anda.</p>
          </div>
        </div>
      )}

      {/* ====================================================================
          1. HEADER VIRTUAL LABORATORY MODUL 02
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
              <span>Kembali ke Modul 02</span>
            </button>

            <div className="vlab-badges-group">
              <span className="vlab-badge vlab-badge-modul">MODUL 02</span>
              <span className="vlab-badge vlab-badge-lab">VIRTUAL LABORATORY</span>
              <span className="vlab-badge vlab-badge-phet">PhET Interactive</span>
              <span className="vlab-badge vlab-badge-chem">Acid-Base Solutions</span>
            </div>
          </div>

          <div className="vlab-hero-content">
            <h1 className="vlab-main-title">
              Eksplorasi Kekuatan Asam Basa dan <span className="text-cyan-glow">pH Larutan</span>
            </h1>
            <p className="vlab-hero-desc">
              Praktikum laboratorium virtual berbasis simulasi <strong>PhET Acid-Base Solutions</strong>. Amati perbedaan jumlah partikel ion pada larutan asam/basa kuat vs lemah, uji perubahan nilai pH terhadap variasi konsentrasi, serta identifikasi sifat larutan secara mikroskopis.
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
            <h2 className="workflow-title">Alur Pelaksanaan Praktikum Laboratorium Virtual:</h2>
          </div>
          <div className="vlab-workflow-steps-grid">
            <div className="workflow-step-item">
              <span className="step-num">1</span>
              <div className="step-content">
                <strong>Simulasi PhET</strong>
                <p>Eksplorasi molekuler asam/basa kuat vs lemah dan uji daya hantar nyala lampu.</p>
              </div>
            </div>
            <div className="workflow-step-item">
              <span className="step-num">2</span>
              <div className="step-content">
                <strong>Lembar Pengamatan</strong>
                <p>Lengkapi data pH, spesi partikel dominan, dan nyala lampu uji konduktivitas listrik.</p>
              </div>
            </div>
            <div className="workflow-step-item">
              <span className="step-num">3</span>
              <div className="step-content">
                <strong>Uji Pemahaman (5 Soal)</strong>
                <p>Jawab butir soal evaluasi konsep (jawaban tersimpan otomatis saat direfresh).</p>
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
            2. INFORMASI & TUJUAN PRAKTIKUM (Diktum D)
            ==================================================================== */}
        <section className="vlab-info-cards-grid" aria-label="Informasi Praktikum">
          <article className="vlab-info-card">
            <div className="vlab-info-icon-wrapper icon-duration" aria-hidden="true">⏱️</div>
            <div className="vlab-info-body">
              <span className="vlab-info-label">Durasi Praktikum</span>
              <strong className="vlab-info-val">{modul02Meta.durasi}</strong>
            </div>
          </article>

          <article className="vlab-info-card">
            <div className="vlab-info-icon-wrapper icon-difficulty" aria-hidden="true">🎯</div>
            <div className="vlab-info-body">
              <span className="vlab-info-label">Tingkat Kesulitan</span>
              <strong className="vlab-info-val">Menengah (Kalkulasi &amp; Molekuler)</strong>
            </div>
          </article>

          <article className="vlab-info-card">
            <div className="vlab-info-icon-wrapper icon-activity" aria-hidden="true">🔬</div>
            <div className="vlab-info-body">
              <span className="vlab-info-label">Simulasi Rujukan</span>
              <strong className="vlab-info-val">PhET Acid-Base Solutions</strong>
            </div>
          </article>
        </section>

        {/* Card Tujuan Praktikum */}
        <section className="vlab-card-block" aria-labelledby="tujuan-lab-title">
          <div className="vlab-card-head-row">
            <div className="vlab-card-icon-pill" aria-hidden="true">🎯</div>
            <div>
              <span className="vlab-card-eyebrow">Sasaran Eksperimen</span>
              <h2 id="tujuan-lab-title" className="vlab-card-title">Tujuan Praktikum Virtual</h2>
            </div>
          </div>

          <p className="vlab-card-desc">
            Melalui kegiatan simulasi laboratorium virtual ini, peserta didik diharapkan dapat:
          </p>

          <ol className="vlab-goals-list">
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">1</span>
              <p>Membandingkan perilaku ionisasi larutan asam kuat dan asam lemah pada tingkat molekuler.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">2</span>
              <p>Membandingkan pembentukan ion hidroksida [OH⁻] pada basa kuat dan basa lemah.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">3</span>
              <p>Mengamati proses pembentukan partikel ion dan kesetimbangan dinamis molekul netral.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">4</span>
              <p>Menganalisis pengaruh perubahan konsentrasi awal larutan terhadap pergeseran nilai pH.</p>
            </li>
            <li className="vlab-goal-item">
              <span className="goal-num" aria-hidden="true">5</span>
              <p>Menghubungkan derajat ionisasi dan nilai Ka/Kb dengan daya hantar listrik larutan.</p>
            </li>
          </ol>
        </section>

        {/* ====================================================================
            3. PANDUAN PENGGUNAAN LABORATORIUM
            ==================================================================== */}
        <section className="vlab-card-block" id="panduan-lab" ref={panduanRef} aria-labelledby="panduan-heading">
          <div className="vlab-card-head-row">
            <div className="vlab-card-icon-pill" aria-hidden="true">📋</div>
            <div>
              <span className="vlab-card-eyebrow">Prosedur Eksperimen</span>
              <h2 id="panduan-heading" className="vlab-card-title">Petunjuk Penggunaan Simulasi PhET</h2>
            </div>
          </div>

          <div className="vlab-steps-grid">
            <article className="vlab-step-card">
              <div className="step-card-header">
                <span className="step-badge">TAHAP 1</span>
                <span className="step-icon" aria-hidden="true">🔘</span>
              </div>
              <h3 className="step-title">Pilih Sampel Larutan</h3>
              <p className="step-desc">Gunakan menu pilihan zat pada simulasi (Water, Strong Acid, Weak Acid, Strong Base, atau Weak Base).</p>
            </article>

            <article className="vlab-step-card">
              <div className="step-card-header">
                <span className="step-badge">TAHAP 2</span>
                <span className="step-icon" aria-hidden="true">🔬</span>
              </div>
              <h3 className="step-title">Amati Partikel Molekul</h3>
              <p className="step-desc">Aktifkan opsi tampilan "Molecules" untuk melihat visualisasi partikel ion terlarut dan molekul netral.</p>
            </article>

            <article className="vlab-step-card">
              <div className="step-card-header">
                <span className="step-badge">TAHAP 3</span>
                <span className="step-icon" aria-hidden="true">📊</span>
              </div>
              <h3 className="step-title">Celupkan Alat Ukur</h3>
              <p className="step-desc">Tarik probe sensor pH meter, kertas indikator, atau elektroda konduktivitas lampu ke dalam gelas beker.</p>
            </article>

            <article className="vlab-step-card">
              <div className="step-card-header">
                <span className="step-badge">TAHAP 4</span>
                <span className="step-icon" aria-hidden="true">📝</span>
              </div>
              <h3 className="step-title">Catat Data Pengamatan</h3>
              <p className="step-desc">Bandingkan nilai pH dan nyala lampu, lalu rekam hasil observasi Anda ke tabel pengamatan di bawah.</p>
            </article>
          </div>
        </section>

        {/* ====================================================================
            4. AREA UTAMA SIMULASI PhET ACID-BASE SOLUTIONS
            ==================================================================== */}
        <section className="vlab-simulation-showcase" ref={simRef} aria-labelledby="sim-showcase-title">
          <div className="vlab-sim-header">
            <div className="sim-title-group">
              <span className="sim-eyebrow">PHET INTERACTIVE SIMULATION</span>
              <h2 id="sim-showcase-title" className="sim-name">Acid-Base Solutions</h2>
              <span className="sim-source">Sumber Resmi: <strong>University of Colorado Boulder</strong></span>
            </div>

            <div className="sim-actions-toolbar">
              <button
                type="button"
                className="btn-sim-action btn-sim-start"
                onClick={handleScrollToSim}
              >
                ▶ Mulai Simulasi
              </button>
              <button
                type="button"
                className="btn-sim-action btn-sim-guide"
                onClick={handleScrollToPanduan}
              >
                📋 Panduan Praktikum
              </button>
              <a
                href={modul02Meta.linkSimulasi}
                target="_blank"
                rel="noreferrer"
                className="btn-sim-action btn-sim-external"
              >
                Buka di Tab Baru ↗
              </a>
            </div>
          </div>

          <div className="sim-description-box">
            <p>
              Gunakan simulasi interaktif di bawah ini untuk menguji larutan asam kuat, asam lemah, basa kuat, dan basa lemah. Amati perbedaan ionisasi serta uji daya hantar listrik menggunakan lampu pijar penguji.
            </p>
          </div>

          {/* Frame Sematan PhET */}
          <div className="vlab-iframe-container">
            <iframe
              src={modul02Meta.embedSimulasi}
              title="PhET Interactive Simulation - Acid-Base Solutions"
              className="vlab-iframe-element"
              allowFullScreen
              loading="lazy"
            ></iframe>
          </div>

          <div className="sim-attribution-footer">
            <div className="attr-icon" aria-hidden="true">🔬</div>
            <div className="attr-text">
              <strong>Atribusi PhET:</strong> Simulasi resmi disediakan oleh PhET Interactive Simulations, University of Colorado Boulder, di bawah lisensi Creative Commons Attribution (CC-BY).
            </div>
          </div>
        </section>

        {/* ====================================================================
            5. EMPAT AKTIVITAS EKSPERIMEN TERARAH (Diktum D)
            ==================================================================== */}
        <section className="vlab-card-block" aria-labelledby="aktivitas-exp-title">
          <div className="vlab-card-head-row">
            <div className="vlab-card-icon-pill" aria-hidden="true">🧪</div>
            <div>
              <span className="vlab-card-eyebrow">Panduan Investigasi</span>
              <h2 id="aktivitas-exp-title" className="vlab-card-title">Empat Aktivitas Eksperimen Praktikum</h2>
            </div>
          </div>

          <div className="vlab-activities-grid">
            {/* Eksperimen 1 */}
            <article className="vlab-activity-card">
              <div className="activity-card-header">
                <span className="activity-badge">EKSPERIMEN 1</span>
                <div className="activity-icon-wrap" aria-hidden="true">⚡</div>
              </div>
              <h3 className="activity-name">Membandingkan Asam Kuat &amp; Asam Lemah</h3>
              <p className="activity-summary">
                Gunakan sampel asam kuat (HCl) dan asam lemah (CH₃COOH) pada konsentrasi yang sama (misal 0,10 M).
              </p>
              <div className="activity-instructions-list">
                <span className="inst-label">Instruksi Pengamatan:</span>
                <ul>
                  <li>Atur konsentrasi kedua asam pada nilai yang sama (0,10 M).</li>
                  <li>Amati perbandingan jumlah ion H₃O⁺ bebas yang dihasilkan.</li>
                  <li>Bandingkan nilai pH yang terukur pada sensor pH meter.</li>
                  <li>Periksa nyala lampu pada alat uji daya hantar listrik.</li>
                </ul>
              </div>
            </article>

            {/* Eksperimen 2 */}
            <article className="vlab-activity-card">
              <div className="activity-card-header">
                <span className="activity-badge">EKSPERIMEN 2</span>
                <div className="activity-icon-wrap" aria-hidden="true">🔵</div>
              </div>
              <h3 className="activity-name">Membandingkan Basa Kuat &amp; Basa Lemah</h3>
              <p className="activity-summary">
                Gunakan sampel basa kuat (NaOH) dan basa lemah (NH₃) pada konsentrasi yang sama.
              </p>
              <div className="activity-instructions-list">
                <span className="inst-label">Instruksi Pengamatan:</span>
                <ul>
                  <li>Pilih opsi basa kuat (NaOH) dan amati pembentukan ion hidroksida OH⁻.</li>
                  <li>Ganti dengan basa lemah (NH₃) dan amati molekul amonia yang belum terionisasi.</li>
                  <li>Bandingkan nilai pH basa kuat (pH ≈ 13) dengan basa lemah (pH ≈ 11).</li>
                </ul>
              </div>
            </article>

            {/* Eksperimen 3 */}
            <article className="vlab-activity-card">
              <div className="activity-card-header">
                <span className="activity-badge">EKSPERIMEN 3</span>
                <div className="activity-icon-wrap" aria-hidden="true">💧</div>
              </div>
              <h3 className="activity-name">Pengaruh Konsentrasi terhadap pH</h3>
              <p className="activity-summary">
                Lakukan pengenceran atau pemekatan konsentrasi larutan dari 0,001 M hingga 1,0 M.
              </p>
              <div className="activity-instructions-list">
                <span className="inst-label">Instruksi Pengamatan:</span>
                <ul>
                  <li>Ubah slider konsentrasi larutan pada simulasi PhET.</li>
                  <li>Amati pergeseran nilai pH saat larutan diencerkan dengan air.</li>
                  <li>Perhatikan bahwa pengenceran asam menaikkan pH mendekati 7.</li>
                </ul>
              </div>
            </article>

            {/* Eksperimen 4 */}
            <article className="vlab-activity-card">
              <div className="activity-card-header">
                <span className="activity-badge">EKSPERIMEN 4</span>
                <div className="activity-icon-wrap" aria-hidden="true">🌈</div>
              </div>
              <h3 className="activity-name">Mengidentifikasi Sifat Larutan</h3>
              <p className="activity-summary">
                Gunakan sensor pH dan kertas indikator pada berbagai larutan misteri atau sampel uji.
              </p>
              <div className="activity-instructions-list">
                <span className="inst-label">Instruksi Pengamatan:</span>
                <ul>
                  <li>Amati nilai pH beberapa larutan uji.</li>
                  <li>Kelompokkan larutan ke dalam kategori asam kuat, asam lemah, netral, atau basa.</li>
                  <li>Verifikasi dengan pengujian konduktivitas listrik lampu.</li>
                </ul>
              </div>
            </article>
          </div>
        </section>

        {/* ====================================================================
            6. TABEL PENGAMATAN HASIL EKSPERIMEN (TEMPAT PENGAMATAN)
            ==================================================================== */}
        <section ref={pengamatanRef} className="vlab-card-block" id="tempat-pengamatan" aria-labelledby="tabel-pengamatan-title">
          <div className="vlab-card-head-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="vlab-card-icon-pill" aria-hidden="true">📊</div>
              <div>
                <span className="vlab-card-eyebrow">Langkah 2: Tempat Pengamatan Siswa</span>
                <h2 id="tabel-pengamatan-title" className="vlab-card-title">Tabel Hasil Pengamatan Eksperimen Virtual</h2>
              </div>
            </div>
            <div className="auto-save-indicator-badge">
              <span>💾</span>
              <span>Tersimpan Otomatis di Peramban</span>
            </div>
          </div>

          <p className="vlab-card-desc">
            Berdasarkan pengamatan mikroskopis dan uji konduktivitas simulasi PhET Acid-Base Solutions, lengkapi data nilai pH, spesi partikel, nyala lampu, dan sifat larutan berikut:
          </p>

          <div className="table-responsive">
            <table className="vlab-pengamatan-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>No</th>
                  <th>Sampel Larutan Uji</th>
                  <th style={{ width: '100px' }}>Konsentrasi</th>
                  <th style={{ width: '120px' }}>Nilai pH</th>
                  <th>Klasifikasi Sifat Larutan</th>
                  <th>Uji Nyala Lampu Listrik</th>
                </tr>
              </thead>
              <tbody>
                {dataPengamatan.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td>{idx + 1}</td>
                    <td>
                      <strong style={{ color: '#f1f5f9' }}>{item.jenis}</strong>
                    </td>
                    <td><code>{item.konsentrasi}</code></td>
                    <td>
                      <input
                        type="text"
                        className="pengamatan-input-ph"
                        value={item.ph}
                        onChange={(e) => handleUbahPengamatan(idx, 'ph', e.target.value)}
                        placeholder="Contoh: 1,00"
                        aria-label={`Nilai pH ${item.jenis}`}
                      />
                    </td>
                    <td>
                      <select
                        className="pengamatan-select"
                        value={item.sifat}
                        onChange={(e) => handleUbahPengamatan(idx, 'sifat', e.target.value)}
                        aria-label={`Sifat larutan ${item.jenis}`}
                      >
                        <option value="">-- Pilih Sifat --</option>
                        <option value="Asam Kuat">Asam Kuat (Ionisasi 100%)</option>
                        <option value="Asam Lemah">Asam Lemah (Ionisasi Sebagian)</option>
                        <option value="Netral">Netral (Autoionisasi Seimbang)</option>
                        <option value="Basa Lemah">Basa Lemah (Ionisasi Sebagian)</option>
                        <option value="Basa Kuat">Basa Kuat (Ionisasi 100%)</option>
                      </select>
                    </td>
                    <td>
                      <select
                        className="pengamatan-select"
                        value={item.lampu || 'Menyala Terang'}
                        onChange={(e) => handleUbahPengamatan(idx, 'lampu', e.target.value)}
                        aria-label={`Nyala lampu ${item.jenis}`}
                      >
                        <option value="Menyala Terang">💡 Menyala Terang (Elektrolit Kuat)</option>
                        <option value="Menyala Redup">🕯️ Menyala Redup (Elektrolit Lemah)</option>
                        <option value="Tidak Menyala">⚪ Tidak Menyala (Nonelektrolit / Murni)</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ====================================================================
            7. UJI PEMAHAMAN HASIL EKSPERIMEN (5 Soal Pilihan Ganda)
            ==================================================================== */}
        <section className="vlab-card-block" aria-labelledby="uji-pemahaman-title">
          <div className="vlab-card-head-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="vlab-card-icon-pill" aria-hidden="true">📝</div>
              <div>
                <span className="vlab-card-eyebrow">Langkah 3: Evaluasi Praktikum</span>
                <h2 id="uji-pemahaman-title" className="vlab-card-title">Uji Pemahaman Hasil Eksperimen</h2>
              </div>
            </div>
            <div className="auto-save-indicator-badge">
              <span>💾</span>
              <span>Tersimpan Otomatis ({Object.keys(jawabanQuiz).length}/{latihanSoalModul02.length} Terjawab)</span>
            </div>
          </div>

          <p className="vlab-card-desc">
            Ujilah pemahaman Anda dari hasil eksperimen simulasi PhET Acid-Base Solutions dengan menjawab 5 pertanyaan pilihan ganda di bawah ini (jawaban Anda tidak hilang saat halaman direfresh):
          </p>

          <div className="vlab-quiz-container">
            {/* Baris Meta Soal & Grid Nomor Soal */}
            <div className="vlab-quiz-meta-bar">
              <span className="vlab-quiz-status-pill">
                Soal <strong>{currentQuizIdx + 1}</strong> dari {latihanSoalModul02.length}
              </span>

              <div className="vlab-qnum-nav-grid" role="group" aria-label="Nomor Soal Evaluasi">
                {latihanSoalModul02.map((s, idx) => {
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
              const soalAktif = latihanSoalModul02[currentQuizIdx];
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
                  <h3 className="vlab-question-stem">
                    {currentQuizIdx + 1}. {soalAktif.pertanyaan}
                  </h3>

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
                      {currentQuizIdx < latihanSoalModul02.length - 1 ? (
                        <button
                          type="button"
                          className="btn-quiz-step"
                          onClick={() => handleGantiSoal(Math.min(latihanSoalModul02.length - 1, currentQuizIdx + 1))}
                        >
                          Selanjutnya →
                        </button>
                      ) : (
                        !isQuizSelesai && (
                          <button
                            type="button"
                            className="btn-quiz-submit"
                            onClick={handleSelesaikanQuiz}
                            disabled={Object.keys(jawabanQuiz).length < latihanSoalModul02.length || isSubmittingToTeacher}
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

            {/* Ringkasan Skor Evaluasi & Status Pengiriman jika Selesai */}
            {isQuizSelesai && (
              <div className="vlab-eval-summary-banner mt-3" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div className="summary-score-group">
                    <span className="summary-label">Skor Uji Pemahaman:</span>
                    <div className="summary-score-value">{skorQuiz} <span className="score-max">/ 100</span></div>
                    <p className="summary-note">
                      {skorQuiz >= 80 
                        ? '🎉 Sangat Baik! Anda telah memahami konsep kekuatan asam basa secara mendalam.' 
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
                    <span>Sedang mengirim pengerjaan kuis dan data pengamatan ke database Guru...</span>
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
        </section>

        {/* ====================================================================
            8. PERTANYAAN ANALISIS & KOLOM KESIMPULAN (Diktum D)
            ==================================================================== */}
        <section className="vlab-card-block" aria-labelledby="analisis-title">
          <div className="vlab-card-head-row">
            <div className="vlab-card-icon-pill" aria-hidden="true">💡</div>
            <div>
              <span className="vlab-card-eyebrow">Refleksi Ilmiah</span>
              <h2 id="analisis-title" className="vlab-card-title">Pertanyaan Analisis &amp; Kesimpulan Praktikum</h2>
            </div>
          </div>

          <div className="analysis-questions-grid">
            <div className="analysis-box">
              <label htmlFor="q1" className="analysis-label">
                <strong>Pertanyaan Analisis 1:</strong> Mengapa larutan HCl 0,1 M memiliki nilai pH jauh lebih rendah (lebih asam) dan menyalakan lampu lebih terang dibandingkan CH₃COOH 0,1 M?
              </label>
              <textarea
                id="q1"
                rows="3"
                className="vlab-textarea"
                placeholder="Tuliskan analisis berdasarkan derajat ionisasi dan jumlah ion bebas..."
                value={analisis1}
                onChange={(e) => setAnalisis1(e.target.value)}
              />
            </div>

            <div className="analysis-box">
              <label htmlFor="q2" className="analysis-label">
                <strong>Pertanyaan Analisis 2:</strong> Bagaimana pengaruh penambahan pelarut air (pengenceran) terhadap konsentrasi ion [H⁺] dan nilai pH larutan asam kuat?
              </label>
              <textarea
                id="q2"
                rows="3"
                className="vlab-textarea"
                placeholder="Jelaskan perubahan konsentrasi dan pergeseran nilai pH..."
                value={analisis2}
                onChange={(e) => setAnalisis2(e.target.value)}
              />
            </div>
          </div>

          {/* Kolom Kesimpulan Praktikum */}
          <div className="conclusion-workspace mt-4">
            <label htmlFor="kesimpulan" className="conclusion-label">
              <strong>Kolom Kesimpulan Pembelajaran:</strong> Rangkum kesimpulan yang kamu peroleh mengenai hubungan kekuatan asam basa, derajat ionisasi (α), nilai Ka/Kb, dan nilai pH larutan:
            </label>
            <textarea
              id="kesimpulan"
              rows="4"
              className="vlab-textarea"
              placeholder="Tuliskan kesimpulan praktikum virtual Anda di sini..."
              value={kesimpulanUser}
              onChange={(e) => setKesimpulanUser(e.target.value)}
            />
            <div className="conclusion-action-row mt-3">
              <button
                type="button"
                className="btn btn-hero-primary btn-sm"
                onClick={handleSimpanKesimpulan}
              >
                {isKesimpulanTersimpan ? '✓ Kesimpulan Tersimpan' : 'Simpan Kesimpulan Praktikum'}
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
              onClick={() => onNavigate && onNavigate('modul-2')}
            >
              📖 Lihat Materi Modul 02
            </button>

            <button
              type="button"
              className="btn-vlab-action btn-vlab-complete"
              onClick={handleSelesaikanPraktikum}
            >
              ✓ Selesaikan Praktikum Modul 02
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
