import React, { useState, useEffect } from 'react';
import { daftarSoalKuis } from '../data/kuis';
import { 
  saveQuizProgress, 
  getQuizProgress,
  saveQuizSubmission,
  getQuizSubmission,
  clearQuizSubmission,
  saveQuizDraft,
  getQuizDraft,
  clearQuizDraft,
  getOrCreateAnonStudentId,
  incrementQuizAttemptCount,
  getQuizAttemptCount
} from '../utils/storage';
import { saveQuizResultToFirestore, auth } from '../firebase';
import { resolveStudentProfileName } from '../utils/auth';

/**
 * Komponen KuisSection
 * Kuis Pemahaman Asam Basa Kimia SMA Kelas XI
 * Fitur:
 * 1. Siswa mengisi seluruh jawaban terlebih dahulu (opsi dapat diubah bebas sebelum dikumpulkan).
 * 2. Memastikan seluruh soal terisi sebelum dapat disubmit.
 * 3. Kunci jawaban, status benar/salah, dan pembahasan lengkap per soal muncul setelah submit.
 * 4. Pengerjaan kuis dan jawaban siswa TERSIMPAN di localStorage sehingga saat halaman di-refresh,
 *    jawaban dan hasil evaluasi siswa TIDAK hilang.
 * 5. Tersinkronisasi otomatis dengan Firestore untuk pemantauan Panel Guru resmi.
 * 6. Tersedia tombol untuk mengulang dan mengacak kembali kuis dari awal.
 */
