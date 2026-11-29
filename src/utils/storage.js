/**
 * Modul Utilitas Penyimpanan Progres Anonim Siswa (storage.js)
 * Sesuai aturan:
 * - Progres disimpan di localStorage saja
 * - Data yang boleh disimpan: ID acak, modul selesai, skor kuis, posisi terakhir
 * - Dilarang menyimpan nama, email, nomor telepon, atau data pribadi
 * - Semua operasi dibungkus try/catch
 * - Menyediakan fungsi hapusSemuaProgres()
 */

const STORAGE_KEYS = {
  ANON_STUDENT_ID: 'titralab_anon_student_id',
  COMPLETED_MODULES: 'titralab_completed_modules',
  QUIZ_PROGRESS: 'titralab_quiz_progress',
  QUIZ_SESSION: 'titralab_quiz_session', // Menyimpan pengerjaan & jawaban kuis yang telah disubmit
  QUIZ_DRAFT: 'titralab_quiz_draft', // Menyimpan draft butir soal & jawaban siswa yang sedang berjalan (aman saat refresh)
  QUIZ_ATTEMPTS: 'titralab_quiz_attempts', // Jumlah percobaan kuis siswa
  LAST_POSITION: 'titralab_last_position',
  SEQ_PROGRESS_PREFIX: 'titralab_seq_progress_',
  ACTIVITY_PREFIX: 'titralab_aktivitas_modul_'
};

/**
 * Helper pembuat kunci penyimpanan terisolasi per-UID siswa
 * Mencegah kebocoran data progres antar-akun di peramban yang sama
 */
export function getUserStorageKey(baseKey, userId) {
  const cleanUid = (userId || '').trim();
  if (!cleanUid) return `${baseKey}_guest`;
  return `${baseKey}_${cleanUid}`;
}

/**
 * Nilai baku progres pembelajaran bertahap (Sequential Learning)
 */
export const DEFAULT_SEQUENTIAL_PROGRESS = {
  stages: {
    1: { materi: false, simulasi: false, pengamatan: false, kuis: false },
    2: { materi: false, simulasi: false, pengamatan: false, kuis: false },
    3: { materi: false, simulasi: false, pengamatan: false, kuis: false }
  },
  completedModules: [],
  lastActiveStage: 'modul-1',
  updatedAt: new Date().toISOString()
};

/**
 * Memeriksa apakah modul tertentu memiliki aktivitas lembar pengamatan simulasi
 */
export function hasObservationSheet(moduleId) {
  const modNum = Number(moduleId);
  return [1, 2, 3].includes(modNum);
}

/**
 * Membaca progres pembelajaran bertahap dari cache lokal
 */
export function getSequentialProgress(userId) {
  if (!userId) return JSON.parse(JSON.stringify(DEFAULT_SEQUENTIAL_PROGRESS));
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.SEQ_PROGRESS_PREFIX}${userId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.stages) {
        return {
          ...DEFAULT_SEQUENTIAL_PROGRESS,
          ...parsed,
          stages: {
            1: { ...DEFAULT_SEQUENTIAL_PROGRESS.stages[1], ...(parsed.stages[1] || {}) },
            2: { ...DEFAULT_SEQUENTIAL_PROGRESS.stages[2], ...(parsed.stages[2] || {}) },
            3: { ...DEFAULT_SEQUENTIAL_PROGRESS.stages[3], ...(parsed.stages[3] || {}) }
          },
          completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : []
        };
      }
    }
  } catch (e) {
    console.warn('Gagal membaca cache progres sekuensial:', e);
  }
  return JSON.parse(JSON.stringify(DEFAULT_SEQUENTIAL_PROGRESS));
}

/**
 * Menyimpan progres pembelajaran bertahap ke cache lokal
 */
export function saveLocalSequentialProgress(userId, progressData) {
  if (!userId) return;
  try {
    localStorage.setItem(`${STORAGE_KEYS.SEQ_PROGRESS_PREFIX}${userId}`, JSON.stringify(progressData));
  } catch (e) {
    console.warn('Gagal menyimpan cache progres sekuensial:', e);
  }
}

/**
 * Menyimpan data lembar pengamatan modul ke cache lokal
 */
export function saveLocalObservation(userId, moduleId, data) {
  if (!userId || !moduleId) return;
  try {
    localStorage.setItem(`titralab_pengamatan_modul_${moduleId}_${userId}`, JSON.stringify(data));
  } catch (e) {
    console.warn('Gagal menyimpan pengamatan lokal:', e);
  }
}

