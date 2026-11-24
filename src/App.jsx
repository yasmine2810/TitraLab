import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import LoginPage from './pages/LoginPage';
import Beranda from './pages/Beranda';
import Modul from './pages/Modul';
import Modul01 from './pages/Modul01';
import VirtualLab01 from './pages/VirtualLab01';
import Kalkulator from './pages/Kalkulator';
import Kuis from './pages/Kuis';
import UserProfile from './pages/UserProfile';
import TeacherPanel from './pages/TeacherPanel';
import Pengaturan from './pages/Pengaturan';
import Bantuan from './pages/Bantuan';
import DashboardHeader from './components/DashboardHeader';
import { 
  getOrCreateAnonStudentId, 
  getCompletedModules, 
  hapusSemuaProgres 
} from './utils/storage';
import { 
  getCurrentSession, 
  logoutUser,
  subscribeToAuthChanges,
  isTeacher 
} from './utils/auth';
import './App.css';

/**
 * Komponen Utama App
 * Menangani:
 * 1. Gerbang Autentikasi Awal (LoginPage: Login, Register, Lupa Sandi, Remember Sandi)
 * 2. Navigasi Antar Halaman dengan Sidebar Kiri Modern (Sesuai Desain Acuan Dark Mode Sidebar)
 * 3. Sinkronisasi URL Hash & Penyimpanan Progres Pembelajaran
 * 4. Perlindungan Akses Panel Guru (Hanya untuk akun azmia.almas.2403316@students.um.ac.id)
 */
