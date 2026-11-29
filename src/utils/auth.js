import { 
  auth, 
  googleProvider, 
  isFirebaseConfigured, 
  getFriendlyFirebaseErrorMessage,
  TEACHER_EMAIL,
  isTeacher,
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
} from '../firebase';

/**
 * Modul Autentikasi dan Pengelolaan Pengguna (auth.js)
 * Standar Keamanan:
 * 1. Menggunakan Firebase Authentication sebagai sistem autentikasi utama dan satu-satunya.
 * 2. TIDAK ADA penyimpanan kata sandi dalam localStorage, sessionStorage, atau objek memori aplikasi.
 * 3. Registrasi menggunakan createUserWithEmailAndPassword (Firebase Auth).
 * 4. Login menggunakan signInWithEmailAndPassword (Firebase Auth).
 * 5. Google SSO menggunakan signInWithPopup (Firebase Auth).
 * 6. Lupa Kata Sandi menggunakan sendPasswordResetEmail (Firebase Auth) melalui tautan email resmi.
 * 7. Jika Firebase belum dikonfigurasi, sistem menolak pembuatan/pemeriksaan akun lokal dengan kata sandi.
 */

export { isFirebaseConfigured, TEACHER_EMAIL, isTeacher };

const AUTH_STORAGE_KEYS = {
  USERS_METADATA: 'titralab_registered_users',
  SESSION: 'titralab_auth_session',
  REMEMBERED_EMAIL: 'titralab_remembered_email'
};

/**
 * Pembersih Data Kata Sandi Lama (Scrubber)
 * Berjalan otomatis saat modul dimuat untuk memastikan tidak ada sisa kata sandi plaintext
 * dari versi aplikasi sebelumnya yang tertinggal di peramban pengguna.
 */
(function scrubLegacyLocalPasswords() {
  try {
    // 1. Bersihkan kata sandi dari metadata pengguna terdaftar lokal
    const rawUsers = localStorage.getItem(AUTH_STORAGE_KEYS.USERS_METADATA);
    if (rawUsers) {
      const parsed = JSON.parse(rawUsers);
      if (Array.isArray(parsed)) {
        const sanitized = parsed
          // Hapus akun demo statis yang pernah menyimpan kata sandi
          .filter(u => u && u.email !== 'siswa@titralab.id')
          // Hapus properti password jika ada
          .map(({ password, ...safeMeta }) => safeMeta);
        localStorage.setItem(AUTH_STORAGE_KEYS.USERS_METADATA, JSON.stringify(sanitized));
      }
    }

    // 2. Bersihkan akun Google simulasi lokal yang tidak aman
    localStorage.removeItem('titralab_google_accounts');

    // 3. Bersihkan sesi lama jika mengandung field kata sandi
    ['localStorage', 'sessionStorage'].forEach(storageType => {
      try {
        const storage = window[storageType];
        const rawSession = storage.getItem(AUTH_STORAGE_KEYS.SESSION);
        if (rawSession) {
          const parsed = JSON.parse(rawSession);
          if (parsed && parsed.user && parsed.user.password) {
            delete parsed.user.password;
            storage.setItem(AUTH_STORAGE_KEYS.SESSION, JSON.stringify(parsed));
          }
        }
      } catch (e) { /* ignore */ }
    });
  } catch (e) {
    // Abaikan jika storage dinonaktifkan
  }
})();

/**
 * Format objek user dari Firebase User menjadi format standar aplikasi TitraLab
 * PENTING: Objek ini HANYA berisi identitas publik (UID, Nama, Email, Foto, Provider),
 * TIDAK PERNAH memuat kata sandi.
 */
