import React, { useState, useEffect, useRef } from 'react';
import { isTeacher } from '../firebase';

/**
 * Komponen Sidebar (Dark Mode Sidebar sesuai Desain Acuan)
 * Menampilkan:
 * 1. Bagian Atas: Logo TitraLab PhET + Tombol Toggle Collapse (« / »)
 * 2. Kotak Pencarian Materi & Navigasi Cepat
 * 3. Menu Navigasi Utama: Beranda, Modul, Kalkulator pH, Kuis, Panel Guru
 * 4. Pengaturan: Pengalih Tema Gelap/Terang & Reset Progres
 * 5. Bagian Paling Bawah: Profil Pengguna (Avatar, Nama, Email) + Tombol Titik Tiga (Control and Customize)
 *    yang membuka popup menu ke atas (User Profile & Logout).
 */
export default function Sidebar({
  theme,
  toggleTheme,
  activePage = 'beranda',
  onNavigate,
  onHapusProgres,
  currentUser,
  onLogout,
  onOpenOnboarding,
  isCollapsed = false,
  setIsCollapsed,
  isMobileOpen = false,
  setIsMobileOpen
}) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const userMenuRef = useRef(null);
  const searchRef = useRef(null);

  // Tutup menu popup profil dan hasil pencarian saat klik di luar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchActive(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Tutup menu saat tombol Escape ditekan
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsUserMenuOpen(false);
        setIsSearchActive(false);
        if (setIsMobileOpen) setIsMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsMobileOpen]);

  const handleLinkClick = (pageId, e) => {
    if (e) e.preventDefault();
    if (setIsMobileOpen) setIsMobileOpen(false);
    setIsUserMenuOpen(false);
    setIsSearchActive(false);
    if (pageId === 'onboarding') {
      if (onOpenOnboarding) onOpenOnboarding();
      return;
    }
    if (onNavigate) {
      onNavigate(pageId);
    }
  };

  const userIsTeacher = isTeacher(currentUser);

  // Daftar item pencarian materi cepat
  const searchDestinations = [
    { label: 'Dashboard Siswa', page: 'beranda', icon: '🏠', desc: 'Portal utama pembelajaran kimia' },
    { label: 'Modul Pembelajaran', page: 'modul', icon: '📚', desc: 'Tiga modul kimia asam basa & simulasi PhET' },
    { label: 'Modul 01: Asam Basa & Indikator', page: 'modul-1', icon: '🧪', desc: 'Materi lengkap, pH explorer, lab warna & kuis' },
    { label: 'Lab Virtual Modul 01: pH Scale Basics', page: 'virtual-lab-1', icon: '🔬', desc: 'Simulasi interaktif PhET & uji pemahaman' },
    { label: 'Kuis Modul 01: Asam Basa & Indikator', page: 'kuis-modul-1', icon: '📝', desc: 'Tahap 3 evaluasi mandiri modul 01' },
    { label: 'Modul 02: Kekuatan Asam Basa & pH', page: 'modul-2', icon: '⚡', desc: 'Materi kesetimbangan ion, Ka/Kb, partikel & kuis' },
    { label: 'Lab Virtual Modul 02: Acid-Base Solutions', page: 'virtual-lab-2', icon: '🧪', desc: 'Simulasi PhET Acid-Base Solutions & uji pemahaman' },
    { label: 'Kuis Modul 02: Kekuatan Asam Basa & pH', page: 'kuis-modul-2', icon: '📝', desc: 'Tahap 3 evaluasi mandiri modul 02' },
    { label: 'Modul 03: Titrasi Asam Basa', page: 'modul-3', icon: '🎯', desc: 'Materi stoikiometri titrasi, kurva pH, alat lab & kuis' },
    { label: 'Lab Virtual Modul 03: Titrasi Laboratorium', page: 'virtual-lab-3', icon: '💧', desc: 'Simulasi digital titrasi buret, erlenmeyer, kurva real-time' },
    { label: 'Kuis Modul 03: Titrasi Asam Basa', page: 'kuis-modul-3', icon: '📝', desc: 'Tahap 3 evaluasi mandiri modul 03' },
    { label: 'Kalkulator pH Virtual', page: 'kalkulator', icon: '🔢', desc: 'Hitung pH asam kuat, lemah, basa' },
    { label: 'Kuis Pemahaman Mandiri', page: 'kuis', icon: '📝', desc: 'Latihan 5 butir soal evaluasi interaktif' },
    { label: 'Pengaturan Aplikasi', page: 'pengaturan', icon: '⚙️', desc: 'Tema gelap/terang & reset progres' },
    { label: 'Bantuan & Panduan Belajar', page: 'bantuan', icon: '❓', desc: 'Panduan simulasi PhET, kalkulator, & FAQ' },
    { label: 'Petunjuk Penggunaan Website', page: 'onboarding', icon: '💡', desc: 'Panduan interaktif langkah fitur TitraLab' },
    ...(userIsTeacher ? [{ label: 'Panel Guru Kimia', page: 'panel-guru', icon: '👨‍🏫', desc: 'Monitoring kelas, LKPD & analisis kuis' }] : []),
    { label: 'User Profile (Profil Siswa)', page: 'profile', icon: '👤', desc: 'Identitas, akun & progres' }
  ];

  const filteredSearch = searchQuery.trim() === '' ? [] : searchDestinations.filter(item => 
    item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Backdrop Gelap untuk Tampilan Mobile */}
      {isMobileOpen && (
        <div 
          className="sidebar-mobile-backdrop" 
          onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
          aria-hidden="true"
        ></div>
      )}

      <aside 
        className={`app-sidebar ${isCollapsed ? 'is-collapsed' : 'is-expanded'} ${isMobileOpen ? 'mobile-visible' : ''}`}
        aria-label="Navigasi Utama Aplikasi"
      >
        {/* ================================================================
            1. BAGIAN ATAS: LOGO BRAND TITRALAB PHET
            (Tombol toggle sidebar dipusatkan pada top header dashboard
             agar konsisten dan tidak memiliki fungsi ganda)
            ================================================================ */}
        <div className="sidebar-header">
          <a 
            href="#beranda" 
            className="sidebar-brand-link"
            onClick={(e) => handleLinkClick('beranda', e)}
            title="TitraLab PhET - Kimia Asam Basa SMA"
          >
            <div className="sidebar-brand-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 2v5.5L4.2 18.2A2 2 0 0 0 5.9 21h12.2a2 2 0 0 0 1.7-2.8L14 7.5V2" />
                <path d="M8.5 2h7" />
                <circle cx="10" cy="18.5" r="1" fill="currentColor" />
                <circle cx="14" cy="18" r="0.75" fill="currentColor" />
              </svg>
            </div>
            {!isCollapsed && (
              <div className="sidebar-brand-text">
                <span className="brand-app-name">TitraLab <span className="brand-app-highlight">PhET</span></span>
                <span className="brand-app-sub">Kimia Asam Basa • SMA XI</span>
              </div>
            )}
          </a>

          {/* Tombol Tutup Khusus Layar Mobile */}
          {isMobileOpen && (
            <button
              type="button"
              className="sidebar-mobile-close-btn"
              onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
              aria-label="Tutup menu sidebar"
              title="Tutup menu"
            >
              ✕
            </button>
          )}
        </div>

        {/* ================================================================
            2. SEARCH BAR ("Search for anything...")
            ================================================================ */}
        <div className="sidebar-search-area" ref={searchRef}>
          {isCollapsed ? (
            <button
              type="button"
              className="sidebar-search-icon-btn"
              onClick={() => setIsCollapsed(false)}
              title="Cari materi atau simulasi"
              aria-label="Cari materi"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
          ) : (
            <div className="sidebar-search-box">
              <span className="search-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </span>
              <input
                type="text"
                className="sidebar-search-input"
                placeholder="Search for anything..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchActive(true);
                }}
                onFocus={() => setIsSearchActive(true)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                >
                  ✕
                </button>
              )}
            </div>
          )}

          {/* Dropdown Hasil Pencarian Cepat */}
          {!isCollapsed && isSearchActive && filteredSearch.length > 0 && (
            <div className="sidebar-search-results">
              {filteredSearch.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="search-result-item"
                  onClick={(e) => {
                    handleLinkClick(item.page, e);
                    setSearchQuery('');
                  }}
                >
                  <span className="res-icon">{item.icon}</span>
                  <div className="res-meta">
                    <strong>{item.label}</strong>
                    <small>{item.desc}</small>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ================================================================
            3. DAFTAR MENU NAVIGASI (Sesuai Desain Acuan Dark Mode Sidebar)
            ================================================================ */}
        <div className="sidebar-nav-scroll">
          {/* Kelompok Menu Utama */}
          <div className="sidebar-nav-group">
            {!isCollapsed && <span className="nav-group-label">Menu Utama</span>}
            <ul className="sidebar-nav-list" role="list">
              {/* 1. Dashboard / Beranda Siswa */}
              <li>
                <a
                  href="#beranda"
                  data-tour="tour-dashboard"
                  className={`sidebar-nav-item ${activePage === 'beranda' ? 'active' : ''}`}
                  onClick={(e) => handleLinkClick('beranda', e)}
                  title="Dashboard Siswa"
                >
                  <span className="nav-item-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                      <polyline points="9 22 9 12 15 12 15 22"></polyline>
                    </svg>
                  </span>
                  {!isCollapsed && <span className="nav-item-title">Dashboard</span>}
                  {isCollapsed && <span className="sidebar-hover-tooltip">Dashboard</span>}
                </a>
              </li>

              {/* 2. Modul Pembelajaran */}
              <li>
                <a
                  href="#modul"
                  data-tour="tour-modul"
                  className={`sidebar-nav-item ${['modul', 'modul-1', 'modul-2', 'modul-3', 'virtual-lab-1', 'virtual-lab-2', 'virtual-lab-3', 'kuis-modul-1', 'kuis-modul-2', 'kuis-modul-3'].includes(activePage) ? 'active' : ''}`}
                  onClick={(e) => handleLinkClick('modul', e)}
                  title="Modul Pembelajaran Kimia"
                >
                  <span className="nav-item-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                    </svg>
                  </span>
                  {!isCollapsed && <span className="nav-item-title">Modul Pembelajaran</span>}
                  {isCollapsed && <span className="sidebar-hover-tooltip">Modul Pembelajaran</span>}
                </a>
              </li>

              {/* 3. Kalkulator pH */}
              <li>
                <a
                  href="#kalkulator"
                  data-tour="tour-kalkulator"
                  className={`sidebar-nav-item ${activePage === 'kalkulator' ? 'active' : ''}`}
                  onClick={(e) => handleLinkClick('kalkulator', e)}
                  title="Kalkulator pH Virtual"
                >
                  <span className="nav-item-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="2" width="16" height="20" rx="3"></rect>
                      <line x1="8" y1="6" x2="16" y2="6"></line>
                      <line x1="8" y1="10" x2="8.01" y2="10"></line>
                      <line x1="12" y1="10" x2="12.01" y2="10"></line>
                      <line x1="16" y1="10" x2="16.01" y2="10"></line>
                      <line x1="8" y1="14" x2="8.01" y2="14"></line>
                      <line x1="12" y1="14" x2="12.01" y2="14"></line>
                      <line x1="16" y1="14" x2="16.01" y2="14"></line>
                      <line x1="8" y1="18" x2="8.01" y2="18"></line>
                      <line x1="12" y1="18" x2="16" y2="18"></line>
                    </svg>
                  </span>
                  {!isCollapsed && <span className="nav-item-title">Kalkulator pH</span>}
                  {isCollapsed && <span className="sidebar-hover-tooltip">Kalkulator pH</span>}
                </a>
              </li>

              {/* 4. Kuis */}
              <li>
                <a
                  href="#kuis"
                  data-tour="tour-kuis"
                  className={`sidebar-nav-item ${activePage === 'kuis' ? 'active' : ''}`}
                  onClick={(e) => handleLinkClick('kuis', e)}
                  title="Kuis Pemahaman Mandiri"
                >
                  <span className="nav-item-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                      <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                      <path d="M9 14l2 2 4-4"></path>
                    </svg>
                  </span>
                  {!isCollapsed && <span className="nav-item-title">Kuis</span>}
                  {isCollapsed && <span className="sidebar-hover-tooltip">Kuis</span>}
                </a>
              </li>

              {/* 5. Panel Guru (Hanya tampil untuk akun guru resmi) */}
              {userIsTeacher && (
                <li>
                  <a
                    href="#panel-guru"
                    data-tour="tour-panel-guru"
                    className={`sidebar-nav-item ${activePage === 'panel-guru' ? 'active' : ''}`}
                    onClick={(e) => handleLinkClick('panel-guru', e)}
                    title="Panel Guru Kimia"
                  >
                    <span className="nav-item-icon" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="20" x2="18" y2="10"></line>
                        <line x1="12" y1="20" x2="12" y2="4"></line>
                        <line x1="6" y1="20" x2="6" y2="14"></line>
                      </svg>
                    </span>
                    {!isCollapsed && <span className="nav-item-title">Panel Guru</span>}
                    {isCollapsed && <span className="sidebar-hover-tooltip">Panel Guru</span>}
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Kelompok Menu Pengaturan & Bantuan */}
          <div className="sidebar-nav-group">
            {!isCollapsed && <span className="nav-group-label">Pengaturan &amp; Bantuan</span>}
            <ul className="sidebar-nav-list" role="list">
              {/* 6. Pengaturan (Halaman Pengaturan yang benar) */}
              <li>
                <a
                  href="#pengaturan"
                  className={`sidebar-nav-item ${activePage === 'pengaturan' ? 'active' : ''}`}
                  onClick={(e) => handleLinkClick('pengaturan', e)}
                  title="Pengaturan Aplikasi"
                >
                  <span className="nav-item-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="3"></circle>
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                    </svg>
                  </span>
                  {!isCollapsed && <span className="nav-item-title">Pengaturan</span>}
                  {isCollapsed && <span className="sidebar-hover-tooltip">Pengaturan</span>}
                </a>
              </li>

              {/* 7. Bantuan (Halaman Panduan Belajar & FAQ) */}
              <li>
                <a
                  href="#bantuan"
                  className={`sidebar-nav-item ${activePage === 'bantuan' ? 'active' : ''}`}
                  onClick={(e) => handleLinkClick('bantuan', e)}
                  title="Pusat Bantuan & Panduan"
                >
                  <span className="nav-item-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                      <line x1="12" y1="17" x2="12.01" y2="17"></line>
                    </svg>
                  </span>
                  {!isCollapsed && <span className="nav-item-title">Bantuan</span>}
                  {isCollapsed && <span className="sidebar-hover-tooltip">Bantuan</span>}
                </a>
              </li>

              {/* 8. Petunjuk Penggunaan Website (Panduan Interaktif) */}
              <li>
                <button
                  type="button"
                  data-tour="tour-petunjuk"
                  className="sidebar-nav-item btn-sidebar-onboarding"
                  onClick={(e) => handleLinkClick('onboarding', e)}
                  title="Petunjuk Penggunaan Website (Panduan Interaktif)"
                  style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
                >
                  <span className="nav-item-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z" />
                      <line x1="10" y1="22" x2="14" y2="22" />
                    </svg>
                  </span>
                  {!isCollapsed && <span className="nav-item-title">Petunjuk Website</span>}
                  {isCollapsed && <span className="sidebar-hover-tooltip">Petunjuk Website</span>}
                </button>
              </li>
            </ul>
          </div>

          {/* Widget Kartu Petunjuk Penggunaan (Sesuai Desain Acuan) */}
          {!isCollapsed && (
            <div className="sidebar-guide-widget" data-tour="tour-guide-widget">
              <div className="guide-widget-header">
                <span className="guide-widget-icon" aria-hidden="true">💡</span>
                <div className="guide-widget-text">
                  <strong className="guide-widget-title">Petunjuk Penggunaan</strong>
                  <span className="guide-widget-sub">Panduan langkah</span>
                </div>
              </div>
              <p className="guide-widget-desc">
                Pelajari alur fitur TitraLab dari Modul PhET hingga Kuis Mandiri.
              </p>
              <button
                type="button"
                className="btn-guide-start-tour"
                onClick={() => {
                  if (onOpenOnboarding) onOpenOnboarding();
                }}
              >
                🚀 Mulai Tur Panduan
              </button>
            </div>
          )}
        </div>

        {/* ================================================================
            4. BAGIAN PALING BAWAH: PROFIL PENGGUNA & TOMBOL TITIK 3
               (Persis seperti contoh di bagian bawah sidebar pada gambar)
            ================================================================ */}
        {currentUser && (
          <div className="sidebar-footer-user" ref={userMenuRef}>
            {/* Popover Menu Popup ke Atas Saat Profil Ditekan */}
            {isUserMenuOpen && (
              <div className="sidebar-user-popup" role="menu">
                <div className="popup-user-summary">
                  {!avatarError && currentUser.photoURL ? (
                    <img 
                      src={currentUser.photoURL} 
                      alt="" 
                      className="popup-avatar-circle" 
                      onError={() => setAvatarError(true)} 
                    />
                  ) : (
                    <span className="popup-avatar-circle" aria-hidden="true">
                      {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'S'}
                    </span>
                  )}
                  <div className="popup-user-text">
                    <strong className="popup-name">{currentUser.name}</strong>
                    <span className="popup-email">{currentUser.email}</span>
                    <span className="popup-badge">
                      {userIsTeacher ? 'Guru Kimia SMA Kelas XI' : 'Siswa SMA Kelas XI'}
                    </span>
                  </div>
                </div>

                <div className="popup-divider"></div>

                <button
                  type="button"
                  className="popup-menu-item"
                  role="menuitem"
                  onClick={(e) => handleLinkClick('profile', e)}
                >
                  <span className="popup-item-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <div className="popup-item-meta">
                    <strong>User Profile</strong>
                    <small>Identitas, akun &amp; progres</small>
                  </div>
                  <span className="popup-item-arrow" aria-hidden="true">→</span>
                </button>

                <button
                  type="button"
                  className="popup-menu-item"
                  role="menuitem"
                  onClick={(e) => handleLinkClick('pengaturan', e)}
                >
                  <span className="popup-item-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="3"></circle>
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                    </svg>
                  </span>
                  <div className="popup-item-meta">
                    <strong>Pengaturan</strong>
                    <small>Tema &amp; reset progres</small>
                  </div>
                  <span className="popup-item-arrow" aria-hidden="true">→</span>
                </button>

                <button
                  type="button"
                  className="popup-menu-item"
                  role="menuitem"
                  onClick={(e) => handleLinkClick('onboarding', e)}
                >
                  <span className="popup-item-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z" />
                      <line x1="10" y1="22" x2="14" y2="22" />
                    </svg>
                  </span>
                  <div className="popup-item-meta">
                    <strong>Petunjuk Website</strong>
                    <small>Tur panduan fitur TitraLab</small>
                  </div>
                  <span className="popup-item-arrow" aria-hidden="true">→</span>
                </button>

                {/* Panel Guru hanya muncul di popup jika akun guru resmi terautentikasi */}
                {userIsTeacher && (
                  <button
                    type="button"
                    className="popup-menu-item"
                    role="menuitem"
                    onClick={(e) => handleLinkClick('panel-guru', e)}
                  >
                    <span className="popup-item-icon icon-guru" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                      </svg>
                    </span>
                    <div className="popup-item-meta">
                      <strong>Panel Guru</strong>
                      <small>Monitoring kelas &amp; LKPD</small>
                    </div>
                    <span className="popup-item-arrow" aria-hidden="true">→</span>
                  </button>
                )}

                <div className="popup-divider"></div>

                <button
                  type="button"
                  className="popup-menu-item item-logout"
                  role="menuitem"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    if (onLogout) onLogout();
                  }}
                >
                  <span className="popup-item-icon icon-logout" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                  </span>
                  <div className="popup-item-meta">
                    <strong className="text-danger">Logout</strong>
                    <small>Keluar dari sesi akun</small>
                  </div>
                </button>
              </div>
            )}

            {/* Tombol Kartu User Profile di Paling Bawah (Sesuai Desain Acuan) */}
            <button
              type="button"
              className={`sidebar-user-card-btn ${isUserMenuOpen ? 'menu-open' : ''} ${isCollapsed ? 'collapsed-card' : ''}`}
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              aria-expanded={isUserMenuOpen}
              aria-haspopup="true"
              aria-label="Control and customize: Buka menu profil pengguna"
              title={`${currentUser.name} (${currentUser.email}) - Klik untuk opsi profil`}
            >
              {!avatarError && currentUser.photoURL ? (
                <img 
                  src={currentUser.photoURL} 
                  alt="" 
                  className="sidebar-user-avatar" 
                  onError={() => setAvatarError(true)} 
                />
              ) : (
                <span className="sidebar-user-avatar" aria-hidden="true">
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'S'}
                </span>
              )}

              {!isCollapsed && (
                <>
                  <div className="sidebar-user-info">
                    <div className="sidebar-name-row">
                      <strong className="sidebar-user-name" title={currentUser.name}>
                        {currentUser.name}
                      </strong>
                      <span className={`sidebar-role-tag ${userIsTeacher ? 'tag-guru' : 'tag-siswa'}`}>
                        {userIsTeacher ? 'Guru' : 'Siswa'}
                      </span>
                    </div>
                    <span className="sidebar-user-email" title={currentUser.email}>
                      {currentUser.email}
                    </span>
                  </div>

                  {/* Ikon Tombol Titik Tiga (Control and Customize) */}
                  <span className="sidebar-three-dots" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="5" r="2.2" />
                      <circle cx="12" cy="12" r="2.2" />
                      <circle cx="12" cy="19" r="2.2" />
                    </svg>
                  </span>
                </>
              )}

              {isCollapsed && (
                <span className="sidebar-hover-tooltip">
                  {currentUser.name} ({userIsTeacher ? 'Guru' : 'Siswa'})
                </span>
              )}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

