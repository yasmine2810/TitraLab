import React, { useState, useEffect, useRef } from 'react';
import { markModuleCompleted, saveLocalObservation, getLocalObservation, getUserStorageKey } from '../utils/storage';
import { modul02Meta, latihanSoalModul02 } from '../data/modul02Data';
import { saveQuizResultToFirestore, saveObservationToFirestore, getObservationFromFirestore, auth } from '../firebase';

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
  { id: 'hcl', jenis: 'Asam Kuat (HCl)', konsentrasi: '0,10 M', ph: '', partikel: '', sifat: '', lampu: '' },
  { id: 'ch3cooh', jenis: 'Asam Lemah (CH₃COOH)', konsentrasi: '0,10 M', ph: '', partikel: '', sifat: '', lampu: '' },
  { id: 'naoh', jenis: 'Basa Kuat (NaOH)', konsentrasi: '0,10 M', ph: '', partikel: '', sifat: '', lampu: '' },
  { id: 'nh3', jenis: 'Basa Lemah (NH₃)', konsentrasi: '0,10 M', ph: '', partikel: '', sifat: '', lampu: '' },
  { id: 'air', jenis: 'Air Murni (H₂O)', konsentrasi: '55,5 M', ph: '', partikel: '', sifat: '', lampu: '' }
];

