import React, { useState, useEffect, useRef } from 'react';
import { markModuleCompleted, saveLocalObservation, getLocalObservation, getUserStorageKey } from '../utils/storage';
import { latihanSoalModul01 } from '../data/modul01Data';
import { saveQuizResultToFirestore, saveObservationToFirestore, getObservationFromFirestore, auth } from '../firebase';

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
  { id: 'aki', nama: 'Air Aki (Battery Acid)', phTerukur: '', sifat: '', efekAir: '' },
  { id: 'kopi', nama: 'Kopi Hitam (Coffee)', phTerukur: '', sifat: '', efekAir: '' },
  { id: 'air', nama: 'Air Murni / Akuades (Water)', phTerukur: '', sifat: '', efekAir: '' },
  { id: 'sabun', nama: 'Sabun Tangan (Hand Soap)', phTerukur: '', sifat: '', efekAir: '' },
  { id: 'pembersih', nama: 'Pembersih Saluran (Drain Cleaner)', phTerukur: '', sifat: '', efekAir: '' },
  { id: 'lemon', nama: 'Jus Jeruk / Lemon (Orange Juice)', phTerukur: '', sifat: '', efekAir: '' }
];

export default function VirtualLab01({ 
  onNavigate, 
  completedModules = [], 
  onModuleCompleted, 
  currentUser,
  sequentialProgress,
  onCompleteStage 
}) {
  const activeUid = currentUser?.uid || 'guest';
  const storageKeyVlab01 = getUserStorageKey('titralab_vlab01_state', activeUid);

  // State Evaluasi 5 Soal
  const [currentSoalIndex, setCurrentSoalIndex] = useState(0);
  const [jawabanUser, setJawabanUser] = useState({});
  const [isEvaluasiSelesai, setIsEvaluasiSelesai] = useState(false);
  const [skorEvaluasi, setSkorEvaluasi] = useState(0);

  // State Tempat Pengamatan Siswa
  const [dataPengamatan, setDataPengamatan] = useState(defaultPengamatanModul01);
  const [catatanPengamatan, setCatatanPengamatan] = useState('');

  // State Pengumpulan Lembar Pengamatan (Syarat Wajib Akses Kuis)
  const [isPengamatanDikumpulkan, setIsPengamatanDikumpulkan] = useState(
    () => Boolean(sequentialProgress?.stages?.[1]?.pengamatan)
  );
  const [isSubmittingObservation, setIsSubmittingObservation] = useState(false);
  const [observationSubmitStatus, setObservationSubmitStatus] = useState(null);
  const [submittedAtTime, setSubmittedAtTime] = useState(null);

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

  // 1. Muat draft pengerjaan dan status pengamatan terisolasi per-UID siswa dari Firestore / localStorage
  useEffect(() => {
    // Reset state ke kondisi awal bersih saat berganti akun
    setJawabanUser({});
    setCurrentSoalIndex(0);
    setIsEvaluasiSelesai(false);
    setSkorEvaluasi(0);
    setDataPengamatan(defaultPengamatanModul01);
    setCatatanPengamatan('');
    setIsSubmittedToTeacher(false);
    setIsPengamatanDikumpulkan(Boolean(sequentialProgress?.stages?.[1]?.pengamatan));
    setSubmittedAtTime(null);

    try {
      const saved = localStorage.getItem(storageKeyVlab01);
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

    // Periksa status pengumpulan permanen dari akun pengguna
    if (activeUid && activeUid !== 'guest') {
      getObservationFromFirestore(activeUid, 1).then((obs) => {
        if (obs) {
          if (Array.isArray(obs.dataPengamatan) && obs.dataPengamatan.length > 0) {
            setDataPengamatan(obs.dataPengamatan);
          }
          if (typeof obs.catatanPengamatan === 'string' && obs.catatanPengamatan.trim()) {
            setCatatanPengamatan(obs.catatanPengamatan);
          }
          if (obs.status === 'Sudah Dikumpulkan' || obs.submittedAt) {
            setIsPengamatanDikumpulkan(true);
            setSubmittedAtTime(obs.submittedAt || null);
          }
        }
      });
    }
  }, [activeUid, sequentialProgress?.stages?.[1]?.pengamatan, storageKeyVlab01]);

  // 2. Fungsi simpan draft pengerjaan secara kontinu terisolasi per-UID (aman saat direfresh)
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
      localStorage.setItem(storageKeyVlab01, JSON.stringify(draft));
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

  // Handler pengosongan seluruh isian lembar pengamatan (agar siswa dapat mengisi ulang secara mandiri)
  const handleResetPengamatan = () => {
    const yakin = window.confirm('Apakah Anda yakin ingin mengosongkan kembali seluruh isian tabel pengamatan agar dapat diisi ulang dari awal?');
    if (yakin) {
      setDataPengamatan(defaultPengamatanModul01);
      setCatatanPengamatan('');
      simpanDraft(jawabanUser, currentSoalIndex, isEvaluasiSelesai, skorEvaluasi, defaultPengamatanModul01, '', isSubmittedToTeacher);
    }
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

  // Handler pengiriman lembar pengamatan simulasi (Syarat Wajib Akses Kuis)
  const handleKirimHasilPengamatan = async () => {
    // Validasi kelengkapan isian mandiri siswa
    const terisi = dataPengamatan.filter(r => (r.phTerukur && r.phTerukur.trim() !== '') || (r.sifat && r.sifat.trim() !== ''));
    if (terisi.length === 0) {
      alert('Harap lengkapi hasil pengamatan simulasi (nilai pH terukur dan sifat larutan) secara mandiri sebelum mengirimkan lembar pengamatan.');
      return;
    }

    setIsSubmittingObservation(true);
    setObservationSubmitStatus({
      success: null,
      message: 'Sedang menyimpan hasil pengamatan ke database...'
    });

    const activeUid = currentUser?.uid || currentUser?.email || 'anon';
    const studentName = currentUser?.displayName || currentUser?.name || (currentUser?.email ? currentUser.email.split('@')[0] : 'Siswa TitraLab');
    const studentEmail = currentUser?.email || '';

    try {
      const res = await saveObservationToFirestore({
        studentId: activeUid,
        studentName,
        studentEmail,
        moduleId: 1,
        moduleTitle: 'Konsep Asam Basa dan Skala pH',
        dataPengamatan,
        catatanPengamatan,
        analisisData: catatanPengamatan
      });

      setIsSubmittingObservation(false);
      setIsPengamatanDikumpulkan(true);
      const timeStr = new Date().toISOString();
      setSubmittedAtTime(timeStr);

      // Tandai progres sekuensial: simulasi & pengamatan tuntas
      if (onCompleteStage) {
        onCompleteStage(1, 'simulasi');
        onCompleteStage(1, 'pengamatan');
      }

      setObservationSubmitStatus({
        success: true,
        message: 'Hasil pengamatan berhasil dikirim! Halaman Kuis Modul 01 kini telah terbuka.'
      });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
    } catch (err) {
      setIsSubmittingObservation(false);
      setObservationSubmitStatus({
        success: false,
        message: err.message || 'Gagal mengirim hasil pengamatan. Data tetap tersimpan di browser.'
      });
    }
  };

  // Handler menyelesaikan praktikum dan beralih ke Tahap 3 (Kuis Modul 01)
  const handleLanjutKeKuis = () => {
    if (!isPengamatanDikumpulkan) {
      alert('Silakan selesaikan simulasi dan kirimkan lembar pengamatan terlebih dahulu untuk membuka kuis.');
      if (pengamatanRef.current) {
        pengamatanRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (onCompleteStage) {
      onCompleteStage(1, 'simulasi');
      onCompleteStage(1, 'pengamatan');
    }
    if (onNavigate) {
      onNavigate('kuis-modul-1');
    } else {
      window.location.hash = '#kuis-modul-1';
    }
  };

  // Handler menyelesaikan praktikum
  const handleSelesaikanPraktikum = () => {
    if (onCompleteStage) {
      onCompleteStage(1, 'simulasi');
    }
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
            STEPPER ALUR PEMBELAJARAN BERTAHAP (SEQUENTIAL BREADCRUMB)
            ==================================================================== */}
        <div 
          className="sequential-step-card"
          style={{
            background: 'var(--color-surface, #1e293b)',
            border: '1px solid var(--color-border, #334155)',
            borderRadius: '16px',
            padding: '1.25rem 1.5rem',
            marginBottom: '2rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Alur Pembelajaran Bertahap • Modul 01: Konsep Asam Basa
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted, #94a3b8)' }}>
              Tahap 2 dari 3
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {/* Step 1: Materi */}
            <div 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                background: 'rgba(34, 197, 94, 0.1)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                cursor: 'pointer'
              }}
              onClick={() => onNavigate && onNavigate('modul-1')}
              title="Klik untuk meninjau kembali materi pembelajaran"
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#22c55e', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                ✓
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 1: Materi</strong>
                <small style={{ color: '#22c55e', fontSize: '0.75rem' }}>Selesai Dibaca</small>
              </div>
            </div>

            {/* Step 2: Simulasi (Aktif) */}
            <div 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                background: 'rgba(56, 189, 248, 0.15)',
                border: '1px solid var(--color-primary, #38bdf8)'
              }}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--color-primary, #38bdf8)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                ▶
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 2: Simulasi</strong>
                <small style={{ color: 'var(--color-primary, #38bdf8)', fontSize: '0.75rem' }}>Sedang Praktikum</small>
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
                cursor: 'pointer'
              }}
              onClick={handleLanjutKeKuis}
              title="Klik untuk membuka kuis evaluasi"
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', color: 'var(--color-text-muted, #94a3b8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                3
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-muted, #94a3b8)' }}>Tahap 3: Kuis</strong>
                <small style={{ color: 'var(--color-text-muted, #94a3b8)', fontSize: '0.75rem' }}>Kuis Mandiri Modul 01</small>
              </div>
            </div>
          </div>
        </div>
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
                <span className="vlab-card-eyebrow">Langkah 2: Tempat Pengamatan Siswa (Syarat Wajib Kuis)</span>
                <h2 id="pengamatan-title" className="vlab-card-title">Lembar Pengamatan Laboratorium Virtual (pH Scale)</h2>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              {isPengamatanDikumpulkan ? (
                <span style={{
                  background: 'rgba(34, 197, 94, 0.2)',
                  color: '#22c55e',
                  border: '1px solid rgba(34, 197, 94, 0.4)',
                  padding: '5px 14px',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  ✓ Status: Sudah Dikumpulkan
                </span>
              ) : (
                <span style={{
                  background: 'rgba(245, 158, 11, 0.2)',
                  color: '#f59e0b',
                  border: '1px solid rgba(245, 158, 11, 0.4)',
                  padding: '5px 14px',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  ⏳ Status: Belum Dikumpulkan
                </span>
              )}
              <div className="auto-save-indicator-badge">
                <span>💾</span>
                <span>Tersimpan di Peramban</span>
              </div>
              <button
                type="button"
                onClick={handleResetPengamatan}
                className="btn btn-outline"
                style={{
                  fontSize: '0.8rem',
                  padding: '4px 10px',
                  borderColor: 'rgba(148, 163, 184, 0.4)',
                  color: '#cbd5e1',
                  borderRadius: '6px'
                }}
                title="Kosongkan seluruh isian tabel pengamatan untuk mengisi ulang mandiri"
              >
                <span>🔄</span> Kosongkan Tabel
              </button>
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

          {/* Kotak Aksi Pengumpulan Hasil Pengamatan */}
          <div style={{
            marginTop: '1.5rem',
            padding: '1.25rem',
            background: isPengamatanDikumpulkan ? 'rgba(34, 197, 94, 0.08)' : 'rgba(15, 23, 42, 0.75)',
            border: isPengamatanDikumpulkan ? '1px solid rgba(34, 197, 94, 0.35)' : '1px solid rgba(56, 189, 248, 0.3)',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isPengamatanDikumpulkan ? (
                  <><span style={{ color: '#22c55e' }}>✓</span> Lembar Pengamatan Berhasil Dikumpulkan</>
                ) : (
                  <><span style={{ color: '#f59e0b' }}>⚠️</span> Pengumpulan Lembar Pengamatan Wajib</>
                )}
              </div>
              <small style={{ color: '#94a3b8', display: 'block', marginTop: '4px' }}>
                {isPengamatanDikumpulkan ? (
                  <>Data Anda telah tersimpan permanen di database. {submittedAtTime && `(Terkirim: ${new Date(submittedAtTime).toLocaleString('id-ID')})`} Akses Halaman Kuis Modul 01 telah terbuka.</>
                ) : (
                  'Isi tabel pengamatan dan analisis di atas, lalu tekan tombol "Kirim Hasil Pengamatan" untuk membuka akses ke kuis evaluasi.'
                )}
              </small>
              {observationSubmitStatus && (
                <div style={{
                  marginTop: '8px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  background: observationSubmitStatus.success ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                  color: observationSubmitStatus.success ? '#86efac' : '#fca5a5',
                  border: observationSubmitStatus.success ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)'
                }}>
                  {observationSubmitStatus.message}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleKirimHasilPengamatan}
              disabled={isSubmittingObservation}
              style={{
                background: isPengamatanDikumpulkan
                  ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                  : 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                color: '#ffffff',
                border: 'none',
                padding: '0.8rem 1.6rem',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: isSubmittingObservation ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(14, 165, 233, 0.3)',
                transition: 'all 0.2s ease'
              }}
            >
              {isSubmittingObservation ? (
                <><span>⏳</span> Sedang Mengirim...</>
              ) : isPengamatanDikumpulkan ? (
                <><span>🔄</span> Perbarui / Kirim Ulang Hasil Pengamatan</>
              ) : (
                <><span>📤</span> Kirim Hasil Pengamatan</>
              )}
            </button>
          </div>
        </section>

        {/* ====================================================================
            7. PENYELESAIAN TAHAP 2 (SIMULASI) & MENUJU TAHAP 3 (KUIS MODUL)
            ==================================================================== */}
        <section 
          className="vlab-card-block" 
          style={{ 
            border: isPengamatanDikumpulkan ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid rgba(245, 158, 11, 0.4)', 
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98))',
            borderRadius: '16px',
            padding: '2rem'
          }}
        >
          <div className="vlab-card-head-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="vlab-card-icon-pill" style={{ 
                background: isPengamatanDikumpulkan ? 'rgba(34, 197, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)', 
                color: isPengamatanDikumpulkan ? '#22c55e' : '#f59e0b', 
                fontSize: '1.25rem' 
              }} aria-hidden="true">
                {isPengamatanDikumpulkan ? '✓' : '🔒'}
              </div>
              <div>
                <span className="vlab-card-eyebrow" style={{ color: isPengamatanDikumpulkan ? '#38bdf8' : '#f59e0b', fontWeight: 600 }}>
                  Tahap 2 • Alur Pembelajaran Bertahap
                </span>
                <h2 className="vlab-card-title" style={{ fontSize: '1.4rem', margin: '0.25rem 0 0' }}>
                  {isPengamatanDikumpulkan ? 'Aktivitas Simulasi & Pengamatan Selesai Dilakukan' : 'Selesaikan Simulasi & Lembar Pengamatan'}
                </h2>
              </div>
            </div>
            <div className="auto-save-indicator-badge" style={{ 
              background: isPengamatanDikumpulkan ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)', 
              color: isPengamatanDikumpulkan ? '#22c55e' : '#f59e0b', 
              border: isPengamatanDikumpulkan ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)', 
              padding: '0.4rem 0.8rem', 
              borderRadius: '8px', 
              fontSize: '0.85rem' 
            }}>
              <span>{isPengamatanDikumpulkan ? '✓ Pengamatan Sudah Dikumpulkan' : '⏳ Pengamatan Belum Dikumpulkan'}</span>
            </div>
          </div>

          {!isPengamatanDikumpulkan ? (
            <div style={{
              background: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              borderRadius: '10px',
              padding: '1rem 1.25rem',
              marginTop: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <span style={{ fontSize: '1.6rem' }}>🔒</span>
              <div style={{ flex: 1 }}>
                <strong style={{ color: '#fbbf24', display: 'block', fontSize: '0.95rem' }}>
                  Halaman Kuis Masih Terkunci
                </strong>
                <span style={{ color: '#f1f5f9', fontSize: '0.9rem' }}>
                  Silakan selesaikan simulasi dan kirimkan lembar pengamatan terlebih dahulu untuk membuka kuis.
                </span>
              </div>
              <button
                type="button"
                onClick={handleScrollToPengamatan}
                style={{
                  background: '#f59e0b',
                  color: '#0f172a',
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Isi Pengamatan ↑
              </button>
            </div>
          ) : (
            <div style={{
              background: 'rgba(34, 197, 94, 0.12)',
              border: '1px solid rgba(34, 197, 94, 0.35)',
              borderRadius: '10px',
              padding: '1rem 1.25rem',
              marginTop: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <span style={{ fontSize: '1.6rem', color: '#22c55e' }}>✓</span>
              <div>
                <strong style={{ color: '#86efac', display: 'block', fontSize: '0.95rem' }}>
                  Lembar Pengamatan Sudah Dikumpulkan
                </strong>
                <span style={{ color: '#f1f5f9', fontSize: '0.9rem' }}>
                  Syarat tuntas! Anda dapat melanjutkan ke Tahap 3: Kuis Modul 01 untuk menyelesaikan evaluasi pemahaman.
                </span>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-vlab-action btn-vlab-complete"
              style={{
                background: isPengamatanDikumpulkan 
                  ? 'linear-gradient(135deg, #10b981, #059669)' 
                  : 'rgba(100, 116, 139, 0.35)',
                color: isPengamatanDikumpulkan ? '#fff' : '#94a3b8',
                padding: '0.85rem 1.75rem',
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: '10px',
                border: isPengamatanDikumpulkan ? 'none' : '1px solid rgba(148, 163, 184, 0.3)',
                cursor: isPengamatanDikumpulkan ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                boxShadow: isPengamatanDikumpulkan ? '0 4px 14px rgba(16, 185, 129, 0.35)' : 'none'
              }}
              onClick={handleLanjutKeKuis}
            >
              <span>{isPengamatanDikumpulkan ? 'Lanjut ke Tahap 3: Kuis Modul 01 →' : '🔒 Kuis Terkunci (Kirimkan Lembar Pengamatan)'}</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
            <button
              type="button"
              className="btn-vlab-action btn-vlab-material"
              onClick={() => onNavigate && onNavigate('modul-1')}
            >
              <span>← Tinjau Materi Modul 01</span>
            </button>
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
              style={!isPengamatanDikumpulkan ? {
                background: 'rgba(100, 116, 139, 0.35)',
                color: '#94a3b8',
                border: '1px solid rgba(148, 163, 184, 0.3)',
                boxShadow: 'none',
                cursor: 'not-allowed'
              } : undefined}
              onClick={handleLanjutKeKuis}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
              <span>{isPengamatanDikumpulkan ? 'Lanjut ke Tahap 3: Kuis Modul 01 →' : '🔒 Kuis Terkunci (Kirimkan Lembar Pengamatan)'}</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
