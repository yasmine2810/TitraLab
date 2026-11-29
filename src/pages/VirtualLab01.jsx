import React, { useState, useEffect, useRef } from 'react';
import { markModuleCompleted } from '../utils/storage';
import { latihanSoalModul01 } from '../data/modul01Data';
import { saveQuizResultToFirestore, auth } from '../firebase';

/**
 * Halaman Virtual Laboratory Modul 01: Konsep Asam Basa dan Indikator
 * 
 * Standar Kurikulum Kimia SMA/MA Kelas XI (Fase F)
 * Alur Kerja Terpadu Siswa:
 * 1. Eksplorasi Simulasi PhET (pH Scale: Basics)
 * 2. Tempat Pengamatan Hasil Eksperimen (Lembar Kerja Interaktif)
 * 3. Uji Pemahaman Konsep (5 Soal Pilihan Ganda - Tersimpan Otomatis saat Refresh)
 * 4. Pengiriman Hasil Pengerjaan & Pengamatan Langsung ke Guru (Cloud Firestore)
 */

const STORAGE_KEY_VLAB01 = 'titralab_vlab01_state';

const defaultPengamatanModul01 = [
  { id: 'aki', nama: 'Air Aki (Battery Acid)', phTerukur: '1,0', sifat: 'Asam Kuat', efekAir: 'pH Naik mendekati 7' },
  { id: 'kopi', nama: 'Kopi Hitam (Coffee)', phTerukur: '5,0', sifat: 'Asam Lemah', efekAir: 'pH Naik mendekati 7' },
  { id: 'air', nama: 'Air Murni / Akuades (Water)', phTerukur: '7,0', sifat: 'Netral', efekAir: 'pH Tetap 7' },
  { id: 'sabun', nama: 'Sabun Tangan (Hand Soap)', phTerukur: '10,0', sifat: 'Basa Lemah', efekAir: 'pH Turun mendekati 7' },
  { id: 'pembersih', nama: 'Pembersih Saluran (Drain Cleaner)', phTerukur: '13,0', sifat: 'Basa Kuat', efekAir: 'pH Turun mendekati 7' },
  { id: 'lemon', nama: 'Jus Jeruk / Lemon (Orange Juice)', phTerukur: '3,5', sifat: 'Asam Kuat', efekAir: 'pH Naik mendekati 7' }
];

