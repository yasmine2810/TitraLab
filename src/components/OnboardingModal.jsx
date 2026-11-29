import React, { useState, useEffect, useRef, useCallback } from 'react';
import { isTeacher } from '../firebase';
import './OnboardingModal.css';

/**
 * Komponen Onboarding Tour (Interactive Spotlight Walkthrough)
 * Menampilkan tur panduan langsung yang menyoroti elemen-elemen antarmuka website
 * (seperti Dashboard, Modul, Kalkulator pH, Kuis, Panel Guru, dan Pencarian)
 * persis seperti desain acuan yang diberikan pengguna.
 */
export default function OnboardingModal({
  isOpen,
  onClose,
  currentUser,
  onNavigate,
  onExpandSidebar
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState(null);
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0, placement: 'right' });
  const [isMeasuring, setIsMeasuring] = useState(true);
  const popoverRef = useRef(null);

  const userIsTeacher = isTeacher(currentUser);

  // =========================================================================
  // LANGKAH PANDUAN SISWA (STUDENT TOUR STEPS)
  // =========================================================================
  const studentSteps = [
    {
      id: 'tour-dashboard',
      target: '[data-tour="tour-dashboard"]',
      title: '1. Dashboard / Beranda',
      description:
        'Halaman utama untuk melihat ringkasan materi asam basa, tombol pintas modul simulasi PhET, kalkulator pH, serta alur belajar berurutan di TitraLab.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-modul',
      target: '[data-tour="tour-modul"]',
      title: '2. Tiga Modul & Lab Virtual PhET',
      description:
        'Pelajari Teori Asam Basa, Kekuatan Asam Basa, dan Titrasi Volumetri lengkap dengan simulasi interaktif PhET Colorado langsung dari peramban.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-kalkulator',
      target: '[data-tour="tour-kalkulator"]',
      title: '3. Kalkulator pH Virtual',
      description:
        'Hitung konsentrasi [H⁺], [OH⁻], nilai pH/pOH larutan asam kuat, basa kuat, asam lemah (Ka), dan basa lemah (Kb) disertai penurunan rumus lengkap.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-kuis',
      target: '[data-tour="tour-kuis"]',
      title: '4. Kuis Pemahaman Mandiri',
      description:
        'Latihan 5 butir soal interaktif acak dengan standar KKTP 75. Periksa jawaban Anda dan pelajari pembahasan konsep mendalam setelah kuis.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-search',
      target: '[data-tour="tour-search"]',
      title: '5. Pencarian Cerdas & Pintasan',
      description:
        'Cari materi kimia, rumus pH, titrasi, lakmus, atau menu aplikasi secara instan cukup dengan mengetik kata kunci atau menekan pintasan Ctrl + K.',
      preferredPlacement: 'bottom'
    },
    {
      id: 'tour-petunjuk',
      target: '[data-tour="tour-petunjuk"]',
      title: '6. Petunjuk Penggunaan Website',
      description:
        'Anda dapat membuka kembali tur panduan langkah ini kapan saja dengan mengeklik tombol "Petunjuk Website" di sidebar bawah atau banner footer.',
      preferredPlacement: 'right'
    }
  ];

  // =========================================================================
  // LANGKAH PANDUAN GURU (TEACHER TOUR STEPS)
  // =========================================================================
  const teacherSteps = [
    {
      id: 'tour-dashboard',
      target: '[data-tour="tour-dashboard"]',
      title: '1. Ruang Kerja Pendidik',
      description:
        'Portal utama untuk memantau ringkasan kelas, bahan ajar kimia asam basa, demonstrasi praktikum PhET, dan akses cepat ke seluruh instrumen TitraLab.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-modul',
      target: '[data-tour="tour-modul"]',
      title: '2. Modul Ajar & Praktikum PhET',
      description:
        'Gunakan modul bahan ajar asam basa dan simulasi interaktif PhET untuk demonstrasi konsep mikroskopis derajat ionisasi dan kurva titrasi di depan kelas.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-kalkulator',
      target: '[data-tour="tour-kalkulator"]',
      title: '3. Validasi & Kalkulator pH',
      description:
        'Verifikasi nilai konsentrasi molaritas, derajat ionisasi (α), tetapan Ka/Kb, dan penurunan rumus pH sebelum merancang instrumen evaluasi siswa.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-kuis',
      target: '[data-tour="tour-kuis"]',
      title: '4. Instrumen Kuis Siswa',
      description:
        'Bank soal kuis evaluasi 5 butir soal acak dengan penilaian otomatis berstandar KKTP 75 dan pembahasan konsep mendalam untuk siswa.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-panel-guru',
      target: '[data-tour="tour-panel-guru"]',
      title: '5. Panel Guru Eksklusif',
      description:
        'Fitur eksklusif guru: pantau nama dan nilai siswa secara real-time, analisis frekuensi butir soal untuk mendeteksi miskonsepsi, serta ekspor berkas CSV.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-search',
      target: '[data-tour="tour-search"]',
      title: '6. Pencarian Cerdas & Pintasan',
      description:
        'Temukan instrumen pembelajaran, modul kimia, konsep Ka/Kb, atau menu aplikasi secara instan dengan pencarian kata kunci atau tekan Ctrl + K.',
      preferredPlacement: 'bottom'
    },
    {
      id: 'tour-petunjuk',
      target: '[data-tour="tour-petunjuk"]',
      title: '7. Petunjuk Penggunaan Website',
      description:
        'Buka kembali tur panduan interaktif fitur ini kapan saja melalui menu "Petunjuk Website" di sidebar bawah atau tautan footer terpadu.',
      preferredPlacement: 'right'
    }
  ];

  const steps = userIsTeacher ? teacherSteps : studentSteps;
  const totalSteps = steps.length;
  const stepData = steps[currentStep] || steps[0];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === totalSteps - 1;

  // Reset ke langkah pertama setiap kali modal tur dibuka
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
    }
  }, [isOpen]);

  // Fungsi kalkulasi posisi spotlight dan popover kartu
  const updatePosition = useCallback(() => {
    if (!isOpen) return;

    const currentTargetSelector = stepData.target;
    // Jika target ada di sidebar, pastikan sidebar diperluas
    if (currentTargetSelector.includes('tour-dashboard') ||
        currentTargetSelector.includes('tour-modul') ||
        currentTargetSelector.includes('tour-kalkulator') ||
        currentTargetSelector.includes('tour-kuis') ||
        currentTargetSelector.includes('tour-panel-guru') ||
        currentTargetSelector.includes('tour-petunjuk')) {
      if (onExpandSidebar) onExpandSidebar();
    }

    const el = document.querySelector(currentTargetSelector);

    if (!el) {
      // Jika elemen target belum ada di DOM, gunakan fallback tengah layar
      setSpotlightRect(null);
      setPopoverPos({
        top: Math.max(20, (window.innerHeight - 240) / 2),
        left: Math.max(20, (window.innerWidth - 340) / 2),
        placement: 'center'
      });
      setIsMeasuring(false);
      return;
    }

    // Scroll elemen ke tampilan jika belum terlihat
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const rect = el.getBoundingClientRect();
    const pad = 6;
    const sRect = {
      top: Math.max(0, rect.top - pad),
      left: Math.max(0, rect.left - pad),
      width: rect.width + pad * 2,
      height: rect.height + pad * 2,
      borderRadius: 12
    };
    setSpotlightRect(sRect);

    // Dimensi perkiraan kartu popover
    const cardWidth = Math.min(340, window.innerWidth - 32);
    const cardHeight = popoverRef.current ? popoverRef.current.offsetHeight : 210;

    let targetTop = 0;
    let targetLeft = 0;
    let placement = stepData.preferredPlacement || 'right';

    const isMobile = window.innerWidth < 768;

    if (isMobile) {
      // Tampilan Mobile: posisikan di bawah elemen jika muat, atau di atas
      if (rect.bottom + cardHeight + 20 < window.innerHeight) {
        targetTop = rect.bottom + 14;
        placement = 'bottom';
      } else {
        targetTop = Math.max(16, rect.top - cardHeight - 14);
        placement = 'top';
      }
      targetLeft = Math.max(16, (window.innerWidth - cardWidth) / 2);
    } else {
      // Tampilan Desktop / Tablet
      if (placement === 'bottom') {
        targetTop = Math.min(window.innerHeight - cardHeight - 20, rect.bottom + 16);
        targetLeft = Math.max(20, Math.min(window.innerWidth - cardWidth - 20, rect.left));
      } else {
        // Placement 'right' (di samping kanan item sidebar)
        const canFitRight = rect.right + cardWidth + 24 <= window.innerWidth;
        if (canFitRight) {
          targetLeft = rect.right + 18;
          targetTop = Math.max(20, Math.min(window.innerHeight - cardHeight - 20, rect.top));
          placement = 'right';
        } else {
          // Jika tidak muat di kanan, posisikan di bawah elemen
          targetTop = Math.min(window.innerHeight - cardHeight - 20, rect.bottom + 16);
          targetLeft = Math.max(20, (window.innerWidth - cardWidth) / 2);
          placement = 'bottom';
        }
      }
    }

    setPopoverPos({ top: targetTop, left: targetLeft, placement });
    setIsMeasuring(false);
  }, [isOpen, stepData, onExpandSidebar]);

  // Efek perubahan langkah atau pembukaan
  useEffect(() => {
    if (!isOpen) return;

    setIsMeasuring(true);
    const timer = setTimeout(() => {
      updatePosition();
    }, 60);

    const handleWindowChange = () => {
      updatePosition();
    };

    window.addEventListener('resize', handleWindowChange);
    window.addEventListener('scroll', handleWindowChange, true);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleWindowChange);
      window.removeEventListener('scroll', handleWindowChange, true);
    };
  }, [isOpen, currentStep, updatePosition]);

  // Kontrol Navigasi Keyboard
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleSkip();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentStep, totalSteps]);

  if (!isOpen) return null;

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

  return (
    <div className="tour-overlay-portal" role="dialog" aria-modal="true" aria-labelledby="tour-step-title">
      {/* 1. Backdrop Transparan untuk Klik di Luar */}
      <div 
        className="tour-click-backdrop" 
        onClick={handleSkip}
        aria-hidden="true"
      />

      {/* 2. Spotlight Box Cutout dengan Glowing Border (Persis Desain Acuan) */}
      {spotlightRect && (
        <div
          className="tour-spotlight-box"
          style={{
            top: `${spotlightRect.top}px`,
            left: `${spotlightRect.left}px`,
            width: `${spotlightRect.width}px`,
            height: `${spotlightRect.height}px`,
            borderRadius: `${spotlightRect.borderRadius || 12}px`
          }}
          aria-hidden="true"
        />
      )}

      {/* Fallback Backdrop jika target rect belum terdeteksi */}
      {!spotlightRect && <div className="tour-fallback-backdrop" />}

      {/* 3. Kartu Popover Panduan (Sesuai Desain Tangkapan Layar Acuan) */}
      <div
        ref={popoverRef}
        className={`tour-popover-card placement-${popoverPos.placement} ${isMeasuring ? 'is-measuring' : ''}`}
        style={{
          top: `${popoverPos.top}px`,
          left: `${popoverPos.left}px`
        }}
      >
        {/* Header Popover: Badge Nomor Panduan & Tombol Tutup ✕ */}
        <div className="tour-popover-header">
          <span className="tour-badge-pill">
            ✦ Panduan {currentStep + 1}/{totalSteps}
          </span>
          <button
            type="button"
            className="tour-btn-close"
            onClick={handleSkip}
            title="Tutup panduan (Esc)"
            aria-label="Tutup panduan"
          >
            ✕
          </button>
        </div>

        {/* Judul & Deskripsi Langkah */}
        <div className="tour-popover-body">
          <h3 id="tour-step-title" className="tour-step-heading">
            {stepData.title}
          </h3>
          <p className="tour-step-text">
            {stepData.description}
          </p>
        </div>

        {/* Footer Navigasi: Lewati di Kiri, Kembali & Next/Selesai di Kanan */}
        <div className="tour-popover-footer">
          <button
            type="button"
            className="tour-btn-skip-link"
            onClick={handleSkip}
          >
            Lewati
          </button>

          <div className="tour-footer-buttons">
            {!isFirstStep && (
              <button
                type="button"
                className="tour-btn-back"
                onClick={handlePrev}
              >
                ← Kembali
              </button>
            )}

            <button
              type="button"
              className="tour-btn-next"
              onClick={handleNext}
            >
              {isLastStep ? 'Selesai ✓' : 'Next >'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
