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
  LAST_POSITION: 'titralab_last_position'
};

/**
 * Dapatkan jumlah percobaan kuis siswa
 */
export function getQuizAttemptCount() {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.QUIZ_ATTEMPTS);
    return val ? parseInt(val, 10) : 1;
  } catch (e) {
    return 1;
  }
}

/**
 * Tambah dan simpan hitungan percobaan kuis siswa
 */
export function incrementQuizAttemptCount() {
  try {
    const current = getQuizAttemptCount();
    const next = current + 1;
    localStorage.setItem(STORAGE_KEYS.QUIZ_ATTEMPTS, next.toString());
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
 * Dapatkan riwayat skor kuis anonim
 */
export function getQuizProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUIZ_PROGRESS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    // Abaikan galat storage
  }
  return null;
}

/**
 * Simpan riwayat skor kuis
 */
export function saveQuizProgress(skor, benar, total) {
  try {
    const data = {
      skor,
      benar,
      total,
      waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };
    localStorage.setItem(STORAGE_KEYS.QUIZ_PROGRESS, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Simpan sesi kuis lengkap yang telah disubmit
 * (soal teracak, jawaban siswa, status penyerahan, dan skor)
 */
export function saveQuizSubmission(sessionData) {
  try {
    const payload = {
      soalAcak: sessionData.soalAcak,
      jawabanSiswa: sessionData.jawabanSiswa,
      sudahDiserahkan: Boolean(sessionData.sudahDiserahkan),
      skor: sessionData.skor,
      benar: sessionData.benar,
      total: sessionData.total,
      waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };
    localStorage.setItem(STORAGE_KEYS.QUIZ_SESSION, JSON.stringify(payload));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Ambil sesi kuis yang telah disubmit
 */
export function getQuizSubmission() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUIZ_SESSION);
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
 * Hapus sesi kuis (digunakan saat siswa mengulang/mengacak kuis baru)
 */
export function clearQuizSubmission() {
  try {
    localStorage.removeItem(STORAGE_KEYS.QUIZ_SESSION);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Simpan draft pengerjaan kuis siswa secara real-time
 * Menyimpan soal teracak dan pilihan yang sedang diisi siswa agar tidak hilang saat di-refresh
 */
export function saveQuizDraft(draftData) {
  try {
    const payload = {
      soalAcak: draftData.soalAcak,
      jawabanSiswa: draftData.jawabanSiswa || {},
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.QUIZ_DRAFT, JSON.stringify(payload));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Ambil draft pengerjaan kuis siswa yang sedang aktif
 */
export function getQuizDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUIZ_DRAFT);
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
 * Hapus draft pengerjaan kuis (digunakan saat kuis diserahkan atau direset ulang)
 */
export function clearQuizDraft() {
  try {
    localStorage.removeItem(STORAGE_KEYS.QUIZ_DRAFT);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Dapatkan modul-modul yang telah diselesaikan
 */
export function getCompletedModules() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COMPLETED_MODULES);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    // Abaikan galat storage
  }
  return [];
}

/**
 * Tandai modul sebagai selesai
 */
export function markModuleCompleted(moduleId) {
  try {
    const current = getCompletedModules();
    if (!current.includes(moduleId)) {
      const updated = [...current, moduleId];
      localStorage.setItem(STORAGE_KEYS.COMPLETED_MODULES, JSON.stringify(updated));
      return updated;
    }
    return current;
  } catch (e) {
    return [];
  }
}

/**
 * Simpan posisi section terakhir yang dilihat pengguna
 */
export function saveLastPosition(sectionId) {
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_POSITION, sectionId);
  } catch (e) {
    // Abaikan galat storage
  }
}

/**
 * Hapus seluruh progres belajar pengguna (Membersihkan localStorage)
 */
export function hapusSemuaProgres() {
  try {
    localStorage.removeItem(STORAGE_KEYS.ANON_STUDENT_ID);
    localStorage.removeItem(STORAGE_KEYS.COMPLETED_MODULES);
    localStorage.removeItem(STORAGE_KEYS.QUIZ_PROGRESS);
    localStorage.removeItem(STORAGE_KEYS.QUIZ_SESSION);
    localStorage.removeItem(STORAGE_KEYS.QUIZ_ATTEMPTS);
    localStorage.removeItem(STORAGE_KEYS.LAST_POSITION);
    return true;
  } catch (e) {
    return false;
  }
}
