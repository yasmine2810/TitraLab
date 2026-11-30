import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile, 
  sendPasswordResetEmail, 
  signOut, 
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp 
} from 'firebase/firestore';


/**
 * Konfigurasi Email Guru Resmi TitraLab PhET
 */

// Email guru utama (dipertahankan untuk kompatibilitas kode lama)
export const TEACHER_EMAIL = 'azmia.almas.2403316@students.um.ac.id';

// Daftar seluruh akun guru yang memiliki akses Panel Guru
export const TEACHER_EMAILS = [
    'azmia.almas.2403316@students.um.ac.id',
    'hurin.aulia.2403316@students.um.ac.id',
    'yasmine.dewi.2403316@students.um.ac.id'
];

/**
 * Memeriksa apakah pengguna yang aktif adalah Guru Resmi
 */
export function isTeacher(user) {
    if (!user || !user.email) return false;

    return TEACHER_EMAILS.includes(
        user.email.toLowerCase().trim()
    );
}


/**
 * Konfigurasi Firebase Web Client untuk TitraLab PhET
 * Nilai diambil secara otomatis dari berkas `.env` (Vite Environment Variables).
 * Menggunakan awalan VITE_ agar dapat diakses di sisi peramban.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

/**
 * Memeriksa apakah konfigurasi Firebase sudah disetel dengan benar oleh pengguna di .env
 */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey.trim() !== '' &&
  !firebaseConfig.apiKey.includes('YOUR_FIREBASE') &&
  firebaseConfig.authDomain &&
  firebaseConfig.authDomain.trim() !== ''
);

// Inisialisasi Firebase App, Auth, dan Firestore
let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  try {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error) {
    console.warn('Inisialisasi Firebase gagal:', error);
  }
}

// Provider Google OAuth resmi
const googleProvider = new GoogleAuthProvider();
// Memaksa pengguna memilih akun Google setiap kali klik login Google
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

/**
 * Menyimpan hasil kuis siswa ke Firestore (Koleksi quiz_results)
 * Dijalankan otomatis saat siswa menyelesaikan kuis.
 * Memastikan nama siswa, email, dan UID tersimpan akurat sesuai Firestore Security Rules.
 */
export async function saveQuizResultToFirestore(resultData) {
  if (!db) {
    const msg = 'Koneksi database Firestore belum diinisialisasi. Periksa konfigurasi Firebase Anda.';
    console.error(msg);
    return { success: false, error: new Error(msg), message: msg };
  }

  // Verifikasi autentikasi aktif sesuai ketentuan Firestore Security Rules
  const activeUser = auth?.currentUser;
  if (!activeUser && !resultData.studentId) {
    const msg = 'Siswa wajib masuk (login) dengan akun terdaftar untuk menyimpan hasil kuis ke database Cloud Firestore.';
    return { success: false, error: new Error(msg), message: msg };
  }

  // Wajib menggunakan UID akun yang sedang login untuk studentId
  const finalStudentId = activeUser ? activeUser.uid : (resultData.studentId || '');
  // Wajib menggunakan email akun yang sedang login untuk studentEmail
  const finalStudentEmail = (activeUser?.email || resultData.studentEmail || '').trim().toLowerCase();

  // Resolusi nama lengkap siswa (jangan gunakan UID atau kode anonim sebagai nama)
  let finalStudentName = (resultData.studentName || '').trim();
  const isInvalidName = !finalStudentName || 
    finalStudentName === 'SISWA-ANONIM' || 
    finalStudentName === 'Siswa TitraLab' || 
    finalStudentName === finalStudentId || 
    finalStudentName.startsWith('Siswa-');

  if (isInvalidName) {
    if (activeUser?.displayName && activeUser.displayName.trim() !== '') {
      finalStudentName = activeUser.displayName.trim();
    } else if (finalStudentEmail) {
      const emailPrefix = finalStudentEmail.split('@')[0];
      finalStudentName = emailPrefix
        .replace(/[._-]/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    } else {
      finalStudentName = 'Siswa TitraLab';
    }
  }

  try {
    const payload = {
      studentId: finalStudentId,
      studentName: finalStudentName,
      studentEmail: finalStudentEmail,
      quizType: resultData.quizType || 'Kuis Pemahaman Asam Basa',
      skor: typeof resultData.skor === 'number' ? resultData.skor : 0,
      benar: typeof resultData.benar === 'number' ? resultData.benar : 0,
      total: typeof resultData.total === 'number' ? resultData.total : 5,
      jawabanSiswa: resultData.jawabanSiswa || {},
      rincianSoal: resultData.rincianSoal || [],
      dataPengamatan: resultData.dataPengamatan || null,
      catatanSiswa: resultData.catatanSiswa || resultData.kesimpulanUser || null,
      attemptCount: typeof resultData.attemptCount === 'number' ? resultData.attemptCount : 1,
      status: 'submitted',
      submittedAt: resultData.submittedAt || new Date().toISOString(),
      timestamp: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'quiz_results'), payload);
    return { success: true, id: docRef.id, payload };
  } catch (err) {
    console.error('Gagal menyimpan hasil kuis ke Firestore:', err);
    let userMsg = 'Terjadi kesalahan sistem saat menyimpan hasil kuis ke Firestore.';
    if (err.code === 'permission-denied') {
      userMsg = 'Akses penyimpanan ditolak oleh aturan keamanan Firestore. Pastikan Anda telah masuk dengan akun yang valid.';
    } else if (err.code === 'unavailable') {
      userMsg = 'Koneksi jaringan internet terputus. Gagal menghubungkan ke server Cloud Firestore.';
    }
    return { success: false, error: err, message: userMsg };
  }
}

