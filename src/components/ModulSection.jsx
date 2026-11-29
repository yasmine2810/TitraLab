import React, { useState } from 'react';
import { modulData } from '../data/modul';
import { markModuleCompleted, isModuleUnlocked, getModuleStatus, DEFAULT_SEQUENTIAL_PROGRESS } from '../utils/storage';
import { isTeacher } from '../firebase';

/**
 * Komponen ModulSection
 * Menampilkan daftar 3 modul pembelajaran Kimia Asam Basa SMA Kelas XI
 * lengkap dengan sistem penguncian bertahap (Sequential Learning), checklist 3 tahap,
 * dan dialog modal detail modul.
 */
export default function ModulSection({ 
  completedModules = [], 
  onModuleCompleted, 
  onNavigate,
  sequentialProgress,
  currentUser 
}) {
  const [selectedModul, setSelectedModul] = useState(null);
  const userIsTeacher = isTeacher(currentUser);
  const progress = sequentialProgress || DEFAULT_SEQUENTIAL_PROGRESS;
  const stages = progress.stages || DEFAULT_SEQUENTIAL_PROGRESS.stages;

  const handleOpenModul = (modul) => {
    const isUnlocked = isModuleUnlocked(progress, modul.id, userIsTeacher);
    if (!isUnlocked) {
      alert(
        `Modul 0${modul.id} (${modul.judul}) masih terkunci!\n\n` +
        `Sesuai sistem pembelajaran bertahap (Sequential Learning), Anda wajib menyelesaikan seluruh tahapan pada Modul 0${modul.id - 1} (Materi, Simulasi, dan Kuis) terlebih dahulu.`
      );
      return;
    }

    // Arahkan ke tahap berikutnya yang belum tuntas
    const modStages = stages[modul.id] || {};
    let targetPage = `modul-${modul.id}`;
    if (modStages.materi && (!modStages.simulasi || !modStages.pengamatan)) {
      targetPage = `virtual-lab-${modul.id}`;
    } else if (modStages.materi && modStages.simulasi && modStages.pengamatan && !modStages.kuis) {
      targetPage = `kuis-modul-${modul.id}`;
    }

    if (onNavigate) {
      onNavigate(targetPage);
    } else {
      window.location.hash = `#${targetPage}`;
    }
  };

  const handleCloseModul = () => {
    setSelectedModul(null);
  };

  const handleMulaiSimulasi = (modul) => {
    setSelectedModul(null);
    if (modul.id === 1) {
      if (onNavigate) {
        onNavigate('virtual-lab-1');
      } else {
        window.location.hash = '#virtual-lab-1';
      }
      return;
    }
    if (modul.id === 2) {
      if (onNavigate) {
        onNavigate('virtual-lab-2');
      } else {
        window.location.hash = '#virtual-lab-2';
      }
      return;
    }
    if (modul.id === 3) {
      if (onNavigate) {
        onNavigate('virtual-lab-3');
      } else {
        window.location.hash = '#virtual-lab-3';
      }
      return;
    }
    const updated = markModuleCompleted(modul.id);
    if (onModuleCompleted) {
      onModuleCompleted(updated);
    }
    alert(`Memulai ${modul.nomor}: ${modul.judul}\nSimulasi PhET (${modul.simulasiPhet}) siap dipelajari!`);
  };

  return (
    <section className="modules-section" id="modul" aria-labelledby="modul-heading">
      <div className="container">
        {/* Header Seksi Modul */}
        <div className="section-header">
          <div className="section-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
              <path d="M6 6h10" />
              <path d="M6 10h10" />
            </svg>
            <span>Kurikulum Pembelajaran Kimia SMA</span>
          </div>

          <h2 id="modul-heading" className="section-title">
            Tiga Modul Pembelajaran <span className="text-highlight">Asam Basa</span>
          </h2>

          <p className="section-subtitle">
            Pilihlah modul pembelajaran virtual berbasis PhET di bawah ini untuk memulai eksperimen dan mendalami konsep secara terstruktur.
          </p>
        </div>

        {/* Grid Tiga Kartu Modul */}
        <div className="modules-grid" role="list">
          {modulData.map((modul) => {
            const modStatus = getModuleStatus(progress, modul.id, userIsTeacher);
            const isUnlocked = isModuleUnlocked(progress, modul.id, userIsTeacher);
            const modStages = stages[modul.id] || {};
            const isCompleted = modStatus === 'completed';

            let statusBadge = null;
            if (modStatus === 'completed') {
              statusBadge = (
                <span className="meta-tag meta-completed" style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.4)', fontWeight: 600 }}>
                  ✓ Selesai
                </span>
              );
            } else if (modStatus === 'in_progress') {
              statusBadge = (
                <span className="meta-tag meta-progress" style={{ background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.4)', fontWeight: 600 }}>
                  ▶ Sedang Dipelajari
                </span>
              );
            } else if (modStatus === 'locked') {
              statusBadge = (
                <span className="meta-tag meta-locked" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.4)', fontWeight: 600 }}>
                  🔒 Terkunci
                </span>
              );
            } else {
              statusBadge = (
                <span className="meta-tag meta-notstarted" style={{ background: 'rgba(148, 163, 184, 0.15)', color: '#94a3b8', border: '1px solid rgba(148, 163, 184, 0.3)', fontWeight: 600 }}>
                  ○ Belum Dimulai
                </span>
              );
            }

            return (
              <article 
                key={modul.id} 
                className={`module-card module-card-${modul.tagAksen} ${isCompleted ? 'is-completed' : ''} ${!isUnlocked ? 'is-locked' : ''}`}
                style={!isUnlocked ? { opacity: 0.75, filter: 'grayscale(25%)', border: '1px solid rgba(239, 68, 68, 0.3)' } : {}}
                role="listitem"
                aria-labelledby={`modul-title-${modul.id}`}
              >
                {/* Header Kartu */}
                <div className="card-top">
                  <div className="module-number-badge">
                    <span className="module-index-hash">#</span>
                    <span className="module-index-val">{modul.nomorUrut}</span>
                  </div>

                  <div className="module-meta-tags">
                    {statusBadge}
                    <span className="meta-tag meta-category">{modul.kategori}</span>
                    <span className="meta-tag meta-duration">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      {modul.durasi}
                    </span>
                  </div>
                </div>

                {/* Badan Kartu */}
                <div className="card-body">
                  <span className="module-eyebrow">{modul.nomor}</span>
                  <h3 id={`modul-title-${modul.id}`} className="module-title">
                    {modul.judul}
                  </h3>

                  <p className="module-desc">
                    {modul.deskripsi}
                  </p>

                  {/* Checklist 3 Tahapan Pembelajaran */}
                  <div 
                    className="module-stage-checklist" 
                    style={{ 
                      marginTop: '0.85rem', 
                      marginBottom: '1rem',
                      padding: '0.75rem 1rem', 
                      background: 'rgba(0,0,0,0.25)', 
                      borderRadius: '10px', 
                      border: '1px solid var(--color-border, #334155)' 
                    }}
                  >
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-primary, #38bdf8)', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.45rem', letterSpacing: '0.04em' }}>
                      Status 3 Tahapan Modul:
                    </span>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.825rem' }}>
                      <li style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>1. Membaca Materi</span>
                        {modStages.materi ? (
                          <span style={{ color: '#22c55e', fontWeight: 600 }}>✓ Selesai</span>
                        ) : !isUnlocked ? (
                          <span style={{ color: '#64748b' }}>🔒 Terkunci</span>
                        ) : (
                          <span style={{ color: '#f59e0b', fontWeight: 500 }}>Belum Selesai</span>
                        )}
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>2. Simulasi &amp; Pengamatan</span>
                        {modStages.pengamatan ? (
                          <span style={{ color: '#22c55e', fontWeight: 600 }}>✓ Dikumpulkan</span>
                        ) : modStages.simulasi ? (
                          <span style={{ color: '#38bdf8', fontWeight: 600 }}>Sedang Diisi</span>
                        ) : !isUnlocked || !modStages.materi ? (
                          <span style={{ color: '#64748b' }}>🔒 Terkunci</span>
                        ) : (
                          <span style={{ color: '#f59e0b', fontWeight: 500 }}>Belum Selesai</span>
                        )}
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>3. Kuis Evaluasi</span>
                        {modStages.kuis ? (
                          <span style={{ color: '#22c55e', fontWeight: 600 }}>✓ Selesai</span>
                        ) : !isUnlocked || !modStages.materi || !modStages.pengamatan ? (
                          <span style={{ color: '#64748b' }}>🔒 Terkunci</span>
                        ) : (
                          <span style={{ color: '#f59e0b', fontWeight: 500 }}>Belum Selesai</span>
                        )}
                      </li>
                    </ul>
                  </div>

                  {/* Persamaan Kunci */}
                  <div className="module-key-formula">
                    <span className="formula-label">Persamaan Kunci:</span>
                    <code className="formula-code">{modul.rumusKunci}</code>
                  </div>

                  {/* Fokus Materi */}
                  <div className="module-topics-list">
                    <span className="topics-heading">Fokus Eksplorasi:</span>
                    <ul>
                      {modul.fokusMateri.map((fokus, idx) => (
                        <li key={idx}>
                          <svg className="check-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                          <span>{fokus}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Footer Kartu & Tombol Aksi */}
                <div className="card-footer">
                  <button
                    type="button"
                    className="btn btn-open-module"
                    onClick={() => handleOpenModul(modul)}
                    aria-label={`Buka detail ${modul.nomor}: ${modul.judul}`}
                    style={!isUnlocked ? { background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.3)' } : {}}
                  >
                    <span>
                      {!isUnlocked
                        ? `🔒 Terkunci (Selesaikan Modul 0${modul.id - 1})`
                        : modStatus === 'completed'
                        ? 'Buka Modul (Tinjau Ulang)'
                        : modStatus === 'in_progress'
                        ? 'Lanjut Belajar →'
                        : 'Mulai Modul →'}
                    </span>
                    <svg 
                      width="18" 
                      height="18" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      aria-hidden="true"
                    >
                      <path d="M5 12h14"></path>
                      <path d="m12 5 7 7-7 7"></path>
                    </svg>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Modal Dialog Detail Modul */}
      {selectedModul && (
        <div 
          className="modal-overlay" 
          role="dialog" 
          aria-modal="true" 
          aria-labelledby="modal-module-title"
          onClick={handleCloseModul}
        >
          <div 
            className="modal-container" 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-badge-group">
                <span className="modal-badge">{selectedModul.nomor}</span>
                <span className="modal-category">{selectedModul.kategori}</span>
              </div>
              <button 
                type="button" 
                className="modal-close-btn"
                onClick={handleCloseModul}
                aria-label="Tutup jendela informasi modul"
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <h3 id="modal-module-title" className="modal-title">
                {selectedModul.judul}
              </h3>
              
              <p className="modal-description">
                {selectedModul.deskripsi}
              </p>

              <div className="modal-meta-grid">
                <div className="modal-meta-box">
                  <span className="meta-box-label">Durasi Estimasi</span>
                  <span className="meta-box-val">{selectedModul.durasi}</span>
                </div>
                <div className="modal-meta-box">
                  <span className="meta-box-label">Tingkat Kesulitan</span>
                  <span className="meta-box-val">{selectedModul.tingkat}</span>
                </div>
                <div className="modal-meta-box">
                  <span className="meta-box-label">Simulasi PhET Rujukan</span>
                  <span className="meta-box-val">{selectedModul.simulasiPhet}</span>
                </div>
              </div>

              <div className="modal-curriculum-topics">
                <span className="curriculum-title">Tujuan & Indikator Capaian Pembelajaran:</span>
                <ul>
                  {selectedModul.fokusMateri.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>

              <div className="modal-callout">
                <span className="callout-icon" aria-hidden="true">🔬</span>
                <p>
                  Modul ini siap dieksplorasi secara virtual menggunakan simulasi PhET interaktif untuk membuktikan konsep teori asam basa tanpa membutuhkan bahan kimia berbahaya di laboratorium fisik.
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-hero-secondary"
                onClick={handleCloseModul}
              >
                Tutup
              </button>
              {selectedModul.id === 1 && (
                <button 
                  type="button" 
                  className="btn btn-hero-primary modul-btn-start-reading"
                  style={{
                    background: 'linear-gradient(135deg, #08B8E5 0%, #11C4B0 100%)',
                    color: '#07121B',
                    fontWeight: 700,
                    boxShadow: '0 0 16px rgba(8, 184, 229, 0.4)'
                  }}
                  onClick={() => {
                    handleCloseModul();
                    if (onNavigate) {
                      onNavigate('modul-1');
                    } else {
                      window.location.hash = '#modul-1';
                    }
                  }}
                >
                  <span aria-hidden="true">📖</span> Mulai Belajar Materi Modul 01 →
                </button>
              )}
              {selectedModul.id === 2 && (
                <button 
                  type="button" 
                  className="btn btn-hero-primary modul-btn-start-reading"
                  style={{
                    background: 'linear-gradient(135deg, #08B8E5 0%, #11C4B0 100%)',
                    color: '#07121B',
                    fontWeight: 700,
                    boxShadow: '0 0 16px rgba(8, 184, 229, 0.4)'
                  }}
                  onClick={() => {
                    handleCloseModul();
                    if (onNavigate) {
                      onNavigate('modul-2');
                    } else {
                      window.location.hash = '#modul-2';
                    }
                  }}
                >
                  <span aria-hidden="true">📖</span> Mulai Belajar Materi Modul 02 →
                </button>
              )}
              {selectedModul.id === 3 && (
                <button 
                  type="button" 
                  className="btn btn-hero-primary modul-btn-start-reading"
                  style={{
                    background: 'linear-gradient(135deg, #08B8E5 0%, #11C4B0 100%)',
                    color: '#07121B',
                    fontWeight: 700,
                    boxShadow: '0 0 16px rgba(8, 184, 229, 0.4)'
                  }}
                  onClick={() => {
                    handleCloseModul();
                    if (onNavigate) {
                      onNavigate('modul-3');
                    } else {
                      window.location.hash = '#modul-3';
                    }
                  }}
                >
                  <span aria-hidden="true">📖</span> Mulai Belajar Materi Modul 03 →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