export default function VirtualLab01({ onNavigate, completedModules = [], onModuleCompleted, currentUser }) {
  // State Evaluasi 5 Soal
  const [currentSoalIndex, setCurrentSoalIndex] = useState(0);
  const [jawabanUser, setJawabanUser] = useState({});
  const [isEvaluasiSelesai, setIsEvaluasiSelesai] = useState(false);
  const [skorEvaluasi, setSkorEvaluasi] = useState(0);

  // State Tempat Pengamatan Siswa
  const [dataPengamatan, setDataPengamatan] = useState(defaultPengamatanModul01);
  const [catatanPengamatan, setCatatanPengamatan] = useState('');

  // State Pengiriman ke Database Guru
  const [isSubmittingToTeacher, setIsSubmittingToTeacher] = useState(false);
  const [isSubmittedToTeacher, setIsSubmittedToTeacher] = useState(false);
  const [teacherSubmissionStatus, setTeacherSubmissionStatus] = useState(null);

  // State Simulasi
  const [simulasiDimuat, setSimulasiDimuat] = useState(true);
  const [praktikumTuntas, setPraktikumTuntas] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const simRef = useRef(null);
  const panduanRef = useRef(null);
  const pengamatanRef = useRef(null);

  // 1. Muat draft pengerjaan dari localStorage saat dibuka / direfresh
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VLAB01);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.jawabanUser && typeof parsed.jawabanUser === 'object') {
          setJawabanUser(parsed.jawabanUser);
        }
        if (typeof parsed.currentSoalIndex === 'number') {
          setCurrentSoalIndex(parsed.currentSoalIndex);
        }
        if (parsed.isEvaluasiSelesai) {
          setIsEvaluasiSelesai(true);
          setSkorEvaluasi(Number(parsed.skorEvaluasi) || 0);
        }
        if (Array.isArray(parsed.dataPengamatan) && parsed.dataPengamatan.length > 0) {
          setDataPengamatan(parsed.dataPengamatan);
        }
        if (typeof parsed.catatanPengamatan === 'string') {
          setCatatanPengamatan(parsed.catatanPengamatan);
        }
        if (parsed.isSubmittedToTeacher) {
          setIsSubmittedToTeacher(true);
        }
      }
    } catch (e) {
      console.warn('Gagal membaca draft evaluasi VLab 01 dari localStorage:', e);
    }
  }, []);

  // 2. Fungsi simpan draft pengerjaan secara kontinu (aman saat direfresh)
  const simpanDraft = (updatedJawaban, updatedIndex, updatedSelesai, updatedSkor, updatedPengamatan, updatedCatatan, updatedSubmitted) => {
    try {
      const draft = {
        jawabanUser: updatedJawaban !== undefined ? updatedJawaban : jawabanUser,
        currentSoalIndex: updatedIndex !== undefined ? updatedIndex : currentSoalIndex,
        isEvaluasiSelesai: updatedSelesai !== undefined ? updatedSelesai : isEvaluasiSelesai,
        skorEvaluasi: updatedSkor !== undefined ? updatedSkor : skorEvaluasi,
        dataPengamatan: updatedPengamatan !== undefined ? updatedPengamatan : dataPengamatan,
        catatanPengamatan: updatedCatatan !== undefined ? updatedCatatan : catatanPengamatan,
        isSubmittedToTeacher: updatedSubmitted !== undefined ? updatedSubmitted : isSubmittedToTeacher,
        waktuUpdate: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY_VLAB01, JSON.stringify(draft));
    } catch (e) {
      console.warn('Gagal menyimpan draft VLab 01 ke localStorage:', e);
    }
  };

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

  // Navigasi scroll halus ke lembar pengamatan
  const handleScrollToPengamatan = () => {
    if (pengamatanRef.current) {
      pengamatanRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Handler memilih jawaban soal (disimpan seketika ke localStorage)
  const handlePilihJawaban = (soalIdx, key) => {
    if (isEvaluasiSelesai) return;
    const updated = {
      ...jawabanUser,
      [soalIdx]: key
    };
    setJawabanUser(updated);
    simpanDraft(updated, currentSoalIndex, isEvaluasiSelesai, skorEvaluasi, dataPengamatan, catatanPengamatan);
  };

  // Handler berpindah butir soal
  const handleGantiSoal = (soalIdx) => {
    setCurrentSoalIndex(soalIdx);
    simpanDraft(jawabanUser, soalIdx, isEvaluasiSelesai, skorEvaluasi, dataPengamatan, catatanPengamatan);
  };

  // Handler perubahan nilai pada tabel pengamatan (disimpan seketika ke localStorage)
  const handleUbahPengamatan = (idx, field, val) => {
    const updated = [...dataPengamatan];
    updated[idx] = {
      ...updated[idx],
      [field]: val
    };
    setDataPengamatan(updated);
    simpanDraft(jawabanUser, currentSoalIndex, isEvaluasiSelesai, skorEvaluasi, updated, catatanPengamatan);
  };

  // Handler perubahan catatan pengamatan
  const handleUbahCatatan = (val) => {
    setCatatanPengamatan(val);
    simpanDraft(jawabanUser, currentSoalIndex, isEvaluasiSelesai, skorEvaluasi, dataPengamatan, val);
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

    const rincianSoal = latihanSoalModul01.map((s, idx) => {
      const userKey = jawabanUser[idx];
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
        quizType: 'Praktikum Virtual Modul 01: Konsep Asam Basa',
        skor: skorHitung !== undefined ? skorHitung : skorEvaluasi,
        benar: benarCount !== undefined ? benarCount : 0,
        total: latihanSoalModul01.length,
        jawabanSiswa: jawabanUser,
        rincianSoal,
        dataPengamatan,
        catatanSiswa: catatanPengamatan,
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
        simpanDraft(jawabanUser, currentSoalIndex, true, skorHitung !== undefined ? skorHitung : skorEvaluasi, dataPengamatan, catatanPengamatan, true);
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

  // Handler periksa jawaban, hitung skor, dan kirim ke Guru
  const handlePeriksaEvaluasi = async () => {
    let benar = 0;
    latihanSoalModul01.forEach((soal, idx) => {
      if (jawabanUser[idx] === soal.kunci) {
        benar += 1;
      }
    });
    const hasilSkor = Math.round((benar / latihanSoalModul01.length) * 100);
    setSkorEvaluasi(hasilSkor);
    setIsEvaluasiSelesai(true);

    // Simpan status selesai ke localStorage
    simpanDraft(jawabanUser, currentSoalIndex, true, hasilSkor, dataPengamatan, catatanPengamatan);

    // Kirim otomatis ke database Firestore Guru
    await kirimPengerjaanKeGuru(hasilSkor, benar);
  };

  // Handler ulangi evaluasi
  const handleResetEvaluasi = () => {
    setJawabanUser({});
    setIsEvaluasiSelesai(false);
    setSkorEvaluasi(0);
    setCurrentSoalIndex(0);
    setIsSubmittedToTeacher(false);
    setTeacherSubmissionStatus(null);
    simpanDraft({}, 0, false, 0, dataPengamatan, catatanPengamatan, false);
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
  const jumlahSoalTerjawab = Object.keys(jawabanUser).length;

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
                <p>Eksplorasi sensor pH, teteskan berbagai sampel larutan, dan amati pengaruh pengenceran air.</p>
              </div>
            </div>
            <div className="workflow-step-item">
              <span className="step-num">2</span>
              <div className="step-content">
                <strong>Lembar Pengamatan</strong>
                <p>Catat nilai pH terukur, tentukan sifat asam/basa, dan amati pergeseran pH saat ditambah air.</p>
              </div>
            </div>
            <div className="workflow-step-item">
              <span className="step-num">3</span>
              <div className="step-content">
                <strong>Uji Pemahaman (5 Soal)</strong>
                <p>Jawab butir soal evaluasi pemahaman (jawaban tersimpan aman di peramban saat direfresh).</p>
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
            TEMPAT PENGAMATAN: LEMBAR PENGAMATAN HASIL SIMULASI PhET
            ==================================================================== */}
        <section ref={pengamatanRef} className="vlab-card-block" id="tempat-pengamatan" aria-labelledby="pengamatan-title">
          <div className="vlab-card-head-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="vlab-card-icon-pill" aria-hidden="true">📋</div>
              <div>
                <span className="vlab-card-eyebrow">Langkah 2: Tempat Pengamatan Siswa</span>
                <h2 id="pengamatan-title" className="vlab-card-title">Lembar Pengamatan Laboratorium Virtual (pH Scale)</h2>
              </div>
            </div>
            <div className="auto-save-indicator-badge">
              <span>💾</span>
              <span>Tersimpan Otomatis di Peramban</span>
            </div>
          </div>

          <p className="vlab-card-desc">
            Setelah menguji sampel larutan pada simulasi PhET di atas, catat nilai pH terukur, pilih klasifikasi sifat larutan, dan amati pergeseran nilai pH saat larutan diencerkan dengan air:
          </p>

          <div className="table-responsive">
            <table className="vlab-pengamatan-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>No</th>
                  <th>Sampel Larutan Uji</th>
                  <th style={{ width: '130px' }}>Nilai pH Terukur</th>
                  <th>Klasifikasi Sifat Larutan</th>
                  <th>Efek Pengenceran (Ditambah Air)</th>
                </tr>
              </thead>
              <tbody>
                {dataPengamatan.map((row, idx) => (
                  <tr key={row.id}>
                    <td>{idx + 1}</td>
                    <td>
                      <strong style={{ color: '#f1f5f9' }}>{row.nama}</strong>
                    </td>
                    <td>
                      <input
                        type="text"
                        className="pengamatan-input-ph"
                        value={row.phTerukur}
                        onChange={(e) => handleUbahPengamatan(idx, 'phTerukur', e.target.value)}
                        placeholder="Misal: 7,0"
                        aria-label={`Nilai pH untuk ${row.nama}`}
                      />
                    </td>
                    <td>
                      <select
                        className="pengamatan-select"
                        value={row.sifat}
                        onChange={(e) => handleUbahPengamatan(idx, 'sifat', e.target.value)}
                        aria-label={`Sifat larutan untuk ${row.nama}`}
                      >
                        <option value="">-- Pilih Sifat --</option>
                        <option value="Asam Kuat">Asam Kuat (pH &lt; 3)</option>
                        <option value="Asam Lemah">Asam Lemah (3 ≤ pH &lt; 7)</option>
                        <option value="Netral">Netral (pH = 7)</option>
                        <option value="Basa Lemah">Basa Lemah (7 &lt; pH ≤ 11)</option>
                        <option value="Basa Kuat">Basa Kuat (pH &gt; 11)</option>
                      </select>
                    </td>
                    <td>
                      <select
                        className="pengamatan-select"
                        value={row.efekAir}
                        onChange={(e) => handleUbahPengamatan(idx, 'efekAir', e.target.value)}
                        aria-label={`Efek pengenceran untuk ${row.nama}`}
                      >
                        <option value="">-- Pilih Efek Air --</option>
                        <option value="pH Naik mendekati 7">pH Naik mendekati 7 (Asam diencerkan)</option>
                        <option value="pH Turun mendekati 7">pH Turun mendekati 7 (Basa diencerkan)</option>
                        <option value="pH Tetap 7">pH Tetap 7 (Air murni tetap netral)</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Kolom Catatan & Analisis Singkat Siswa */}
          <div className="pengamatan-notes-box mt-3">
            <label htmlFor="catatan-lab-1" className="notes-label">
              <strong style={{ color: '#f1f5f9' }}>Catatan &amp; Analisis Hasil Pengamatan:</strong>
              <small style={{ display: 'block', color: 'var(--text-secondary, #94a3b8)', marginTop: '2px', marginBottom: '8px' }}>
                Tuliskan analisis hubungan antara konsentrasi ion hidrogen [H⁺] dengan nilai pH dan apa yang terjadi saat larutan asam atau basa diencerkan dengan air:
              </small>
            </label>
            <textarea
              id="catatan-lab-1"
              rows="3"
              className="vlab-textarea"
              placeholder="Contoh: Larutan asam kuat memiliki konsentrasi ion H⁺ tinggi sehingga pH rendah (<3). Ketika ditambah air, konsentrasi ion berkurang sehingga pH naik mendekati netral 7..."
              value={catatanPengamatan}
              onChange={(e) => handleUbahCatatan(e.target.value)}
            />
          </div>
        </section>

        {/* ====================================================================
            7. UJI PEMAHAMAN HASIL EKSPERIMEN (Diktum J - 5 Soal Pilihan Ganda)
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
              <span>Tersimpan Otomatis ({jumlahSoalTerjawab}/{latihanSoalModul01.length} Terjawab)</span>
            </div>
          </div>

          <p className="vlab-card-desc">
            Ujilah pemahaman Anda dari hasil mempelajari materi dan eksperimen simulasi PhET dengan menjawab 5 pertanyaan pilihan ganda di bawah ini (jawaban Anda tidak hilang saat halaman direfresh):
          </p>

          <div className="vlab-quiz-container">
            {/* Baris Meta Soal & Grid Nomor Soal */}
            <div className="vlab-quiz-meta-bar">
              <span className="vlab-quiz-status-pill">
                Soal <strong>{currentSoalIndex + 1}</strong> dari {latihanSoalModul01.length}
              </span>

              <div className="vlab-qnum-nav-grid" role="group" aria-label="Nomor Soal Evaluasi">
                {latihanSoalModul01.map((s, idx) => {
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
              const soalAktif = latihanSoalModul01[currentSoalIndex];
              const jawabanTerpilih = jawabanUser[currentSoalIndex];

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
                    {currentSoalIndex + 1}. {soalAktif.pertanyaan}
                  </h3>

                  {/* Daftar Pilihan A, B, C, D, E */}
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
                          <span className="option-text">{opt.text || opt.label}</span>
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
                      onClick={() => handleGantiSoal(Math.max(0, currentSoalIndex - 1))}
                      disabled={currentSoalIndex === 0}
                    >
                      ← Sebelumnya
                    </button>

                    <div className="footer-action-right">
                      {currentSoalIndex < latihanSoalModul01.length - 1 ? (
                        <button
                          type="button"
                          className="btn-quiz-step"
                          onClick={() => handleGantiSoal(Math.min(latihanSoalModul01.length - 1, currentSoalIndex + 1))}
                        >
                          Selanjutnya →
                        </button>
                      ) : (
                        !isEvaluasiSelesai && (
                          <button
                            type="button"
                            className="btn-quiz-submit"
                            onClick={handlePeriksaEvaluasi}
                            disabled={jumlahSoalTerjawab < latihanSoalModul01.length || isSubmittingToTeacher}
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

            {/* Banner Skor Hasil Evaluasi & Status Pengiriman ke Guru Saat Selesai */}
            {isEvaluasiSelesai && (
              <div className="vlab-quiz-summary-banner" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div className="summary-left">
                    <span className="summary-label">Skor Uji Pemahaman:</span>
                    <div className="summary-score-value">{skorEvaluasi} <span className="score-max">/ 100</span></div>
                    <p className="summary-note">
                      {skorEvaluasi >= 80 
                        ? 'Luar biasa! Kamu telah menguasai konsep dasar skala pH dan ionisasi melalui simulasi PhET.'
                        : 'Bagus! Pelajari pembahasan di atas atau ulangi simulasi untuk memperdalam pemahaman.'}
                    </p>
                  </div>
                  <div className="summary-right" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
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
                      onClick={handleResetEvaluasi}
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
                <strong>Korelasi Ion Hidrogen:</strong> Nilai pH berbanding terbalik secara logaritmik dengan konsentrasi ion hidrogen [H⁺]. Peningkatan konsentrasi [H⁺] menurunkan nilai pH larutan.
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
