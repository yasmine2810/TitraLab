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
 * Hanya akun dengan email ini yang memiliki akses ke Panel Guru (Teacher Panel).
 */
export const TEACHER_EMAIL = 'azmia.almas.2403316@students.um.ac.id';

/**
 * Memeriksa apakah pengguna yang aktif adalah Guru Resmi
 */
export function isTeacher(user) {
  if (!user || !user.email) return false;
  return user.email.toLowerCase().trim() === TEACHER_EMAIL.toLowerCase();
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
 */
export async function saveQuizResultToFirestore(resultData) {
  if (!db) {
    console.warn('Firestore belum diinisialisasi. Data kuis disimpan di localStorage.');
    return { success: false, offline: true };
  }

  try {
    const payload = {
      studentId: resultData.studentId || 'SISWA-ANONIM',
      studentName: resultData.studentName || 'Siswa TitraLab',
      studentEmail: resultData.studentEmail || '',
      quizType: resultData.quizType || 'Kuis Pemahaman Asam Basa',
      skor: typeof resultData.skor === 'number' ? resultData.skor : 0,
      benar: typeof resultData.benar === 'number' ? resultData.benar : 0,
      total: typeof resultData.total === 'number' ? resultData.total : 5,
      jawabanSiswa: resultData.jawabanSiswa || {},
      rincianSoal: resultData.rincianSoal || [],
      attemptCount: typeof resultData.attemptCount === 'number' ? resultData.attemptCount : 1,
      status: 'submitted',
      submittedAt: resultData.submittedAt || new Date().toISOString(),
      timestamp: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'quiz_results'), payload);
    return { success: true, id: docRef.id };
  } catch (err) {
    console.warn('Gagal menyimpan hasil kuis ke Firestore:', err.message);
    return { success: false, error: err };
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