/**
 * Mengambil data lembar pengamatan modul dari cache lokal
 */
export function getLocalObservation(userId, moduleId) {
  if (!userId || !moduleId) return null;
  try {
    const raw = localStorage.getItem(`titralab_pengamatan_modul_${moduleId}_${userId}`);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Gagal membaca pengamatan lokal:', e);
  }
  return null;
}

/**
 * Menyimpan data aktivitas pembelajaran modul ke cache lokal terisolasi per-UID
 */
export function saveLocalModuleActivities(userId, moduleId, data) {
  if (!moduleId || !data) return;
  const key = getUserStorageKey(`${STORAGE_KEYS.ACTIVITY_PREFIX}${moduleId}`, userId);
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('Gagal menyimpan aktivitas modul lokal:', e);
  }
}

/**
 * Mengambil data aktivitas pembelajaran modul dari cache lokal terisolasi per-UID
 */
export function getLocalModuleActivities(userId, moduleId) {
  if (!moduleId) return null;
  const key = getUserStorageKey(`${STORAGE_KEYS.ACTIVITY_PREFIX}${moduleId}`, userId);
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Gagal membaca aktivitas modul lokal:', e);
  }
  return null;
}

/**
 * Memeriksa apakah modul tertentu sudah terbuka (unlocked)
 * - Modul 1: selalu terbuka
 * - Modul 2: terbuka jika Modul 1 sudah tuntas (Materi, Simulasi, dan Kuis selesai)
 * - Modul 3: terbuka jika Modul 2 sudah tuntas
 * - Guru resmi: selalu terbuka
 */
export function isModuleUnlocked(progress, moduleId, isTeacherUser = false) {
  if (isTeacherUser) return true;
  const modNum = Number(moduleId);
  if (modNum === 1) return true;

  const p = progress || DEFAULT_SEQUENTIAL_PROGRESS;
  const stages = p.stages || DEFAULT_SEQUENTIAL_PROGRESS.stages;
  const completed = Array.isArray(p.completedModules) ? p.completedModules : [];

  if (modNum === 2) {
    return Boolean(stages[1]?.kuis || completed.includes(1));
  }
  if (modNum === 3) {
    const mod1Done = Boolean(stages[1]?.kuis || completed.includes(1));
    const mod2Done = Boolean(stages[2]?.kuis || completed.includes(2));
    return mod1Done && mod2Done;
  }
  return false;
}

/**
 * Menemukan tahapan terakhir yang belum diselesaikan (untuk pengalihan redirect)
 */
export function getLastActiveStage(progress) {
  const p = progress || DEFAULT_SEQUENTIAL_PROGRESS;
  const stages = p.stages || DEFAULT_SEQUENTIAL_PROGRESS.stages;

  // Cek Modul 1
  if (!stages[1]?.materi) return 'modul-1';
  if (!stages[1]?.simulasi || (hasObservationSheet(1) && !stages[1]?.pengamatan)) return 'virtual-lab-1';
  if (!stages[1]?.kuis) return 'kuis-modul-1';

  // Cek Modul 2
  if (!stages[2]?.materi) return 'modul-2';
  if (!stages[2]?.simulasi || (hasObservationSheet(2) && !stages[2]?.pengamatan)) return 'virtual-lab-2';
  if (!stages[2]?.kuis) return 'kuis-modul-2';

  // Cek Modul 3
  if (!stages[3]?.materi) return 'modul-3';
  if (!stages[3]?.simulasi || (hasObservationSheet(3) && !stages[3]?.pengamatan)) return 'virtual-lab-3';
  if (!stages[3]?.kuis) return 'kuis-modul-3';

  return 'modul';
}

/**
 * Validasi otorisasi akses ke tahapan tertentu (Route Guard)
 * stage: 'materi' | 'simulasi' | 'kuis'
 */