export function formatFirebaseUser(fbUser) {
  if (!fbUser) return null;

  // 1. Ambil nama dari displayName Firebase Auth
  let name = (fbUser.displayName || '').trim();

  // 2. Jika belum ada di displayName, periksa metadata registrasi tersimpan
  if (!name && fbUser.email) {
    const registered = getRegisteredUsers();
    const found = registered.find(
      u => (u.email && u.email.toLowerCase() === fbUser.email.toLowerCase()) || 
           (u.uid && u.uid === fbUser.uid)
    );
    if (found && found.name && found.name.trim() !== '') {
      name = found.name.trim();
    }
  }

  // 3. Periksa sesi aktif jika ada nama tersimpan
  if (!name) {
    const session = getCurrentSession();
    if (session && session.name && session.name.trim() !== '') {
      if (!session.email || (fbUser.email && session.email.toLowerCase() === fbUser.email.toLowerCase())) {
        name = session.name.trim();
      }
    }
  }

  // 4. Jika masih kosong, format nama dari prefix email (bukan UID)
  if (!name && fbUser.email) {
    const prefix = fbUser.email.split('@')[0];
    name = prefix
      .replace(/[._-]/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  if (!name) {
    name = 'Siswa TitraLab';
  }

  // Sinkronkan ke Firebase Auth displayName di latar belakang jika belum ada
  if (!fbUser.displayName && name && name !== 'Siswa TitraLab') {
    try {
      updateProfile(fbUser, { displayName: name }).catch(() => {});
    } catch (e) { /* ignore background sync */ }
  }

  return {
    uid: fbUser.uid,
    name: name,
    email: fbUser.email || '',
    photoURL: fbUser.photoURL || null,
    provider: fbUser.providerData?.[0]?.providerId || 'firebase',
    initial: name.charAt(0).toUpperCase(),
    isFirebase: true
  };
}

/**
 * Resolusi nama lengkap siswa dari profil akun aktif atau metadata registrasi
 * Mencegah nama siswa tergantikan oleh UID atau ID anonim saat menyimpan kuis
 */
export function resolveStudentProfileName(email, uid) {
  if (auth && auth.currentUser) {
    const authName = (auth.currentUser.displayName || '').trim();
    if (authName) return authName;
  }

  const cleanEmail = (email || '').toLowerCase().trim();
  const registered = getRegisteredUsers();
  const found = registered.find(
    u => (cleanEmail && u.email && u.email.toLowerCase() === cleanEmail) ||
         (uid && u.uid && u.uid === uid)
  );
  if (found && found.name && found.name.trim() !== '') {
    return found.name.trim();
  }

  const session = getCurrentSession();
  if (session && session.name && session.name.trim() !== '') {
    return session.name.trim();
  }

  if (cleanEmail) {
    const prefix = cleanEmail.split('@')[0];
    return prefix
      .replace(/[._-]/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  return 'Siswa TitraLab';
}

/**
 * Mendapatkan daftar metadata profil siswa terdaftar (HANYA Nama, Email, UID - TANPA PASSWORD)
 */
export function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEYS.USERS_METADATA);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        // Jamin bahwa tidak ada satupun field password yang tersimpan
        return parsed.map(({ password, ...safeMeta }) => safeMeta);
      }
    }
  } catch (e) {
    // Abaikan galat storage
  }
  return [];
}

/**
 * Menyimpan metadata akun siswa (HANYA Nama, Email, UID - TANPA PASSWORD)
 */
function saveRegisteredUserMeta(userMeta) {
  if (!userMeta || !userMeta.email) return;
  try {
    const current = getRegisteredUsers();
    const cleanEmail = userMeta.email.toLowerCase().trim();
    const idx = current.findIndex(u => u.email && u.email.toLowerCase() === cleanEmail);

    const safeData = {
      uid: userMeta.uid || '',
      name: (userMeta.name || '').trim(),
      email: cleanEmail,
      createdAt: userMeta.createdAt || new Date().toISOString()
    };

    if (idx !== -1) {
      current[idx] = { ...current[idx], ...safeData };
    } else {
      current.push(safeData);
    }

    localStorage.setItem(AUTH_STORAGE_KEYS.USERS_METADATA, JSON.stringify(current));
  } catch (e) {
    // Abaikan galat storage
  }
}

/**
 * 1. Fitur Register (Pendaftaran Akun Baru)
 * Wajib menggunakan Firebase Authentication (createUserWithEmailAndPassword).
 * Kata sandi diproses langsung dan aman oleh server Firebase; TIDAK PERNAH disimpan di localStorage.
 */
