import React, { useState, useEffect } from 'react';
import { isTeacher } from '../firebase';
import './OnboardingModal.css';

/**
 * Komponen OnboardingModal
 * Modal pop-up panduan interaktif penggunaan website TitraLab PhET.
 * - Muncul otomatis satu kali saat pengguna baru pertama kali login.
 * - Dapat dibuka kembali kapan saja via tombol 'Petunjuk Penggunaan Website'.
 * - Memiliki konten langkah bertahap yang disesuaikan berdasarkan peran (Guru vs Siswa).
 */
export default function OnboardingModal({ isOpen, onClose, currentUser, onNavigate }) {
  const [currentStep, setCurrentStep] = useState(0);

  // Reset ke langkah pertama setiap kali modal dibuka
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
    }
  }, [isOpen]);

  // Navigasi keyboard (Panah Kiri/Kanan & Escape)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose && onClose(true);
      } else if (e.key === 'ArrowRight') {
        setCurrentStep((prev) => Math.min(prev + 1, totalSteps - 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentStep((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentStep]);

  if (!isOpen) return null;

  const userIsTeacher = isTeacher(currentUser);

  // =========================================================================
  // KONTEN PANDUAN SISWA (STUDENT ONBOARDING STEPS)
  // =========================================================================
  const studentSteps = [
    {
      id: 'welcome',
      roleBadge: 'Panduan Pembelajar • Pengenalan',
      icon: '🧪',
      tag: 'Selamat Datang',
      title: 'Selamat Datang di TitraLab PhET!',
      subtitle: 'Laboratorium Virtual Kimia Asam Basa SMA Kelas XI',
      description:
        'TitraLab PhET dirancang khusus untuk membantu Anda memahami konsep kimia larutan asam basa secara visual, interaktif, dan terstruktur sesuai Kurikulum Merdeka.',
      features: [
        {
          icon: '🔬',
          title: 'Praktikum Virtual Mandiri',
          desc: 'Simulasi resmi PhET University of Colorado langsung dari peramban tanpa perlu instalasi.'
        },
        {
          icon: '📚',
          title: 'Materi Terintegrasi',
          desc: 'Tiga modul lengkap: Teori Asam Basa, Kekuatan Asam Basa, dan Titrasi Volumetri.'
        },
        {
          icon: '📊',
          title: 'Progres & Evaluasi Otomatis',
          desc: 'Skor latihan kuis dan progres penyelesaian modul tersimpan aman di akun Anda.'
        }
      ]
    },
    {
      id: 'modules-lab',
      roleBadge: 'Fitur Utama • Modul & Lab Virtual',
      icon: '📚',
      tag: 'Modul & Lab Virtual',
      title: 'Eksplorasi Modul & Simulasi PhET',
      subtitle: 'Pahami Teori Kimia dan Amati Visualisasi Molekuler',
      description:
        'Akses menu Modul di sidebar untuk mulai mempelajari materi pembelajaran dan mencoba simulasi interaktif.',
      features: [
        {
          icon: '🧪',
          title: 'Modul 01: Asam Basa & Indikator',
          desc: 'Pelajari konsep Arrhenius, Brønsted-Lowry, Lewis, serta trayek indikator lakmus.'
        },
        {
          icon: '🔬',
          title: 'Lab Virtual pH Scale Basics',
          desc: 'Uji nilai pH air murni, sabun, jus buah, asam lambung, dan larutan lainnya secara langsung.'
        },
        {
          icon: '✅',
          title: 'Tombol Selesai Modul',
          desc: 'Tandai modul yang telah tuntas dipelajari agar tercatat di dashboard dan profil belajar Anda.'
        }
      ]
    },
    {
      id: 'calculator',
      roleBadge: 'Fitur Utama • Kalkulator pH',
      icon: '🔢',
      tag: 'Kalkulator pH Virtual',
      title: 'Hitung pH Larutan Kimia Seketika',
      subtitle: 'Kalkulator Akurat Lengkap dengan Penurunan Rumus',
      description:
        'Gunakan menu Kalkulator untuk menghitung nilai pH dan konsentrasi ion larutan asam basa secara cepat.',
      features: [
        {
          icon: '⚡',
          title: 'Mendukung 4 Kategori Larutan',
          desc: 'Asam Kuat, Basa Kuat, Asam Lemah (dengan nilai Ka), dan Basa Lemah (dengan nilai Kb).'
        },
        {
          icon: '📐',
          title: 'Langkah Penurunan Rumus',
          desc: 'Menampilkan penurunan konsentrasi [H⁺] atau [OH⁻], nilai pOH, hingga pH akhir.'
        },
        {
          icon: '🎯',
          title: 'Validasi Input Ilmiah',
          desc: 'Membimbing Anda memasukkan nilai konsentrasi (M) dan valensi yang valid tanpa salah hitung.'
        }
      ]
    },
    {
      id: 'quiz',
      roleBadge: 'Fitur Utama • Kuis Pemahaman',
      icon: '📝',
      tag: 'Kuis Evaluasi Mandiri',
      title: 'Uji Pemahaman & Dapatkan Pembahasan',
      subtitle: 'Latihan 5 Butir Soal Acak dengan Evaluasi Instan',
      description:
        'Uji pemahaman mandiri Anda melalui menu Kuis. Jawaban dan hasil evaluasi tersimpan aman ke database Guru.',
      features: [
        {
          icon: '🎲',
          title: 'Soal & Opsi Teracak Otomatis',
          desc: 'Setiap sesi kuis mengacak urutan soal dan pilihan jawaban untuk latihan yang objektif.'
        },
        {
          icon: '💡',
          title: 'Kunci & Pembahasan Konsep',
          desc: 'Kunci jawaban dan penjelasan konsep mendalam akan terbuka setelah Anda menekan tombol Periksa Jawaban.'
        },
        {
          icon: '🏆',
          title: 'Standar Ketuntasan KKTP 75',
          desc: 'Dapatkan status Tuntas atau Perlu Bimbingan serta kesempatan mengulang kuis tanpa batas.'
        }
      ]
    },
    {
      id: 'profile-help',
      roleBadge: 'Akses Panduan • Selalu Tersedia',
      icon: '💡',
      tag: 'Profil & Petunjuk Penggunaan',
      title: 'Pantau Progres & Buka Panduan Kapan Saja',
      subtitle: 'Kemudahan Akses dan Kontrol Akun Pembelajaran',
      description:
        'Selamat memulai pembelajaran! Anda memiliki kendali penuh atas akun dan panduan belajar Anda.',
      features: [
        {
          icon: '👤',
          title: 'Menu Profil Siswa',
          desc: 'Lihat ringkasan modul yang telah Anda selesaikan serta riwayat skor kuis kimia Anda.'
        },
        {
          icon: '⚙️',
          title: 'Pengaturan Tema Gelap / Terang',
          desc: 'Sesuaikan kenyamanan mata dengan pilihan mode gelap laboratorium atau mode terang.'
        },
        {
          icon: '🧭',
          title: 'Tombol Petunjuk Website',
          desc: 'Anda dapat membuka kembali panduan interaktif ini kapan saja melalui tombol "Petunjuk Website" di sidebar bawah atau footer.'
        }
      ]
    }
  ];

  // =========================================================================
  // KONTEN PANDUAN GURU (TEACHER ONBOARDING STEPS)
  // =========================================================================
  const teacherSteps = [
    {
      id: 'welcome-teacher',
      roleBadge: 'Panduan Pendidik • Pendidik Kimia Resmi',
      icon: '👨‍🏫',
      tag: 'Ruang Pendidik',
      title: 'Selamat Datang, Bapak/Ibu Guru!',
      subtitle: 'Pusat Pembelajaran & Pemantauan TitraLab PhET Kimia SMA XI',
      description:
        'TitraLab PhET dilengkapi ruang khusus pendidik untuk mendampingi praktikum virtual kimia asam basa, demonstrasi kelas, serta pemantauan ketuntasan belajar siswa (KKTP) secara real-time.',
      features: [
        {
          icon: '📊',
          title: 'Monitoring Kelas Real-Time',
          desc: 'Pantau riwayat hasil kuis dan perkembangan belajar siswa secara langsung dari database Firestore.'
        },
        {
          icon: '💻',
          title: 'Demonstrasi Praktikum PhET',
          desc: 'Tampilkan simulasi PhET interaktif di proyektor kelas tanpa repot menginstal software tambahan.'
        },
        {
          icon: '📋',
          title: 'Bahan Ajar & LKPD Terpadu',
          desc: 'Materi terstruktur berbasis Kurikulum Merdeka yang siap digunakan dalam kegiatan belajar mengajar.'
        }
      ]
    },
    {
      id: 'modules-demo',
      roleBadge: 'Fitur Pendidik • Modul & Demonstrasi PhET',
      icon: '📚',
      tag: 'Bahan Ajar Praktikum',
      title: 'Modul Ajar & Simulasi Demonstrasi',
      subtitle: 'Fasilitasi Pembelajaran Aktif Berbasis Inquiry Ilmiah',
      description:
        'Manfaatkan modul dan simulasi PhET terintegrasi untuk menjelaskan konsep mikroskopis keasaman larutan.',
      features: [
        {
          icon: '🧪',
          title: 'Visualisasi Skala pH Makro & Mikro',
          desc: 'Bantu siswa membedakan tingkat ionisasi larutan asam kuat, asam lemah, dan netral.'
        },
        {
          icon: '🎨',
          title: 'Laboratorium Indikator Warna',
          desc: 'Demonstrasikan perubahan warna lakmus merah dan biru sesuai trayek pH larutan.'
        },
        {
          icon: '📑',
          title: 'Penugasan Terarah',
          desc: 'Arahkan siswa menyelesaikan kegiatan di lab virtual sebelum mengerjakan evaluasi mandiri.'
        }
      ]
    },
    {
      id: 'calculator-teacher',
      roleBadge: 'Fitur Pendidik • Kalkulator pH',
      icon: '🔢',
      tag: 'Validasi & Penurunan Rumus',
      title: 'Kalkulator pH untuk Pembuatan Soal',
      subtitle: 'Verifikasi Nilai Konsentrasi dan Penurunan Rumus Kimia',
      description:
        'Validasi soal perhitungan asam basa dan kunci jawaban secara cepat dengan kalkulator kimia virtual.',
      features: [
        {
          icon: '⚡',
          title: 'Perhitungan Cepat dan Akurat',
          desc: 'Mendukung perhitungan konsentrasi [H⁺], [OH⁻], derajat disosiasi, hingga nilai pH larutan.'
        },
        {
          icon: '📐',
          title: 'Turunan Rumus Bertahap',
          desc: 'Tunjukkan langkah sistematis penurunan rumus pH larutan di depan kelas dengan jelas.'
        },
        {
          icon: '⚖️',
          title: 'Validasi Nilai Ka & Kb',
          desc: 'Mudah memeriksa perhitungan kesetimbangan asam lemah dan basa lemah pada berbagai konsentrasi.'
        }
      ]
    },
    {
      id: 'teacher-panel',
      roleBadge: 'Fitur Unggulan Guru • Panel Guru Resmi',
      icon: '📊',
      tag: 'Eksklusif Akun Pendidik',
      title: 'Dashboard Panel Guru Terpadu',
      subtitle: 'Rekapitulasi Nilai Siswa, Ketuntasan KKTP, & Analisis Butir Soal',
      description:
        'Hanya akun Pendidik Resmi yang memiliki akses ke menu Panel Guru. Pantau perkembangan seluruh siswa secara langsung.',
      features: [
        {
          icon: '👥',
          title: 'Rekapitulasi Nilai Siswa Real-Time',
          desc: 'Melihat nama lengkap siswa, waktu pengerjaan, skor evaluasi kuis, dan status ketuntasan (KKTP ≥ 75).'
        },
        {
          icon: '🔍',
          title: 'Analisis Frekuensi & Miskonsepsi',
          desc: 'Amati distribusi pilihan jawaban siswa (opsi A, B, C, D) untuk mengidentifikasi butir soal yang mengalami miskonsepsi.'
        },
        {
          icon: '📥',
          title: 'Ekspor Data ke Berkas CSV',
          desc: 'Unduh seluruh laporan pengerjaan kuis siswa ke dalam file CSV untuk arsip penilaian sekolah.'
        }
      ]
    },
    {
      id: 'support-guide',
      roleBadge: 'Akses Panduan • Selalu Tersedia',
      icon: '💡',
      tag: 'Pusat Bantuan & Petunjuk',
      title: 'Panduan Siap Diakses Kapan Saja',
      subtitle: 'Kemudahan Navigasi dan Bantuan bagi Pendidik',
      description:
        'Seluruh fitur siap digunakan untuk mendampingi pembelajaran kimia asam basa kelas XI yang interaktif dan menyenangkan.',
      features: [
        {
          icon: '🧭',
          title: 'Tombol Petunjuk Penggunaan Website',
          desc: 'Bapak/Ibu dapat membuka kembali panduan onboarding ini kapan saja melalui tombol "Petunjuk Website" di sidebar bawah atau footer.'
        },
        {
          icon: '❓',
          title: 'Pusat Bantuan & FAQ',
          desc: 'Halaman Bantuan menyediakan panduan teknis simulasi PhET dan rumus perhitungan kalkulator.'
        },
        {
          icon: '🚀',
          title: 'Mulai Pengajaran',
          desc: 'Klik tombol Selesai di bawah untuk menutup panduan dan langsung menuju ruang kerja TitraLab.'
        }
      ]
    }
  ];

  const steps = userIsTeacher ? teacherSteps : studentSteps;
  const totalSteps = steps.length;
  const stepData = steps[currentStep] || steps[0];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === totalSteps - 1;

  const handleNext = () => {
    if (isLastStep) {
      onClose && onClose(true);
    } else {
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps - 1));
    }
  };

  const handlePrev = () => {
    if (!isFirstStep) {
      setCurrentStep((prev) => Math.max(0, prev - 1));
    }
  };

  const handleSkip = () => {
    onClose && onClose(true);
  };

  const handleJumpToStep = (index) => {
    setCurrentStep(index);
  };

  return (
    <div
      className="onboarding-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-step-title"
      onClick={(e) => {
        // Klik di luar kartu menutup modal
        if (e.target === e.currentTarget) {
          handleSkip();
        }
      }}
    >
      <div className="onboarding-card">
        {/* ===================================================================
            HEADER MODAL ONBOARDING
            =================================================================== */}
        <div className="onboarding-card-header">
          <div className="onboarding-badge-group">
            <span className={`onboarding-role-pill ${userIsTeacher ? 'pill-teacher' : 'pill-student'}`}>
              {stepData.roleBadge}
            </span>
            <span className="onboarding-step-counter">
              Langkah <strong>{currentStep + 1}</strong> dari <strong>{totalSteps}</strong>
            </span>
          </div>

          <button
            type="button"
            className="onboarding-close-btn"
            onClick={handleSkip}
            aria-label="Tutup panduan penggunaan"
            title="Tutup (Esc)"
          >
            ✕
          </button>
        </div>

        {/* ===================================================================
            BODY KONTEN ONBOARDING (LANGKAH AKTIF)
            =================================================================== */}
        <div className="onboarding-card-body">
          {/* Ikon Langkah dengan Efek Glowing Laboratorium */}
          <div className="onboarding-hero-row">
            <div className="onboarding-icon-avatar" aria-hidden="true">
              <span className="onboarding-emoji">{stepData.icon}</span>
            </div>
            <div className="onboarding-hero-text">
              <span className="onboarding-step-tag">{stepData.tag}</span>
              <h2 id="onboarding-step-title" className="onboarding-title">
                {stepData.title}
              </h2>
              <p className="onboarding-subtitle">{stepData.subtitle}</p>
            </div>
          </div>

          <p className="onboarding-description">{stepData.description}</p>

          {/* Kotak-kotak Fitur Inti per Langkah */}
          <div className="onboarding-features-grid">
            {stepData.features.map((feat, idx) => (
              <div key={idx} className="onboarding-feature-item">
                <div className="onboarding-feature-icon" aria-hidden="true">
                  {feat.icon}
                </div>
                <div className="onboarding-feature-text">
                  <h4 className="onboarding-feature-heading">{feat.title}</h4>
                  <p className="onboarding-feature-desc">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ===================================================================
            FOOTER KONTROL NAVIGASI (KEMBALI, INDIKATOR TITIK, SELANJUTNYA)
            =================================================================== */}
        <div className="onboarding-card-footer">
          {/* Tombol Lewati */}
          <button
            type="button"
            className="onboarding-btn-skip"
            onClick={handleSkip}
            title="Lewati seluruh panduan ini"
          >
            Lewati Panduan
          </button>

          {/* Indikator Titik Langkah (Dapat Diklik untuk Lompat) */}
          <div className="onboarding-dots-nav" role="tablist" aria-label="Langkah panduan">
            {steps.map((step, idx) => {
              const isActive = idx === currentStep;
              const isPassed = idx < currentStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Buka langkah ${idx + 1}: ${step.tag}`}
                  className={`onboarding-dot ${isActive ? 'is-active' : ''} ${isPassed ? 'is-passed' : ''}`}
                  onClick={() => handleJumpToStep(idx)}
                />
              );
            })}
          </div>

          {/* Tombol Aksi Kanan (Kembali & Selanjutnya / Selesai) */}
          <div className="onboarding-actions-right">
            {!isFirstStep && (
              <button
                type="button"
                className="onboarding-btn-back"
                onClick={handlePrev}
              >
                ← Kembali
              </button>
            )}

            <button
              type="button"
              className="onboarding-btn-primary"
              onClick={handleNext}
            >
              {isLastStep ? (
                <span>Selesai &amp; Mulai Eksplorasi ✓</span>
              ) : (
                <span>Selanjutnya →</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
