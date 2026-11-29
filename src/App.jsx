import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import LoginPage from './pages/LoginPage';
import Beranda from './pages/Beranda';
import Modul from './pages/Modul';
import Modul01 from './pages/Modul01';
import Modul02 from './pages/Modul02';
import Modul03 from './pages/Modul03';
import VirtualLab01 from './pages/VirtualLab01';
import VirtualLab02 from './pages/VirtualLab02';
import VirtualLab03 from './pages/VirtualLab03';
import Kalkulator from './pages/Kalkulator';
import Kuis from './pages/Kuis';
import UserProfile from './pages/UserProfile';
import TeacherPanel from './pages/TeacherPanel';
import Pengaturan from './pages/Pengaturan';
import Bantuan from './pages/Bantuan';
import DashboardHeader from './components/DashboardHeader';
import OnboardingModal from './components/OnboardingModal';
import { auth, getOnboardingStatus, setOnboardingCompleted } from './firebase';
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
  const currentUserRef = useRef(currentUser);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [currentPage, setCurrentPage] = useState('beranda');
  const [completedModules, setCompletedModules] = useState([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Selalu perbarui ref ketika state currentUser berubah agar listener event hashchange tidak mengalami stale closure
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  // Fungsi penentu halaman dari hash URL dengan perlindungan otorisasi
  const getPageFromHash = (user = null) => {
    // Ambil user paling mutakhir (parameter user, ref terkini, state, auth Firebase langsung, atau sesi lokal)
    const activeUser = user || currentUserRef.current || currentUser || auth?.currentUser || getCurrentSession();
    const hash = window.location.hash.toLowerCase();
    if (hash === '#virtual-lab-1' || hash === '#virtual-lab-01' || hash === '#lab-1' || hash === '#lab-modul-1') return 'virtual-lab-1';
    if (hash === '#modul-1' || hash === '#modul1' || hash === '#modul-01') return 'modul-1';
    if (hash === '#virtual-lab-2' || hash === '#virtual-lab-02' || hash === '#lab-2' || hash === '#lab-modul-2') return 'virtual-lab-2';
    if (hash === '#modul-2' || hash === '#modul2' || hash === '#modul-02') return 'modul-2';
    if (hash === '#virtual-lab-3' || hash === '#virtual-lab-03' || hash === '#lab-3' || hash === '#lab-modul-3') return 'virtual-lab-3';
    if (hash === '#modul-3' || hash === '#modul3' || hash === '#modul-03') return 'modul-3';
    if (hash === '#modul') return 'modul';
    if (hash === '#kalkulator' || hash === '#kalkulator-ph') return 'kalkulator';
    if (hash === '#kuis') return 'kuis';
    if (hash === '#profile' || hash === '#user-profile') return 'profile';
    if (hash === '#pengaturan' || hash === '#settings') return 'pengaturan';
    if (hash === '#bantuan' || hash === '#help') return 'bantuan';
    if (hash === '#panel-guru' || hash === '#guru') {
      // Pembatasan akses: Hanya akun Guru Resmi yang dapat membuka Panel Guru
      if (isTeacher(activeUser)) {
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
      currentUserRef.current = user;
      setCurrentUser(user);
      setIsAuthChecking(false);

      // Sinkronkan halaman dengan hash URL saat status autentikasi berhasil diverifikasi
      const targetPage = getPageFromHash(user);
      setCurrentPage(targetPage);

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
      const activeUser = currentUserRef.current || auth?.currentUser || getCurrentSession();
      const page = getPageFromHash(activeUser);
      setCurrentPage(page);

      // Pengamanan URL: jika mencoba masuk panel guru tanpa akun guru, kembalikan hash ke beranda
      const currentHash = window.location.hash.toLowerCase();
      if ((currentHash === '#panel-guru' || currentHash === '#guru') && !isTeacher(activeUser)) {
        window.location.hash = '#beranda';
      }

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
    const activeUser = currentUserRef.current || currentUser || auth?.currentUser || getCurrentSession();
    
    // Validasi hak akses sebelum navigasi ke Panel Guru
    if ((pageId === 'panel-guru' || pageId === 'guru') && !isTeacher(activeUser)) {
      setCurrentPage('beranda');
      window.location.hash = '#beranda';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setCurrentPage(pageId);
    window.location.hash = `#${pageId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handler saat login / register / guest berhasil
  const handleLoginSuccess = (user) => {
    currentUserRef.current = user;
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
      currentUserRef.current = null;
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

  // Periksa status onboarding otomatis saat pengguna berhasil login
  useEffect(() => {
    if (!currentUser) {
      setShowOnboarding(false);
      return;
    }

    const userId = currentUser.uid || currentUser.email;
    if (!userId) return;

    let isMounted = true;
    getOnboardingStatus(userId).then((alreadyCompleted) => {
      if (isMounted && !alreadyCompleted) {
        // Pengguna baru pertama kali login: tampilkan panduan onboarding otomatis
        setShowOnboarding(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [currentUser?.uid, currentUser?.email]);

  // Tutup dan simpan status onboarding selesai/dilewati secara permanen
  const handleCloseOnboarding = async (wasCompletedOrSkipped = true) => {
    setShowOnboarding(false);
    if (wasCompletedOrSkipped && currentUser) {
      const userId = currentUser.uid || currentUser.email;
      await setOnboardingCompleted(userId, currentUser.email);
    }
  };

  // Buka panduan onboarding secara manual dari menu / tombol petunjuk website
  const handleOpenOnboarding = () => {
    setShowOnboarding(true);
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
        onOpenOnboarding={handleOpenOnboarding}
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
          onOpenOnboarding={handleOpenOnboarding}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed(prev => !prev)}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          theme={theme}
          toggleTheme={toggleTheme}
        />

        {/* Kontainer Konten Halaman Aktif */}
        <main id="konten-utama" tabIndex="-1" className="main-content-flow">
          {currentPage === 'beranda' && (
            <Beranda 
              onNavigate={navigate} 
              currentUser={currentUser} 
              onOpenOnboarding={handleOpenOnboarding}
            />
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
              currentUser={currentUser}
            />
          )}

          {currentPage === 'modul-2' && (
            <Modul02 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
            />
          )}

          {currentPage === 'virtual-lab-2' && (
            <VirtualLab02 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
              currentUser={currentUser}
            />
          )}

          {currentPage === 'modul-3' && (
            <Modul03 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
            />
          )}

          {currentPage === 'virtual-lab-3' && (
            <VirtualLab03 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
              currentUser={currentUser}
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
            <Bantuan onNavigate={navigate} onOpenOnboarding={handleOpenOnboarding} />
          )}

          {currentPage === 'panel-guru' && (
            <TeacherPanel onNavigate={navigate} currentUser={currentUser} />
          )}
        </main>

        {/* 3. Footer Terpadu dengan Atribusi Resmi PhET */}
        <Footer 
          onNavigate={navigate}
          onHapusProgres={handleHapusProgres}
          onOpenOnboarding={handleOpenOnboarding}
        />
      </div>

      {/* 4. Pop-up Modal Onboarding (Panduan Penggunaan Website) */}
      <OnboardingModal 
        isOpen={showOnboarding}
        onClose={handleCloseOnboarding}
        currentUser={currentUser}
        onNavigate={navigate}
        onExpandSidebar={() => setIsSidebarCollapsed(false)}
      />
    </div>
  );
}