export async function registerUser(name, email, password) {
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPassword = (password || '').trim();

  if (!cleanName) {
    return { success: false, message: 'Nama lengkap / panggilan tidak boleh kosong.' };
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, message: 'Masukkan format alamat email yang valid (contoh: siswa@sekolah.sch.id).' };
  }
  if (!cleanPassword || cleanPassword.length < 6) {
    return { success: false, message: 'Kata sandi minimal terdiri dari 6 karakter.' };
  }

  // VALIDASI SISTEM: Tolak registrasi lokal jika Firebase belum aktif
  if (!isFirebaseConfigured || !auth) {
    return {
      success: false,
      message: 'Layanan autentikasi belum dikonfigurasi. Registrasi akun lokal tanpa verifikasi keamanan tidak diizinkan. Silakan periksa kredensial Firebase pada berkas .env.'
    };
  }

  try {
    // Buat akun resmi di Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, cleanPassword);

    // Perbarui Nama Lengkap (DisplayName) akun di Firebase Auth
    if (userCredential.user) {
      try {
        await updateProfile(userCredential.user, {
          displayName: cleanName
        });
      } catch (upErr) {
        console.warn('Gagal sinkronisasi updateProfile Firebase:', upErr);
      }
    }

    // Simpan HANYA metadata identitas (UID, nama, email - TANPA PASSWORD) untuk resolusi profil
    saveRegisteredUserMeta({
      uid: userCredential.user?.uid || '',
      name: cleanName,
      email: cleanEmail,
      createdAt: new Date().toISOString()
    });

    const formatted = formatFirebaseUser(userCredential.user);
    if (formatted) {
      formatted.name = cleanName;
    }

    // Simpan sesi aktif (tanpa password)
    const sessionPayload = {
      user: formatted,
      loginTime: new Date().toISOString(),
      rememberMe: true
    };
    localStorage.setItem(AUTH_STORAGE_KEYS.SESSION, JSON.stringify(sessionPayload));

    return {
      success: true,
      message: `Akun Firebase berhasil didaftarkan! Selamat datang, ${cleanName}.`,
      user: formatted
    };
  } catch (err) {
    console.error('Firebase Register Error:', err);
    return {
      success: false,
      message: getFriendlyFirebaseErrorMessage(err.code)
    };
  }
}

/**
 * 2. Fitur Login (Masuk Akun)
 * Wajib menggunakan Firebase Authentication (signInWithEmailAndPassword).
 * Kata sandi diverifikasi langsung oleh Firebase Auth; TIDAK ADA pemeriksaan atau penyimpanan lokal.
 */
export async function loginUser(email, password, rememberMe = false) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPassword = (password || '').trim();

  if (!cleanEmail) {
    return { success: false, message: 'Masukkan alamat email Anda.' };
  }
  if (!cleanPassword) {
    return { success: false, message: 'Masukkan kata sandi Anda.' };
  }

  // VALIDASI SISTEM: Tolak login lokal jika Firebase belum aktif
  if (!isFirebaseConfigured || !auth) {
    return {
      success: false,
      message: 'Layanan autentikasi belum tersedia atau belum dikonfigurasi. Harap periksa kredensial Firebase pada berkas .env dan coba beberapa saat lagi.'
    };
  }

  try {
    // Terapkan persistensi sesi resmi Firebase (Remember Me)
    const persistence = rememberMe ? browserLocalPersistence : browserSessionPersistence;
    await setPersistence(auth, persistence);

    // Verifikasi kata sandi langsung ke server Firebase Authentication
    const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
    const formatted = formatFirebaseUser(userCredential.user);

    // Cek apakah data nama tersimpan di registrasi lokal jika di Firebase masih kosong
    const registered = getRegisteredUsers();
    const foundReg = registered.find(u => u.email && u.email.toLowerCase() === cleanEmail);
    if (foundReg && foundReg.name && (!userCredential.user.displayName || userCredential.user.displayName.trim() === '')) {
      formatted.name = foundReg.name;
      try {
        updateProfile(userCredential.user, { displayName: foundReg.name }).catch(() => {});
      } catch (e) {}
    }

    // Simpan sesi aktif (HANYA data publik, TANPA PASSWORD)
    const sessionPayload = {
      user: formatted,
      loginTime: new Date().toISOString(),
      rememberMe: Boolean(rememberMe)
    };

    if (rememberMe) {
      localStorage.setItem(AUTH_STORAGE_KEYS.SESSION, JSON.stringify(sessionPayload));
      try {
        localStorage.setItem(AUTH_STORAGE_KEYS.REMEMBERED_EMAIL, cleanEmail);
      } catch (e) { /* ignore */ }
    } else {
      sessionStorage.setItem(AUTH_STORAGE_KEYS.SESSION, JSON.stringify(sessionPayload));
      try {
        localStorage.removeItem(AUTH_STORAGE_KEYS.REMEMBERED_EMAIL);
        localStorage.removeItem(AUTH_STORAGE_KEYS.SESSION);
      } catch (e) { /* ignore */ }
    }

    return {
      success: true,
      message: `Selamat datang kembali, ${formatted.name}!`,
      user: formatted
    };
  } catch (err) {
    console.error('Firebase Login Error:', err);
    return {
      success: false,
      message: getFriendlyFirebaseErrorMessage(err.code)
    };
  }
}