/**
 * Mengambil seluruh hasil kuis dari Firestore untuk Panel Guru
 * Mendukung pembacaan dari koleksi `quiz_results` atau `hasil_kuis`
 */
export async function getQuizResultsFromFirestore() {
  if (!db) {
    throw new Error('Firestore belum aktif atau konfigurasi Firebase belum lengkap.');
  }

  try {
    // 1. Coba baca dari koleksi utama 'quiz_results'
    const q = query(collection(db, 'quiz_results'), orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      return snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
    }

    // 2. Jika kosong atau belum ada, coba baca dari 'hasil_kuis'
    try {
      const qFallback = query(collection(db, 'hasil_kuis'), orderBy('timestamp', 'desc'));
      const snapFallback = await getDocs(qFallback);
      return snapFallback.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
    } catch (eFallback) {
      return snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
    }
  } catch (err) {
    // Coba fallback tanpa orderBy jika index belum dibuat
    try {
      const snapshotSimple = await getDocs(collection(db, 'quiz_results'));
      return snapshotSimple.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
    } catch (errSimple) {
      console.error('Error fetching quiz results:', errSimple);
      throw errSimple;
    }
  }
}

/**
 * Pemetaan pesan galat Firebase ke Bahasa Indonesia yang ramah siswa SMA
 */
export function getFriendlyFirebaseErrorMessage(errorCode) {
  switch (errorCode) {
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid. Harap periksa kembali.';
    case 'auth/user-not-found':
      return 'Akun dengan email ini belum terdaftar. Silakan buat akun baru terlebih dahulu.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email atau kata sandi salah. Harap periksa kembali atau gunakan fitur lupa kata sandi.';
    case 'auth/email-already-in-use':
      return 'Alamat email ini sudah terdaftar. Silakan gunakan menu Sign In.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu pendek. Masukkan minimal 6 karakter demi keamanan akun Anda.';
    case 'auth/popup-closed-by-user':
      return 'Jendela pilihan akun Google ditutup sebelum proses selesai. Silakan coba lagi.';
    case 'auth/popup-blocked':
      return 'Jendela pop-up Google diblokir oleh peramban. Harap izinkan pop-up untuk situs ini.';
    case 'auth/operation-not-allowed':
      return 'Metode login ini belum diaktifkan di Firebase Console. Pastikan Email/Password dan Google Sign-in sudah diaktifkan di menu Authentication > Sign-in method.';
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Harap periksa jaringan internet Anda.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan masuk yang gagal. Akses dibatasi sementara demi keamanan. Coba lagi dalam beberapa menit.';
    default:
      return 'Terjadi kendala pada server autentikasi. Silakan periksa koneksi atau coba beberapa saat lagi.';
  }
}

/**
 * Memeriksa status onboarding pengguna (berdasarkan UID akun atau email)
 * Memeriksa cache lokal terlebih dahulu untuk responsivitas instan, kemudian Firestore
 */
export async function getOnboardingStatus(userId) {
  if (!userId) return false;

  // 1. Cek cache lokal per-akun untuk kecepatan instan tanpa jeda
  try {
    const cached = localStorage.getItem(`titralab_onboarding_${userId}`);
    if (cached === 'true') return true;
  } catch (e) { /* ignore */ }

  // 2. Cek database Firestore jika database aktif
  if (db) {
    try {
      const userDocRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        const data = userSnap.data();
        if (data && data.hasCompletedOnboarding) {
          try {
            localStorage.setItem(`titralab_onboarding_${userId}`, 'true');
          } catch (e) { /* ignore */ }
          return true;
        }
      }
    } catch (err) {
      console.warn('Gagal membaca status onboarding dari Firestore:', err.message);
    }
  }

  return false;
}

/**
 * Menyimpan status onboarding selesai secara permanen
 * (di localStorage per-akun dan di dokumen Firestore users/{userId})
 */
