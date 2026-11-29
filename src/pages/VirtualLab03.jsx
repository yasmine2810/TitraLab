import React, { useState, useEffect, useRef } from 'react';
import { markModuleCompleted, saveLocalObservation, getLocalObservation, getUserStorageKey } from '../utils/storage';
import { modul03Meta, alatBahanTitrasi, latihanSoalModul03 } from '../data/modul03Data';
import { saveQuizResultToFirestore, saveObservationToFirestore, getObservationFromFirestore, auth } from '../firebase';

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
  { id: 'va', label: 'Volume Larutan Analit HCl (Va)', nilai: '25,00 mL', status: 'Kondisi Awal' },
  { id: 'mb', label: 'Konsentrasi Titran Standar NaOH (Mb)', nilai: '0,10 M', status: 'Kondisi Awal' },
  { id: 'vAwal', label: 'Pembacaan Skala Awal Buret', nilai: '0,00 mL', status: 'Kondisi Awal' },
  { id: 'vb', label: 'Volume NaOH Saat Titik Akhir / Ekuivalen (Vb)', nilai: '', status: '' },
  { id: 'ph_ekiv', label: 'Nilai pH pada Titik Ekuivalen', nilai: '', status: '' },
  { id: 'indikator', label: 'Perubahan Warna Indikator PP', nilai: '', status: '' }
];