/**
 * 3. Fitur Lupa Kata Sandi (Forgot Password)
 * Wajib menggunakan sendPasswordResetEmail dari Firebase Authentication.
 * Mengirimkan email tautan resmi dari Firebase. Mekanisme penggantian password lokal
 * tanpa verifikasi kepemilikan akun telah DIHAPUS SEPENUHNYA.
 */
export async function resetPassword(email) {
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, message: 'Masukkan format alamat email yang valid dan terdaftar.' };
  }

  // VALIDASI SISTEM: Layanan reset password hanya berjalan melalui email resmi Firebase
  if (!isFirebaseConfigured || !auth) {
    return {
      success: false,
      message: 'Layanan reset kata sandi belum tersedia karena Firebase belum dikonfigurasi. Penggantian kata sandi tanpa verifikasi email tidak diizinkan demi keamanan akun.'
    };
  }

  try {
    // Kirim email reset resmi dari Firebase Authentication
    await sendPasswordResetEmail(auth, cleanEmail);
    return {
      success: true,
      message: `Tautan verifikasi pemulihan kata sandi telah dikirimkan ke alamat ${cleanEmail}. Harap periksa kotak masuk atau folder spam email Anda untuk mengatur ulang kata sandi.`
    };
  } catch (err) {
    console.error('Firebase Reset Password Error:', err);
    return {
      success: false,
      message: getFriendlyFirebaseErrorMessage(err.code)
    };
  }
}

/**
 * 4. Masuk dengan Google OAuth Resmi (signInWithPopup)
 * Membuka jendela dialog autentikasi resmi Google.
 */
export async function loginWithFirebaseGoogle(rememberMe = true) {
  if (!isFirebaseConfigured || !auth) {
    return {
      success: false,
      message: 'Layanan Google Authentication belum tersedia. Harap periksa konfigurasi Firebase pada berkas .env.'
    };
  }

  try {
    const persistence = rememberMe ? browserLocalPersistence : browserSessionPersistence;
    await setPersistence(auth, persistence);

    // Buka popup resmi Google OAuth
    const result = await signInWithPopup(auth, googleProvider);
    const formatted = formatFirebaseUser(result.user);

    // Simpan metadata akun Google (TANPA PASSWORD)
    if (result.user && result.user.email) {
      saveRegisteredUserMeta({
        uid: result.user.uid,
        name: formatted.name,
        email: result.user.email.toLowerCase(),
        createdAt: new Date().toISOString()
      });

      const sessionPayload = {
        user: formatted,
        loginTime: new Date().toISOString(),
        rememberMe: Boolean(rememberMe)
      };

      if (rememberMe) {
        localStorage.setItem(AUTH_STORAGE_KEYS.SESSION, JSON.stringify(sessionPayload));
        try {
          localStorage.setItem(AUTH_STORAGE_KEYS.REMEMBERED_EMAIL, formatted.email);
        } catch (e) { /* ignore */ }
      } else {
        sessionStorage.setItem(AUTH_STORAGE_KEYS.SESSION, JSON.stringify(sessionPayload));
      }
    }

    return {
      success: true,
      message: `Berhasil masuk dengan Akun Google sebagai ${formatted.name}!`,
      user: formatted
    };
  } catch (err) {
    console.error('Firebase Google Auth Error:', err);
    return {
      success: false,
      message: getFriendlyFirebaseErrorMessage(err.code)
    };
  }
}