export async function setOnboardingCompleted(userId, email = '') {
  if (!userId) return;

  // 1. Simpan di localStorage permanen per akun
  try {
    localStorage.setItem(`titralab_onboarding_${userId}`, 'true');
  } catch (e) { /* ignore */ }

  // 2. Simpan di Firestore users/{userId} jika db tersedia
  if (db) {
    try {
      const userDocRef = doc(db, 'users', userId);
      await setDoc(userDocRef, {
        hasCompletedOnboarding: true,
        onboardingCompletedAt: serverTimestamp(),
        email: email || ''
      }, { merge: true });
    } catch (err) {
      console.warn('Gagal menyimpan status onboarding ke Firestore:', err.message);
    }
  }
}

/**
 * Mengambil progres pembelajaran bertahap (Sequential Learning) pengguna
 * Cek cache lokal per-akun terlebih dahulu, lalu sinkronkan dari Firestore
 */
export async function getSequentialProgressFromFirestore(userId) {
  if (!userId) return null;

  // 1. Cek cache lokal instan
  let localData = null;
  try {
    const raw = localStorage.getItem(`titralab_seq_progress_${userId}`);
    if (raw) localData = JSON.parse(raw);
  } catch (e) {}

  if (!db) return localData;

  // 2. Baca dari Firestore users/{userId}
  try {
    const userDocRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userDocRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      if (data && data.sequentialProgress) {
        try {
          localStorage.setItem(`titralab_seq_progress_${userId}`, JSON.stringify(data.sequentialProgress));
        } catch (e) {}
        return data.sequentialProgress;
      }
    }
  } catch (err) {
    console.warn('Gagal membaca progres sekuensial dari Firestore:', err.message);
  }

  return localData;
}

/**
 * Menyimpan progres pembelajaran bertahap (Sequential Learning) ke Firestore dan LocalStorage
 */
export async function saveSequentialProgressToFirestore(userId, progressData, email = '') {
  if (!userId || !progressData) return;

  // 1. Simpan di cache lokal
  try {
    localStorage.setItem(`titralab_seq_progress_${userId}`, JSON.stringify(progressData));
  } catch (e) {}

  // 2. Simpan di dokumen Firestore users/{userId}
  if (db) {
    try {
      const userDocRef = doc(db, 'users', userId);
      await setDoc(userDocRef, {
        sequentialProgress: progressData,
        lastActiveStage: progressData.lastActiveStage || 'modul-1',
        completedModules: progressData.completedModules || [],
        seqProgressUpdatedAt: serverTimestamp(),
        email: email || ''
      }, { merge: true });
    } catch (err) {
      console.warn('Gagal menyimpan progres sekuensial ke Firestore:', err.message);
    }
  }
}

/**
 * Menyimpan progres aktivitas modul siswa ke Firestore di dokumen users/{userId}
 */
export async function saveModuleActivitiesToFirestore(userId, moduleId, activitiesData) {
  if (!userId || !moduleId || !activitiesData) return;
  const modNum = Number(moduleId);
  if (!db) return;

  try {
    const userDocRef = doc(db, 'users', userId);
    await setDoc(userDocRef, {
      aktivitasModul: {
        [modNum]: {
          ...activitiesData,
          updatedAt: serverTimestamp()
        }
      }
    }, { merge: true });
  } catch (err) {
    console.warn(`Gagal menyimpan aktivitas Modul ${modNum} ke Firestore:`, err.message);
  }
}

/**
 * Mengambil progres aktivitas modul siswa dari Firestore di dokumen users/{userId}
 */
export async function getModuleActivitiesFromFirestore(userId, moduleId) {
  if (!userId || !moduleId || !db) return null;
  const modNum = Number(moduleId);

  try {
    const userDocRef = doc(db, 'users', userId);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      const data = snap.data();
      return data?.aktivitasModul?.[modNum] || null;
    }
  } catch (err) {
    console.warn(`Gagal membaca aktivitas Modul ${modNum} dari Firestore:`, err.message);
  }
  return null;
}

/**
 * Menyimpan hasil lembar pengamatan praktikum siswa ke Firestore dan LocalStorage
 * Disimpan di users/{userId}.pengamatanModul.{moduleId} dan dicatat di quiz_results
 */
