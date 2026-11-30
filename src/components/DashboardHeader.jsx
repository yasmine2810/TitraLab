import React, { useState, useEffect, useRef } from 'react';
import { isTeacher } from '../firebase';

/**
 * Komponen DashboardHeader (Top Navigation Bar Modern TitraLab PhET)
 * 
 * Pembaruan:
 * 1. Ikon lonceng notifikasi telah dihapus sesuai permintaan.
 * 2. Opsi "Pengaturan Akun" pada dropdown profil telah dihapus (menyisakan: Profil Saya, Mode Terang/Gelap, Logout).
 * 3. Pencarian cerdas diperkaya dengan basis kata kunci kimia asam basa lengkap (pH, pOH, titrasi, lakmus, Ka/Kb, Arrhenius, dll)
 *    serta tombol pintasan kata kunci populer yang memudahkan siswa.
 */
export default function DashboardHeader({
  currentUser,
  onNavigate,
  onLogout,
  onOpenOnboarding,
  isSidebarCollapsed,
  onToggleSidebar,
  onOpenMobileSidebar,
  theme,
  toggleTheme
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);
  const profileContainerRef = useRef(null);

  const userIsTeacher = isTeacher(currentUser);

  // Ambil nama depan/pendek untuk tampilan header
  const namaTampilan = currentUser?.name 
    ? currentUser.name.split(' ')[0] 
    : (userIsTeacher ? 'Guru' : 'Siswa');

  // Basis data materi & fitur TitraLab dengan kata kunci lengkap untuk memudahkan siswa
  const daftarFitur = [
    {
      id: 'modul-1',
      title: 'Modul 1: Konsep Asam Basa & Indikator',
      desc: 'Teori Arrhenius, Brønsted-Lowry, Lewis, kertas lakmus & indikator asam basa',
      category: 'Materi',
      icon: '🧪',
      keywords: [
        'arrhenius', 'bronsted', 'bronsted-lowry', 'lewis', 'lakmus', 'indikator', 
        'kertas lakmus', 'merah', 'biru', 'donor proton', 'akseptor proton', 'konjugasi', 
        'asam cuka', 'air jeruk', 'sabun', 'sifat asam', 'sifat basa', 'teori asam'
      ]
    },
    {
      id: 'modul-2',
      title: 'Modul 2: Kekuatan Asam Basa & Derajat Ionisasi (α)',
      desc: 'Perbedaan asam kuat vs lemah, tetapan ionisasi Ka/Kb, dan konsentrasi ion [H⁺] & [OH⁻]',
      category: 'Materi',
      icon: '⚗️',
      keywords: [
        'derajat ionisasi', 'ionisasi', 'alfa', 'alpha', 'ka', 'kb', 'tetapan ionisasi', 
        'asam kuat', 'asam lemah', 'basa kuat', 'basa lemah', 'hcl', 'ch3cooh', 'naoh', 
        'nh4oh', 'kw', 'kekuatan asam', 'ion h+', 'ion oh-'
      ]
    },
    {
      id: 'modul-3',
      title: 'Modul 3: Titrasi Volumetri PhET',
      desc: 'Simulasi praktikum titrasi asam-basa virtual, buret, titik ekivalen, & kurva netralisasi',
      category: 'Praktikum Virtual',
      icon: '🔬',
      keywords: [
        'titrasi', 'titik ekivalen', 'titik akhir titrasi', 'netralisasi', 'buret', 
        'erlenmeyer', 'fenolftalein', 'pp', 'kurva titrasi', 'volume basa', 'reaksi netralisasi', 
        'mol', 'praktikum virtual', 'simulasi phet'
      ]
    },
    {
      id: 'kalkulator',
      title: 'Kalkulator pH Virtual',
      desc: 'Hitung konsentrasi [H⁺], [OH⁻], nilai derajat keasaman (pH), dan pOH secara instan',
      category: 'Alat Hitung',
      icon: '🔢',
      keywords: [
        'kalkulator', 'hitung ph', 'ph', 'poh', 'h+', 'oh-', 'konsentrasi', 'molaritas', 
        'rumus ph', 'log', 'logaritma', 'hitung', 'cara hitung', 'valensi asam', 'valensi basa'
      ]
    },
    {
      id: 'kuis',
      title: 'Kuis Pemahaman Mandiri',
      desc: 'Latihan 5 butir soal interaktif kurikulum SMA XI dengan skor evaluasi & pembahasan konsep',
      category: 'Evaluasi',
      icon: '📝',
      keywords: [
        'kuis', 'soal', 'latihan soal', 'ujian', 'evaluasi', 'tes', 'pertanyaan', 
        'kunci jawaban', 'pembahasan', 'skor', 'nilai', 'remedial', 'uji mandiri'
      ]
    },
    {
      id: 'beranda',
      title: 'Halaman Beranda TitraLab',
      desc: 'Portal utama pembelajaran kimia asam basa berbasis simulasi PhET interaktif',
      category: 'Navigasi',
      icon: '🏠',
      keywords: [
        'beranda', 'home', 'portal', 'pembelajaran', 'phet', 'simulasi', 'kimia', 
        'sma kelas xi', 'kelas 11', 'menu utama'
      ]
    },
    ...(userIsTeacher ? [{
      id: 'panel-guru',
      title: 'Panel Guru Kimia',
      desc: 'Dasbor pemantauan kemajuan kelas, rekapitulasi nilai kuis, dan analisis frekuensi butir soal',
      category: 'Pendidik',
      icon: '👨‍🏫',
      keywords: [
        'panel guru', 'guru', 'pendidik', 'rekap nilai', 'analisis soal', 'kktp', 
        'ketuntasan', 'ekspor csv', 'monitoring kelas', 'miskonsepsi'
      ]
    }] : []),
    {
      id: 'profile',
      title: 'Profil Saya (User Profile)',
      desc: 'Informasi identitas akun, progres belajar, modul terselesaikan, dan riwayat kuis',
      category: 'Akun',
      icon: '👤',
      keywords: ['profil', 'user profile', 'akun', 'identitas', 'nama', 'email', 'progres', 'riwayat']
    },
    {
      id: 'pengaturan',
      title: 'Pengaturan Aplikasi',
      desc: 'Preferensi tema gelap/terang, pengelolaan progres belajar, dan privasi',
      category: 'Sistem',
      icon: '⚙️',
      keywords: ['pengaturan', 'settings', 'tema', 'mode gelap', 'mode terang', 'reset', 'reset progres', 'hapus progres', 'privasi']
    },
    {
      id: 'bantuan',
      title: 'Pusat Bantuan & Panduan Belajar',
      desc: 'Panduan belajar asam basa, cara praktikum PhET, rumus kalkulator pH, dan FAQ',
      category: 'Bantuan',
      icon: '❓',
      keywords: ['bantuan', 'panduan', 'help', 'faq', 'tanya jawab', 'cara pakai', 'tutorial', 'aturan kuis', 'rumus']
    },
    {
      id: 'onboarding',
      title: 'Petunjuk Penggunaan Website (Panduan Interaktif)',
      desc: 'Panduan langkah interaktif fitur TitraLab PhET untuk pengguna baru maupun evaluasi fitur',
      category: 'Bantuan',
      icon: '💡',
      keywords: ['petunjuk', 'panduan', 'onboarding', 'cara pakai', 'tutorial', 'fitur website', 'langkah', 'tur']
    }
  ];

  // Daftar kata kunci pencarian populer yang memudahkan siswa SMA
  const kataKunciPopuler = [
    { label: 'pH & pOH', query: 'ph' },
    { label: 'Titrasi & Buret', query: 'titrasi' },
    { label: 'Kertas Lakmus', query: 'lakmus' },
    { label: 'Teori Asam Basa', query: 'arrhenius' },
    { label: 'Derajat Ionisasi (α)', query: 'derajat ionisasi' },
    { label: 'Tetapan Ka / Kb', query: 'ka' },
    { label: 'Kuis Latihan', query: 'kuis' },
    { label: 'Kalkulator pH', query: 'kalkulator' }
  ];

  // Algoritma pencarian cerdas yang mencocokkan judul, deskripsi, kategori, dan seluruh array keywords
  const queryBersih = searchQuery.trim().toLowerCase();
  const hasilPencarian = queryBersih === ''
    ? []
    : daftarFitur.filter(item => {
        const matchTitle = item.title.toLowerCase().includes(queryBersih);
        const matchDesc = item.desc.toLowerCase().includes(queryBersih);
        const matchCat = item.category.toLowerCase().includes(queryBersih);
        const matchKw = Array.isArray(item.keywords) && item.keywords.some(kw => 
          kw.toLowerCase().includes(queryBersih) || queryBersih.includes(kw.toLowerCase())
        );
        return matchTitle || matchDesc || matchCat || matchKw;
      });

  // Tutup dropdown saat klik di luar area
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsSearchOpen(false);
      }
      if (profileContainerRef.current && !profileContainerRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Shortcut keyboard: Tekan "Ctrl+K" atau "/" untuk langsung fokus ke kolom cari
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchInputRef.current) {
          searchInputRef.current.focus();
          setIsSearchOpen(true);
        }
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsProfileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Navigasi saat item dipilih
  const handlePilihItem = (pageId) => {
    setIsSearchOpen(false);
    setIsProfileOpen(false);
    setSearchQuery('');
    if (pageId === 'onboarding') {
      if (onOpenOnboarding) onOpenOnboarding();
      return;
    }
    if (onNavigate) {
      onNavigate(pageId);
    }
  };

  // Saat siswa mengklik tag kata kunci populer
  const handlePilihKataKunci = (kw) => {
    setSearchQuery(kw);
    setIsSearchOpen(true);
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  // Handler toggle sidebar
  const handleToggleSidebar = () => {
    if (window.innerWidth <= 860) {
      if (onOpenMobileSidebar) onOpenMobileSidebar();
    } else {
      if (onToggleSidebar) onToggleSidebar();
    }
  };

  return (
    <header className="dashboard-top-header" role="banner">
      <div className="dashboard-header-container">
        
        {/* ================================================================
            BAGIAN KIRI: TOMBOL TOGGLE SIDEBAR & SEARCH BAR ROUNDED
            ================================================================ */}
        <div className="dashboard-header-left">
          {/* Tombol Toggle Sidebar */}
          <button
            type="button"
            className="btn-header-toggle"
            data-tour="tour-header-toggle"
            onClick={handleToggleSidebar}
            aria-label={isSidebarCollapsed ? "Perluas menu sidebar" : "Ciutkan menu sidebar"}
            title="Buka / Tutup Sidebar"
          >
            <span className="toggle-icon-bar bar-long"></span>
            <span className="toggle-icon-bar bar-short"></span>
          </button>

          {/* Search Bar Input dengan Pencarian Kata Kunci */}
          <div className="dashboard-search-wrapper" data-tour="tour-search" ref={searchContainerRef}>
            <div className={`dashboard-search-bar ${isSearchOpen ? 'search-focused' : ''}`}>
              <span className="search-icon-left" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </span>

              <input
                ref={searchInputRef}
                type="text"
                className="dashboard-search-input"
                placeholder="Cari materi, rumus, pH, titrasi, atau fitur..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                aria-label="Cari menu, materi, simulasi, atau fitur di TitraLab"
              />

              {searchQuery ? (
                <button
                  type="button"
                  className="search-clear-action"
                  onClick={() => setSearchQuery('')}
                  aria-label="Bersihkan pencarian"
                >
                  ✕
                </button>
              ) : (
                <span className="search-kbd-shortcut" aria-hidden="true">
                  Ctrl K
                </span>
              )}
            </div>

            {/* Dropdown Hasil Pencarian Interaktif dengan Kata Kunci Populer */}
            {isSearchOpen && (
              <div className="dashboard-search-dropdown" role="listbox">
                {searchQuery.trim() === '' ? (
                  <div className="search-suggestions-box">
                    <span className="search-section-label">Kata Kunci Populer untuk Siswa</span>
                    <div className="search-quick-tags">
                      {kataKunciPopuler.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className="search-tag-chip"
                          onClick={() => handlePilihKataKunci(item.query)}
                        >
                          🔍 {item.label}
                        </button>
                      ))}
                    </div>

                    <div className="search-quick-routes">
                      <span className="search-section-label">Akses Cepat Halaman</span>
                      <div className="quick-routes-grid">
                        <button type="button" onClick={() => handlePilihItem('modul')}>
                          🧪 Tiga Modul Materi
                        </button>
                        <button type="button" onClick={() => handlePilihItem('kalkulator')}>
                          🔢 Kalkulator pH
                        </button>
                        <button type="button" onClick={() => handlePilihItem('kuis')}>
                          📝 Kuis Pemahaman
                        </button>
                        <button type="button" onClick={() => handlePilihItem('onboarding')}>
                          💡 Petunjuk Website
                        </button>
                        {userIsTeacher && (
                          <button type="button" onClick={() => handlePilihItem('panel-guru')}>
                            👨‍🏫 Panel Guru
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : hasilPencarian.length === 0 ? (
                  <div className="search-empty-result">
                    <p>Tidak ditemukan materi atau fitur dengan kata kunci "<strong>{searchQuery}</strong>".</p>
                    <span className="search-empty-tip">
                      Coba kata kunci lain seperti: <em>pH</em>, <em>titrasi</em>, <em>lakmus</em>, <em>Ka</em>, <em>Arrhenius</em>, atau <em>kuis</em>.
                    </span>
                  </div>
                ) : (
                  <div className="search-results-list">
                    <span className="search-count-header">
                      Ditemukan {hasilPencarian.length} materi &amp; fitur
                    </span>
                    {hasilPencarian.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="search-result-row"
                        onClick={() => handlePilihItem(item.id)}
                      >
                        <span className="search-item-icon" aria-hidden="true">{item.icon}</span>
                        <div className="search-item-info">
                          <div className="search-item-top">
                            <strong className="search-item-title">{item.title}</strong>
                            <span className="search-item-cat">{item.category}</span>
                          </div>
                          <span className="search-item-desc">{item.desc}</span>
                        </div>
                        <span className="search-item-arrow" aria-hidden="true">→</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ================================================================
            BAGIAN KANAN: PROFIL SISWA DENGAN DROPDOWN (TANPA IKON LONCENG)
            ================================================================ */}
        <div className="dashboard-header-right">
          <div className="dashboard-user-profile-wrapper" ref={profileContainerRef}>
            <button
              type="button"
              className={`dashboard-user-btn ${isProfileOpen ? 'profile-open' : ''}`}
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              aria-expanded={isProfileOpen}
              aria-haspopup="true"
              aria-label={`Menu profil ${currentUser?.name || 'Pengguna'}`}
            >
              {/* Avatar Pengguna dengan Lingkaran Gradien */}
              <div className="dashboard-avatar-circle" aria-hidden="true">
                {!avatarError && currentUser?.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt=""
                    className="avatar-img-inner"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <span className="avatar-letter-inner">
                    {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : (userIsTeacher ? 'G' : 'S')}
                  </span>
                )}
              </div>

              {/* Teks Nama & Label "Siswa" / "Guru" */}
              <div className="dashboard-user-meta">
                <span className="dashboard-user-name" title={currentUser?.name}>
                  {namaTampilan}
                </span>
                <span className={`dashboard-user-role ${userIsTeacher ? 'role-guru' : 'role-siswa'}`}>
                  {userIsTeacher ? 'Guru' : 'Siswa'}
                </span>
              </div>

              {/* Panah Chevron Down */}
              <span className={`dashboard-chevron ${isProfileOpen ? 'rotate-chevron' : ''}`} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </span>
            </button>

            {/* Dropdown Menu Profil Siswa */}
            {isProfileOpen && (
              <div className="dashboard-profile-dropdown" role="menu">
                {/* Ringkasan Akun Pengguna */}
                <div className="profile-dropdown-header">
                  <div className="dropdown-avatar-sm" aria-hidden="true">
                    {!avatarError && currentUser?.photoURL ? (
                      <img src={currentUser.photoURL} alt="" />
                    ) : (
                      <span>{currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'S'}</span>
                    )}
                  </div>
                  <div className="dropdown-user-details">
                    <strong className="details-name">{currentUser?.name || 'Siswa TitraLab'}</strong>
                    <span className="details-email">{currentUser?.email || '-'}</span>
                    <span className={`details-badge ${userIsTeacher ? 'badge-guru' : 'badge-siswa'}`}>
                      {userIsTeacher ? 'Guru Kimia SMA XI' : 'Siswa SMA Kelas XI'}
                    </span>
                  </div>
                </div>

                <div className="dropdown-menu-separator" role="separator"></div>

                {/* Opsi 1: Profil Saya */}
                <button
                  type="button"
                  className="profile-dropdown-link"
                  role="menuitem"
                  onClick={() => handlePilihItem('profile')}
                >
                  <span className="link-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </span>
                  <span>Profil Saya</span>
                </button>

                {/* Opsi 2: Mode Tema Terang/Gelap */}
                {toggleTheme && (
                  <button
                    type="button"
                    className="profile-dropdown-link"
                    role="menuitem"
                    onClick={() => {
                      toggleTheme();
                    }}
                  >
                    <span className="link-icon" aria-hidden="true">
                      {theme === 'dark' ? '☀️' : '🌙'}
                    </span>
                    <span>{theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}</span>
                  </button>
                )}

                {/* Opsi 3: Petunjuk Penggunaan Website */}
                <button
                  type="button"
                  className="profile-dropdown-link"
                  role="menuitem"
                  onClick={() => handlePilihItem('onboarding')}
                >
                  <span className="link-icon" aria-hidden="true">
                    💡
                  </span>
                  <span>Petunjuk Website</span>
                </button>

                <div className="dropdown-menu-separator" role="separator"></div>

                {/* Opsi 3: Logout */}
                <button
                  type="button"
                  className="profile-dropdown-link link-logout"
                  role="menuitem"
                  onClick={() => {
                    setIsProfileOpen(false);
                    if (onLogout) onLogout();
                  }}
                >
                  <span className="link-icon icon-danger" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                      <polyline points="16 17 21 12 16 7"></polyline>
                      <line x1="21" y1="12" x2="9" y2="12"></line>
                    </svg>
                  </span>
                  <span className="text-danger">Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </header>
  );
}
