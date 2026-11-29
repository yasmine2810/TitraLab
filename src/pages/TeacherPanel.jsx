import React, { useState, useEffect } from 'react';
import { 
  getQuizResultsFromFirestore, 
  isTeacher, 
  TEACHER_EMAIL, 
  db, 
  collection, 
  query, 
  orderBy, 
  onSnapshot 
} from '../firebase';
import { daftarSoalKuis } from '../data/kuis';

/**
 * Komponen TeacherPanel (Panel Guru TitraLab PhET)
 * Fokus pada 2 Fitur Utama:
 * 1. Rekapitulasi & Hasil Kuis Siswa (Pemantauan riil dari Firestore, tabel detail pengerjaan, skor & ketuntasan KKTP, ekspor CSV)
 * 2. Analisis Frekuensi Pilihan Jawaban per Butir Soal (Distribusi opsi A, B, C, D, akurasi kelas, miskonsepsi)
 */
export default function TeacherPanel({ currentUser, onNavigate }) {
  // Verifikasi otorisasi akses akun guru resmi
  const hasTeacherAccess = isTeacher(currentUser);

  // Status data Firestore
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Tab aktif (Hanya 2 Tab Bersih & Fokus: Rekap Nilai & Analisis Soal)
  const [activeTab, setActiveTab] = useState('rekap'); // 'rekap' | 'analisis'
  
  // Filter pencarian dan modal detail jawaban siswa
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // 1. Memuat hasil kuis dari Firestore dengan listener real-time dan timeout pengaman
  const muatDataHasilKuis = () => {
    if (!hasTeacherAccess) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    // Timeout pengaman 3,5 detik agar spinner loading tidak berputar tanpa henti jika jaringan lambat
    let isMounted = true;
    const safetyTimer = setTimeout(() => {
      if (isMounted) {
        setIsLoading(false);
      }
    }, 3500);

    if (db) {
      try {
        const q = query(collection(db, 'quiz_results'), orderBy('timestamp', 'desc'));
        const unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            clearTimeout(safetyTimer);
            if (!isMounted) return;
            const data = snapshot.docs.map(docSnap => ({
              id: docSnap.id,
              ...docSnap.data()
            }));
            setResults(data);
            setIsLoading(false);
            setLoadError(null);
          },
          async (err) => {
            console.warn('Real-time listener Firestore bermasalah, mencoba pembacaan satu kali:', err);
            try {
              const fallbackData = await getQuizResultsFromFirestore();
              if (isMounted) {
                setResults(fallbackData);
                setLoadError(null);
              }
            } catch (fallbackErr) {
              if (isMounted) {
                console.warn('Gagal memuat fallback data:', fallbackErr);
                setLoadError(fallbackErr.message || 'Gagal memuat data dari database Firestore.');
              }
            } finally {
              clearTimeout(safetyTimer);
              if (isMounted) setIsLoading(false);
            }
          }
        );

        return () => {
          isMounted = false;
          clearTimeout(safetyTimer);
          if (typeof unsubscribe === 'function') unsubscribe();
        };
      } catch (e) {
        getQuizResultsFromFirestore()
          .then(data => {
            if (isMounted) {
              setResults(data);
              setLoadError(null);
            }
          })
          .catch(err => {
            if (isMounted) setLoadError(err.message || 'Gagal menghubungi server.');
          })
          .finally(() => {
            clearTimeout(safetyTimer);
            if (isMounted) setIsLoading(false);
          });
      }
    } else {
      getQuizResultsFromFirestore()
        .then(data => {
          if (isMounted) {
            setResults(data);
            setLoadError(null);
          }
        })
        .catch(err => {
          if (isMounted) {
            setLoadError('Database Firestore belum terkonfigurasi pada file .env.');
          }
        })
        .finally(() => {
          clearTimeout(safetyTimer);
          if (isMounted) setIsLoading(false);
        });
    }

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  };

  useEffect(() => {
    const cleanup = muatDataHasilKuis();
    return () => {
      if (typeof cleanup === 'function') cleanup();
    };
  }, [currentUser]);

  // Notifikasi toast singkat
  const showToast = (pesan) => {
    setToastMessage(pesan);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Format tanggal & waktu ke bahasa Indonesia
  const formatTanggalWaktu = (isoStringOrTimestamp) => {
    if (!isoStringOrTimestamp) return '-';
    try {
      let dateObj;
      if (typeof isoStringOrTimestamp.toDate === 'function') {
        dateObj = isoStringOrTimestamp.toDate();
      } else {
        dateObj = new Date(isoStringOrTimestamp);
      }
      if (isNaN(dateObj.getTime())) return '-';

      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(dateObj) + ' WIB';
    } catch {
      return '-';
    }
  };

  // 2. Perhitungan Statistik Kelas (Hanya dari yang sudah mengirimkan kuis)
  // Aturan Kritis: Siswa yang belum mengirimkan kuis TIDAK BOLEH dihitung sebagai nol.
  const submittedCount = results.length;
  
  let rataRataSkor = 0;
  let skorTertinggi = 0;
  let skorTerendah = 0;
  let jumlahTuntas = 0;
  let persentaseKetuntasan = 0;

  if (submittedCount > 0) {
    const daftarSkor = results.map(r => (typeof r.skor === 'number' ? r.skor : Number(r.skor) || 0));
    const totalSkor = daftarSkor.reduce((acc, curr) => acc + curr, 0);
    rataRataSkor = Math.round((totalSkor / submittedCount) * 10) / 10;
    skorTertinggi = Math.max(...daftarSkor);
    skorTerendah = Math.min(...daftarSkor);
    jumlahTuntas = daftarSkor.filter(skor => skor >= 75).length;
    persentaseKetuntasan = Math.round((jumlahTuntas / submittedCount) * 100);
  }

  // 3. Analisis Frekuensi Pilihan Jawaban Siswa per Butir Soal (A, B, C, D)
  const analisisButirSoal = daftarSoalKuis.map((soal) => {
    const frekuensiOpsi = { a: 0, b: 0, c: 0, d: 0 };
    let jumlahMenjawabSoalIni = 0;
    let jumlahMenjawabBenar = 0;

    results.forEach((submission) => {
      let pilihanId = null;
      if (submission.jawabanSiswa && submission.jawabanSiswa[soal.id]) {
        pilihanId = String(submission.jawabanSiswa[soal.id]).toLowerCase();
      } else if (Array.isArray(submission.rincianSoal)) {
        const itemRincian = submission.rincianSoal.find(r => r.soalId === soal.id);
        if (itemRincian) {
          pilihanId = String(itemRincian.jawabanTerpilihId).toLowerCase();
        }
      }

      if (pilihanId && frekuensiOpsi[pilihanId] !== undefined) {
        frekuensiOpsi[pilihanId]++;
        jumlahMenjawabSoalIni++;
        const opsi = soal.pilihan.find(p => p.id === pilihanId);
        if (opsi && opsi.benar) {
          jumlahMenjawabBenar++;
        }
      }
    });

    const opsiKunci = soal.pilihan.find(p => p.benar);
    const persentaseBenar = jumlahMenjawabSoalIni > 0 
      ? Math.round((jumlahMenjawabBenar / jumlahMenjawabSoalIni) * 100) 
      : 0;

    // Deteksi potensi miskonsepsi (opsi salah yang dipilih >= 30% siswa)
    const miskonsepsi = soal.pilihan
      .filter(p => !p.benar)
      .map(p => {
        const count = frekuensiOpsi[p.id] || 0;
        const pct = jumlahMenjawabSoalIni > 0 ? Math.round((count / jumlahMenjawabSoalIni) * 100) : 0;
        return { ...p, count, pct };
      })
      .filter(p => p.pct >= 30);

    return {
      soal,
      frekuensiOpsi,
      jumlahMenjawabSoalIni,
      jumlahMenjawabBenar,
      persentaseBenar,
      opsiKunci,
      miskonsepsi
    };
  });

  // Helper penentu nama tampilan siswa (memastikan nama lengkap manusia ditampilkan, bukan UID)
  const formatStudentDisplayName = (item) => {
    if (!item) return 'Siswa TitraLab';
    const rawName = (item.studentName || '').trim();
    const studentId = (item.studentId || '').trim();

    // Jika nama valid (bukan anonim dan bukan kode UID)
    if (rawName && 
        rawName !== 'SISWA-ANONIM' && 
        rawName !== studentId && 
        !rawName.startsWith('SISWA-') && 
        rawName !== 'Siswa TitraLab') {
      return rawName;
    }

    // Jika studentName kosong/anonim/UID, bentuk nama ramah dari email siswa
    if (item.studentEmail && item.studentEmail.includes('@')) {
      const prefix = item.studentEmail.split('@')[0];
      return prefix
        .replace(/[._-]/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    }

    return rawName || 'Siswa TitraLab';
  };

  // Filter pencarian nama siswa
  const filteredResults = results.filter(item => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nama = formatStudentDisplayName(item).toLowerCase();
    const email = (item.studentEmail || '').toLowerCase();
    const id = (item.studentId || '').toLowerCase();
    return nama.includes(q) || email.includes(q) || id.includes(q);
  });

  // Ekspor Data Rekap Nilai ke Berkas CSV
  const handleExportCSV = () => {
    if (results.length === 0) {
      alert('Belum ada data hasil kuis siswa untuk diekspor.');
      return;
    }

    const headers = [
      'UID Siswa (ID Unik)',
      'Nama Siswa',
      'Email Siswa',
      'Jenis Kuis',
      'Waktu Pengerjaan',
      'Skor Akhir (100)',
      'Jumlah Benar',
      'Total Soal',
      'Percobaan Ke',
      'Status Ketuntasan (KKTP >= 75)'
    ];

    const rows = results.map((r, idx) => {
      const nama = formatStudentDisplayName(r).replace(/"/g, '""');
      const email = (r.studentEmail || '-').replace(/"/g, '""');
      const jenis = (r.quizType || 'Kuis Pemahaman Asam Basa').replace(/"/g, '""');
      const waktu = formatTanggalWaktu(r.submittedAt || r.timestamp).replace(/"/g, '""');
      const skor = typeof r.skor === 'number' ? r.skor : Number(r.skor) || 0;
      const benar = typeof r.benar === 'number' ? r.benar : Number(r.benar) || 0;
      const total = typeof r.total === 'number' ? r.total : 5;
      const percobaan = r.attemptCount || 1;
      const tuntas = skor >= 75 ? 'Tuntas' : 'Perlu Bimbingan';

      return [
        `"${r.studentId || r.id || '-'}"`,
        `"${nama}"`,
        `"${email}"`,
        `"${jenis}"`,
        `"${waktu}"`,
        skor,
        benar,
        total,
        percobaan,
        `"${tuntas}"`
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rekap-kuis-titralab-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Berkas CSV rekap kuis berhasil diunduh.');
  };

  // =========================================================================
  // PENGAWAL AKSES KEAMANAN (Hanya untuk azmia.almas.2403316@students.um.ac.id)
  // =========================================================================
  if (!hasTeacherAccess) {
    return (
      <div className="page-container page-panel-guru">
        <div className="container">
          <div className="guru-access-restricted">
            <div className="restricted-icon-wrap" aria-hidden="true">
              🔒
            </div>
            <span className="badge-restricted">Akses Terbatas: Pendidik Resmi</span>
            <h2 className="restricted-title">Panel Guru Memerlukan Akun Pendidik Terverifikasi</h2>
            <p className="restricted-desc">
              Halaman Panel Guru hanya dapat diakses oleh akun resmi Pendidik Kimia TitraLab PhET:
              <br />
              <strong className="text-highlight-email">{TEACHER_EMAIL}</strong>
            </p>
            <p className="restricted-subdesc">
              Akun Anda saat ini (<strong>{currentUser?.email || 'Siswa Anonim'}</strong>) terdaftar sebagai akun pembelajar.
              Silakan kembali ke ruang belajar siswa atau masuk menggunakan akun guru yang berwenang.
            </p>
            <div className="restricted-actions">
              <button
                type="button"
                className="btn btn-hero-primary"
                onClick={() => onNavigate && onNavigate('beranda')}
              >
                ← Kembali ke Beranda Belajar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container page-panel-guru">
      {/* 1. Navigasi Breadcrumb */}
      <div className="container breadcrumb-container">
        <nav aria-label="Breadcrumb" className="page-breadcrumb">
          <ol className="breadcrumb-list">
            <li>
              <button 
                type="button" 
                className="breadcrumb-link"
                onClick={() => onNavigate && onNavigate('beranda')}
              >
                Beranda
              </button>
            </li>
            <li className="breadcrumb-separator" aria-hidden="true">/</li>
            <li className="breadcrumb-current" aria-current="page">
              Panel Guru (Teacher Dashboard)
            </li>
          </ol>
        </nav>
      </div>

      <div className="container guru-main-container">
        {/* Toast Notifikasi Feedback Guru */}
        {toastMessage && (
          <div className="guru-alert-toast" role="alert">
            ✓ {toastMessage}
          </div>
        )}

        {/* 2. Hero Banner Panel Guru (Layout Rapi & Modern) */}
        <section className="guru-hero-banner" aria-labelledby="guru-dashboard-heading">
          <div className="guru-hero-content">
            <div className="guru-badge-row">
              <span className="badge-guru-role">Akun Pendidik Resmi</span>
              <span className="badge-guru-subject">Kimia SMA Kelas XI • Asam Basa</span>
              <span className="badge-firebase-live">
                <span className="live-indicator-dot"></span> Live Firestore Database
              </span>
            </div>
            <h1 id="guru-dashboard-heading" className="guru-hero-title">
              Panel Guru: <span className="highlight-guru">Pemantauan &amp; Analisis Kuis</span>
            </h1>
            <p className="guru-hero-desc">
              Pantau kemajuan pengerjaan kuis siswa dari database Firebase, analisis frekuensi butir soal,
              dan evaluasi ketercapaian KKTP kelas secara langsung.
            </p>
          </div>
          
          <div className="guru-hero-actions">
            <button 
              type="button" 
              className="btn btn-primary-guru"
              onClick={handleExportCSV}
              disabled={results.length === 0}
              title="Unduh seluruh rekap nilai siswa dalam format CSV"
            >
              📥 Ekspor Nilai (CSV)
            </button>
            <button 
              type="button" 
              className="btn btn-secondary-guru"
              onClick={muatDataHasilKuis}
              disabled={isLoading}
              title="Segarkan data dari database Firebase"
            >
              🔄 {isLoading ? 'Menyinkronkan...' : 'Segarkan Data'}
            </button>
          </div>
        </section>

        {/* 3. Tab Navigasi Segmented Control (Hanya 2 Tab: Rekap & Analisis Soal, Tanpa Scrollbar) */}
        <div className="guru-tabs-wrapper">
          <nav className="guru-tabs-nav" aria-label="Pilihan Tampilan Panel Guru">
            <button
              type="button"
              className={`guru-tab-btn ${activeTab === 'rekap' ? 'active' : ''}`}
              onClick={() => setActiveTab('rekap')}
            >
              <span className="tab-icon">📊</span>
              <span>Rekap &amp; Hasil Kuis Siswa ({results.length})</span>
            </button>

            <button
              type="button"
              className={`guru-tab-btn ${activeTab === 'analisis' ? 'active' : ''}`}
              onClick={() => setActiveTab('analisis')}
            >
              <span className="tab-icon">📈</span>
              <span>Analisis Frekuensi Soal</span>
            </button>
          </nav>
        </div>

        {/* =====================================================================
            TAB 1: REKAP DAN HASIL KUIS SISWA
            ===================================================================== */}
        {activeTab === 'rekap' && (
          <div className="guru-tab-pane">
            {/* Grid 3 Kartu Metrik Kelas */}
            <div className="guru-metrics-grid">
              {/* Kartu 1: Jumlah Siswa yang Mengirimkan */}
              <div className="guru-metric-card">
                <div className="metric-icon-box bg-blue">
                  👥
                </div>
                <div className="metric-text-box">
                  <span className="metric-val">{submittedCount}</span>
                  <span className="metric-title">Siswa Mengirimkan Hasil</span>
                  <span className="metric-subtitle">
                    {submittedCount > 0 
                      ? 'Tersinkronisasi dari Firestore' 
                      : 'Belum ada data pengumpulan kuis'}
                  </span>
                </div>
              </div>

              {/* Kartu 2: Rata-Rata Nilai Kelas (Hanya dari yang submit) */}
              <div className="guru-metric-card">
                <div className="metric-icon-box bg-emerald">
                  🎯
                </div>
                <div className="metric-text-box">
                  <span className="metric-val">
                    {submittedCount > 0 ? `${rataRataSkor}` : '-'} <small>/ 100</small>
                  </span>
                  <span className="metric-title">Rata-Rata Nilai Kelas</span>
                  <span className="metric-subtitle">
                    {submittedCount > 0 
                      ? `Tertinggi: ${skorTertinggi} | Terendah: ${skorTerendah}` 
                      : 'Hanya dihitung dari kuis yang sudah dikumpulkan'}
                  </span>
                </div>
              </div>

              {/* Kartu 3: Ketuntasan Belajar KKTP (>= 75) */}
              <div className="guru-metric-card">
                <div className="metric-icon-box bg-indigo">
                  🏆
                </div>
                <div className="metric-text-box">
                  <span className="metric-val">
                    {submittedCount > 0 ? `${persentaseKetuntasan}%` : '-'}
                  </span>
                  <span className="metric-title">Ketuntasan KKTP (&ge; 75)</span>
                  <div className="progress-bar-mini" aria-hidden="true">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${persentaseKetuntasan}%` }}
                    ></div>
                  </div>
                  <span className="metric-subtitle">
                    {submittedCount > 0 
                      ? `${jumlahTuntas} dari ${submittedCount} siswa mencapai target` 
                      : 'Target Kriteria Ketercapaian: 75'}
                  </span>
                </div>
              </div>
            </div>

            {/* Kotak Pencarian Siswa & Tabel Hasil */}
            <div className="guru-card">
              <div className="guru-card-header">
                <div>
                  <h3 className="guru-card-title">Daftar Pengerjaan Kuis Siswa</h3>
                  <p className="guru-card-subtitle">
                    Menampilkan data riil siswa dari database Firebase beserta skor, waktu pengerjaan, dan jumlah percobaan.
                  </p>
                </div>

                <div className="guru-search-box">
                  <input
                    type="text"
                    className="guru-search-input"
                    placeholder="Cari nama, alias, atau email siswa..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="search-clear-btn"
                      onClick={() => setSearchQuery('')}
                      aria-label="Bersihkan pencarian"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* 1. STATUS MEMUAT DATA (LOADING STATE) */}
              {isLoading && (
                <div className="guru-loading-state" role="status">
                  <div className="guru-spinner" aria-hidden="true"></div>
                  <h4>Menghubungkan ke Database Firestore...</h4>
                  <p>Sedang memuat riwayat hasil kuis siswa secara real-time.</p>
                </div>
              )}

              {/* 2. STATUS GAGAL MEMUAT DATA (ERROR STATE) */}
              {!isLoading && loadError && (
                <div className="guru-error-state" role="alert">
                  <div className="error-icon" aria-hidden="true">⚠️</div>
                  <h4 className="error-title">Gagal Memuat Data Hasil Kuis</h4>
                  <p className="error-desc">{loadError}</p>
                  <button 
                    type="button" 
                    className="btn btn-primary-guru-sm"
                    onClick={muatDataHasilKuis}
                  >
                    🔄 Coba Muat Ulang
                  </button>
                </div>
              )}

              {/* 3. STATUS DATA KOSONG (EMPTY STATE) */}
              {!isLoading && !loadError && results.length === 0 && (
                <div className="guru-empty-state">
                  <div className="empty-icon" aria-hidden="true">📝</div>
                  <h4 className="empty-title">Belum Ada Hasil Kuis yang Dikirimkan</h4>
                  <p className="empty-desc">
                    Belum ada siswa yang menyelesaikan dan mengirimkan hasil kuis ke database Firestore.
                    Ketika siswa mengerjakan soal pada halaman <strong>Kuis</strong> dan menekan tombol <strong>Periksa Jawaban</strong>,
                    hasilnya akan otomatis tercatat dan tampil secara langsung pada tabel ini.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline-guru-sm"
                    onClick={muatDataHasilKuis}
                  >
                    🔄 Periksa Pembaruan Data
                  </button>
                </div>
              )}

              {/* 4. TABEL DATA HASIL KUIS SISWA */}
              {!isLoading && !loadError && results.length > 0 && (
                <>
                  {filteredResults.length === 0 ? (
                    <div className="guru-empty-state">
                      <p>Tidak ada hasil kuis yang cocok dengan kata kunci "<strong>{searchQuery}</strong>".</p>
                      <button
                        type="button"
                        className="btn btn-outline-guru-sm"
                        onClick={() => setSearchQuery('')}
                      >
                        Tampilkan Semua Siswa
                      </button>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="guru-table" aria-label="Tabel Hasil Kuis Siswa">
                        <thead>
                          <tr>
                            <th style={{ width: '50px' }}>No</th>
                            <th>Nama Siswa</th>
                            <th>Jenis Kuis</th>
                            <th>Waktu Pengerjaan</th>
                            <th>Skor &amp; Ketuntasan</th>
                            <th>Percobaan</th>
                            <th style={{ textAlign: 'center' }}>Aksi Detail</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredResults.map((item, idx) => {
                            const skor = typeof item.skor === 'number' ? item.skor : Number(item.skor) || 0;
                            const benar = typeof item.benar === 'number' ? item.benar : Number(item.benar) || 0;
                            const total = typeof item.total === 'number' ? item.total : 5;
                            const isTuntas = skor >= 75;

                            return (
                              <tr key={item.id || idx}>
                                <td>{idx + 1}</td>
                                <td>
                                  <div className="student-profile-cell">
                                    <span className="student-name-text">
                                      {formatStudentDisplayName(item)}
                                    </span>
                                    {item.studentEmail && (
                                      <small className="student-email-text">{item.studentEmail}</small>
                                    )}
                                    <span className="student-id-badge" title={`Firebase UID: ${item.studentId || '-'}`}>
                                      UID: {item.studentId ? (item.studentId.length > 14 ? `${item.studentId.slice(0, 10)}...` : item.studentId) : (item.id?.slice(0, 8) || '-')}
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <span className="quiz-type-badge">
                                    {item.quizType || 'Kuis Asam Basa'}
                                  </span>
                                </td>
                                <td>
                                  <span className="timestamp-text">
                                    {formatTanggalWaktu(item.submittedAt || item.timestamp)}
                                  </span>
                                </td>
                                <td>
                                  <div className="score-pill-wrap">
                                    <span className={`score-badge ${isTuntas ? 'score-pass' : 'score-remedial'}`}>
                                      {skor} / 100
                                    </span>
                                    <small className="score-detail-text">
                                      ({benar}/{total} benar) • {isTuntas ? 'Tuntas' : 'Perlu Bimbingan'}
                                    </small>
                                  </div>
                                </td>
                                <td>
                                  <span className="attempt-badge">
                                    Ke-{item.attemptCount || 1}
                                  </span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <button
                                    type="button"
                                    className="btn-review-submission"
                                    onClick={() => setSelectedSubmission(item)}
                                    title="Lihat pilihan jawaban siswa, kunci jawaban, dan pembahasannya"
                                  >
                                    🔍 Lihat Jawaban
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 2: ANALISIS FREKUENSI PILIHAN JAWABAN PER BUTIR SOAL
            ===================================================================== */}
        {activeTab === 'analisis' && (
          <div className="guru-tab-pane">
            <div className="guru-card">
              <div className="guru-card-header">
                <div>
                  <h3 className="guru-card-title">Analisis Frekuensi Pilihan Jawaban per Butir Soal</h3>
                  <p className="guru-card-subtitle">
                    Distribusi pilihan jawaban A, B, C, D dari total {submittedCount} siswa yang telah mengirimkan kuis.
                    Membantu guru mengidentifikasi materi yang paling sering disalahpahami (miskonsepsi).
                  </p>
                </div>
              </div>

              {submittedCount === 0 ? (
                <div className="guru-empty-state">
                  <div className="empty-icon">📊</div>
                  <h4>Belum Cukup Data untuk Analisis Frekuensi</h4>
                  <p>
                    Analisis frekuensi pilihan jawaban membutuhkan minimal satu siswa yang telah mengumpulkan hasil kuis.
                  </p>
                </div>
              ) : (
                <div className="analisis-soal-list">
                  {analisisButirSoal.map((analisis, idx) => {
                    const { soal, frekuensiOpsi, jumlahMenjawabSoalIni, persentaseBenar, miskonsepsi } = analisis;

                    return (
                      <div key={soal.id} className="analisis-soal-card">
                        <div className="analisis-header-row">
                          <span className="soal-number-pill">Nomor {idx + 1}</span>
                          <span className={`accuracy-badge ${persentaseBenar >= 70 ? 'acc-high' : persentaseBenar >= 40 ? 'acc-mid' : 'acc-low'}`}>
                            Akurasi Kelas: {persentaseBenar}% Siswa Benar ({analisis.jumlahMenjawabBenar}/{jumlahMenjawabSoalIni})
                          </span>
                        </div>

                        <h4 className="soal-question-text">{soal.pertanyaan}</h4>

                        {/* Distribusi Opsi A, B, C, D */}
                        <div className="frequency-options-grid">
                          {soal.pilihan.map((opsi) => {
                            const count = frekuensiOpsi[opsi.id] || 0;
                            const pct = jumlahMenjawabSoalIni > 0 
                              ? Math.round((count / jumlahMenjawabSoalIni) * 100) 
                              : 0;

                            return (
                              <div 
                                key={opsi.id} 
                                className={`freq-option-row ${opsi.benar ? 'is-key-option' : ''}`}
                              >
                                <div className="freq-meta">
                                  <div className="freq-label-wrap">
                                    <span className="freq-choice-id">{opsi.id.toUpperCase()}.</span>
                                    <span className="freq-choice-text">{opsi.teks}</span>
                                    {opsi.benar && (
                                      <span className="badge-kunci-jawaban">✓ Kunci Jawaban</span>
                                    )}
                                  </div>
                                  <span className="freq-count-stat">
                                    <strong>{count} siswa</strong> ({pct}%)
                                  </span>
                                </div>

                                <div className="freq-bar-wrap" aria-hidden="true">
                                  <div 
                                    className={`freq-bar-fill ${opsi.benar ? 'fill-correct' : 'fill-wrong'}`}
                                    style={{ width: `${pct}%` }}
                                  ></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Catatan Miskonsepsi Jika Ada */}
                        {miskonsepsi.length > 0 && (
                          <div className="misconception-alert-box">
                            <span className="misconception-icon">⚠️</span>
                            <div>
                              <strong>Peringatan Potensi Miskonsepsi Siswa:</strong>
                              <p>
                                Sebanyak {miskonsepsi.map(m => `${m.pct}% siswa memilih opsi ${m.id.toUpperCase()}`).join(', ')}.
                                Siswa cenderung terkecoh pada konsep ini. Disarankan melakukan ulasan singkat materi terkait di kelas.
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Pembahasan Konsep Kimia */}
                        <div className="analisis-explanation-box">
                          <strong>Pembahasan Konsep Resmi:</strong>
                          <p>{soal.pembahasan}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          MODAL DETAIL PENGERJAAN SISWA (STUDENT SUBMISSION REVIEW MODAL)
          ===================================================================== */}
      {selectedSubmission && (
        <div 
          className="modal-backdrop-guru" 
          onClick={() => setSelectedSubmission(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-review-title"
        >
          <div 
            className="guru-modal-window"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="guru-modal-header">
              <div className="modal-title-wrap">
                <span className="badge-guru-role">Rincian Jawaban Siswa</span>
                <h3 id="modal-review-title" className="modal-student-name">
                  {formatStudentDisplayName(selectedSubmission)}
                </h3>
                <div className="modal-student-meta">
                  <span>Email: {selectedSubmission.studentEmail || '-'}</span>
                  <span>•</span>
                  <span title={selectedSubmission.studentId}>UID: {selectedSubmission.studentId ? (selectedSubmission.studentId.length > 14 ? `${selectedSubmission.studentId.slice(0, 10)}...` : selectedSubmission.studentId) : '-'}</span>
                  <span>•</span>
                  <span>Waktu: {formatTanggalWaktu(selectedSubmission.submittedAt || selectedSubmission.timestamp)}</span>
                  <span>•</span>
                  <span>Percobaan ke-{selectedSubmission.attemptCount || 1}</span>
                </div>
              </div>

              <div className="modal-header-actions">
                <div className="modal-score-badge">
                  <span className="modal-score-num">
                    {selectedSubmission.skor}
                  </span>
                  <span className="modal-score-denom">/ 100</span>
                </div>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setSelectedSubmission(null)}
                  aria-label="Tutup jendela rincian jawaban"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="guru-modal-body">
              {/* Bagian 1: Lembar Hasil Pengamatan Praktikum Siswa jika ada */}
              {selectedSubmission.dataPengamatan && Array.isArray(selectedSubmission.dataPengamatan) && selectedSubmission.dataPengamatan.length > 0 && (
                <div className="modal-observation-section" style={{ marginBottom: '1.5rem' }}>
                  <h4 className="modal-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <span>🧪</span> Lembar Hasil Pengamatan Praktikum Virtual Siswa
                  </h4>
                  <div className="table-responsive" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.5rem' }}>
                    {selectedSubmission.dataPengamatan[0]?.vTitran !== undefined ? (
                      /* Tabel Modul 3 Titrasi */
                      <table className="guru-table" style={{ fontSize: '0.85rem' }}>
                        <thead>
                          <tr>
                            <th>Percobaan</th>
                            <th>Vol. HCl</th>
                            <th>Vol. Awal NaOH</th>
                            <th>Vol. Akhir NaOH</th>
                            <th>Vol. Titran NaOH</th>
                            <th>pH Akhir</th>
                            <th>Warna Larutan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedSubmission.dataPengamatan.map((baris, bIdx) => (
                            <tr key={bIdx}>
                              <td><strong>Percobaan #{baris.no || bIdx + 1}</strong></td>
                              <td>{baris.vHCl || '-'}</td>
                              <td>{baris.vAwal || '-'}</td>
                              <td>{baris.vAkhir || '-'}</td>
                              <td><strong style={{ color: '#06b6d4' }}>{baris.vTitran || '-'}</strong></td>
                              <td>{baris.ph || '-'}</td>
                              <td>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: baris.warna?.toLowerCase().includes('merah') ? '#f472b6' : '#94a3b8' }}></span>
                                  {baris.warna || '-'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : selectedSubmission.dataPengamatan[0]?.lampu !== undefined ? (
                      /* Tabel Modul 2 Larutan Asam Basa */
                      <table className="guru-table" style={{ fontSize: '0.85rem' }}>
                        <thead>
                          <tr>
                            <th>Sampel Larutan</th>
                            <th>Nilai pH</th>
                            <th>Sifat Larutan</th>
                            <th>Uji Daya Hantar (Lampu)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedSubmission.dataPengamatan.map((baris, bIdx) => (
                            <tr key={bIdx}>
                              <td><strong>{baris.label || baris.nama || '-'}</strong></td>
                              <td><strong style={{ color: '#38bdf8' }}>{baris.ph || '-'}</strong></td>
                              <td>
                                <span className={`status-pill ${baris.sifat?.toLowerCase().includes('asam') ? 'pill-wrong' : baris.sifat?.toLowerCase().includes('basa') ? 'pill-correct' : ''}`}>
                                  {baris.sifat || '-'}
                                </span>
                              </td>
                              <td>{baris.lampu || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      /* Tabel Modul 1 Skala pH */
                      <table className="guru-table" style={{ fontSize: '0.85rem' }}>
                        <thead>
                          <tr>
                            <th>Sampel Larutan</th>
                            <th>Nilai pH</th>
                            <th>Sifat Larutan</th>
                            <th>Efek Pengenceran (+Air)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedSubmission.dataPengamatan.map((baris, bIdx) => (
                            <tr key={bIdx}>
                              <td><strong>{baris.nama || baris.label || '-'}</strong></td>
                              <td><strong style={{ color: '#38bdf8' }}>{baris.ph || '-'}</strong></td>
                              <td>
                                <span className={`status-pill ${baris.sifat?.toLowerCase().includes('asam') ? 'pill-wrong' : baris.sifat?.toLowerCase().includes('basa') ? 'pill-correct' : ''}`}>
                                  {baris.sifat || '-'}
                                </span>
                              </td>
                              <td>{baris.efek || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* Catatan / Kesimpulan Siswa jika ada */}
              {selectedSubmission.catatanSiswa && (
                <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(56, 189, 248, 0.08)', border: '1px solid rgba(56, 189, 248, 0.25)', borderRadius: 'var(--radius-md)' }}>
                  <h5 style={{ margin: '0 0 0.5rem 0', color: '#38bdf8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>📝</span> Catatan &amp; Kesimpulan Siswa:
                  </h5>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-main)', fontStyle: 'italic', whiteSpace: 'pre-line', lineHeight: '1.5' }}>
                    "{selectedSubmission.catatanSiswa}"
                  </p>
                </div>
              )}

              {/* Bagian 2: Evaluasi Butir Soal */}
              <h4 className="modal-section-title">
                Evaluasi Butir Soal ({selectedSubmission.benar || 0} dari {selectedSubmission.total || 5} Soal Benar)
              </h4>

              <div className="submission-questions-list">
                {Array.isArray(selectedSubmission.rincianSoal) && selectedSubmission.rincianSoal.length > 0 ? (
                  selectedSubmission.rincianSoal.map((item, idx) => {
                    const isBenar = item.isBenar;
                    return (
                      <div 
                        key={item.soalId || idx} 
                        className={`soal-review-card ${isBenar ? 'card-status-correct' : 'card-status-wrong'}`}
                      >
                        <div className="review-card-head">
                          <span className="soal-number-pill">Soal {idx + 1}</span>
                          <span className={`status-pill ${isBenar ? 'pill-correct' : 'pill-wrong'}`}>
                            {isBenar ? '✓ Jawaban Siswa Benar' : '✗ Jawaban Siswa Salah'}
                          </span>
                        </div>

                        <p className="review-question-text">{item.pertanyaan}</p>

                        <div className="review-comparison-grid">
                          <div className={`answer-box student-choice-box ${isBenar ? 'box-correct' : 'box-wrong'}`}>
                            <span className="answer-box-label">Jawaban yang Dipilih Siswa:</span>
                            <p className="answer-box-text">
                              <strong>{item.jawabanTerpilihId ? `${item.jawabanTerpilihId.toUpperCase()}. ` : ''}</strong>
                              {item.jawabanTerpilihTeks || 'Siswa tidak menjawab soal ini'}
                            </p>
                          </div>

                          {!isBenar && item.kunciTeks && (
                            <div className="answer-box key-choice-box">
                              <span className="answer-box-label">Kunci Jawaban Resmi:</span>
                              <p className="answer-box-text">
                                <strong>{item.kunciId ? `${item.kunciId.toUpperCase()}. ` : ''}</strong>
                                {item.kunciTeks}
                              </p>
                            </div>
                          )}
                        </div>

                        {item.pembahasan && (
                          <div className="review-explanation-box">
                            <strong>Pembahasan Kimia:</strong>
                            <p>{item.pembahasan}</p>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  daftarSoalKuis.map((soal, idx) => {
                    let selectedChoiceId = null;
                    if (selectedSubmission.jawabanSiswa && selectedSubmission.jawabanSiswa[soal.id]) {
                      selectedChoiceId = selectedSubmission.jawabanSiswa[soal.id];
                    }

                    const opsiSiswa = soal.pilihan.find(p => p.id === selectedChoiceId);
                    const opsiKunci = soal.pilihan.find(p => p.benar);
                    const isBenar = Boolean(opsiSiswa && opsiSiswa.benar);

                    return (
                      <div 
                        key={soal.id} 
                        className={`soal-review-card ${isBenar ? 'card-status-correct' : 'card-status-wrong'}`}
                      >
                        <div className="review-card-head">
                          <span className="soal-number-pill">Soal {idx + 1}</span>
                          <span className={`status-pill ${isBenar ? 'pill-correct' : 'pill-wrong'}`}>
                            {isBenar ? '✓ Jawaban Siswa Benar' : '✗ Jawaban Siswa Salah'}
                          </span>
                        </div>

                        <p className="review-question-text">{soal.pertanyaan}</p>

                        <div className="review-comparison-grid">
                          <div className={`answer-box student-choice-box ${isBenar ? 'box-correct' : 'box-wrong'}`}>
                            <span className="answer-box-label">Jawaban yang Dipilih Siswa:</span>
                            <p className="answer-box-text">
                              <strong>{opsiSiswa ? `${opsiSiswa.id.toUpperCase()}. ` : ''}</strong>
                              {opsiSiswa ? opsiSiswa.teks : 'Siswa tidak menjawab soal ini'}
                            </p>
                          </div>

                          {!isBenar && (
                            <div className="answer-box key-choice-box">
                              <span className="answer-box-label">Kunci Jawaban Resmi:</span>
                              <p className="answer-box-text">
                                <strong>{opsiKunci ? `${opsiKunci.id.toUpperCase()}. ` : ''}</strong>
                                {opsiKunci ? opsiKunci.teks : '-'}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="review-explanation-box">
                          <strong>Pembahasan Kimia:</strong>
                          <p>{soal.pembahasan}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="guru-modal-footer">
              <button
                type="button"
                className="btn btn-secondary-guru"
                onClick={() => setSelectedSubmission(null)}
              >
                Tutup Rincian
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