export async function saveObservationToFirestore({
  studentId,
  studentName,
  studentEmail,
  moduleId,
  moduleTitle,
  dataPengamatan,
  catatanPengamatan,
  analisisData
}) {
  const modNum = Number(moduleId);
  const activeUser = auth?.currentUser;
  const finalStudentId = activeUser ? activeUser.uid : (studentId || 'anon');
  const finalStudentEmail = (activeUser?.email || studentEmail || '').trim().toLowerCase();

  // Resolusi nama lengkap siswa
  let finalStudentName = (studentName || '').trim();
  const isInvalidName = !finalStudentName || 
    finalStudentName === 'SISWA-ANONIM' || 
    finalStudentName === 'Siswa TitraLab' || 
    finalStudentName === finalStudentId || 
    finalStudentName.startsWith('Siswa-');

  if (isInvalidName) {
    if (activeUser?.displayName && activeUser.displayName.trim() !== '') {
      finalStudentName = activeUser.displayName.trim();
    } else if (finalStudentEmail) {
      const emailPrefix = finalStudentEmail.split('@')[0];
      finalStudentName = emailPrefix
        .replace(/[._-]/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    } else {
      finalStudentName = 'Siswa TitraLab';
    }
  }

  const observationRecord = {
    moduleId: modNum,
    moduleTitle: moduleTitle || `Modul 0${modNum}`,
    dataPengamatan: dataPengamatan || null,
    catatanPengamatan: catatanPengamatan || '',
    analisisData: analisisData || null,
    status: 'Sudah Dikumpulkan',
    submittedAt: new Date().toISOString()
  };

  // 1. Simpan selalu ke localStorage per-siswa per-modul
  try {
    localStorage.setItem(`titralab_pengamatan_modul_${modNum}_${finalStudentId}`, JSON.stringify(observationRecord));
  } catch (e) {
    console.warn('Gagal menyimpan pengamatan di localStorage:', e);
  }

  if (!db) {
    return {
      success: true,
      localOnly: true,
      message: 'Lembar pengamatan tersimpan secara lokal di peramban ini.',
      payload: observationRecord
    };
  }

  try {
    // 2. Simpan di dokumen users/{userId} (aman untuk dibaca/ditulis oleh siswa sendiri)
    const userDocRef = doc(db, 'users', finalStudentId);
    await setDoc(userDocRef, {
      pengamatanModul: {
        [modNum]: {
          ...observationRecord,
          updatedAt: serverTimestamp()
        }
      },
      email: finalStudentEmail || '',
      name: finalStudentName || ''
    }, { merge: true });

    // 3. Simpan juga ke quiz_results agar guru dapat memantau lembar pengamatan ini di Panel Guru
    if (activeUser && activeUser.uid) {
      const quizPayload = {
        studentId: finalStudentId,
        studentName: finalStudentName,
        studentEmail: finalStudentEmail,
        quizType: `Lembar Pengamatan Modul 0${modNum}: ${moduleTitle || 'Praktikum Virtual'}`,
        skor: 100,
        benar: 1,
        total: 1,
        dataPengamatan: dataPengamatan || null,
        catatanSiswa: catatanPengamatan || (typeof analisisData === 'string' ? analisisData : ''),
        isObservationSheet: true,
        moduleId: modNum,
        attemptCount: 1,
        status: 'submitted',
        submittedAt: observationRecord.submittedAt,
        timestamp: serverTimestamp()
      };
      await addDoc(collection(db, 'quiz_results'), quizPayload);
    }

    return {
      success: true,
      message: `Hasil pengamatan Modul 0${modNum} berhasil dikumpulkan dan tersimpan di database atas nama ${finalStudentName}.`,
      payload: observationRecord
    };
  } catch (err) {
    console.warn('Gagal menyimpan pengamatan ke Cloud Firestore:', err);
    return {
      success: true,
      localOnly: true,
      message: 'Hasil pengamatan berhasil disimpan di perangkat Anda. Akan disinkronkan saat koneksi server kembali normal.',
      payload: observationRecord
    };
  }
}

/**
 * Mengambil lembar pengamatan tersimpan milik siswa (dari Firestore dan cache lokal)
 */
export async function getObservationFromFirestore(userId, moduleId) {
  if (!userId || !moduleId) return null;
  const modNum = Number(moduleId);

  // 1. Cek cache lokal instan
  let localData = null;
  try {
    const raw = localStorage.getItem(`titralab_pengamatan_modul_${modNum}_${userId}`);
    if (raw) localData = JSON.parse(raw);
  } catch (e) {}

  if (!db) return localData;

  // 2. Cek dokumen users/{userId} di Firestore
  try {
    const userDocRef = doc(db, 'users', userId);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      const data = snap.data();
      const remoteObs = data?.pengamatanModul?.[modNum];
      if (remoteObs) {
        try {
          localStorage.setItem(`titralab_pengamatan_modul_${modNum}_${userId}`, JSON.stringify(remoteObs));
        } catch (e) {}
        return remoteObs;
      }
    }
  } catch (err) {
    console.warn('Gagal membaca pengamatan dari Firestore:', err.message);
  }

  return localData;
}

export { 
  app, 
  auth, 
  db,
  googleProvider,
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp,
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile, 
  sendPasswordResetEmail, 
  signOut, 
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
};