/**
 * Mendapatkan email yang dicentang 'Remember Me'
 */
export function getRememberedEmail() {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEYS.REMEMBERED_EMAIL) || '';
  } catch (e) {
    return '';
  }
}

/**
 * Memeriksa sesi login aktif dari storage peramban (TANPA PASSWORD)
 */
export function getCurrentSession() {
  try {
    const local = localStorage.getItem(AUTH_STORAGE_KEYS.SESSION);
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed && parsed.user) return parsed.user;
    }

    const sess = sessionStorage.getItem(AUTH_STORAGE_KEYS.SESSION);
    if (sess) {
      const parsed = JSON.parse(sess);
      if (parsed && parsed.user) return parsed.user;
    }
  } catch (e) {
    // Abaikan galat storage
  }
  return null;
}

/**
 * Berlangganan status perubahan autentikasi Firebase secara real-time
 * Firebase Authentication adalah single source of truth.
 */
export function subscribeToAuthChanges(onUserChanged) {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const user = formatFirebaseUser(fbUser);
        onUserChanged(user);
      } else {
        onUserChanged(null);
      }
    });
  }

  // Jika Firebase belum aktif, sesi tidak valid
  onUserChanged(null);
  return () => {};
}

/**
 * Perbarui Nama Tampilan Pengguna di Profil Firebase Auth
 */
export async function updateUserProfileName(newName) {
  const cleanName = (newName || '').trim();
  if (!cleanName) {
    return { success: false, message: 'Nama lengkap tidak boleh kosong.' };
  }

  if (isFirebaseConfigured && auth && auth.currentUser) {
    try {
      await updateProfile(auth.currentUser, { displayName: cleanName });
    } catch (e) {
      console.warn('Gagal memperbarui profil Firebase:', e);
    }
  }

  try {
    const session = getCurrentSession() || {};
    const updatedUser = {
      ...session,
      name: cleanName,
      initial: cleanName.charAt(0).toUpperCase()
    };

    const payload = {
      user: updatedUser,
      loginTime: new Date().toISOString()
    };

    if (localStorage.getItem(AUTH_STORAGE_KEYS.SESSION)) {
      localStorage.setItem(AUTH_STORAGE_KEYS.SESSION, JSON.stringify(payload));
    }
    if (sessionStorage.getItem(AUTH_STORAGE_KEYS.SESSION)) {
      sessionStorage.setItem(AUTH_STORAGE_KEYS.SESSION, JSON.stringify(payload));
    }

    // Perbarui metadata lokal jika cocok
    const users = getRegisteredUsers();
    const idx = users.findIndex(u => u.email && updatedUser.email && u.email.toLowerCase() === updatedUser.email.toLowerCase());
    if (idx !== -1) {
      users[idx].name = cleanName;
      localStorage.setItem(AUTH_STORAGE_KEYS.USERS_METADATA, JSON.stringify(users));
    }

    return {
      success: true,
      message: 'Nama profil berhasil diperbarui.',
      user: updatedUser
    };
  } catch (e) {
    return { success: false, message: 'Gagal menyimpan perubahan ke peramban.' };
  }
}

/**
 * Keluar (Logout) dari Sesi Firebase dan Membersihkan Sesi Lokal
 */
export async function logoutUser() {
  try {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
  } catch (err) {
    console.error('Firebase SignOut Error:', err);
  }

  try {
    localStorage.removeItem(AUTH_STORAGE_KEYS.SESSION);
    sessionStorage.removeItem(AUTH_STORAGE_KEYS.SESSION);
    return true;
  } catch (e) {
    return false;
  }
}