export default function KuisSection({ currentUser, onNavigate }) {
  const activeUid = currentUser?.uid || 'guest';
  const [soalAcak, setSoalAcak] = useState([]);
  const [jawabanSiswa, setJawabanSiswa] = useState({}); // { [soalId]: pilihanId }
  const [sudahDiserahkan, setSudahDiserahkan] = useState(false);
  const [pesanValidasi, setPesanValidasi] = useState('');
  const [riwayatSkor, setRiwayatSkor] = useState(null);
  const [isSavingToFirestore, setIsSavingToFirestore] = useState(false);
  const [firestoreSaveStatus, setFirestoreSaveStatus] = useState(null); // { success: boolean, message: string }

  // Algoritma Fisher-Yates Shuffle untuk pengacakan soal & opsi
  const acakArray = (arr) => {
    const duplikat = [...arr];
    for (let i = duplikat.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [duplikat[i], duplikat[j]] = [duplikat[j], duplikat[i]];
    }
    return duplikat;
  };

  // Buat sesi kuis baru dengan soal dan pilihan teracak
  const inisialisasiKuisBaru = () => {
    clearQuizSubmission(activeUid);
    clearQuizDraft(activeUid);
    const teracak = acakArray(daftarSoalKuis).map(soal => ({
      ...soal,
      pilihan: acakArray(soal.pilihan)
    }));
    setSoalAcak(teracak);
    setJawabanSiswa({});
    setSudahDiserahkan(false);
    setPesanValidasi('');
    setFirestoreSaveStatus(null);
    setRiwayatSkor(getQuizProgress(activeUid));
    // Simpan susunan soal teracak ke draft agar tidak berubah saat halaman di-refresh
    saveQuizDraft({
      soalAcak: teracak,
      jawabanSiswa: {}
    }, activeUid);
  };

  // Inisialisasi: pulihkan sesi yang telah disubmit atau draft pengerjaan yang sedang berjalan terisolasi per-UID
  useEffect(() => {
    // 1. Prioritas utama: jika ada sesi kuis yang telah selesai disubmit untuk akun aktif ini
    const sesiTersimpan = getQuizSubmission(activeUid);
    if (sesiTersimpan && sesiTersimpan.sudahDiserahkan && Array.isArray(sesiTersimpan.soalAcak) && sesiTersimpan.soalAcak.length > 0) {
      setSoalAcak(sesiTersimpan.soalAcak);
      setJawabanSiswa(sesiTersimpan.jawabanSiswa || {});
      setSudahDiserahkan(true);
      setRiwayatSkor({
        skor: sesiTersimpan.skor,
        benar: sesiTersimpan.benar,
        total: sesiTersimpan.total
      });
      return;
    }

    // 2. Jika belum disubmit, periksa apakah ada draft pengerjaan tersimpan saat refresh
    const draft = getQuizDraft(activeUid);
    if (draft && Array.isArray(draft.soalAcak) && draft.soalAcak.length > 0) {
      setSoalAcak(draft.soalAcak);
      setJawabanSiswa(draft.jawabanSiswa || {});
      setSudahDiserahkan(false);
      setRiwayatSkor(getQuizProgress(activeUid));
      return;
    }

    // 3. Jika belum ada draft maupun sesi, buat kuis baru
    inisialisasiKuisBaru();
  }, [activeUid]);

  // Saat siswa memilih atau mengganti pilihan opsi (disimpan seketika ke draft localStorage terisolasi per-UID)
  const handlePilihOpsi = (soalId, pilihanId) => {
    if (sudahDiserahkan) return; // Kunci pilihan jika kuis sudah diserahkan

    const updatedJawaban = {
      ...jawabanSiswa,
      [soalId]: pilihanId
    };
    setJawabanSiswa(updatedJawaban);
    setPesanValidasi('');

    // Simpan jawaban seketika ke localStorage agar tidak hilang saat siswa me-refresh halaman
    saveQuizDraft({
      soalAcak,
      jawabanSiswa: updatedJawaban
    }, activeUid);
  };

  // Menyerahkan dan memeriksa jawaban seluruh soal
  const handlePeriksaJawaban = async () => {
    // 1. Validasi: pastikan semua soal telah terisi
    const belumTerisi = soalAcak.filter(soal => !jawabanSiswa[soal.id]);
    if (belumTerisi.length > 0) {
      setPesanValidasi(
        `Harap jawab seluruh soal terlebih dahulu! Masih ada ${belumTerisi.length} dari ${soalAcak.length} soal yang belum Anda isi.`
      );
      // Gulir ke soal pertama yang belum dijawab
      const firstUnansweredId = `soal-card-${belumTerisi[0].id}`;
      const el = document.getElementById(firstUnansweredId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // 2. Cek status autentikasi akun Firebase (Wajib login untuk mengirim hasil kuis ke Firestore)
    const activeAuthUser = auth?.currentUser;
    const studentUid = activeAuthUser?.uid || currentUser?.uid;
    const studentEmail = activeAuthUser?.email || currentUser?.email || '';

    if (!studentUid) {
      setPesanValidasi(
        'Siswa wajib masuk (login) dengan akun terdaftar terlebih dahulu agar hasil kuis dapat tersimpan ke database nilai Guru (Cloud Firestore).'
      );
      window.scrollTo({ top: 200, behavior: 'smooth' });
      return;
    }

    // 3. Hitung jumlah jawaban benar dan skor
    let hitungBenar = 0;
    soalAcak.forEach(soal => {
      const terpilihId = jawabanSiswa[soal.id];
      const opsi = soal.pilihan.find(p => p.id === terpilihId);
      if (opsi && opsi.benar) {
        hitungBenar++;
      }
    });

    const skor = Math.round((hitungBenar / soalAcak.length) * 100);

    // 4. Catat penambahan jumlah percobaan kuis
    const currentAttempt = incrementQuizAttemptCount(activeUid);

    // 5. Siapkan rincian jawaban per butir soal untuk analisis Panel Guru
    const rincianSoal = soalAcak.map(soal => {
      const terpilihId = jawabanSiswa[soal.id];
      const opsiTerpilih = soal.pilihan.find(p => p.id === terpilihId);
      const opsiKunci = soal.pilihan.find(p => p.benar);
      return {
        soalId: soal.id,
        pertanyaan: soal.pertanyaan,
        jawabanTerpilihId: terpilihId || '',
        teksJawabanTerpilih: opsiTerpilih ? opsiTerpilih.teks : 'Tidak dijawab',
        kunciJawabanId: opsiKunci ? opsiKunci.id : '',
        teksKunciJawaban: opsiKunci ? opsiKunci.teks : '',
        isBenar: Boolean(opsiTerpilih && opsiTerpilih.benar),
        pembahasan: soal.pembahasan || ''
      };
    });

    // 6. Resolusi Nama Lengkap Siswa (bukan UID atau kode anonim)
    const resolvedName = resolveStudentProfileName(studentEmail, studentUid);
    const studentName = (resolvedName && resolvedName !== 'Siswa TitraLab') 
      ? resolvedName 
      : (activeAuthUser?.displayName || currentUser?.name || resolvedName || 'Siswa TitraLab');

    setIsSavingToFirestore(true);
    setPesanValidasi('');
    setFirestoreSaveStatus(null);

    // 7. Simpan hasil kuis ke Cloud Firestore
    const firestoreResult = await saveQuizResultToFirestore({
      studentId: studentUid,
      studentName: studentName,
      studentEmail: studentEmail,
      quizType: 'Kuis Pemahaman Asam Basa',
      skor,
      benar: hitungBenar,
      total: soalAcak.length,
      jawabanSiswa,
      rincianSoal,
      attemptCount: currentAttempt,
      submittedAt: new Date().toISOString()
    });

    setIsSavingToFirestore(false);

    // KETENTUAN PENTING: Siswa TIDAK boleh mendapatkan notifikasi berhasil jika penyimpanan Firestore gagal
    if (!firestoreResult.success) {
      setFirestoreSaveStatus({
        success: false,
        message: firestoreResult.message || 'Gagal menyimpan hasil kuis ke database Cloud Firestore. Periksa koneksi internet Anda.'
      });
      // Jangan kunci jawaban dulu sehingga siswa dapat mencoba mengirim ulang
      window.scrollTo({ top: 200, behavior: 'smooth' });
      return;
    }

    // 8. Berhasil tersimpan di Cloud Firestore: simpan juga ke riwayat lokal terisolasi per-UID
    saveQuizSubmission({
      soalAcak,
      jawabanSiswa,
      sudahDiserahkan: true,
      skor,
      benar: hitungBenar,
      total: soalAcak.length,
      attemptCount: currentAttempt,
      rincianSoal,
      studentName,
      studentEmail
    }, activeUid);

    saveQuizProgress(skor, hitungBenar, soalAcak.length, activeUid);
    setRiwayatSkor({ skor, benar: hitungBenar, total: soalAcak.length });
    setSudahDiserahkan(true);
    clearQuizDraft(activeUid); // Bersihkan draft karena kuis telah resmi diserahkan
    setFirestoreSaveStatus({
      success: true,
      message: `Hasil kuis berhasil terkirim dan tercatat di database nilai Guru Resmi atas nama ${studentName}.`
    });

    // Gulir halus ke hasil kuis
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleUlangiKuis = () => {
    if (!sudahDiserahkan && Object.keys(jawabanSiswa).length > 0) {
      const konfirmasi = window.confirm(
        'Apakah Anda yakin ingin mengulang kuis? Jawaban yang telah Anda pilih akan direset dan soal akan diacak kembali.'
      );
      if (!konfirmasi) return;
    }
    inisialisasiKuisBaru();
    window.scrollTo({ top: 200, behavior: 'smooth' });
  };

  const totalSoal = soalAcak.length;
  const jumlahTerisi = Object.keys(jawabanSiswa).length;
  const semuaTerisi = totalSoal > 0 && jumlahTerisi === totalSoal;

  // Hitung hasil jika kuis sudah diserahkan
  let jumlahBenar = 0;
  if (sudahDiserahkan) {
    soalAcak.forEach(soal => {
      const terpilihId = jawabanSiswa[soal.id];
      const opsi = soal.pilihan.find(p => p.id === terpilihId);
      if (opsi && opsi.benar) jumlahBenar++;
    });
  }
  const nilaiAkhir = totalSoal > 0 ? Math.round((jumlahBenar / totalSoal) * 100) : 0;

  return (
    <section className="lab-feature-section" id="kuis" aria-labelledby="quiz-heading">
      <div className="container">
        {/* Header Kuis */}
        <div className="section-header">
          <div className="section-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>Uji Pemahaman Mandiri</span>
          </div>
          <h2 id="quiz-heading" className="section-title">
            Kuis Pemahaman <span className="text-highlight">Kimia Asam Basa</span>
          </h2>
          <p className="section-subtitle">
            {sudahDiserahkan 
              ? 'Hasil pengerjaan dan pembahasan kuis Anda tersimpan aman di peramban ini. Pelajari setiap pembahasan di bawah atau ulangi kuis untuk latihan baru.'
              : 'Jawab seluruh pertanyaan di bawah ini terlebih dahulu. Kunci jawaban, skor evaluasi, dan pembahasan konsep setiap butir soal akan tampil lengkap setelah Anda mengumpulkan jawaban.'}
          </p>
        </div>

        {/* Banner Ringkasan Hasil (Tampil Setelah Siswa Memeriksa Jawaban) */}
        {sudahDiserahkan && (
          <div className="quiz-summary-banner" role="status">
            <div className="summary-icon" aria-hidden="true">
              {nilaiAkhir >= 80 ? '🏆' : '📚'}
            </div>
            <div className="summary-content">
              <span className="summary-badge">Hasil Evaluasi Kuis (Tersimpan)</span>
              <h3 className="summary-title">
                {nilaiAkhir >= 80 ? 'Hasil Sangat Memuaskan!' : 'Evaluasi Pengerjaan Kuis'}
              </h3>
              <p className="summary-desc">
                Skor Akhir Anda: <strong>{nilaiAkhir} / 100</strong> ({jumlahBenar} dari {totalSoal} soal dijawab dengan benar).
              </p>
              <p className="summary-tip">
                {nilaiAkhir >= 80 
                  ? 'Pemahaman Anda pada konsep teori asam basa dan perhitungan pH sudah sangat baik! Periksa pembahasan setiap butir soal di bawah untuk memperdalam konsep.' 
                  : 'Tetap semangat! Pelajari pembahasan dan kunci jawaban pada setiap butir soal di bawah, kemudian ulangi kuis untuk memperkuat pemahaman.'}
              </p>
              {firestoreSaveStatus?.success && (
                <div className="firestore-live-badge-card" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: 'rgba(34, 197, 94, 0.15)', border: '1px solid rgba(34, 197, 94, 0.4)', borderRadius: '8px', color: '#4ade80', fontSize: '0.85rem', marginTop: '10px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }}></span>
                  <span>{firestoreSaveStatus.message}</span>
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn btn-hero-primary"
              onClick={handleUlangiKuis}
            >
              🔄 Ulangi & Acak Kuis Kembali
            </button>
          </div>
        )}

        {/* Bar Status Progres Pengerjaan */}
        <div className="quiz-status-bar">
          <div className="quiz-progress-info">
            <span className="progress-status-text">
              {sudahDiserahkan ? (
                <>Status: <strong>Telah Selesai & Dikumpulkan</strong> (Hasil Tersimpan)</>
              ) : (
                <>Status Pengerjaan: <strong>{jumlahTerisi}</strong> dari <strong>{totalSoal}</strong> soal telah terisi</>
              )}
              {semuaTerisi && !sudahDiserahkan && (
                <span className="text-ready-pill"> ✓ Siap Dikumpulkan</span>
              )}
            </span>
            <div className="quiz-progress-track">
              <div 
                className="quiz-progress-fill" 
                style={{ width: `${(jumlahTerisi / (totalSoal || 1)) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="quiz-status-actions">
            {!sudahDiserahkan && jumlahTerisi > 0 && (
              <span 
                className="badge-saved-score"
                style={{
                  background: 'rgba(56, 189, 248, 0.12)',
                  borderColor: 'rgba(56, 189, 248, 0.4)',
                  color: '#38bdf8'
                }}
                title="Jawaban Anda tersimpan otomatis di browser, aman saat halaman di-refresh"
              >
                💾 <strong>{jumlahTerisi}</strong> Soal Tersimpan
              </span>
            )}
            {riwayatSkor && !sudahDiserahkan && (
              <span className="badge-saved-score">
                Nilai Sebelumnya: <strong>{riwayatSkor.skor}</strong> ({riwayatSkor.benar}/{riwayatSkor.total} benar)
              </span>
            )}
            <button
              type="button"
              className="btn btn-secondary-sm"
              onClick={handleUlangiKuis}
              title="Reset jawaban dan acak kembali urutan soal"
            >
              🔄 Reset & Acak Soal
            </button>
          </div>
        </div>

        {/* Pesan Peringatan Jika Masih Ada Soal yang Belum Terisi */}
        {pesanValidasi && (
          <div className="calc-alert-error quiz-validation-alert" role="alert">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div className="alert-content">
              <strong>Perhatian:</strong> {pesanValidasi}
            </div>
          </div>
        )}

        {/* Pesan Status Kendala Penyimpanan Firestore */}
        {firestoreSaveStatus && !firestoreSaveStatus.success && (
          <div className="calc-alert-error quiz-validation-alert" role="alert" style={{ marginBottom: '1.5rem', borderColor: '#ef4444' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div className="alert-content">
              <strong>Gagal Menyimpan ke Cloud Firestore:</strong> {firestoreSaveStatus.message}
              <div style={{ marginTop: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary-sm"
                  onClick={handlePeriksaJawaban}
                  disabled={isSavingToFirestore}
                >
                  {isSavingToFirestore ? 'Sedang Menyimpan...' : '🔄 Coba Kirim Ulang ke Database Firestore'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Daftar Kartu Soal Kuis */}
        <div className="quiz-container">
          {soalAcak.map((soal, sIdx) => {
            const terpilihId = jawabanSiswa[soal.id];
            const isAnswered = Boolean(terpilihId);
            const opsiTerpilih = soal.pilihan.find(p => p.id === terpilihId);
            const isCorrect = Boolean(opsiTerpilih?.benar);

            // Kelas kartu dinamis
            let cardClass = 'quiz-card';
            if (sudahDiserahkan) {
              cardClass += isCorrect ? ' card-answered-correct' : ' card-answered-wrong';
            } else if (isAnswered) {
              cardClass += ' card-selected-active';
            }

            return (
              <div 
                key={soal.id} 
                id={`soal-card-${soal.id}`}
                className={cardClass}
              >
                {/* Header Soal */}
                <div className="quiz-question-header">
                  <div className="quiz-q-meta">
                    <span className="question-number">Nomor {sIdx + 1}</span>

                    {/* Status Badge */}
                    {!sudahDiserahkan ? (
                      <span className={`status-pill ${isAnswered ? 'pill-filled' : 'pill-empty'}`}>
                        {isAnswered ? '✓ Terjawab' : 'Belum Dijawab'}
                      </span>
                    ) : (
                      <span className={`status-pill ${isCorrect ? 'pill-correct' : 'pill-wrong'}`}>
                        {isCorrect ? '✓ Jawaban Anda Benar' : '✕ Jawaban Anda Kurang Tepat'}
                      </span>
                    )}
                  </div>
                  <p className="question-text">{soal.pertanyaan}</p>
                </div>

                {/* Pilihan Jawaban */}
                <div className="quiz-options" role="radiogroup" aria-labelledby={`soal-card-${soal.id}`}>
                  {soal.pilihan.map((pil, pIdx) => {
                    const isSelected = terpilihId === pil.id;
                    let optionClass = 'quiz-option';

                    if (!sudahDiserahkan) {
                      // Fase pengerjaan: hanya tandai yang sedang dipilih siswa
                      if (isSelected) optionClass += ' selected';
                    } else {
                      // Fase hasil: tampilkan kunci dan status jawaban
                      if (pil.benar) {
                        optionClass += ' correct'; // Kunci jawaban selalu hijau
                      } else if (isSelected && !pil.benar) {
                        optionClass += ' wrong'; // Pilihan salah siswa berwarna merah
                      } else {
                        optionClass += ' dimmed';
                      }
                    }

                    return (
                      <button
                        key={pil.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        disabled={sudahDiserahkan}
                        className={optionClass}
                        onClick={() => handlePilihOpsi(soal.id, pil.id)}
                      >
                        <span className="option-alpha">
                          {String.fromCharCode(65 + pIdx)}
                        </span>
                        <span className="option-label">{pil.teks}</span>

                        {/* Indikator hanya tampil setelah kuis diserahkan */}
                        {sudahDiserahkan && pil.benar && (
                          <span className="option-mark mark-correct" aria-hidden="true">
                            ✓ Kunci Jawaban Benar
                          </span>
                        )}
                        {sudahDiserahkan && isSelected && !pil.benar && (
                          <span className="option-mark mark-wrong" aria-hidden="true">
                            ✕ Pilihan Anda
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Umpan Balik Penjelasan Konsep Setiap Butir Soal (HANYA MUNCUL SETELAH DISERAHKAN) */}
                {sudahDiserahkan && (
                  <div className={`quiz-feedback-box ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`}>
                    <div className="feedback-badge">
                      {isCorrect ? '🎉 Penjelasan Konsep:' : '💡 Pembahasan & Koreksi Konsep:'}
                    </div>
                    <p className="feedback-text">{soal.pembahasan}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bar Aksi Bawah: Tombol Periksa Jawaban atau Ulangi Kuis */}
        <div className="quiz-submit-action-area">
          {!sudahDiserahkan ? (
            <div className="submit-box-card">
              <div className="submit-box-info">
                <span className="submit-info-title">
                  {semuaTerisi 
                    ? '🎉 Seluruh soal telah berhasil Anda jawab!' 
                    : `⚠️ Masih ada ${totalSoal - jumlahTerisi} soal yang belum Anda isi.`}
                </span>
                <p className="submit-info-desc">
                  {semuaTerisi
                    ? 'Klik tombol di bawah ini untuk memeriksa jawaban, melihat perolehan skor, dan membuka pembahasan setiap butir soal.'
                    : 'Pastikan seluruh soal telah Anda jawab dengan lengkap sebelum memeriksa jawaban.'}
                </p>
              </div>

              <button
                type="button"
                className={`btn btn-hero-primary btn-submit-quiz ${(!semuaTerisi || isSavingToFirestore) ? 'btn-disabled-hint' : ''}`}
                onClick={handlePeriksaJawaban}
                disabled={!semuaTerisi || isSavingToFirestore}
              >
                {isSavingToFirestore ? (
                  <>
                    <span className="guru-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', display: 'inline-block', marginRight: '8px', verticalAlign: 'middle' }} aria-hidden="true"></span>
                    <span>Menyimpan ke Cloud Firestore...</span>
                  </>
                ) : (
                  <>
                    <span>Periksa Jawaban Kuis ({jumlahTerisi}/{totalSoal})</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="submit-box-card submit-box-done">
              <div className="submit-box-info">
                <span className="submit-info-title">Pembahasan & Hasil Kuis Tersimpan</span>
                <p className="submit-info-desc">
                  Hasil pengerjaan dan kunci jawaban Anda tetap tersimpan meskipun peramban di-refresh. Ingin menguji pemahaman kembali?
                </p>
              </div>
              <button
                type="button"
                className="btn btn-hero-primary"
                onClick={handleUlangiKuis}
              >
                🔄 Ulangi & Acak Kuis Kembali
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