export function canAccessStage(progress, moduleId, stage, isTeacherUser = false) {
  if (isTeacherUser) {
    return { allowed: true };
  }

  const modNum = Number(moduleId);
  const p = progress || DEFAULT_SEQUENTIAL_PROGRESS;
  const stages = p.stages || DEFAULT_SEQUENTIAL_PROGRESS.stages;
  const fallback = getLastActiveStage(p);

  // 1. Periksa apakah modul induk sudah terbuka
  if (!isModuleUnlocked(p, modNum, false)) {
    const requiredMod = modNum === 3 ? 'Modul 02' : 'Modul 01';
    return {
      allowed: false,
      reason: 'module_locked',
      message: `Modul 0${modNum} masih terkunci! Selesaikan seluruh tahapan pada ${requiredMod} (Materi, Simulasi, dan Kuis) terlebih dahulu.`,
      redirectPage: fallback
    };
  }

  // 2. Periksa tahapan dalam modul
  if (stage === 'materi') {
    return { allowed: true };
  }

  if (stage === 'simulasi') {
    if (!stages[modNum]?.materi) {
      return {
        allowed: false,
        reason: 'materi_not_completed',
        message: `Tahap 2 (Simulasi) masih terkunci! Anda wajib menyelesaikan seluruh aktivitas pembelajaran pada Modul 0${modNum} dan diperiksa terlebih dahulu.`,
        redirectPage: `modul-${modNum}`
      };
    }
    return { allowed: true };
  }

  if (stage === 'kuis') {
    if (!stages[modNum]?.simulasi) {
      return {
        allowed: false,
        reason: 'simulasi_not_completed',
        message: `Silakan selesaikan simulasi dan kirimkan lembar pengamatan terlebih dahulu untuk membuka kuis.`,
        redirectPage: `virtual-lab-${modNum}`
      };
    }
    if (hasObservationSheet(modNum) && !stages[modNum]?.pengamatan) {
      return {
        allowed: false,
        reason: 'pengamatan_not_submitted',
        message: `Silakan selesaikan simulasi dan kirimkan lembar pengamatan terlebih dahulu untuk membuka kuis.`,
        redirectPage: `virtual-lab-${modNum}`
      };
    }
    return { allowed: true };
  }

  return { allowed: true };
}

/**
 * Mendapatkan status ringkas modul:
 * 'locked' | 'completed' | 'in_progress' | 'not_started'
 */
export function getModuleStatus(progress, moduleId, isTeacherUser = false) {
  const modNum = Number(moduleId);
  if (!isModuleUnlocked(progress, modNum, isTeacherUser)) {
    return 'locked';
  }

  const p = progress || DEFAULT_SEQUENTIAL_PROGRESS;
  const stages = p.stages || DEFAULT_SEQUENTIAL_PROGRESS.stages;
  const completed = Array.isArray(p.completedModules) ? p.completedModules : [];

  if (stages[modNum]?.kuis || completed.includes(modNum)) {
    return 'completed';
  }
  if (stages[modNum]?.materi || stages[modNum]?.simulasi || stages[modNum]?.pengamatan) {
    return 'in_progress';
  }
  return 'not_started';
}

/**
 * Dapatkan jumlah percobaan kuis siswa
 */
export function getQuizAttemptCount(userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.QUIZ_ATTEMPTS, userId);
    const val = localStorage.getItem(key);
    return val ? parseInt(val, 10) : 1;
  } catch (e) {
    return 1;
  }
}

/**
 * Tambah dan simpan hitungan percobaan kuis siswa
 */
export function incrementQuizAttemptCount(userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.QUIZ_ATTEMPTS, userId);
    const current = getQuizAttemptCount(userId);
    const next = current + 1;
    localStorage.setItem(key, next.toString());
    return next;
  } catch (e) {
    return 1;
  }
}

/**
 * Dapatkan atau buat ID Siswa acak baru
 */
export function getOrCreateAnonStudentId() {
  try {
    let id = localStorage.getItem(STORAGE_KEYS.ANON_STUDENT_ID);
    if (!id) {
      const acak = Math.floor(1000 + Math.random() * 9000);
      id = `SISWA-${acak}`;
      localStorage.setItem(STORAGE_KEYS.ANON_STUDENT_ID, id);
    }
    return id;
  } catch (e) {
    return 'SISWA-TAMU';
  }
}

/**
 * Dapatkan riwayat skor kuis per-UID siswa
 */
export function getQuizProgress(userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.QUIZ_PROGRESS, userId);
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    // Abaikan galat storage
  }
  return null;
}

/**
 * Simpan riwayat skor kuis terisolasi per-UID siswa
 */
