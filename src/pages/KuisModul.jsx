import React, { useState, useEffect } from 'react';
import { latihanSoalModul01 } from '../data/modul01Data';
import { latihanSoalModul02 } from '../data/modul02Data';
import { latihanSoalModul03 } from '../data/modul03Data';
import { saveQuizResultToFirestore, auth } from '../firebase';
import { markModuleCompleted } from '../utils/storage';

/**
 * Halaman Khusus Tahap 3: Kuis Evaluasi Pemahaman Modul
 * Didedikasikan khusus sebagai tahap akhir dari alur pembelajaran bertahap (Sequential Learning).
 * 
 * Alur Kerja:
 * 1. Siswa menyelesaikan Tahap 1 (Membaca Materi) & Tahap 2 (Simulasi PhET).
 * 2. Mengerjakan 5 soal evaluasi pemahaman modul.
 * 3. Menyerahkan jawaban -> Nilai dihitung -> Disimpan ke Cloud Firestore (quiz_results).
 * 4. Status modul dinyatakan Selesai dan modul berikutnya otomatis terbuka.
 */
export default function KuisModul({ 
  moduleId = 1, 
  onNavigate, 
  currentUser, 
  onCompleteStage 
}) {
  const modNum = Number(moduleId);

  // Bank soal dan metadata berdasarkan modul aktif
  const getModulMeta = () => {
    switch (modNum) {
      case 2:
        return {
          title: 'Modul 02: Kekuatan Asam Basa dan Perhitungan pH',
          subtitle: 'Evaluasi Pemahaman Kesetimbangan Ion, Derajat Ionisasi (α), dan Tetapan Ka/Kb',
          quizType: 'Kuis Evaluasi Modul 02: Kekuatan Asam Basa',
          soalList: latihanSoalModul02,
          nextModuleId: 3,
          nextModuleName: 'Modul 03: Titrasi Asam Basa'
        };
      case 3:
        return {
          title: 'Modul 03: Titrasi Asam Basa',
          subtitle: 'Evaluasi Pemahaman Stoikiometri Titrasi, Buret, Kurva pH, dan Titik Akhir',
          quizType: 'Kuis Evaluasi Modul 03: Titrasi Asam Basa',
          soalList: latihanSoalModul03,
          nextModuleId: null,
          nextModuleName: 'Selesai Semua Modul'
        };
      default:
        return {
          title: 'Modul 01: Konsep Asam Basa dan Indikator',
          subtitle: 'Evaluasi Pemahaman Teori Asam Basa, Indikator Alami/Sintetis, dan Skala pH',
          quizType: 'Kuis Evaluasi Modul 01: Konsep Asam Basa',
          soalList: latihanSoalModul01,
          nextModuleId: 2,
          nextModuleName: 'Modul 02: Kekuatan Asam Basa'
        };
    }
  };

  const meta = getModulMeta();
  const userId = currentUser?.uid || 'guest';
  const DRAFT_KEY = `titralab_kuis_modul_${modNum}_${userId}`;

  // State Pengerjaan Kuis
  const [currentIdx, setCurrentIdx] = useState(0);
  const [jawabanUser, setJawabanUser] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [skor, setSkor] = useState(0);
  const [benarCount, setBenarCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [showPembahasan, setShowPembahasan] = useState(false);

  // 1. Muat draft pengerjaan kuis dari localStorage saat dibuka atau user berganti
  useEffect(() => {
    // Reset seluruh state pengerjaan ke kondisi awal bersih untuk akun aktif
    setJawabanUser({});
    setCurrentIdx(0);
    setIsSubmitted(false);
    setSkor(0);
    setBenarCount(0);
    setShowPembahasan(false);
    setSubmitStatus(null);

    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.jawabanUser && typeof parsed.jawabanUser === 'object') {
          setJawabanUser(parsed.jawabanUser);
        }
        if (typeof parsed.currentIdx === 'number') {
          setCurrentIdx(parsed.currentIdx);
        }
        if (parsed.isSubmitted) {
          setIsSubmitted(true);
          setSkor(Number(parsed.skor) || 0);
          setBenarCount(Number(parsed.benarCount) || 0);
          setShowPembahasan(true);
        }
      }
    } catch (e) {
      console.warn('Gagal memuat draft kuis modul:', e);
    }
  }, [DRAFT_KEY]);

  // 2. Simpan draft otomatis saat siswa memilih opsi
  const handlePilihOpsi = (soalIdx, opsiKey) => {
    if (isSubmitted) return;
    const updated = { ...jawabanUser, [soalIdx]: opsiKey };
    setJawabanUser(updated);

    try {
      const draft = {
        jawabanUser: updated,
        currentIdx,
        isSubmitted: false,
        skor: 0,
        benarCount: 0,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (e) {}
  };

  // 3. Serahkan Jawaban Kuis (Submit)
  const handleSubmitKuis = async () => {
    const totalSoal = meta.soalList.length;
    const terjawab = Object.keys(jawabanUser).length;

    if (terjawab < totalSoal) {
      const konfirmasi = window.confirm(
        `Anda baru menjawab ${terjawab} dari ${totalSoal} butir soal.\nApakah Anda yakin ingin menyerahkan sekarang?`
      );
      if (!konfirmasi) return;
    }

    setIsSubmitting(true);
    setSubmitStatus({
      success: null,
      message: 'Sedang menghitung skor dan menyimpan ke Cloud Firestore...'
    });

    // Hitung skor
    let benar = 0;
    meta.soalList.forEach((soal, idx) => {
      if (jawabanUser[idx] === soal.kunci) {
        benar += 1;
      }
    });

    const nilaiSkor = Math.round((benar / totalSoal) * 100);
    setSkor(nilaiSkor);
    setBenarCount(benar);
    setIsSubmitted(true);
    setShowPembahasan(true);

    // Siapkan rincian soal untuk pelaporan ke database guru
    const rincianSoal = meta.soalList.map((s, idx) => {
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

    const activeUser = auth?.currentUser || currentUser;
    const studentName = activeUser?.displayName || (activeUser?.email ? activeUser.email.split('@')[0] : 'Siswa TitraLab');
    const studentEmail = activeUser?.email || '';
    const studentId = activeUser?.uid || '';

    // Simpan ke Firestore
    try {
      const res = await saveQuizResultToFirestore({
        studentId,
        studentName,
        studentEmail,
        quizType: meta.quizType,
        skor: nilaiSkor,
        benar,
        total: totalSoal,
        jawabanSiswa: jawabanUser,
        rincianSoal,
        attemptCount: 1,
        status: 'submitted',
        submittedAt: new Date().toISOString()
      });

      setIsSubmitting(false);

      if (res && res.success) {
        setSubmitStatus({
          success: true,
          message: `Hasil kuis (${nilaiSkor}/100) berhasil disimpan ke Cloud Firestore atas nama ${res.payload?.studentName || studentName}.`
        });
      } else {
        setSubmitStatus({
          success: false,
          message: res?.message || 'Hasil kuis disimpan secara lokal. Periksa koneksi internet untuk sinkronisasi ke server guru.'
        });
      }
    } catch (err) {
      setIsSubmitting(false);
      setSubmitStatus({
        success: false,
        message: err.message || 'Koneksi database bermasalah. Nilai Anda tetap tersimpan di perangkat ini.'
      });
    }

    // 4. Update progres sekuensial modul: Tandai kuis selesai & modul tuntas!
    markModuleCompleted(modNum);
    if (onCompleteStage) {
      onCompleteStage(modNum, 'kuis');
    }

    // Simpan status final di localStorage
    try {
      const draft = {
        jawabanUser,
        currentIdx,
        isSubmitted: true,
        skor: nilaiSkor,
        benarCount: benar,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (e) {}
  };

  // 5. Ulangi Pengerjaan Kuis
  const handleUlangiKuis = () => {
    const yakin = window.confirm('Apakah Anda ingin mengulang pengerjaan kuis ini?');
    if (yakin) {
      setJawabanUser({});
      setIsSubmitted(false);
      setSkor(0);
      setBenarCount(0);
      setCurrentIdx(0);
      setSubmitStatus(null);
      setShowPembahasan(false);
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch (e) {}
    }
  };

  const activeSoal = meta.soalList[currentIdx];
  const totalSoal = meta.soalList.length;
  const isLulusKKTP = skor >= 75;

  return (
    <div className="page-container page-kuis-modul" style={{ paddingBottom: '4rem' }}>
      {/* 1. Navigasi Breadcrumb */}
      <div className="container breadcrumb-container" style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
        <nav aria-label="Breadcrumb" className="page-breadcrumb">
          <ol className="breadcrumb-list" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', listStyle: 'none', padding: 0 }}>
            <li>
              <button 
                type="button" 
                className="breadcrumb-link"
                onClick={() => onNavigate && onNavigate('beranda')}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary, #38bdf8)', cursor: 'pointer' }}
              >
                Beranda
              </button>
            </li>
            <li className="breadcrumb-separator" aria-hidden="true" style={{ color: 'var(--color-text-muted, #94a3b8)' }}>/</li>
            <li>
              <button 
                type="button" 
                className="breadcrumb-link"
                onClick={() => onNavigate && onNavigate('modul')}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary, #38bdf8)', cursor: 'pointer' }}
              >
                Modul Pembelajaran
              </button>
            </li>
            <li className="breadcrumb-separator" aria-hidden="true" style={{ color: 'var(--color-text-muted, #94a3b8)' }}>/</li>
            <li className="breadcrumb-current" aria-current="page" style={{ color: 'var(--color-text-primary, #f8fafc)', fontWeight: 600 }}>
              Tahap 3: Kuis {meta.title.split(':')[0]}
            </li>
          </ol>
        </nav>
      </div>

      <div className="container">
        {/* ====================================================================
            2. STEPPER ALUR PEMBELAJARAN BERTAHAP (SEQUENTIAL BREADCRUMB)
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
              Alur Pembelajaran Bertahap • {meta.title}
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted, #94a3b8)' }}>
              Tahap 3 dari 3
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
              onClick={() => onNavigate && onNavigate(`modul-${modNum}`)}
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

            {/* Step 2: Simulasi */}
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
              onClick={() => onNavigate && onNavigate(`virtual-lab-${modNum}`)}
              title="Klik untuk meninjau kembali simulasi PhET"
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#22c55e', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                ✓
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 2: Simulasi &amp; Pengamatan</strong>
                <small style={{ color: '#22c55e', fontSize: '0.75rem' }}>Pengamatan Dikumpulkan ✓</small>
              </div>
            </div>

            {/* Step 3: Kuis (Aktif) */}
            <div 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                background: isSubmitted ? 'rgba(34, 197, 94, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                border: isSubmitted ? '1px solid #22c55e' : '1px solid var(--color-primary, #38bdf8)'
              }}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: isSubmitted ? '#22c55e' : 'var(--color-primary, #38bdf8)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                {isSubmitted ? '✓' : '3'}
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-primary, #f8fafc)' }}>Tahap 3: Kuis</strong>
                <small style={{ color: isSubmitted ? '#22c55e' : 'var(--color-primary, #38bdf8)', fontSize: '0.75rem' }}>
                  {isSubmitted ? 'Evaluasi Selesai' : 'Sedang Dikerjakan'}
                </small>
              </div>
            </div>
          </div>
        </div>

        {/* ====================================================================
            3. HEADER KUIS MODUL
            ==================================================================== */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(56, 189, 248, 0.1)', color: 'var(--color-primary, #38bdf8)', padding: '0.35rem 0.85rem', borderRadius: '9999px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.75rem' }}>
            <span>📝</span> Tahap Evaluasi Akhir Modul
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-text-primary, #f8fafc)', marginBottom: '0.5rem' }}>
            Kuis Evaluasi: {meta.title}
          </h1>
          <p style={{ color: 'var(--color-text-muted, #94a3b8)', fontSize: '1rem', maxWidth: '800px', margin: 0 }}>
            {meta.subtitle}. Jawablah 5 butir soal pilihan ganda berikut untuk menyelesaikan modul secara penuh.
          </p>
        </div>

        {/* ====================================================================
            4. KARTU HASIL / SKOR SETELAH SUBMIT
            ==================================================================== */}
        {isSubmitted && (
          <div 
            style={{
              background: isLulusKKTP ? 'rgba(34, 197, 94, 0.1)' : 'rgba(234, 179, 8, 0.1)',
              border: `1px solid ${isLulusKKTP ? '#22c55e' : '#eab308'}`,
              borderRadius: '16px',
              padding: '1.75rem',
              marginBottom: '2rem',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
              {isLulusKKTP ? '🎉' : '📚'}
            </div>
            <h2 style={{ fontSize: '1.6rem', color: 'var(--color-text-primary, #f8fafc)', margin: '0 0 0.5rem' }}>
              {isLulusKKTP ? 'Selamat! Anda Tuntas Mempelajari Modul Ini' : 'Evaluasi Kuis Selesai! Tetap Semangat'}
            </h2>
            <p style={{ color: 'var(--color-text-muted, #94a3b8)', margin: '0 0 1.25rem', fontSize: '0.95rem' }}>
              Anda menjawab benar <strong>{benarCount}</strong> dari <strong>{totalSoal}</strong> soal ({skor}/100). Status modul dinyatakan <strong>Selesai</strong>.
            </p>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '1.5rem', background: 'var(--color-surface, #1e293b)', padding: '0.75rem 2rem', borderRadius: '12px', border: '1px solid var(--color-border, #334155)', marginBottom: '1.5rem' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted, #94a3b8)', textTransform: 'uppercase' }}>Nilai Akhir</span>
                <strong style={{ fontSize: '1.75rem', color: isLulusKKTP ? '#22c55e' : '#eab308' }}>{skor}</strong>
              </div>
              <div style={{ width: '1px', height: '36px', background: 'var(--color-border, #334155)' }}></div>
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted, #94a3b8)', textTransform: 'uppercase' }}>Kriteria KKTP</span>
                <strong style={{ fontSize: '1.1rem', color: isLulusKKTP ? '#22c55e' : '#eab308' }}>
                  {isLulusKKTP ? 'Tuntas (≥ 75)' : 'Cukup (&lt; 75)'}
                </strong>
              </div>
            </div>

            {/* Pesan status submit Firestore */}
            {submitStatus && (
              <div style={{ fontSize: '0.875rem', color: submitStatus.success ? '#22c55e' : '#94a3b8', marginBottom: '1.5rem' }}>
                {submitStatus.message}
              </div>
            )}

            {/* Aksi Navigasi Lanjutan */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              {meta.nextModuleId ? (
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate(`modul-${meta.nextModuleId}`)}
                  style={{
                    background: 'var(--color-primary, #0ea5e9)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '0.75rem 1.5rem',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 4px 12px rgba(14, 165, 233, 0.3)'
                  }}
                >
                  <span>Lanjut ke {meta.nextModuleName} →</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('modul')}
                  style={{
                    background: '#22c55e',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '0.75rem 1.5rem',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <span>Lihat Seluruh Modul Tuntas ✓</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleUlangiKuis}
                style={{
                  background: 'transparent',
                  color: 'var(--color-text-primary, #f8fafc)',
                  border: '1px solid var(--color-border, #334155)',
                  borderRadius: '10px',
                  padding: '0.75rem 1.25rem',
                  fontWeight: 500,
                  fontSize: '0.95rem',
                  cursor: 'pointer'
                }}
              >
                🔄 Kerjakan Ulang Kuis
              </button>

              <button
                type="button"
                onClick={() => onNavigate && onNavigate(`virtual-lab-${modNum}`)}
                style={{
                  background: 'transparent',
                  color: 'var(--color-text-muted, #94a3b8)',
                  border: '1px solid var(--color-border, #334155)',
                  borderRadius: '10px',
                  padding: '0.75rem 1.25rem',
                  fontWeight: 500,
                  fontSize: '0.95rem',
                  cursor: 'pointer'
                }}
              >
                🔬 Tinjau Simulasi
              </button>
            </div>
          </div>
        )}

        {/* ====================================================================
            5. AREA SOAL KUIS & PILIHAN JAWABAN
            ==================================================================== */}
        <div 
          style={{
            background: 'var(--color-surface, #1e293b)',
            border: '1px solid var(--color-border, #334155)',
            borderRadius: '16px',
            padding: '2rem',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)'
          }}
        >
          {/* Navigasi Nomor Soal Grid (1 - 5) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--color-border, #334155)', paddingBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted, #94a3b8)', marginRight: '0.5rem' }}>
                Nomor Soal:
              </span>
              {meta.soalList.map((s, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = jawabanUser[idx] !== undefined;
                const isCorrect = isSubmitted && jawabanUser[idx] === s.kunci;
                const isWrong = isSubmitted && isAnswered && jawabanUser[idx] !== s.kunci;

                let btnBg = 'rgba(255, 255, 255, 0.05)';
                let btnBorder = 'var(--color-border, #334155)';
                let btnColor = 'var(--color-text-primary, #f8fafc)';

                if (isCurrent) {
                  btnBorder = 'var(--color-primary, #38bdf8)';
                  btnBg = 'rgba(56, 189, 248, 0.2)';
                } else if (isSubmitted) {
                  if (isCorrect) {
                    btnBg = 'rgba(34, 197, 94, 0.2)';
                    btnBorder = '#22c55e';
                  } else if (isWrong) {
                    btnBg = 'rgba(239, 68, 68, 0.2)';
                    btnBorder = '#ef4444';
                  }
                } else if (isAnswered) {
                  btnBg = 'rgba(56, 189, 248, 0.15)';
                  btnColor = 'var(--color-primary, #38bdf8)';
                }

                return (
                  <button
                    key={s.id || idx}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      background: btnBg,
                      border: `1px solid ${btnBorder}`,
                      color: btnColor,
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted, #94a3b8)' }}>
              Terjawab: <strong>{Object.keys(jawabanUser).length}</strong> / {totalSoal} Soal
            </div>
          </div>

          {/* Konten Butir Soal Aktif */}
          {activeSoal && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <span style={{ background: 'rgba(56, 189, 248, 0.15)', color: 'var(--color-primary, #38bdf8)', padding: '0.25rem 0.65rem', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600 }}>
                  Soal {currentIdx + 1} dari {totalSoal}
                </span>
                <span style={{ color: 'var(--color-text-muted, #94a3b8)', fontSize: '0.85rem' }}>
                  Topik: {activeSoal.topik}
                </span>
              </div>

              <p style={{ fontSize: '1.15rem', color: 'var(--color-text-primary, #f8fafc)', lineHeight: 1.6, marginBottom: '1.5rem', fontWeight: 500 }}>
                {activeSoal.pertanyaan}
              </p>

              {/* Opsi Pilihan Jawaban */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                {activeSoal.pilihan.map((opsi) => {
                  const isSelected = jawabanUser[currentIdx] === opsi.key;
                  const isKeyCorrect = isSubmitted && opsi.key === activeSoal.kunci;
                  const isSelectedWrong = isSubmitted && isSelected && !isKeyCorrect;

                  let optBorder = 'var(--color-border, #334155)';
                  let optBg = 'rgba(255, 255, 255, 0.03)';
                  let optColor = 'var(--color-text-primary, #f8fafc)';

                  if (isSubmitted) {
                    if (isKeyCorrect) {
                      optBg = 'rgba(34, 197, 94, 0.15)';
                      optBorder = '#22c55e';
                    } else if (isSelectedWrong) {
                      optBg = 'rgba(239, 68, 68, 0.15)';
                      optBorder = '#ef4444';
                    }
                  } else if (isSelected) {
                    optBorder = 'var(--color-primary, #38bdf8)';
                    optBg = 'rgba(56, 189, 248, 0.12)';
                  }

                  return (
                    <button
                      key={opsi.key}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handlePilihOpsi(currentIdx, opsi.key)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        padding: '1rem 1.25rem',
                        borderRadius: '10px',
                        border: `1.5px solid ${optBorder}`,
                        background: optBg,
                        color: optColor,
                        textAlign: 'left',
                        cursor: isSubmitted ? 'default' : 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <span 
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '0.9rem',
                          background: isSelected ? 'var(--color-primary, #38bdf8)' : 'rgba(255, 255, 255, 0.08)',
                          color: isSelected ? '#000' : 'var(--color-text-primary, #f8fafc)',
                          flexShrink: 0
                        }}
                      >
                        {opsi.key}
                      </span>
                      <span style={{ fontSize: '1rem', lineHeight: 1.5, flex: 1 }}>
                        {opsi.text || opsi.label}
                      </span>
                      {isSubmitted && isKeyCorrect && (
                        <span style={{ color: '#22c55e', fontWeight: 600, fontSize: '0.85rem' }}>✓ Kunci Jawaban</span>
                      )}
                      {isSubmitted && isSelectedWrong && (
                        <span style={{ color: '#ef4444', fontWeight: 600, fontSize: '0.85rem' }}>✕ Jawaban Anda</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Kotak Pembahasan (Tampil setelah submit) */}
              {isSubmitted && showPembahasan && activeSoal.pembahasan && (
                <div 
                  style={{
                    background: 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid rgba(56, 189, 248, 0.3)',
                    borderRadius: '12px',
                    padding: '1.25rem',
                    marginBottom: '2rem'
                  }}
                >
                  <strong style={{ color: 'var(--color-primary, #38bdf8)', display: 'block', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                    💡 Pembahasan Konsep:
                  </strong>
                  <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--color-text-primary, #f8fafc)', lineHeight: 1.6 }}>
                    {activeSoal.pembahasan}
                  </p>
                </div>
              )}

              {/* Tombol Aksi Sebelumnya, Selanjutnya, & Submit */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--color-border, #334155)', paddingTop: '1.5rem' }}>
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--color-border, #334155)',
                    color: currentIdx === 0 ? 'var(--color-text-muted, #64748b)' : 'var(--color-text-primary, #f8fafc)',
                    padding: '0.65rem 1.25rem',
                    borderRadius: '8px',
                    cursor: currentIdx === 0 ? 'not-allowed' : 'pointer',
                    fontWeight: 500
                  }}
                >
                  ← Soal Sebelumnya
                </button>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {currentIdx < totalSoal - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx(prev => Math.min(totalSoal - 1, prev + 1))}
                      style={{
                        background: 'var(--color-primary, #0ea5e9)',
                        border: 'none',
                        color: '#fff',
                        padding: '0.65rem 1.5rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 600
                      }}
                    >
                      Soal Selanjutnya →
                    </button>
                  ) : null}

                  {!isSubmitted && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleSubmitKuis}
                      style={{
                        background: '#22c55e',
                        border: 'none',
                        color: '#fff',
                        padding: '0.65rem 1.75rem',
                        borderRadius: '8px',
                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        fontWeight: 600,
                        boxShadow: '0 4px 12px rgba(34, 197, 94, 0.3)'
                      }}
                    >
                      {isSubmitting ? 'Menyimpan...' : 'Serahkan Jawaban (Submit) ✓'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
