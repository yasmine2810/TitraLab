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
import KuisModul from './pages/KuisModul';
import Kalkulator from './pages/Kalkulator';
import Kuis from './pages/Kuis';
import UserProfile from './pages/UserProfile';
import TeacherPanel from './pages/TeacherPanel';
import Pengaturan from './pages/Pengaturan';
import Bantuan from './pages/Bantuan';
import DashboardHeader from './components/DashboardHeader';
import OnboardingModal from './components/OnboardingModal';
import { 
  auth, 
  getOnboardingStatus, 
  setOnboardingCompleted,
  getSequentialProgressFromFirestore,
  saveSequentialProgressToFirestore 
} from './firebase';
import { 
  getOrCreateAnonStudentId, 
  getCompletedModules, 
  hapusSemuaProgres,
  getSequentialProgress,
  saveLocalSequentialProgress,
  canAccessStage,
  getLastActiveStage,
  DEFAULT_SEQUENTIAL_PROGRESS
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
 * 2. Navigasi Antar Halaman dengan Sidebar Kiri Modern
 * 3. Alur Pembelajaran Bertahap (Sequential Learning): Materi -> Simulasi -> Kuis
 * 4. Perlindungan Akses Modul Berurutan & Panel Guru
 */
export default function App() {
  const [theme, setTheme] = useState('dark');
  const [currentUser, setCurrentUser] = useState(null);
  const currentUserRef = useRef(currentUser);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [currentPage, setCurrentPage] = useState('beranda');
  const [completedModules, setCompletedModules] = useState([]);
  const [sequentialProgress, setSequentialProgress] = useState(DEFAULT_SEQUENTIAL_PROGRESS);
  const sequentialProgressRef = useRef(sequentialProgress);
  const [stageToast, setStageToast] = useState(null);
  const toastTimerRef = useRef(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Selalu perbarui ref ketika state berubah agar listener hashchange tidak mengalami stale closure
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  useEffect(() => {
    sequentialProgressRef.current = sequentialProgress;
  }, [sequentialProgress]);

  // Tampilkan notifikasi pemblokiran tahapan terkunci
  const setStageNotification = (message) => {
    if (!message) return;
    setStageToast(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setStageToast(null);
    }, 6000);
  };

  // Helper pemetaan pageId ke stage dan moduleId
  const getStageInfoFromPageId = (pageId) => {
    if (pageId === 'modul-1') return { moduleId: 1, stage: 'materi' };
    if (pageId === 'virtual-lab-1') return { moduleId: 1, stage: 'simulasi' };
    if (pageId === 'kuis-modul-1') return { moduleId: 1, stage: 'kuis' };
    if (pageId === 'modul-2') return { moduleId: 2, stage: 'materi' };
    if (pageId === 'virtual-lab-2') return { moduleId: 2, stage: 'simulasi' };
    if (pageId === 'kuis-modul-2') return { moduleId: 2, stage: 'kuis' };
    if (pageId === 'modul-3') return { moduleId: 3, stage: 'materi' };
    if (pageId === 'virtual-lab-3') return { moduleId: 3, stage: 'simulasi' };
    if (pageId === 'kuis-modul-3') return { moduleId: 3, stage: 'kuis' };
    return null;
  };

  // Fungsi penentu halaman dari hash URL dengan perlindungan otorisasi
  const getPageFromHash = (user = null, showNotice = true) => {
    const activeUser = user || currentUserRef.current || currentUser || auth?.currentUser || getCurrentSession();
    const hash = window.location.hash.toLowerCase();
    let rawPage = 'beranda';

    if (hash === '#virtual-lab-1' || hash === '#virtual-lab-01' || hash === '#lab-1' || hash === '#lab-modul-1') rawPage = 'virtual-lab-1';
    else if (hash === '#kuis-modul-1' || hash === '#kuis-modul-01' || hash === '#kuis-1') rawPage = 'kuis-modul-1';
    else if (hash === '#modul-1' || hash === '#modul1' || hash === '#modul-01') rawPage = 'modul-1';
    else if (hash === '#virtual-lab-2' || hash === '#virtual-lab-02' || hash === '#lab-2' || hash === '#lab-modul-2') rawPage = 'virtual-lab-2';
    else if (hash === '#kuis-modul-2' || hash === '#kuis-modul-02' || hash === '#kuis-2') rawPage = 'kuis-modul-2';
    else if (hash === '#modul-2' || hash === '#modul2' || hash === '#modul-02') rawPage = 'modul-2';
    else if (hash === '#virtual-lab-3' || hash === '#virtual-lab-03' || hash === '#lab-3' || hash === '#lab-modul-3') rawPage = 'virtual-lab-3';
    else if (hash === '#kuis-modul-3' || hash === '#kuis-modul-03' || hash === '#kuis-3') rawPage = 'kuis-modul-3';
    else if (hash === '#modul-3' || hash === '#modul3' || hash === '#modul-03') rawPage = 'modul-3';
    else if (hash === '#modul') rawPage = 'modul';
    else if (hash === '#kalkulator' || hash === '#kalkulator-ph') rawPage = 'kalkulator';
    else if (hash === '#kuis') rawPage = 'kuis';
    else if (hash === '#profile' || hash === '#user-profile') rawPage = 'profile';
    else if (hash === '#pengaturan' || hash === '#settings') rawPage = 'pengaturan';
    else if (hash === '#bantuan' || hash === '#help') rawPage = 'bantuan';
    else if (hash === '#panel-guru' || hash === '#guru') {
      if (isTeacher(activeUser)) {
        return 'panel-guru';
      }
      return 'beranda';
    }

    // Perlindungan Otorisasi Pembelajaran Bertahap (Sequential Route Guard)
    const stageInfo = getStageInfoFromPageId(rawPage);
    if (stageInfo) {
      const userTeacher = isTeacher(activeUser);
      const currentProgress = sequentialProgressRef.current || sequentialProgress;
      const check = canAccessStage(currentProgress, stageInfo.moduleId, stageInfo.stage, userTeacher);
      if (!check.allowed) {
        if (showNotice) {
          setStageNotification(check.message);
        }
        return check.redirectPage || `modul-${stageInfo.moduleId}`;
      }
    }

    return rawPage;
  };

  // 1. Terapkan tema aktif
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // 2. Inisialisasi sesi login Firebase/lokal, progres modul, dan listener navigasi hash
  useEffect(() => {
    const unsubscribeAuth = subscribeToAuthChanges((user) => {
      currentUserRef.current = user;
      setCurrentUser(user);
      setIsAuthChecking(false);

      if (user) {
        const userId = user.uid || user.email;
        // 1. Muat dari cache lokal instan
        const localSeq = getSequentialProgress(userId);
        setSequentialProgress(localSeq);
        sequentialProgressRef.current = localSeq;
        setCompletedModules(localSeq.completedModules || []);

        // 2. Sinkronkan dari Cloud Firestore di latar belakang
        getSequentialProgressFromFirestore(userId).then((remoteSeq) => {
          if (remoteSeq) {
            setSequentialProgress(remoteSeq);
            sequentialProgressRef.current = remoteSeq;
            setCompletedModules(remoteSeq.completedModules || []);
          }
        });
      } else {
        setSequentialProgress(DEFAULT_SEQUENTIAL_PROGRESS);
        sequentialProgressRef.current = DEFAULT_SEQUENTIAL_PROGRESS;
        setCompletedModules([]);
      }

      // Sinkronkan halaman dengan hash URL saat status autentikasi berhasil diverifikasi
      const targetPage = getPageFromHash(user, false);
      setCurrentPage(targetPage);

      const currentHash = window.location.hash.toLowerCase();
      if ((currentHash === '#panel-guru' || currentHash === '#guru') && !isTeacher(user)) {
        window.location.hash = '#beranda';
        setCurrentPage('beranda');
      }
    });

    getOrCreateAnonStudentId();

    const handleHashChange = () => {
      const activeUser = currentUserRef.current || auth?.currentUser || getCurrentSession();
      const page = getPageFromHash(activeUser, true);
      setCurrentPage(page);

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
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const navigate = (pageId) => {
    const activeUser = currentUserRef.current || currentUser || auth?.currentUser || getCurrentSession();
    const userTeacher = isTeacher(activeUser);

    // Validasi hak akses sebelum navigasi ke Panel Guru
    if ((pageId === 'panel-guru' || pageId === 'guru') && !userTeacher) {
      setCurrentPage('beranda');
      window.location.hash = '#beranda';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Validasi otorisasi alur pembelajaran bertahap di dalam modul
    const stageInfo = getStageInfoFromPageId(pageId);
    if (stageInfo) {
      const currentProgress = sequentialProgressRef.current || sequentialProgress;
      const check = canAccessStage(currentProgress, stageInfo.moduleId, stageInfo.stage, userTeacher);
      if (!check.allowed) {
        setStageNotification(check.message);
        const fallback = check.redirectPage || `modul-${stageInfo.moduleId}`;
        setCurrentPage(fallback);
        window.location.hash = `#${fallback}`;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Catat tahapan terakhir aktif siswa untuk resume saat kembali login
      const userId = activeUser?.uid || activeUser?.email;
      if (userId) {
        setSequentialProgress((prev) => {
          const updated = {
            ...prev,
            lastActiveStage: pageId,
            lastActiveModule: stageInfo.moduleId,
            updatedAt: new Date().toISOString()
          };
          sequentialProgressRef.current = updated;
          saveLocalSequentialProgress(userId, updated);
          return updated;
        });
      }
    }

    setCurrentPage(pageId);
    window.location.hash = `#${pageId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handler penyelesaian tahapan dalam modul (Sequential Progress Updator)
  const handleCompleteStage = (moduleId, stage) => {
    const activeUser = currentUserRef.current || currentUser;
    const userId = activeUser?.uid || activeUser?.email || 'user';
    const modNum = Number(moduleId);

    setSequentialProgress((prev) => {
      const prevStages = prev?.stages || DEFAULT_SEQUENTIAL_PROGRESS.stages;
      const updatedStages = {
        ...prevStages,
        [modNum]: {
          ...(prevStages[modNum] || {}),
          [stage]: true
        }
      };

      const updatedCompleted = Array.isArray(prev?.completedModules) ? [...prev.completedModules] : [];
      if (stage === 'kuis' && !updatedCompleted.includes(modNum)) {
        updatedCompleted.push(modNum);
      }

      const updatedProgress = {
        ...prev,
        stages: updatedStages,
        completedModules: updatedCompleted,
        lastActiveStage: getLastActiveStage({ ...prev, stages: updatedStages, completedModules: updatedCompleted }, modNum),
        lastActiveModule: modNum,
        updatedAt: new Date().toISOString()
      };

      sequentialProgressRef.current = updatedProgress;

      // Simpan di cache lokal instan & dokumen Cloud Firestore
      saveLocalSequentialProgress(userId, updatedProgress);
      if (activeUser && activeUser.uid) {
        saveSequentialProgressToFirestore(userId, updatedProgress, activeUser.email || '');
      }

      return updatedProgress;
    });

    if (stage === 'kuis') {
      setCompletedModules((prev) => {
        if (!prev.includes(modNum)) {
          return [...prev, modNum];
        }
        return prev;
      });
    }
  };

  // Handler saat login / register / guest berhasil
  const handleLoginSuccess = (user) => {
    // 1. Bersihkan state pengguna sebelumnya agar tidak ada ghost state
    setSequentialProgress(DEFAULT_SEQUENTIAL_PROGRESS);
    sequentialProgressRef.current = DEFAULT_SEQUENTIAL_PROGRESS;
    setCompletedModules([]);
    currentUserRef.current = user;
    setCurrentUser(user);

    if (user) {
      const userId = user.uid || user.email;
      const localSeq = getSequentialProgress(userId);
      setSequentialProgress(localSeq);
      sequentialProgressRef.current = localSeq;
      setCompletedModules(localSeq.completedModules || []);
      getSequentialProgressFromFirestore(userId).then((remoteSeq) => {
        if (remoteSeq) {
          setSequentialProgress(remoteSeq);
          sequentialProgressRef.current = remoteSeq;
          setCompletedModules(remoteSeq.completedModules || []);
        }
      });
    }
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
      // Bersihkan seluruh state pengerjaan dan progres dari memori aktif
      setSequentialProgress(DEFAULT_SEQUENTIAL_PROGRESS);
      sequentialProgressRef.current = DEFAULT_SEQUENTIAL_PROGRESS;
      setCompletedModules([]);
      setCurrentPage('beranda');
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
      const activeUser = currentUserRef.current;
      const userId = activeUser?.uid || activeUser?.email || 'guest';
      saveLocalSequentialProgress(userId, DEFAULT_SEQUENTIAL_PROGRESS);
      setSequentialProgress(DEFAULT_SEQUENTIAL_PROGRESS);
      sequentialProgressRef.current = DEFAULT_SEQUENTIAL_PROGRESS;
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
              sequentialProgress={sequentialProgress}
              currentUser={currentUser}
            />
          )}

          {currentPage === 'modul-1' && (
            <Modul01 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
              currentUser={currentUser}
              sequentialProgress={sequentialProgress}
              onCompleteStage={handleCompleteStage}
            />
          )}

          {currentPage === 'virtual-lab-1' && (
            <VirtualLab01 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
              currentUser={currentUser}
              sequentialProgress={sequentialProgress}
              onCompleteStage={handleCompleteStage}
            />
          )}

          {currentPage === 'kuis-modul-1' && (
            <KuisModul 
              moduleId={1} 
              onNavigate={navigate} 
              currentUser={currentUser} 
              onCompleteStage={handleCompleteStage} 
            />
          )}

          {currentPage === 'modul-2' && (
            <Modul02 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
              currentUser={currentUser}
              sequentialProgress={sequentialProgress}
              onCompleteStage={handleCompleteStage}
            />
          )}

          {currentPage === 'virtual-lab-2' && (
            <VirtualLab02 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
              currentUser={currentUser}
              sequentialProgress={sequentialProgress}
              onCompleteStage={handleCompleteStage}
            />
          )}

          {currentPage === 'kuis-modul-2' && (
            <KuisModul 
              moduleId={2} 
              onNavigate={navigate} 
              currentUser={currentUser} 
              onCompleteStage={handleCompleteStage} 
            />
          )}

          {currentPage === 'modul-3' && (
            <Modul03 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
              currentUser={currentUser}
              sequentialProgress={sequentialProgress}
              onCompleteStage={handleCompleteStage}
            />
          )}

          {currentPage === 'virtual-lab-3' && (
            <VirtualLab03 
              onNavigate={navigate}
              completedModules={completedModules}
              onModuleCompleted={(updated) => setCompletedModules(updated)}
              currentUser={currentUser}
              sequentialProgress={sequentialProgress}
              onCompleteStage={handleCompleteStage}
            />
          )}

          {currentPage === 'kuis-modul-3' && (
            <KuisModul 
              moduleId={3} 
              onNavigate={navigate} 
              currentUser={currentUser} 
              onCompleteStage={handleCompleteStage} 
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

      {/* 5. Floating Toast Penguncian Tahapan Bertahap (Sequential) */}
      {stageToast && (
        <div 
          className="stage-toast-notification"
          role="alert"
          aria-live="assertive"
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '24px',
            maxWidth: '460px',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            padding: '14px 18px',
            borderRadius: '12px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.4)',
            border: '1px solid rgba(239, 68, 68, 0.5)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            zIndex: 99999,
            fontFamily: 'inherit'
          }}
        >
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'rgba(239, 68, 68, 0.2)',
            color: '#ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            flexShrink: 0
          }}>
            🔒
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: '11px',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: '#f87171',
              fontWeight: '700',
              marginBottom: '3px'
            }}>
              Tahapan Terkunci • Penguncian Berantai (Sequential)
            </div>
            <div style={{
              fontSize: '13px',
              lineHeight: '1.45',
              color: '#f1f5f9',
              fontWeight: '500'
            }}>
              {stageToast}
            </div>
          </div>
          <button
            onClick={() => setStageToast(null)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              fontSize: '20px',
              lineHeight: 1,
              padding: '2px 4px',
              marginLeft: '4px'
            }}
            aria-label="Tutup pemberitahuan"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
