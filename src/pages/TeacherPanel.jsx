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
import { modulData } from '../data/modul';

/**
 * Komponen TeacherPanel (Panel Guru TitraLab PhET)
 * 
 * Ketentuan Akses & Fungsionalitas:
 * 1. Hanya dapat diakses oleh akun resmi: azmia.almas.2403316@students.um.ac.id.
 * 2. Terhubung langsung ke database Firestore (koleksi quiz_results / hasil_kuis).
 * 3. Menampilkan daftar hasil kuis siswa (alias/nama, jenis kuis, waktu, skor, percobaan).
 * 4. Menyediakan modal detail jawaban per siswa, kunci jawaban, dan pembahasan konsep.
 * 5. Rekapitulasi nilai kelas dan analisis frekuensi pilihan jawaban per butir soal.
 * 6. Jumlah siswa yang mengirimkan hasil (hasil belum terkirim TIDAK dihitung sebagai nilai nol).
 * 7. Status UI: Loading, Data Kosong, dan Gagal Memuat Data (dengan tombol muat ulang).
 * 8. Fitur pendukung guru: Kunci Kuis, LKPD Praktikum Virtual, Preset Demonstrasi Kelas, dan Ekspor CSV.
 */
export default function TeacherPanel({ currentUser, onNavigate }) {
  // Verifikasi otorisasi akses akun guru
  const hasTeacherAccess = isTeacher(currentUser);

  // Status data Firestore
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Tab aktif di dalam Panel Guru
  const [activeTab, setActiveTab] = useState('rekap'); // 'rekap' | 'analisis' | 'kunci' | 'lkpd' | 'demo'
  
  // Filter pencarian dan modal detail
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // 1. Memuat hasil kuis dari Firestore dengan listener real-time
  const muatDataHasilKuis = () => {
    if (!hasTeacherAccess) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    // Jika Firestore db tersedia, pasang listener onSnapshot untuk pembaruan instan
    if (db) {
      try {
        const q = query(collection(db, 'quiz_results'), orderBy('timestamp', 'desc'));
        const unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            const data = snapshot.docs.map(docSnap => ({
              id: docSnap.id,
              ...docSnap.data()
            }));
            setResults(data);
            setIsLoading(false);
            setLoadError(null);
          },
          async (err) => {
            console.warn('Real-time listener quiz_results gagal, mencoba panggilan fungsi cadangan:', err);
            // Fallback panggilan getQuizResultsFromFirestore
            try {
              const fallbackData = await getQuizResultsFromFirestore();
              setResults(fallbackData);
              setIsLoading(false);
            } catch (fallbackErr) {
              setLoadError(fallbackErr.message || 'Gagal memuat data dari Firestore.');
              setIsLoading(false);
            }
          }
        );

        return () => unsubscribe();
      } catch (e) {
        // Fallback jika pemanggilan query gagal
        getQuizResultsFromFirestore()
          .then(data => {
            setResults(data);
            setIsLoading(false);
          })
          .catch(err => {
            setLoadError(err.message || 'Gagal memuat data dari server.');
            setIsLoading(false);
          });
      }
    } else {
      // Jika Firebase db belum aktif
      getQuizResultsFromFirestore()
        .then(data => {
          setResults(data);
          setIsLoading(false);
        })
        .catch(err => {
          setLoadError('Database Firestore belum terkonfigurasi. Pastikan variabel lingkungan Firebase pada berkas .env sudah lengkap.');
          setIsLoading(false);
        });
    }
  };

  useEffect(() => {
    const cleanup = muatDataHasilKuis();
    return () => {
      if (typeof cleanup === 'function') cleanup();
    };
  }, [currentUser]);

  // Tampilkan notifikasi toast sesaat
  const showToast = (pesan) => {
    setToastMessage(pesan);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // 2. Format tanggal & waktu pengerjaan ke bahasa Indonesia baku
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

  // 3. Perhitungan Statistik Kelas (HANYA DARI HASIL YANG SUDAH DIKIRIMKAN)
  // Aturan Kritis: Siswa yang belum mengirimkan hasil TIDAK BOLEH dihitung sebagai nilai nol.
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

  // 4. Analisis Frekuensi Jawaban Siswa per Butir Soal (Opsi A, B, C, D)
  const analisisButirSoal = daftarSoalKuis.map((soal) => {
    const frekuensiOpsi = { a: 0, b: 0, c: 0, d: 0 };
    let jumlahMenjawabSoalIni = 0;
    let jumlahMenjawabBenar = 0;

    results.forEach((submission) => {
      // Periksa jawaban siswa dari field jawabanSiswa atau rincianSoal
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

    // Deteksi potensi miskonsepsi: opsi salah yang dipilih oleh >= 30% siswa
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

  // 5. Filter Siswa berdasarkan Kolom Pencarian
  const filteredResults = results.filter(item => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nama = (item.studentName || '').toLowerCase();
    const email = (item.studentEmail || '').toLowerCase();
    const id = (item.studentId || '').toLowerCase();
    return nama.includes(q) || email.includes(q) || id.includes(q);
  });

  // 6. Ekspor Data Hasil Kuis Siswa ke Berkas CSV
  const handleExportCSV = () => {
    if (results.length === 0) {
      alert('Belum ada data hasil kuis siswa untuk diekspor.');
      return;
    }

    const headers = [
      'ID Siswa',
      'Nama / Alias Siswa',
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
      const nama = (r.studentName || `Siswa-${idx + 1}`).replace(/"/g, '""');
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

  // 7. Salin Teks Lembar Kerja Peserta Didik (LKPD)
  const handleSalinLKPD = () => {
    const teksLKPD = `LEMBAR KERJA PESERTA DIDIK (LKPD) VIRTUAL PhET
Mata Pelajaran: Kimia
Fase / Kelas: Fase F / SMA Kelas XI
Materi: Larutan Asam Basa, Perhitungan pH & Titrasi PhET

A. Capaian Pembelajaran & Tujuan:
1. Menganalisis konsep asam basa menurut teori Arrhenius, Brønsted-Lowry, dan Lewis.
2. Mengukur dan membandingkan derajat ionisasi (α) serta pH larutan asam kuat vs asam lemah.
3. Melakukan prosedur titrasi asam-basa volumetri secara virtual untuk menentukan titik ekivalen.

B. Langkah Kerja Praktikum Virtual:
1. Buka fitur "Modul" pada TitraLab PhET.
2. Jalankan simulasi PhET "pH Scale Basics".
3. Uji larutan asam klorida (HCl 0,01 M) dan asam asetat (CH₃COOH 0,1 M).
4. Catat nilai pH dan perhatikan kesesuaian dengan perhitungan rumus di Kalkulator pH.
5. Uji indikator kertas lakmus merah dan biru pada masing-masing larutan.

C. Pertanyaan Analisis:
1. Jelaskan mengapa HCl 0,01 M memiliki [H⁺] lebih tinggi daripada CH₃COOH 0,1 M dengan Ka = 1,0 × 10⁻⁵!
2. Pada titrasi asam kuat dengan basa kuat, mengapa titik ekivalen berada pada pH netral 7?`;

    navigator.clipboard.writeText(teksLKPD)
      .then(() => showToast('Teks LKPD praktikum berhasil disalin ke papan klip!'))
      .catch(() => alert('Gagal menyalin LKPD.'));
  };

  // =========================================================================
  // PENGAWAL AKSES KEAMANAN (SECURITY ACCESS GUARD)
  // Hanya akun dengan email azmia.almas.2403316@students.um.ac.id yang diizinkan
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

        {/* 2. Hero Banner Panel Guru */}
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
              Pantau kemajuan belajar siswa secara riil dari database Firebase. Analisis butir soal,
              rekapitulasi ketuntasan KKTP, dan deteksi miskonsepsi kimia asam basa siswa dalam satu dasbor terpadu.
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
              📥 Ekspor Rekap Nilai (CSV)
            </button>
            <button 
              type="button" 
              className="btn btn-secondary-guru"
              onClick={muatDataHasilKuis}
              disabled={isLoading}
              title="Perbarui data terbaru dari database Firebase"
            >
              🔄 {isLoading ? 'Menyinkronkan...' : 'Segarkan Data'}
            </button>
          </div>
        </section>

        {/* 3. Tab Navigasi Panel Guru */}
        <nav className="guru-tabs-nav" aria-label="Navigasi Menu Dasbor Guru">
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

          <button
            type="button"
            className={`guru-tab-btn ${activeTab === 'kunci' ? 'active' : ''}`}
            onClick={() => setActiveTab('kunci')}
          >
            <span className="tab-icon">🔑</span>
            <span>Kunci Jawaban &amp; Miskonsepsi</span>
          </button>

          <button
            type="button"
            className={`guru-tab-btn ${activeTab === 'lkpd' ? 'active' : ''}`}
            onClick={() => setActiveTab('lkpd')}
          >
            <span className="tab-icon">📑</span>
            <span>LKPD &amp; Perangkat Ajar</span>
          </button>

          <button
            type="button"
            className={`guru-tab-btn ${activeTab === 'demo' ? 'active' : ''}`}
            onClick={() => setActiveTab('demo')}
          >
            <span className="tab-icon">💡</span>
            <span>Demonstrasi Kelas</span>
          </button>
        </nav>

        {/* =====================================================================
            TAB 1: REKAP DAN HASIL KUIS SISWA
            ===================================================================== */}
        {activeTab === 'rekap' && (
          <div className="guru-tab-pane">
            {/* Grid Kartu Metrik Ringkasan Kelas */}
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
                      ? 'Tersinkronisasi dari koleksi Firestore' 
                      : 'Belum ada pengumpulan'}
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
                    Menampilkan data riil siswa dari database Firebase beserta skor, waktu, dan jumlah percobaan.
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
                    hasilnya akan otomatis tercatat dan tampil secara langsung di sini.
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
                            <th>Alias / Nama Siswa</th>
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
                                      {item.studentName || 'Siswa TitraLab'}
                                    </span>
                                    {item.studentEmail && (
                                      <small className="student-email-text">{item.studentEmail}</small>
                                    )}
                                    <span className="student-id-badge">
                                      ID: {item.studentId || item.id?.slice(0, 8)}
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
                  <h3 className="guru-card-title">Analisis Frekuensi Jawaban Siswa per Butir Soal</h3>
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

        {/* =====================================================================
            TAB 3: KUNCI JAWABAN & TEORI
            ===================================================================== */}
        {activeTab === 'kunci' && (
          <div className="guru-tab-pane">
            <div className="guru-card">
              <div className="guru-card-header">
                <div>
                  <h3 className="guru-card-title">Bank Soal &amp; Kunci Jawaban Resmi</h3>
                  <p className="guru-card-subtitle">
                    Panduan lengkap 5 butir soal pemahaman asam basa Kimia SMA Kelas XI untuk evaluasi mandiri guru.
                  </p>
                </div>
              </div>

              <div className="kunci-soal-list">
                {daftarSoalKuis.map((soal, idx) => {
                  const opsiBenar = soal.pilihan.find(p => p.benar);

                  return (
                    <article key={soal.id} className="kunci-soal-item">
                      <div className="kunci-item-header">
                        <span className="soal-number-pill">Soal {idx + 1}</span>
                        <span className="kunci-tag">Kunci: Opsi {opsiBenar?.id?.toUpperCase()}</span>
                      </div>

                      <h4 className="kunci-pertanyaan">{soal.pertanyaan}</h4>

                      <div className="kunci-pilihan-list">
                        {soal.pilihan.map(opsi => (
                          <div 
                            key={opsi.id} 
                            className={`kunci-opsi-row ${opsi.benar ? 'kunci-opsi-benar' : ''}`}
                          >
                            <span className="opsi-huruf">{opsi.id.toUpperCase()}.</span>
                            <span className="opsi-teks">{opsi.teks}</span>
                            {opsi.benar && <span className="opsi-centang">✓ (Benar)</span>}
                          </div>
                        ))}
                      </div>

                      <div className="kunci-pembahasan-box">
                        <strong className="pembahasan-title">Pembahasan &amp; Penjelasan Kimia:</strong>
                        <p className="pembahasan-text">{soal.pembahasan}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 4: LKPD & PERANGKAT AJAR
            ===================================================================== */}
        {activeTab === 'lkpd' && (
          <div className="guru-tab-pane">
            <div className="guru-card">
              <div className="guru-card-header">
                <div>
                  <h3 className="guru-card-title">Lembar Kerja Peserta Didik (LKPD) Virtual PhET</h3>
                  <p className="guru-card-subtitle">
                    Panduan praktikum virtual siap pakai untuk memandu kegiatan mandiri atau kelompok siswa di laboratorium komputer.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    type="button" 
                    className="btn btn-outline-guru-sm"
                    onClick={() => window.print()}
                  >
                    🖨️ Cetak / PDF
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-primary-guru-sm"
                    onClick={handleSalinLKPD}
                  >
                    📋 Salin Teks LKPD
                  </button>
                </div>
              </div>

              <div className="lkpd-document-preview">
                <div className="lkpd-paper-header">
                  <h4>LEMBAR KERJA PESERTA DIDIK (LKPD) VIRTUAL</h4>
                  <p>Materi: Kimia Asam Basa, Indikator &amp; Titrasi Volumetri PhET • SMA Kelas XI</p>
                </div>

                <div className="lkpd-section">
                  <h5>A. Capaian Pembelajaran</h5>
                  <p>
                    Peserta didik mampu memahami konsep asam basa menurut Arrhenius, Brønsted-Lowry, dan Lewis;
                    menentukan kekuatan asam basa berdasarkan derajat ionisasi (α) dan tetapan ionisasi (Ka/Kb);
                    serta merancang dan menganalisis kurva titrasi asam basa melalui simulasi interaktif PhET.
                  </p>
                </div>

                <div className="lkpd-section">
                  <h5>B. Alat &amp; Bahan Praktikum Virtual</h5>
                  <ul>
                    <li>Peramban Web (Google Chrome, Firefox, atau Edge)</li>
                    <li>Situs Web Pembelajaran TitraLab PhET</li>
                    <li>Simulasi PhET: <em>pH Scale Basics</em> dan <em>Acid-Base Solutions</em></li>
                  </ul>
                </div>

                <div className="lkpd-section">
                  <h5>C. Langkah Eksperimen Virtual</h5>
                  <ol>
                    <li>Buka menu <strong>Modul</strong> dan pilih <strong>Modul 1: Konsep Asam Basa</strong>.</li>
                    <li>Celupkan indikator lakmus ke larutan sampel, amati dan catat perubahan warnanya.</li>
                    <li>Buka <strong>Kalkulator pH Virtual</strong> untuk memverifikasi konsentrasi [H⁺] larutan HCl 0,01 M.</li>
                    <li>Buka <strong>Modul 3: Titrasi Volumetri</strong>, lakukan penambahan tetes basa NaOH hingga titik ekivalen tercapai.</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 5: DEMONSTRASI KELAS (PRESET TITRASI & PH)
            ===================================================================== */}
        {activeTab === 'demo' && (
          <div className="guru-tab-pane">
            <div className="guru-card">
              <div className="guru-card-header">
                <div>
                  <h3 className="guru-card-title">Preset Demonstrasi di Depan Kelas</h3>
                  <p className="guru-card-subtitle">
                    Kumpulan skenario cepat untuk ditampilkan guru menggunakan proyektor atau layar kelas.
                  </p>
                </div>
              </div>

              <div className="demo-preset-grid">
                <div className="demo-preset-card">
                  <div className="preset-badge">Skenario 1</div>
                  <h4>Perbandingan pH Asam Kuat vs Asam Lemah</h4>
                  <p>
                    Bandingkan HCl 0,1 M (pH = 1) dengan CH₃COOH 0,1 M (Ka = 1,0 × 10⁻⁵, pH = 3).
                    Tunjukkan mengapa derajat ionisasi α menentukan keasaman meskipun konsentrasinya sama.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline-guru-sm"
                    onClick={() => onNavigate && onNavigate('kalkulator')}
                  >
                    Buka Kalkulator pH →
                  </button>
                </div>

                <div className="demo-preset-card">
                  <div className="preset-badge">Skenario 2</div>
                  <h4>Visualisasi Molekul PhET Tingkat Partikel</h4>
                  <p>
                    Tampilkan simulasi PhET pada Modul 2 untuk memperlihatkan ionisasi sempurna HCl vs ionisasi sebagian asam asetat.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline-guru-sm"
                    onClick={() => onNavigate && onNavigate('modul')}
                  >
                    Buka Halaman Modul →
                  </button>
                </div>

                <div className="demo-preset-card">
                  <div className="preset-badge">Skenario 3</div>
                  <h4>Kurva Titrasi Asam Kuat - Basa Kuat</h4>
                  <p>
                    Demonstrasikan lonjakan pH drastis di sekitar titik ekivalen (pH 7) saat titrasi 25 mL HCl 0,1 M dengan NaOH 0,1 M.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline-guru-sm"
                    onClick={() => onNavigate && onNavigate('modul')}
                  >
                    Buka Praktikum Titrasi →
                  </button>
                </div>
              </div>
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
                  {selectedSubmission.studentName || 'Siswa TitraLab'}
                </h3>
                <div className="modal-student-meta">
                  <span>Email: {selectedSubmission.studentEmail || '-'}</span>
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
              <h4 className="modal-section-title">
                Evaluasi Butir Soal ({selectedSubmission.benar || 0} dari {selectedSubmission.total || 5} Soal Benar)
              </h4>

              <div className="submission-questions-list">
                {daftarSoalKuis.map((soal, idx) => {
                  // Temukan jawaban yang dipilih siswa untuk soal ini
                  let selectedChoiceId = null;
                  if (selectedSubmission.jawabanSiswa && selectedSubmission.jawabanSiswa[soal.id]) {
                    selectedChoiceId = selectedSubmission.jawabanSiswa[soal.id];
                  } else if (Array.isArray(selectedSubmission.rincianSoal)) {
                    const r = selectedSubmission.rincianSoal.find(item => item.soalId === soal.id);
                    if (r) selectedChoiceId = r.jawabanTerpilihId;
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
                })}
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