export default function VirtualLab03({ 
  onNavigate, 
  completedModules = [], 
  onModuleCompleted, 
  currentUser,
  sequentialProgress,
  onCompleteStage 
}) {
  const activeUid = currentUser?.uid || 'guest';
  const storageKeyVlab03 = getUserStorageKey('titralab_vlab03_state', activeUid);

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

  // State Pengumpulan Lembar Pengamatan (Syarat Wajib Akses Kuis)
  const [isPengamatanDikumpulkan, setIsPengamatanDikumpulkan] = useState(
    () => Boolean(sequentialProgress?.stages?.[3]?.pengamatan)
  );
  const [isSubmittingObservation, setIsSubmittingObservation] = useState(false);
  const [observationSubmitStatus, setObservationSubmitStatus] = useState(null);
  const [submittedAtTime, setSubmittedAtTime] = useState(null);

  // State 5 Soal Uji Pemahaman Hasil Praktikum Titrasi
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [jawabanQuiz, setJawabanQuiz] = useState({});
  const [isQuizSelesai, setIsQuizSelesai] = useState(false);
  const [skorQuiz, setSkorQuiz] = useState(0);

  // State Pengiriman ke Database Guru
  const [isSubmittingToTeacher, setIsSubmittingToTeacher] = useState(false);
  const [isSubmittedToTeacher, setIsSubmittedToTeacher] = useState(false);
  const [teacherSubmissionStatus, setTeacherSubmissionStatus] = useState(null);

  // 1. Muat draft pengerjaan dan status pengamatan terisolasi per-UID siswa dari Firestore / localStorage
  useEffect(() => {
    // Reset state ke kondisi awal bersih saat user berganti
    setActiveStage(2);
    setVolumeTitran(0.0);
    setDataPengamatan(defaultPengamatanModul03);
    setInputMaUser('');
    setIsHitunganBenar(null);
    setKesimpulanUser('');
    setIsKesimpulanSaved(false);
    setCurrentQuizIdx(0);
    setJawabanQuiz({});
    setIsQuizSelesai(false);
    setSkorQuiz(0);
    setIsSubmittedToTeacher(false);
    setIsPengamatanDikumpulkan(Boolean(sequentialProgress?.stages?.[3]?.pengamatan));
    setSubmittedAtTime(null);

    try {
      const saved = localStorage.getItem(storageKeyVlab03);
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

    // Periksa status pengumpulan permanen dari akun pengguna
    if (activeUid && activeUid !== 'guest') {
      getObservationFromFirestore(activeUid, 3).then((obs) => {
        if (obs) {
          if (Array.isArray(obs.dataPengamatan) && obs.dataPengamatan.length > 0) {
            setDataPengamatan(obs.dataPengamatan);
          }
          if (typeof obs.catatanPengamatan === 'string' && obs.catatanPengamatan.trim()) {
            setKesimpulanUser(obs.catatanPengamatan);
          }
          if (obs.analisisData && typeof obs.analisisData === 'object') {
            if (obs.analisisData.inputMaUser) setInputMaUser(obs.analisisData.inputMaUser);
            if (obs.analisisData.kesimpulan) setKesimpulanUser(obs.analisisData.kesimpulan);
          }
          if (obs.status === 'Sudah Dikumpulkan' || obs.submittedAt) {
            setIsPengamatanDikumpulkan(true);
            setSubmittedAtTime(obs.submittedAt || null);
          }
        }
      });
    }
  }, [activeUid, sequentialProgress?.stages?.[3]?.pengamatan, storageKeyVlab03]);

  // 2. Simpan draft secara kontinu ke localStorage terisolasi per-UID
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
      localStorage.setItem(storageKeyVlab03, JSON.stringify(draft));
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

  // Helper & Handler Pengamatan Mandiri Siswa
  const getPengamatanVal = (id) => {
    const item = dataPengamatan.find((d) => d.id === id);
    return item ? item.nilai : '';
  };

  const handleUbahPengamatan = (id, nilaiBaru) => {
    setDataPengamatan((prev) => {
      const updated = prev.map((item) => {
        if (item.id === id) {
          return { ...item, nilai: nilaiBaru, status: nilaiBaru ? 'Diisi Siswa' : '' };
        }
        return item;
      });
      try {
        const saved = localStorage.getItem(storageKeyVlab03);
        const parsed = saved ? JSON.parse(saved) : {};
        parsed.dataPengamatan = updated;
        localStorage.setItem(storageKeyVlab03, JSON.stringify(parsed));
      } catch (e) {
        console.warn('Gagal autosave pengamatan vlab03:', e);
      }
      return updated;
    });
  };

  const handleResetPengamatan = () => {
    if (window.confirm('Apakah Anda yakin ingin mengosongkan kembali seluruh isian tabel pengamatan agar dapat diisi ulang dari awal?')) {
      setDataPengamatan(defaultPengamatanModul03);
      try {
        const saved = localStorage.getItem(storageKeyVlab03);
        const parsed = saved ? JSON.parse(saved) : {};
        parsed.dataPengamatan = defaultPengamatanModul03;
        localStorage.setItem(storageKeyVlab03, JSON.stringify(parsed));
      } catch (e) {
        console.warn('Gagal reset pengamatan vlab03:', e);
      }
    }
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

  // Handler pengiriman lembar pengamatan simulasi (Syarat Wajib Akses Kuis Modul 03)
  const handleKirimHasilPengamatan = async () => {
    const vbVal = getPengamatanVal('vb');
    const indVal = getPengamatanVal('indikator');
    if (!vbVal || !vbVal.trim() || !indVal || !indVal.trim()) {
      setObservationSubmitStatus({
        success: false,
        message: 'Tabel pengamatan belum lengkap! Silakan isi Volume NaOH saat titik akhir dan perubahan warna indikator pada Tahap 3 terlebih dahulu.'
      });
      return;
    }

    setIsSubmittingObservation(true);
    setObservationSubmitStatus({
      success: null,
      message: 'Sedang menyimpan hasil pengamatan dan perhitungan ke database...'
    });

    const activeUid = currentUser?.uid || currentUser?.email || 'anon';
    const studentName = currentUser?.displayName || currentUser?.name || (currentUser?.email ? currentUser.email.split('@')[0] : 'Siswa TitraLab');
    const studentEmail = currentUser?.email || '';

    try {
      const res = await saveObservationToFirestore({
        studentId: activeUid,
        studentName,
        studentEmail,
        moduleId: 3,
        moduleTitle: 'Praktikum Virtual Titrasi Asam Basa',
        dataPengamatan: [
          ...dataPengamatan,
          { id: 'hitungan_ma', label: 'Hasil Hitungan Molaritas HCl (Ma)', nilai: inputMaUser ? `${inputMaUser} M` : '-', status: isHitunganBenar ? 'Benar (0,08 M)' : 'Belum Terverifikasi' }
        ],
        catatanPengamatan: kesimpulanUser || `Perhitungan Ma: ${inputMaUser} M`,
        analisisData: { inputMaUser, isHitunganBenar, kesimpulan: kesimpulanUser }
      });

      setIsSubmittingObservation(false);
      setIsPengamatanDikumpulkan(true);
      const timeStr = new Date().toISOString();
      setSubmittedAtTime(timeStr);

      // Tandai progres sekuensial: simulasi & pengamatan tuntas
      if (onCompleteStage) {
        onCompleteStage(3, 'simulasi');
        onCompleteStage(3, 'pengamatan');
      }

      setObservationSubmitStatus({
        success: true,
        message: 'Hasil pengamatan berhasil dikirim! Halaman Kuis Modul 03 kini telah terbuka.'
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
      setActiveStage(4);
      return;
    }

    if (onCompleteStage) {
      onCompleteStage(3, 'simulasi');
      onCompleteStage(3, 'pengamatan');
    }
    if (onNavigate) {
      onNavigate('kuis-modul-3');
    } else {
      window.location.hash = '#kuis-modul-3';
    }
  };

  const handleSelesaikanPraktikum = () => {
    if (onCompleteStage) {
      onCompleteStage(3, 'simulasi');
    }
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
              Alur Pembelajaran Bertahap • Modul 03: Titrasi Asam Basa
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
              onClick={() => onNavigate && onNavigate('modul-3')}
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
                <small style={{ color: 'var(--color-primary, #38bdf8)', fontSize: '0.75rem' }}>Sedang Praktikum Titrasi</small>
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
                <small style={{ color: 'var(--color-text-muted, #94a3b8)', fontSize: '0.75rem' }}>Kuis Mandiri Modul 03</small>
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    {isPengamatanDikumpulkan ? (
                      <span style={{
                        background: 'rgba(34, 197, 94, 0.2)',
                        color: '#22c55e',
                        border: '1px solid rgba(34, 197, 94, 0.4)',
                        padding: '3px 10px',
                        borderRadius: '20px',
                        fontSize: '0.8rem',
                        fontWeight: 700
                      }}>
                        ✓ Sudah Dikumpulkan
                      </span>
                    ) : (
                      <span style={{
                        background: 'rgba(245, 158, 11, 0.2)',
                        color: '#f59e0b',
                        border: '1px solid rgba(245, 158, 11, 0.4)',
                        padding: '3px 10px',
                        borderRadius: '20px',
                        fontSize: '0.8rem',
                        fontWeight: 700
                      }}>
                        ⏳ Belum Dikumpulkan
                      </span>
                    )}
                    <div className="auto-save-indicator-badge">
                      <span>💾</span>
                      <span>Tersimpan di Peramban</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetPengamatan}
                      style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.4)',
                        color: '#fca5a5',
                        borderRadius: '6px',
                        padding: '4px 10px',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'all 0.2s ease'
                      }}
                      title="Kosongkan seluruh isian tabel pengamatan"
                    >
                      🔄 Kosongkan Tabel
                    </button>
                  </div>
                </div>
                <div className="data-table-simple">
                  <div className="data-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <span className="label">Volume Larutan Analit HCl (Va):</span>
                    <strong className="value" style={{ color: '#94a3b8' }}>25,00 mL <small style={{ color: '#64748b' }}>(Kondisi Awal)</small></strong>
                  </div>
                  <div className="data-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <span className="label">Konsentrasi Titran Standar NaOH (Mb):</span>
                    <strong className="value" style={{ color: '#94a3b8' }}>0,10 M <small style={{ color: '#64748b' }}>(Kondisi Awal)</small></strong>
                  </div>
                  <div className="data-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <span className="label">Pembacaan Skala Awal Buret:</span>
                    <strong className="value" style={{ color: '#94a3b8' }}>0,00 mL <small style={{ color: '#64748b' }}>(Kondisi Awal)</small></strong>
                  </div>
                  <div className="data-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.08)', flexWrap: 'wrap', gap: '8px' }}>
                    <span className="label" style={{ fontWeight: 600 }}>Volume NaOH Saat Titik Akhir (Vb):</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Contoh: 20,00 mL"
                        value={getPengamatanVal('vb')}
                        onChange={(e) => handleUbahPengamatan('vb', e.target.value)}
                        style={{
                          background: 'rgba(15, 23, 42, 0.9)',
                          border: '1px solid rgba(56, 189, 248, 0.45)',
                          borderRadius: '6px',
                          color: '#38bdf8',
                          padding: '6px 12px',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          width: '180px',
                          textAlign: 'center'
                        }}
                      />
                    </div>
                  </div>
                  <div className="data-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.08)', flexWrap: 'wrap', gap: '8px' }}>
                    <span className="label" style={{ fontWeight: 600 }}>Nilai pH Titik Ekuivalen:</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Contoh: 7,00"
                        value={getPengamatanVal('ph_ekiv')}
                        onChange={(e) => handleUbahPengamatan('ph_ekiv', e.target.value)}
                        style={{
                          background: 'rgba(15, 23, 42, 0.9)',
                          border: '1px solid rgba(34, 197, 94, 0.45)',
                          borderRadius: '6px',
                          color: '#4ade80',
                          padding: '6px 12px',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          width: '180px',
                          textAlign: 'center'
                        }}
                      />
                    </div>
                  </div>
                  <div className="data-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', flexWrap: 'wrap', gap: '8px' }}>
                    <span className="label" style={{ fontWeight: 600 }}>Perubahan Warna Indikator PP:</span>
                    <select
                      value={getPengamatanVal('indikator')}
                      onChange={(e) => handleUbahPengamatan('indikator', e.target.value)}
                      style={{
                        background: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(244, 63, 94, 0.5)',
                        borderRadius: '6px',
                        color: getPengamatanVal('indikator') ? '#fb7185' : '#94a3b8',
                        padding: '7px 12px',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        minWidth: '240px'
                      }}
                    >
                      <option value="">-- Pilih Hasil Pengamatan --</option>
                      <option value="Tidak Berwarna → Merah Muda Seulas">Tidak Berwarna → Merah Muda Seulas</option>
                      <option value="Merah Muda → Tidak Berwarna">Merah Muda → Tidak Berwarna</option>
                      <option value="Kuning → Biru">Kuning → Biru</option>
                      <option value="Tidak Berwarna → Merah Pekat">Tidak Berwarna → Merah Pekat</option>
                    </select>
                  </div>
                </div>

                <div className="action-row mt-4">
                  <button
                    type="button"
                    className="btn btn-hero-primary"
                    onClick={() => setActiveStage(4)}
                  >
                    Lanjut ke Tahap 4: Perhitungan Konsentrasi Analit &amp; Lembar Pengamatan →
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
            <div className="vlab-card-head-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="vlab-card-icon-pill" aria-hidden="true">🧮</div>
                <div>
                  <span className="vlab-card-eyebrow">Tahap 4 Praktikum: Lembar Pengamatan Siswa (Syarat Wajib Kuis)</span>
                  <h2 id="stage-4-title" className="vlab-card-title">Analisis Data dan Penentuan Konsentrasi Larutan HCl</h2>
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
                  <li>Mb = 0,10 M; Vb = {getPengamatanVal('vb') || '20,00 mL (dari hasil titrasi Anda di Tahap 3)'}; b = 1 (valensi basa NaOH)</li>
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
                    <><span style={{ color: '#22c55e' }}>✓</span> Lembar Pengamatan Titrasi Berhasil Dikumpulkan</>
                  ) : (
                    <><span style={{ color: '#f59e0b' }}>⚠️</span> Pengumpulan Lembar Pengamatan Wajib</>
                  )}
                </div>
                <small style={{ color: '#94a3b8', display: 'block', marginTop: '4px' }}>
                  {isPengamatanDikumpulkan ? (
                    <>Data Anda telah tersimpan permanen di database. {submittedAtTime && `(Terkirim: ${new Date(submittedAtTime).toLocaleString('id-ID')})`} Akses Halaman Kuis Modul 03 telah terbuka.</>
                  ) : (
                    'Lakukan perhitungan konsentrasi Ma dan tulis kesimpulan di atas, lalu tekan tombol "Kirim Hasil Pengamatan" untuk membuka kuis evaluasi.'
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

            {/* Penyelesaian Tahap 2 (Simulasi) & Menuju Tahap 3 (Kuis Modul 03) */}
            <div 
              className="vlab-eval-card-block mt-4"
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
                    <h3 className="vlab-card-title" style={{ fontSize: '1.4rem', margin: '0.25rem 0 0' }}>
                      {isPengamatanDikumpulkan ? 'Praktikum Titrasi & Pengamatan Selesai Dilakukan' : 'Selesaikan Simulasi & Lembar Pengamatan'}
                    </h3>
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
                      Syarat tuntas! Anda dapat melanjutkan ke Tahap 3: Kuis Modul 03 untuk menyelesaikan evaluasi akhir.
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
                  <span>{isPengamatanDikumpulkan ? 'Lanjut ke Tahap 3: Kuis Modul 03 →' : '🔒 Kuis Terkunci (Kirimkan Lembar Pengamatan)'}</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
                <button
                  type="button"
                  className="btn-vlab-action btn-vlab-material"
                  onClick={() => onNavigate && onNavigate('modul-3')}
                >
                  <span>← Tinjau Materi Modul 03</span>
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
                <span>{isPengamatanDikumpulkan ? 'Lanjut ke Tahap 3: Kuis Modul 03 →' : '🔒 Kuis Terkunci (Kirimkan Lembar Pengamatan)'}</span>
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
