import React, { useState, useEffect } from 'react';
import { 
  getOrCreateAnonStudentId, 
  getCompletedModules, 
  getQuizProgress, 
  hapusSemuaProgres 
} from '../utils/storage';

/**
 * Halaman Pengaturan (Settings) TitraLab
 * 
 * Menyediakan:
 * 1. Preferensi Tema Visual (Mode Gelap / Mode Terang)
 * 2. Pengelolaan Progres Belajar (Reset Progres Belajar dengan dialog konfirmasi)
 * 3. Informasi Sistem, Privasi & Penyimpanan Data Lokal
 */
export default function Pengaturan({
  theme = 'dark',
  toggleTheme,
  setTheme,
  completedModules = [],
  onHapusProgres,
  currentUser,
  onNavigate
}) {
  const [anonId, setAnonId] = useState('');
  const [completed, setCompleted] = useState([]);
  const [quizScore, setQuizScore] = useState(null);
  const [pesanSukses, setPesanSukses] = useState('');

  useEffect(() => {
    setAnonId(getOrCreateAnonStudentId());
    setCompleted(getCompletedModules());
    setQuizScore(getQuizProgress());
  }, [completedModules]);

  // Handler Reset Progres Belajar dengan Konfirmasi Jelas (Sesuai Poin 3)
  const handleResetProgres = () => {
    setPesanSukses('');
    const konfirmasi = window.confirm(
      '⚠️ KONFIRMASI RESET PROGRES BELAJAR\n\n' +
      'Apakah Anda yakin ingin mereset seluruh progres belajar dari peramban ini?\n\n' +
      '• Riwayat modul selesai akan dikosongkan (0 dari 3)\n' +
      '• Nilai dan riwayat pengerjaan kuis akan dihapus\n' +
      '• Posisi belajar terakhir akan dimulai kembali dari awal\n\n' +
      'Tindakan ini tidak dapat dibatalkan. Klik OK untuk melanjutkan.'
    );

    if (konfirmasi) {
      if (onHapusProgres) {
        onHapusProgres();
      } else {
        hapusSemuaProgres();
      }
      setCompleted([]);
      setQuizScore(null);
      setPesanSukses('Seluruh progres belajar dan riwayat kuis telah berhasil direset ke kondisi awal.');
    }
  };

  return (
    <div className="page-container page-pengaturan">
      {/* Breadcrumb Navigasi */}
      <div className="container breadcrumb-container">
        <nav aria-label="Breadcrumb" className="page-breadcrumb">
          <ol className="breadcrumb-list">
            <li>
              <button 
                type="button" 
                className="breadcrumb-link"
                onClick={() => onNavigate && onNavigate('beranda')}
              >
                Dashboard
              </button>
            </li>
            <li className="breadcrumb-separator" aria-hidden="true">/</li>
            <li className="breadcrumb-current" aria-current="page">
              Pengaturan
            </li>
          </ol>
        </nav>
      </div>

      <div className="container pengaturan-main-container">
        {/* Banner Pesan Sukses */}
        {pesanSukses && (
          <div className="profile-alert alert-success" role="status">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>{pesanSukses}</span>
            <button 
              type="button" 
              className="alert-close-btn" 
              onClick={() => setPesanSukses('')} 
              aria-label="Tutup pesan"
            >
              ✕
            </button>
          </div>
        )}

        {/* Header Halaman Pengaturan */}
        <div className="pengaturan-page-header">
          <div className="page-header-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </div>
          <div className="page-header-text">
            <h1 className="page-header-title">Pengaturan Aplikasi</h1>
            <p className="page-header-desc">
              Kelola preferensi antarmuka, tema warna laboratorium, dan manajemen penyimpanan progres belajar Anda.
            </p>
          </div>
        </div>

        <div className="pengaturan-grid">
          {/* ================================================================
              KARTU 1: PENGATURAN TEMA & TAMPILAN
              ================================================================ */}
          <section className="pengaturan-card" aria-labelledby="theme-section-title">
            <div className="card-header-clean">
              <div className="card-header-icon-wrap theme-icon-wrap" aria-hidden="true">
                {theme === 'dark' ? '🌙' : '☀️'}
              </div>
              <div>
                <h2 id="theme-section-title" className="card-section-title">Preferensi Tema &amp; Tampilan</h2>
                <p className="card-section-subtitle">
                  Sesuaikan kenyamanan visual Anda saat membaca materi dan mengamati kurva titrasi.
                </p>
              </div>
            </div>

            <div className="theme-options-grid">
              {/* Pilihan 1: Mode Gelap */}
              <button
                type="button"
                className={`theme-selector-card ${theme === 'dark' ? 'theme-active' : ''}`}
                onClick={() => {
                  if (theme !== 'dark') {
                    if (setTheme) setTheme('dark');
                    else if (toggleTheme) toggleTheme();
                  }
                }}
              >
                <div className="theme-preview-box dark-preview" aria-hidden="true">
                  <div className="preview-topbar"></div>
                  <div className="preview-content">
                    <span className="preview-pill"></span>
                    <span className="preview-line"></span>
                  </div>
                </div>
                <div className="theme-card-info">
                  <div className="theme-card-header">
                    <strong>Mode Gelap (Dark Mode)</strong>
                    {theme === 'dark' && <span className="theme-current-badge">Aktif</span>}
                  </div>
                  <p>Latar gelap laboratorium yang elegan, kontras tinggi, dan nyaman untuk mata saat belajar lama.</p>
                </div>
              </button>

              {/* Pilihan 2: Mode Terang */}
              <button
                type="button"
                className={`theme-selector-card ${theme === 'light' ? 'theme-active' : ''}`}
                onClick={() => {
                  if (theme !== 'light') {
                    if (setTheme) setTheme('light');
                    else if (toggleTheme) toggleTheme();
                  }
                }}
              >
                <div className="theme-preview-box light-preview" aria-hidden="true">
                  <div className="preview-topbar"></div>
                  <div className="preview-content">
                    <span className="preview-pill"></span>
                    <span className="preview-line"></span>
                  </div>
                </div>
                <div className="theme-card-info">
                  <div className="theme-card-header">
                    <strong>Mode Terang (Light Mode)</strong>
                    {theme === 'light' && <span className="theme-current-badge">Aktif</span>}
                  </div>
                  <p>Latar terang jernih dengan kontras tajam, cocok untuk ruangan dengan pencahayaan tinggi.</p>
                </div>
              </button>
            </div>
          </section>

          {/* ================================================================
              KARTU 2: PENGELOLAAN PROGRES BELAJAR (SESUAI POIN 3)
              ================================================================ */}
          <section className="pengaturan-card danger-boundary-card" aria-labelledby="progress-section-title">
            <div className="card-header-clean">
              <div className="card-header-icon-wrap danger-icon-wrap" aria-hidden="true">
                📊
              </div>
              <div>
                <h2 id="progress-section-title" className="card-section-title">Pengelolaan Progres Belajar</h2>
                <p className="card-section-subtitle">
                  Pantau dan kelola data penyelesaian materi praktikum serta nilai kuis mandiri Anda.
                </p>
              </div>
            </div>

            {/* Ringkasan Progres Saat Ini */}
            <div className="progress-summary-box">
              <div className="progress-stat-item">
                <span className="progress-stat-label">Modul Selesai:</span>
                <strong className="progress-stat-value text-accent">
                  {completed.length} dari 3 Modul
                </strong>
              </div>
              <div className="progress-stat-item">
                <span className="progress-stat-label">Skor Kuis Terakhir:</span>
                <strong className="progress-stat-value">
                  {quizScore ? `${quizScore.skor} / 100 (${quizScore.benar} benar)` : 'Belum Dikerjakan'}
                </strong>
              </div>
              <div className="progress-stat-item">
                <span className="progress-stat-label">ID Siswa Anonim:</span>
                <code className="progress-id-code">{anonId || 'siswa-local'}</code>
              </div>
            </div>

            <div className="danger-action-box">
              <div className="danger-action-desc">
                <strong>Reset Progres Belajar</strong>
                <p>
                  Kembalikan seluruh status materi yang telah dibaca dan riwayat nilai kuis ke kondisi semula (0%). Gunakan opsi ini jika Anda ingin mengulang materi dari awal.
                </p>
              </div>
              <button
                type="button"
                className="btn-reset-progres"
                onClick={handleResetProgres}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                <span>Reset Progres Belajar</span>
              </button>
            </div>
          </section>

          {/* ================================================================
              KARTU 3: INFORMASI SISTEM & KEBIJAKAN PRIVASI
              ================================================================ */}
          <section className="pengaturan-card" aria-labelledby="info-section-title">
            <div className="card-header-clean">
              <div className="card-header-icon-wrap info-icon-wrap" aria-hidden="true">
                🛡️
              </div>
              <div>
                <h2 id="info-section-title" className="card-section-title">Privasi &amp; Standar Pembelajaran</h2>
                <p className="card-section-subtitle">
                  Informasi arsitektur dan perlindungan privasi media pembelajaran TitraLab PhET.
                </p>
              </div>
            </div>

            <div className="system-info-list">
              <div className="system-info-row">
                <span className="info-title">Penyimpanan Progres:</span>
                <span className="info-val">Lokal Peramban (<code>localStorage</code>) Tanpa Pelacak Pihak Ketiga</span>
              </div>
              <div className="system-info-row">
                <span className="info-title">Simulasi Interaktif:</span>
                <span className="info-val">PhET Interactive Simulations, University of Colorado Boulder</span>
              </div>
              <div className="system-info-row">
                <span className="info-title">Standar Kurikulum:</span>
                <span className="info-val">Kimia SMA Kelas XI Fase F (Asam Basa, Derajat Ionisasi, Titrasi)</span>
              </div>
              <div className="system-info-row">
                <span className="info-title">Akun Pengguna:</span>
                <span className="info-val">{currentUser?.name} ({currentUser?.email || 'Siswa Mandiri'})</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