export default function VirtualLab02({ 
  onNavigate, 
  completedModules = [], 
  onModuleCompleted, 
  currentUser,
  sequentialProgress,
  onCompleteStage 
}) {
  const activeUid = currentUser?.uid || 'guest';
  const storageKeyVlab02 = getUserStorageKey('titralab_vlab02_state', activeUid);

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

  // State Pengumpulan Lembar Pengamatan (Syarat Wajib Akses Kuis)
  const [isPengamatanDikumpulkan, setIsPengamatanDikumpulkan] = useState(
    () => Boolean(sequentialProgress?.stages?.[2]?.pengamatan)
  );
  const [isSubmittingObservation, setIsSubmittingObservation] = useState(false);
  const [observationSubmitStatus, setObservationSubmitStatus] = useState(null);
  const [submittedAtTime, setSubmittedAtTime] = useState(null);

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

  // 1. Muat draft pengerjaan dan status pengamatan terisolasi per-UID siswa dari Firestore / localStorage
  useEffect(() => {
    // Reset state ke kondisi awal bersih saat user berganti
    setActiveExpTab('exp-1');
    setDataPengamatan(defaultPengamatanModul02);
    setAnalisis1('');
    setAnalisis2('');
    setKesimpulanUser('');
    setIsKesimpulanTersimpan(false);
    setCurrentQuizIdx(0);
    setJawabanQuiz({});
    setIsQuizSelesai(false);
    setSkorQuiz(0);
    setIsSubmittedToTeacher(false);
    setIsPengamatanDikumpulkan(Boolean(sequentialProgress?.stages?.[2]?.pengamatan));
    setSubmittedAtTime(null);

    try {
      const saved = localStorage.getItem(storageKeyVlab02);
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

    // Periksa status pengumpulan permanen dari akun pengguna
    if (activeUid && activeUid !== 'guest') {
      getObservationFromFirestore(activeUid, 2).then((obs) => {
        if (obs) {
          if (Array.isArray(obs.dataPengamatan) && obs.dataPengamatan.length > 0) {
            setDataPengamatan(obs.dataPengamatan);
          }
          if (typeof obs.catatanPengamatan === 'string' && obs.catatanPengamatan.trim()) {
            setKesimpulanUser(obs.catatanPengamatan);
          }
          if (obs.analisisData && typeof obs.analisisData === 'object') {
            if (obs.analisisData.analisis1) setAnalisis1(obs.analisisData.analisis1);
            if (obs.analisisData.analisis2) setAnalisis2(obs.analisisData.analisis2);
            if (obs.analisisData.kesimpulan) setKesimpulanUser(obs.analisisData.kesimpulan);
          }
          if (obs.status === 'Sudah Dikumpulkan' || obs.submittedAt) {
            setIsPengamatanDikumpulkan(true);
            setSubmittedAtTime(obs.submittedAt || null);
          }
        }
      });
    }
  }, [activeUid, sequentialProgress?.stages?.[2]?.pengamatan, storageKeyVlab02]);

  // 2. Simpan draft secara kontinu ke localStorage terisolasi per-UID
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
      localStorage.setItem(storageKeyVlab02, JSON.stringify(draft));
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

  // Handler pengosongan seluruh isian lembar pengamatan (agar siswa dapat mengisi ulang secara mandiri)
  const handleResetPengamatan = () => {
    const yakin = window.confirm('Apakah Anda yakin ingin mengosongkan kembali seluruh isian tabel pengamatan agar dapat diisi ulang dari awal?');
    if (yakin) {
      setDataPengamatan(defaultPengamatanModul02);
      setAnalisis1('');
      setAnalisis2('');
      setKesimpulanUser('');
      simpanDraft(
        jawabanQuiz,
        currentQuizIdx,
        isQuizSelesai,
        skorQuiz,
        defaultPengamatanModul02,
        '',
        '',
        '',
        isSubmittedToTeacher
      );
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

  const handleScrollToPengamatan = () => {
    if (pengamatanRef.current) pengamatanRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  // Handler pengiriman lembar pengamatan simulasi (Syarat Wajib Akses Kuis Modul 02)
  const handleKirimHasilPengamatan = async () => {
    // Validasi kelengkapan isian mandiri siswa
    const terisi = dataPengamatan.filter(r => (r.ph && r.ph.trim() !== '') || (r.sifat && r.sifat.trim() !== ''));
    if (terisi.length === 0) {
      alert('Harap lengkapi hasil pengamatan simulasi (nilai pH dan klasifikasi sifat larutan) secara mandiri sebelum mengirimkan lembar pengamatan.');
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
        moduleId: 2,
        moduleTitle: 'Kekuatan Asam Basa dan pH Larutan',
        dataPengamatan,
        catatanPengamatan: kesimpulanUser || `Analisis 1: ${analisis1}\nAnalisis 2: ${analisis2}`,
        analisisData: { analisis1, analisis2, kesimpulan: kesimpulanUser }
      });

      setIsSubmittingObservation(false);
      setIsPengamatanDikumpulkan(true);
      const timeStr = new Date().toISOString();
      setSubmittedAtTime(timeStr);

      // Tandai progres sekuensial: simulasi & pengamatan tuntas
      if (onCompleteStage) {
        onCompleteStage(2, 'simulasi');
        onCompleteStage(2, 'pengamatan');
      }

      setObservationSubmitStatus({
        success: true,
        message: 'Hasil pengamatan berhasil dikirim! Halaman Kuis Modul 02 kini telah terbuka.'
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

  const handleLanjutKeKuis = () => {
    if (!isPengamatanDikumpulkan) {
      alert('Silakan selesaikan simulasi dan kirimkan lembar pengamatan terlebih dahulu untuk membuka kuis.');
      if (pengamatanRef.current) {
        pengamatanRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (onCompleteStage) {
      onCompleteStage(2, 'simulasi');
      onCompleteStage(2, 'pengamatan');
    }
    if (onNavigate) {
      onNavigate('kuis-modul-2');
    } else {
      window.location.hash = '#kuis-modul-2';
    }
  };

  const handleSelesaikanPraktikum = () => {
    if (onCompleteStage) {
      onCompleteStage(2, 'simulasi');
    }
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
              Alur Pembelajaran Bertahap • Modul 02: Kekuatan Asam Basa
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
              onClick={() => onNavigate && onNavigate('modul-2')}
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
                <small style={{ color: 'var(--color-text-muted, #94a3b8)', fontSize: '0.75rem' }}>Kuis Mandiri Modul 02</small>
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
                <span className="vlab-card-eyebrow">Langkah 2: Tempat Pengamatan Siswa (Syarat Wajib Kuis)</span>
                <h2 id="tabel-pengamatan-title" className="vlab-card-title">Tabel Hasil Pengamatan Eksperimen Virtual</h2>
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
                        value={item.lampu || ''}
                        onChange={(e) => handleUbahPengamatan(idx, 'lampu', e.target.value)}
                        aria-label={`Nyala lampu ${item.jenis}`}
                      >
                        <option value="">-- Pilih Uji Lampu --</option>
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

          {/* Bagian Pertanyaan Analisis & Kesimpulan Praktikum */}
          <div style={{ marginTop: '2rem', borderTop: '1px solid rgba(56, 189, 248, 0.2)', paddingTop: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: '#f1f5f9', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>💡</span> Pertanyaan Analisis &amp; Kesimpulan Pengamatan
            </h3>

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
                <strong>Kolom Kesimpulan Pembelajaran:</strong> Rangkum kesimpulan yang Anda peroleh mengenai hubungan kekuatan asam basa, derajat ionisasi (α), nilai Ka/Kb, dan nilai pH larutan:
              </label>
              <textarea
                id="kesimpulan"
                rows="4"
                className="vlab-textarea"
                placeholder="Tuliskan kesimpulan praktikum virtual Anda di sini..."
                value={kesimpulanUser}
                onChange={(e) => setKesimpulanUser(e.target.value)}
              />
            </div>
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
                  <>Data Anda telah tersimpan permanen di database. {submittedAtTime && `(Terkirim: ${new Date(submittedAtTime).toLocaleString('id-ID')})`} Akses Halaman Kuis Modul 02 telah terbuka.</>
                ) : (
                  'Lengkapi tabel pengamatan dan analisis di atas, lalu tekan tombol "Kirim Hasil Pengamatan" untuk membuka akses ke kuis evaluasi.'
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
                  Syarat tuntas! Anda dapat melanjutkan ke Tahap 3: Kuis Modul 02 untuk menyelesaikan evaluasi pemahaman.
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
              <span>{isPengamatanDikumpulkan ? 'Lanjut ke Tahap 3: Kuis Modul 02 →' : '🔒 Kuis Terkunci (Kirimkan Lembar Pengamatan)'}</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
            <button
              type="button"
              className="btn-vlab-action btn-vlab-material"
              onClick={() => onNavigate && onNavigate('modul-2')}
            >
              <span>← Tinjau Materi Modul 02</span>
            </button>
          </div>
        </section>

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
            <span>{isPengamatanDikumpulkan ? 'Lanjut ke Tahap 3: Kuis Modul 02 →' : '🔒 Kuis Terkunci (Kirimkan Lembar Pengamatan)'}</span>
          </button>
        </div>
      </main>
    </div>
  );
}