export default function App() {
  const [theme, setTheme] = useState('dark');
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [currentPage, setCurrentPage] = useState('beranda');
  const [completedModules, setCompletedModules] = useState([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Fungsi penentu halaman dari hash URL dengan perlindungan otorisasi
  const getPageFromHash = (user = currentUser) => {
    const hash = window.location.hash.toLowerCase();
    if (hash === '#virtual-lab-1' || hash === '#virtual-lab-01' || hash === '#lab-1' || hash === '#lab-modul-1') return 'virtual-lab-1';
    if (hash === '#modul-1' || hash === '#modul1' || hash === '#modul-01') return 'modul-1';
    if (hash === '#modul') return 'modul';
    if (hash === '#kalkulator' || hash === '#kalkulator-ph') return 'kalkulator';
    if (hash === '#kuis') return 'kuis';
    if (hash === '#profile' || hash === '#user-profile') return 'profile';
    if (hash === '#pengaturan' || hash === '#settings') return 'pengaturan';
    if (hash === '#bantuan' || hash === '#help') return 'bantuan';
    if (hash === '#panel-guru' || hash === '#guru') {
      // Pembatasan akses: Hanya akun Guru Resmi yang dapat membuka Panel Guru
      if (isTeacher(user)) {
        return 'panel-guru';
      }
      return 'beranda';
    }
    return 'beranda';
  };

  // 1. Terapkan tema aktif
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // 2. Inisialisasi sesi login Firebase/lokal, progres modul, dan listener navigasi hash
  useEffect(() => {
    // Berlangganan status login real-time dari Firebase
    const unsubscribeAuth = subscribeToAuthChanges((user) => {
      setCurrentUser(user);
      setIsAuthChecking(false);

      // Jika user bukan guru tetapi URL hash sedang di panel guru, alihkan ke beranda
      const currentHash = window.location.hash.toLowerCase();
      if ((currentHash === '#panel-guru' || currentHash === '#guru') && !isTeacher(user)) {
        window.location.hash = '#beranda';
        setCurrentPage('beranda');
      }
    });

    getOrCreateAnonStudentId();
    setCompletedModules(getCompletedModules());
    setCurrentPage(getPageFromHash());

    const handleHashChange = () => {
      const page = getPageFromHash();
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      if (typeof unsubscribeAuth === 'function') {
        unsubscribeAuth();
      }
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const navigate = (pageId) => {
    setCurrentPage(pageId);
    window.location.hash = `#${pageId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handler saat login / register / guest berhasil
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setCurrentPage('beranda');
    window.location.hash = '#beranda';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handler saat user keluar (logout)
  const handleLogout = async () => {
    const yakin = window.confirm('Apakah Anda yakin ingin keluar dari akun?');
    if (yakin) {
      await logoutUser();
      setCurrentUser(null);
      window.location.hash = '#login';
    }
  };

  const handleHapusProgres = () => {
    const yakin = window.confirm(
      'Apakah Anda yakin ingin menghapus seluruh progres belajar dan riwayat kuis dari peramban ini?\nData akan direset bersih.'
    );
    if (yakin) {
      hapusSemuaProgres();
      getOrCreateAnonStudentId();
      setCompletedModules([]);
      alert('Seluruh progres belajar telah berhasil dibersihkan.');
    }
  };

  // Tampilkan blank / loading halus saat memeriksa sesi
  if (isAuthChecking) {
    return null;
  }

  // JIKA BELUM LOGIN: Tampilkan Gerbang Halaman Login (Sesuai Desain Gambar Referensi)
  if (!currentUser) {
    return (
      <LoginPage 
        onLoginSuccess={handleLoginSuccess} 
      />
    );
  }

  // JIKA SUDAH LOGIN: Tampilkan Seluruh Media Pembelajaran TitraLab PhET
  return (
    <div className={`app-shell-layout ${isSidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
      {/* 1. Sidebar Navigasi Kiri (Dark Mode Sidebar Sesuai Gambar Referensi) */}
      <Sidebar 
        theme={theme} 
        toggleTheme={toggleTheme} 
        activePage={currentPage}
        onNavigate={navigate}
        onHapusProgres={handleHapusProgres}
        currentUser={currentUser}
        onLogout={handleLogout}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
      />

      {/* 2. Area Konten Utama Aplikasi (Di Sebelah Kanan Sidebar) */}
      <div className="app-main-viewport">
        {/* Top Header / Navigation Bar Modern TitraLab PhET (Sesuai Desain Acuan) */}
        <DashboardHeader 
          currentUser={currentUser}
          onNavigate={navigate}
          onLogout={handleLogout}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed(prev => !prev)}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          theme={theme}
          toggleTheme={toggleTheme}
        />

        {/* Kontainer Konten Halaman Aktif */}
        <main id="konten-utama" tabIndex="-1" className="main-content-flow">
          {currentPage === 'beranda' && (
            <Beranda onNavigate={navigate} currentUser={currentUser} />
          )}

          {currentPage === 'modul' && (
            <Modul 
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
              onNavigate={navigate}
            />
          )}

          {currentPage === 'modul-1' && (
            <Modul01 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
            />
          )}

          {currentPage === 'virtual-lab-1' && (
            <VirtualLab01 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
            />
          )}

          {currentPage === 'kalkulator' && (
            <Kalkulator onNavigate={navigate} />
          )}

          {currentPage === 'kuis' && (
            <Kuis onNavigate={navigate} currentUser={currentUser} />
          )}

          {currentPage === 'profile' && (
            <UserProfile 
              currentUser={currentUser}
              onNavigate={navigate}
              onLogout={handleLogout}
              onHapusProgres={handleHapusProgres}
              onUpdateUser={(updatedUser) => setCurrentUser(updatedUser)}
            />
          )}

          {currentPage === 'pengaturan' && (
            <Pengaturan 
              theme={theme}
              toggleTheme={toggleTheme}
              setTheme={setTheme}
              completedModules={completedModules}
              onHapusProgres={handleHapusProgres}
              currentUser={currentUser}
              onNavigate={navigate}
            />
          )}

          {currentPage === 'bantuan' && (
            <Bantuan onNavigate={navigate} />
          )}

          {currentPage === 'panel-guru' && (
            <TeacherPanel onNavigate={navigate} currentUser={currentUser} />
          )}
        </main>

        {/* 3. Footer Terpadu dengan Atribusi Resmi PhET */}
        <Footer 
          onNavigate={navigate}
          onHapusProgres={handleHapusProgres}
        />
      </div>
    </div>
  );
}