export function saveQuizProgress(skor, benar, total, userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.QUIZ_PROGRESS, userId);
    const data = {
      skor,
      benar,
      total,
      waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Simpan sesi kuis lengkap yang telah disubmit per-UID siswa
 * (soal teracak, jawaban siswa, status penyerahan, dan skor)
 */
export function saveQuizSubmission(sessionData, userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.QUIZ_SESSION, userId);
    const payload = {
      soalAcak: sessionData.soalAcak,
      jawabanSiswa: sessionData.jawabanSiswa,
      sudahDiserahkan: Boolean(sessionData.sudahDiserahkan),
      skor: sessionData.skor,
      benar: sessionData.benar,
      total: sessionData.total,
      waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };
    localStorage.setItem(key, JSON.stringify(payload));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Ambil sesi kuis yang telah disubmit per-UID siswa
 */
export function getQuizSubmission(userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.QUIZ_SESSION, userId);
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.sudahDiserahkan && Array.isArray(parsed.soalAcak)) {
        return parsed;
      }
    }
  } catch (e) {
    // Abaikan galat storage
  }
  return null;
}

/**
 * Hapus sesi kuis per-UID (digunakan saat siswa mengulang/mengacak kuis baru)
 */
export function clearQuizSubmission(userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.QUIZ_SESSION, userId);
    localStorage.removeItem(key);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Simpan draft pengerjaan kuis siswa secara real-time terisolasi per-UID
 * Menyimpan soal teracak dan pilihan yang sedang diisi siswa agar tidak hilang saat di-refresh
 */
export function saveQuizDraft(draftData, userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.QUIZ_DRAFT, userId);
    const payload = {
      soalAcak: draftData.soalAcak,
      jawabanSiswa: draftData.jawabanSiswa || {},
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(key, JSON.stringify(payload));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Ambil draft pengerjaan kuis siswa yang sedang aktif per-UID
 */
export function getQuizDraft(userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.QUIZ_DRAFT, userId);
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.soalAcak) && parsed.soalAcak.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    // Abaikan galat storage
  }
  return null;
}

/**
 * Hapus draft pengerjaan kuis per-UID (digunakan saat kuis diserahkan atau direset ulang)
 */
export function clearQuizDraft(userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.QUIZ_DRAFT, userId);
    localStorage.removeItem(key);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Dapatkan modul-modul yang telah diselesaikan per-UID
 */
export function getCompletedModules(userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.COMPLETED_MODULES, userId);
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    // Abaikan galat storage
  }
  return [];
}

/**
 * Tandai modul sebagai selesai per-UID
 */
export function markModuleCompleted(moduleId, userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.COMPLETED_MODULES, userId);
    const current = getCompletedModules(userId);
    if (!current.includes(moduleId)) {
      const updated = [...current, moduleId];
      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    }
    return current;
  } catch (e) {
    return [];
  }
}

/**
 * Simpan posisi section terakhir yang dilihat pengguna per-UID
 */
export function saveLastPosition(sectionId, userId) {
  try {
    const key = getUserStorageKey(STORAGE_KEYS.LAST_POSITION, userId);
    localStorage.setItem(key, sectionId);
  } catch (e) {
    // Abaikan galat storage
  }
}

/**
 * Hapus seluruh progres belajar pengguna (Membersihkan localStorage per-UID atau global)
 */
export function hapusSemuaProgres(userId) {
  try {
    const keysToRemove = [
      STORAGE_KEYS.ANON_STUDENT_ID,
      STORAGE_KEYS.COMPLETED_MODULES,
      STORAGE_KEYS.QUIZ_PROGRESS,
      STORAGE_KEYS.QUIZ_SESSION,
      STORAGE_KEYS.QUIZ_ATTEMPTS,
      STORAGE_KEYS.LAST_POSITION,
      STORAGE_KEYS.QUIZ_DRAFT
    ];

    keysToRemove.forEach(base => {
      localStorage.removeItem(base);
      if (userId) {
        localStorage.removeItem(getUserStorageKey(base, userId));
      }
    });

    if (userId) {
      localStorage.removeItem(`${STORAGE_KEYS.SEQ_PROGRESS_PREFIX}${userId}`);
      [1, 2, 3].forEach(modId => {
        localStorage.removeItem(getUserStorageKey(`${STORAGE_KEYS.ACTIVITY_PREFIX}${modId}`, userId));
        localStorage.removeItem(`titralab_pengamatan_modul_${modId}_${userId}`);
        localStorage.removeItem(`titralab_kuis_modul_${modId}_${userId}`);
        localStorage.removeItem(`titralab_vlab0${modId}_${userId}`);
      });
    }
    return true;
  } catch (e) {
    return false;
  }
}
