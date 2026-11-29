import React, { useState } from 'react';

/**
 * Halaman Bantuan & Panduan Belajar TitraLab PhET
 * 
 * Menyediakan:
 * 1. Alur Pembelajaran Mandiri Siswa SMA Kelas XI
 * 2. Panduan Praktikum Virtual & Simulasi PhET Interactive
 * 3. Panduan Penggunaan Kalkulator pH Virtual & Rumus
 * 4. Panduan Kuis Pemahaman & Evaluasi Mandiri
 * 5. Tanya Jawab yang Sering Ditanyakan (FAQ) & Atribusi PhET
 */
export default function Bantuan({ onNavigate, onOpenOnboarding }) {
  const [activeTab, setActiveTab] = useState('alur');

  const faqList = [
    {
      q: 'Bagaimana cara menandai modul pembelajaran sebagai "Selesai"?',
      a: 'Buka modul yang ingin dipelajari, baca materi hingga tuntas, lalu klik tombol "Tandai Modul Selesai" di bagian bawah modul. Progres Anda akan langsung diperbarui secara otomatis di Dashboard dan Profil.'
    },
    {
      q: 'Apakah saya bisa mengulang kuis jika nilai saya kurang memuaskan?',
      a: 'Tentu saja! Kuis pemahaman mandiri dapat diulang tanpa batasan percobaan. Anda akan mendapatkan urutan butir soal acak baru serta pembahasan konsep yang mendalam setelah setiap percobaan.'
    },
    {
      q: 'Apakah simulasi PhET memerlukan koneksi internet?',
      a: 'Ya, simulasi PhET disematkan langsung dari server resmi PhET Interactive Simulations (phet.colorado.edu) University of Colorado Boulder untuk memastikan akurasi model ilmiah terkini.'
    },
    {
      q: 'Bagaimana jika kalkulator pH menampilkan galat atau input ditolak?',
      a: 'Kalkulator pH TitraLab mewajibkan input angka positif yang valid. Pastikan Anda memasukkan konsentrasi (M) lebih dari 0, serta nilai valensi berupa bilangan bulat positif (contoh: 1 untuk HCl, 2 untuk H₂SO₄).'
    },
    {
      q: 'Bagaimana jika saya ingin mengulang progres belajar dari awal?',
      a: 'Anda dapat membuka menu "Pengaturan" di sidebar atau profil, lalu klik "Reset Progres Belajar" di bagian Pengelolaan Progres. Seluruh status modul dan nilai kuis akan dikosongkan kembali ke awal setelah konfirmasi.'
    }
  ];

  return (
    <div className="page-container page-bantuan">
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
              Bantuan &amp; Panduan
            </li>
          </ol>
        </nav>
      </div>

      <div className="container bantuan-main-container">
        {/* Header Halaman Bantuan */}
        <div className="bantuan-page-header">
          <div className="page-header-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
          <div className="page-header-text">
            <h1 className="page-header-title">Pusat Bantuan &amp; Panduan Belajar</h1>
            <p className="page-header-desc">
              Pelajari cara mengoptimalkan laboratorium virtual TitraLab PhET untuk menguasai konsep asam basa kimia SMA Kelas XI.
            </p>
          </div>
        </div>

        {/* Banner Pintasan Panduan Interaktif Penggunaan Website */}
        {onOpenOnboarding && (
          <div className="bantuan-interactive-banner" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.1) 0%, rgba(14, 165, 233, 0.05) 100%)',
            border: '1px solid var(--border-medium, rgba(2, 132, 199, 0.25))',
            borderRadius: '12px',
            padding: '1rem 1.25rem',
            marginBottom: '1.5rem',
            gap: '1rem',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.75rem' }}>💡</span>
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--text-main)' }}>
                  Ingin melihat panduan langkah demi langkah fitur website?
                </strong>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Buka tur interaktif Petunjuk Penggunaan Website TitraLab PhET kapan saja.
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onOpenOnboarding}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.875rem',
                padding: '0.55rem 1.15rem',
                cursor: 'pointer',
                borderRadius: '8px',
                fontWeight: 600
              }}
            >
              🚀 Buka Petunjuk Interaktif Website
            </button>
          </div>
        )}

        {/* Tab Navigasi Panduan */}
        <div className="bantuan-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'alur'}
            className={`bantuan-tab-btn ${activeTab === 'alur' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('alur')}
          >
            🧭 Alur Belajar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'simulasi'}
            className={`bantuan-tab-btn ${activeTab === 'simulasi' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('simulasi')}
          >
            🔬 Simulasi PhET
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'kalkulator'}
            className={`bantuan-tab-btn ${activeTab === 'kalkulator' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('kalkulator')}
          >
            🔢 Kalkulator pH
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'kuis'}
            className={`bantuan-tab-btn ${activeTab === 'kuis' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('kuis')}
          >
            📝 Kuis Latihan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'faq'}
            className={`bantuan-tab-btn ${activeTab === 'faq' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('faq')}
          >
            ❓ Tanya Jawab (FAQ)
          </button>
        </div>

        {/* ================================================================
            KONTEN TAB 1: ALUR BELAJAR
            ================================================================ */}
        {activeTab === 'alur' && (
          <div className="bantuan-content-card">
            <h2 className="content-card-title">Alur Rekomendasi Belajar Mandiri</h2>
            <p className="content-card-lead">
              Ikuti 4 langkah terstruktur berikut agar Anda memahami konsep asam basa secara komprehensif, mulai dari teori dasar hingga eksperimen volumetri:
            </p>

            <div className="alur-steps-grid">
              <div className="alur-step-card">
                <div className="step-badge">Langkah 1</div>
                <div className="step-icon">🧪</div>
                <strong className="step-title">Pelajari 3 Modul Pembelajaran</strong>
                <p className="step-desc">
                  Mulai dari <strong>Modul 1</strong> (Teori Asam Basa &amp; Indikator), lanjut ke <strong>Modul 2</strong> (Kekuatan Asam &amp; Derajat Ionisasi), hingga <strong>Modul 3</strong> (Titrasi Volumetri).
                </p>
                <button 
                  type="button" 
                  className="step-action-btn"
                  onClick={() => onNavigate && onNavigate('modul')}
                >
                  Buka Modul Pembelajaran →
                </button>
              </div>

              <div className="alur-step-card">
                <div className="step-badge">Langkah 2</div>
                <div className="step-icon">🔬</div>
                <strong className="step-title">Eksplorasi Simulasi PhET</strong>
                <p className="step-desc">
                  Lakukan praktikum virtual interaktif pada Modul 3. Amati perubahan warna indikator fenolftalein pada titik ekivalen reaksi netralisasi.
                </p>
                <button 
                  type="button" 
                  className="step-action-btn"
                  onClick={() => onNavigate && onNavigate('modul')}
                >
                  Eksplorasi Simulasi PhET →
                </button>
              </div>

              <div className="alur-step-card">
                <div className="step-badge">Langkah 3</div>
                <div className="step-icon">🔢</div>
                <strong className="step-title">Gunakan Kalkulator pH Virtual</strong>
                <p className="step-desc">
                  Verifikasi perhitungan konsentrasi [H⁺], [OH⁻], pH, dan pOH untuk larutan asam/basa kuat maupun lemah beserta langkah rumusnya.
                </p>
                <button 
                  type="button" 
                  className="step-action-btn"
                  onClick={() => onNavigate && onNavigate('kalkulator')}
                >
                  Buka Kalkulator pH →
                </button>
              </div>

              <div className="alur-step-card">
                <div className="step-badge">Langkah 4</div>
                <div className="step-icon">📝</div>
                <strong className="step-title">Uji Pemahaman Lewat Kuis</strong>
                <p className="step-desc">
                  Kerjakan 5 butir soal evaluasi interaktif standar SMA Kelas XI. Dapatkan umpan balik langsung beserta pembahasan lengkap.
                </p>
                <button 
                  type="button" 
                  className="step-action-btn"
                  onClick={() => onNavigate && onNavigate('kuis')}
                >
                  Mulai Kuis Mandiri →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            KONTEN TAB 2: SIMULASI PHET
            ================================================================ */}
        {activeTab === 'simulasi' && (
          <div className="bantuan-content-card">
            <h2 className="content-card-title">Panduan Praktikum Virtual PhET</h2>
            <p className="content-card-lead">
              Laboratorium virtual TitraLab PhET menyematkan simulasi resmi dari University of Colorado Boulder untuk memberikan pengalaman praktikum riil tanpa risiko bahan kimia berbahaya di kelas.
            </p>

            <div className="tips-list">
              <div className="tip-box">
                <span className="tip-num">1</span>
                <div>
                  <strong>Membuka Simulasi:</strong>
                  <p>Buka halaman <strong>Modul Pembelajaran</strong> dan pilih <strong>Modul 3: Titrasi Asam Basa</strong>. Frame simulasi PhET akan dimuat langsung di tengah modul.</p>
                </div>
              </div>

              <div className="tip-box">
                <span className="tip-num">2</span>
                <div>
                  <strong>Meneteskan Titran dari Buret:</strong>
                  <p>Gunakan pengatur kran buret virtual untuk meneteskan larutan basa (NaOH) ke dalam erlenmeyer berisi asam analit (HCl).</p>
                </div>
              </div>

              <div className="tip-box">
                <span className="tip-num">3</span>
                <div>
                  <strong>Mendeteksi Titik Akhir Titrasi:</strong>
                  <p>Perhatikan perubahan warna indikator PP dari tak berwarna menjadi merah muda seulas saat titik ekivalen tercapai (pH netral = 7 pada asam-basa kuat).</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            KONTEN TAB 3: KALKULATOR PH
            ================================================================ */}
        {activeTab === 'kalkulator' && (
          <div className="bantuan-content-card">
            <h2 className="content-card-title">Panduan Rumus Kalkulator pH Virtual</h2>
            <p className="content-card-lead">
              Kalkulator pH TitraLab menghitung derajat keasaman secara otomatis dan menampilkan substitusi rumus ilmiah langkah demi langkah:
            </p>

            <div className="formula-guide-grid">
              <div className="formula-card">
                <strong>Asam Kuat</strong>
                <p>Rumus: <code>[H⁺] = a × M</code></p>
                <p>pH: <code>pH = −log [H⁺]</code></p>
                <small>a = valensi asam (contoh HCl: a = 1, H₂SO₄: a = 2)</small>
              </div>

              <div className="formula-card">
                <strong>Asam Lemah</strong>
                <p>Rumus: <code>[H⁺] = √(Ka × M)</code></p>
                <p>pH: <code>pH = −log [H⁺]</code></p>
                <small>Ka = tetapan ionisasi asam lemah (contoh CH₃COOH)</small>
              </div>

              <div className="formula-card">
                <strong>Basa Kuat</strong>
                <p>Rumus: <code>[OH⁻] = b × M</code></p>
                <p>pOH &amp; pH: <code>pOH = −log [OH⁻]</code>, <code>pH = 14 − pOH</code></p>
                <small>b = valensi basa (contoh NaOH: b = 1, Ca(OH)₂: b = 2)</small>
              </div>

              <div className="formula-card">
                <strong>Basa Lemah</strong>
                <p>Rumus: <code>[OH⁻] = √(Kb × M)</code></p>
                <p>pOH &amp; pH: <code>pOH = −log [OH⁻]</code>, <code>pH = 14 − pOH</code></p>
                <small>Kb = tetapan ionisasi basa lemah (contoh NH₄OH)</small>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            KONTEN TAB 4: KUIS
            ================================================================ */}
        {activeTab === 'kuis' && (
          <div className="bantuan-content-card">
            <h2 className="content-card-title">Ketentuan &amp; Penilaian Kuis Interaktif</h2>
            <p className="content-card-lead">
              Kuis pemahaman mandiri dirancang untuk mengukur pencapaian Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) Kimia SMA Kelas XI:
            </p>

            <ul className="kuis-rules-list">
              <li><strong>Jumlah Soal:</strong> 5 butir soal pilihan ganda interaktif berstandar kurikulum nasional.</li>
              <li><strong>Sistem Penilaian:</strong> Setiap soal benar bernilai 20 poin (skor maksimal 100).</li>
              <li><strong>Umpan Balik Instan:</strong> Kunci jawaban dan penjelasan konsep langsung tampil begitu Anda memilih jawaban.</li>
              <li><strong>Pengacakan Soal:</strong> Urutan butir soal dan opsi jawaban diacak pada setiap sesi pengerjaan baru.</li>
              <li><strong>Penyimpanan Nilai:</strong> Skor tertinggi dan riwayat pengerjaan Anda otomatis disimpan ke profil belajar.</li>
            </ul>
          </div>
        )}

        {/* ================================================================
            KONTEN TAB 5: FAQ & ATRIBUSI
            ================================================================ */}
        {activeTab === 'faq' && (
          <div className="bantuan-content-card">
            <h2 className="content-card-title">Pertanyaan yang Sering Diajukan (FAQ)</h2>
            <div className="faq-accordion-list">
              {faqList.map((item, idx) => (
                <div key={idx} className="faq-item">
                  <strong className="faq-question">Q: {item.q}</strong>
                  <p className="faq-answer">{item.a}</p>
                </div>
              ))}
            </div>

            <div className="phet-attribution-box">
              <span className="phet-attr-icon">⚖️</span>
              <div>
                <strong>Atribusi Lisensi PhET Interactive Simulations</strong>
                <p>
                  Simulasi interaktif pada web ini disediakan oleh <em>PhET Interactive Simulations</em> dari University of Colorado Boulder (<a href="https://phet.colorado.edu" target="_blank" rel="noopener noreferrer">https://phet.colorado.edu</a>) di bawah lisensi Creative Commons Attribution 4.0.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
