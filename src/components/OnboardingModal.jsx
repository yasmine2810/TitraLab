import React, { useState, useEffect, useRef, useCallback } from 'react';
import { isTeacher } from '../firebase';
import './OnboardingModal.css';

/**
 * Komponen Onboarding Tour (Interactive Spotlight Walkthrough)
 * Menampilkan tur panduan langsung yang menyoroti elemen-elemen antarmuka website
 * (seperti Dashboard, Modul, Kalkulator pH, Kuis, Panel Guru, dan Pencarian).
 * 
 * Responsif penuh untuk HP / Mobile, Tablet, dan Desktop:
 * - Menyelesaikan masalah elemen off-screen (seperti sidebar drawer mobile) dengan
 *   pemetaan elemen target tampak (seperti kartu portal pada Beranda).
 * - Menghindari pemotongan teks / spotlight salah posisi dengan validasi ketat visibilitas elemen.
 * - Clamping posisi dan ukuran spotlight agar selalu presisi di dalam batas layar.
 * - Penempatan Popover Card yang proporsional, ramah sentuhan, dan anti-overflow.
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
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0, placement: 'center' });
  const [isMeasuring, setIsMeasuring] = useState(true);
  const popoverRef = useRef(null);

  const userIsTeacher = isTeacher(currentUser);

  // =========================================================================
  // LANGKAH PANDUAN SISWA (STUDENT TOUR STEPS)
  // Dilengkapi target alternatif mobile agar selalu menyorot elemen yang tampak
  // =========================================================================
  const studentSteps = [
    {
      id: 'tour-dashboard',
      target: '[data-tour="tour-dashboard"]',
      mobileTarget: '[data-tour="tour-hero-badge"], [data-tour="tour-header-toggle"]',
      title: '1. Dashboard / Beranda',
      description:
        'Halaman utama untuk melihat ringkasan materi asam basa, tombol pintas modul simulasi PhET, kalkulator pH, serta alur belajar berurutan di TitraLab.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-modul',
      target: '[data-tour="tour-modul"]',
      mobileTarget: '[data-tour="tour-portal-modul"]',
      title: '2. Tiga Modul & Lab Virtual PhET',
      description:
        'Pelajari Teori Asam Basa, Kekuatan Asam Basa, dan Titrasi Volumetri lengkap dengan simulasi interaktif PhET Colorado langsung dari peramban.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-kalkulator',
      target: '[data-tour="tour-kalkulator"]',
      mobileTarget: '[data-tour="tour-portal-calc"]',
      title: '3. Kalkulator pH Virtual',
      description:
        'Hitung konsentrasi [H⁺], [OH⁻], nilai pH/pOH larutan asam kuat, basa kuat, asam lemah (Ka), dan basa lemah (Kb) disertai penurunan rumus lengkap.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-kuis',
      target: '[data-tour="tour-kuis"]',
      mobileTarget: '[data-tour="tour-portal-quiz"]',
      title: '4. Kuis Pemahaman Mandiri',
      description:
        'Latihan 5 butir soal interaktif acak dengan standar KKTP 75. Periksa jawaban Anda dan pelajari pembahasan konsep mendalam setelah kuis.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-search',
      target: '[data-tour="tour-search"]',
      mobileTarget: '[data-tour="tour-search"]',
      title: '5. Pencarian Cerdas & Pintasan',
      description:
        'Cari materi kimia, rumus pH, titrasi, lakmus, atau menu aplikasi secara instan cukup dengan mengetik kata kunci atau menekan pintasan Ctrl + K.',
      preferredPlacement: 'bottom'
    },
    {
      id: 'tour-petunjuk',
      target: '[data-tour="tour-petunjuk"]',
      mobileTarget: '[data-tour="tour-portal-petunjuk"], [data-tour="tour-guide-widget"], [data-tour="tour-footer-petunjuk"]',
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
      mobileTarget: '[data-tour="tour-hero-badge"], [data-tour="tour-header-toggle"]',
      title: '1. Ruang Kerja Pendidik',
      description:
        'Portal utama untuk memantau ringkasan kelas, bahan ajar kimia asam basa, demonstrasi praktikum PhET, dan akses cepat ke seluruh instrumen TitraLab.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-modul',
      target: '[data-tour="tour-modul"]',
      mobileTarget: '[data-tour="tour-portal-modul"]',
      title: '2. Modul Ajar & Praktikum PhET',
      description:
        'Gunakan modul bahan ajar asam basa dan simulasi interaktif PhET untuk demonstrasi konsep mikroskopis derajat ionisasi dan kurva titrasi di depan kelas.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-kalkulator',
      target: '[data-tour="tour-kalkulator"]',
      mobileTarget: '[data-tour="tour-portal-calc"]',
      title: '3. Validasi & Kalkulator pH',
      description:
        'Verifikasi nilai konsentrasi molaritas, derajat ionisasi (α), tetapan Ka/Kb, dan penurunan rumus pH sebelum merancang instrumen evaluasi siswa.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-kuis',
      target: '[data-tour="tour-kuis"]',
      mobileTarget: '[data-tour="tour-portal-quiz"]',
      title: '4. Instrumen Kuis Siswa',
      description:
        'Bank soal kuis evaluasi 5 butir soal acak dengan penilaian otomatis berstandar KKTP 75 dan pembahasan konsep mendalam untuk siswa.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-panel-guru',
      target: '[data-tour="tour-panel-guru"]',
      mobileTarget: '[data-tour="tour-portal-guru"]',
      title: '5. Panel Guru Eksklusif',
      description:
        'Fitur eksklusif guru: pantau nama dan nilai siswa secara real-time, analisis frekuensi butir soal untuk mendeteksi miskonsepsi, serta ekspor berkas CSV.',
      preferredPlacement: 'right'
    },
    {
      id: 'tour-search',
      target: '[data-tour="tour-search"]',
      mobileTarget: '[data-tour="tour-search"]',
      title: '6. Pencarian Cerdas & Pintasan',
      description:
        'Temukan instrumen pembelajaran, modul kimia, konsep Ka/Kb, atau menu aplikasi secara instan dengan pencarian kata kunci atau tekan Ctrl + K.',
      preferredPlacement: 'bottom'
    },
    {
      id: 'tour-petunjuk',
      target: '[data-tour="tour-petunjuk"]',
      mobileTarget: '[data-tour="tour-portal-petunjuk"], [data-tour="tour-guide-widget"], [data-tour="tour-footer-petunjuk"]',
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

  // Reset ke langkah pertama dan pastikan berada di Beranda saat tur dibuka
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      if (onNavigate) {
        onNavigate('beranda');
      }
    }
  }, [isOpen, onNavigate]);

  // Fungsi kalkulasi posisi spotlight dan popover kartu
  const updatePosition = useCallback(() => {
    if (!isOpen) return;

    const isMobile = window.innerWidth < 860;
    const isSmallMobile = window.innerWidth < 640;

    // Jika di desktop dan target ada di sidebar, pastikan sidebar diperluas
    const stepTarget = stepData.target || '';
    if (!isMobile && onExpandSidebar) {
      if (
        stepTarget.includes('tour-dashboard') ||
        stepTarget.includes('tour-modul') ||
        stepTarget.includes('tour-kalkulator') ||
        stepTarget.includes('tour-kuis') ||
        stepTarget.includes('tour-panel-guru') ||
        stepTarget.includes('tour-petunjuk')
      ) {
        onExpandSidebar();
      }
    }

    // Helper fungsi pengecekan elemen tampak (bukan elemen off-screen atau tersembunyi)
    const isElementVisible = (el) => {
      if (!el) return false;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        return false;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      // Elemen yang berada di dalam drawer tersembunyi (translateX -100%) memiliki rect.right <= 0
      if (rect.right <= 0 || rect.left >= window.innerWidth) {
        return false;
      }
      return true;
    };

    // Resolusi pemilihan elemen target:
    // Pada HP/mobile (<860px), utamakan target mobile visible (kartu portal di halaman Beranda)
    let el = null;

    if (isMobile && stepData.mobileTarget) {
      const mobileSelectors = stepData.mobileTarget.split(',').map((s) => s.trim());
      for (const sel of mobileSelectors) {
        const candidate = document.querySelector(sel);
        if (candidate && isElementVisible(candidate)) {
          el = candidate;
          break;
        }
      }
    }

    // Jika belum ketemu atau pada desktop, coba selector target utama
    if (!el && stepData.target) {
      const candidate = document.querySelector(stepData.target);
      if (candidate && isElementVisible(candidate)) {
        el = candidate;
      }
    }

    // Fallback sekunder jika selector utama belum ketemu di layar lebar
    if (!el && !isMobile && stepData.mobileTarget) {
      const mobileSelectors = stepData.mobileTarget.split(',').map((s) => s.trim());
      for (const sel of mobileSelectors) {
        const candidate = document.querySelector(sel);
        if (candidate && isElementVisible(candidate)) {
          el = candidate;
          break;
        }
      }
    }

    // Dimensi kartu popover
    const cardWidth = Math.min(360, window.innerWidth - 32);
    const cardHeight = popoverRef.current ? popoverRef.current.offsetHeight : (isSmallMobile ? 220 : 200);

    // KASUS 1: Jika tidak ada elemen target yang tampak di layar
    if (!el) {
      setSpotlightRect(null);
      setPopoverPos({
        top: Math.max(16, (window.innerHeight - cardHeight) / 2),
        left: Math.max(16, (window.innerWidth - cardWidth) / 2),
        placement: 'center'
      });
      setIsMeasuring(false);
      return;
    }

    // KASUS 2: Elemen ditemukan dan terbukti terlihat di viewport
    const rect = el.getBoundingClientRect();

    // Scroll elemen ke dalam viewport jika berada di luar batas pandang vertikal
    const isOutOfVerticalView = rect.top < 60 || rect.bottom > window.innerHeight - 60;
    if (isOutOfVerticalView) {
      if (isMobile && rect.height > window.innerHeight * 0.4) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    // Ambil rect terkini
    const freshRect = el.getBoundingClientRect();

    // Hitung koordinat Spotlight Box dengan pembatasan ketat (clamping) agar tidak tembus layar
    const pad = isMobile ? 6 : 8;
    const rawLeft = freshRect.left - pad;
    const rawTop = freshRect.top - pad;
    const rawWidth = freshRect.width + pad * 2;
    const rawHeight = freshRect.height + pad * 2;

    const marginEdge = isMobile ? 8 : 12;
    const clampedLeft = Math.max(marginEdge, rawLeft);
    const clampedLeftDiff = clampedLeft - rawLeft;
    const clampedWidth = Math.max(
      0,
      Math.min(rawWidth - Math.max(0, clampedLeftDiff), window.innerWidth - clampedLeft - marginEdge)
    );

    const clampedTop = Math.max(marginEdge, rawTop);
    const clampedTopDiff = clampedTop - rawTop;
    const clampedHeight = Math.max(
      0,
      Math.min(rawHeight - Math.max(0, clampedTopDiff), window.innerHeight - clampedTop - marginEdge)
    );

    if (clampedWidth < 12 || clampedHeight < 12) {
      setSpotlightRect(null);
    } else {
      setSpotlightRect({
        top: clampedTop,
        left: clampedLeft,
        width: clampedWidth,
        height: clampedHeight,
        borderRadius: Math.min(16, isMobile ? 12 : 14)
      });
    }

    // Kalkulasi posisi kartu panduan (Popover Card)
    let targetTop = 0;
    let targetLeft = 0;
    let placement = stepData.preferredPlacement || 'right';

    if (isMobile) {
      // Pada Mobile: selalu terpusat secara horizontal dengan margin simetris
      targetLeft = Math.max(16, (window.innerWidth - cardWidth) / 2);

      const spaceBelow = window.innerHeight - freshRect.bottom - 16;
      const spaceAbove = freshRect.top - 16;

      if (spaceBelow >= cardHeight + 12) {
        targetTop = freshRect.bottom + 12;
        placement = 'bottom';
      } else if (spaceAbove >= cardHeight + 12) {
        targetTop = freshRect.top - cardHeight - 12;
        placement = 'top';
      } else {
        // Jika ruang atas & bawah sempit, letakkan di bagian yang lebih lapang
        if (spaceBelow >= spaceAbove) {
          targetTop = Math.min(window.innerHeight - cardHeight - 16, Math.max(16, freshRect.bottom + 12));
          placement = 'bottom';
        } else {
          targetTop = Math.max(16, freshRect.top - cardHeight - 12);
          placement = 'top';
        }
      }

      // Pastikan posisi top tidak melebihi area aman layar HP
      targetTop = Math.max(16, Math.min(window.innerHeight - cardHeight - 16, targetTop));
    } else {
      // Pada Desktop & Tablet
      if (placement === 'bottom') {
        targetTop = Math.min(window.innerHeight - cardHeight - 20, freshRect.bottom + 16);
        targetLeft = Math.max(20, Math.min(window.innerWidth - cardWidth - 20, freshRect.left));
      } else {
        // Placement 'right' (di sebelah kanan elemen yang disorot)
        const canFitRight = freshRect.right + cardWidth + 24 <= window.innerWidth;
        if (canFitRight) {
          targetLeft = freshRect.right + 18;
          targetTop = Math.max(20, Math.min(window.innerHeight - cardHeight - 20, freshRect.top));
          placement = 'right';
        } else {
          // Jika tidak muat di kanan, posisikan di bawah elemen
          targetTop = Math.min(window.innerHeight - cardHeight - 20, freshRect.bottom + 16);
          targetLeft = Math.max(20, (window.innerWidth - cardWidth) / 2);
          placement = 'bottom';
        }
      }
    }

    setPopoverPos({ top: targetTop, left: targetLeft, placement });
    setIsMeasuring(false);
  }, [isOpen, stepData, onExpandSidebar]);

  // Efek perubahan langkah atau pembukaan modal tur
  useEffect(() => {
    if (!isOpen) return;

    setIsMeasuring(true);

    // Initial calculation
    const timer1 = setTimeout(() => {
      updatePosition();
    }, 50);

    // Re-lock calculation after smooth scroll settles
    const timer2 = setTimeout(() => {
      updatePosition();
    }, 280);

    const handleWindowChange = () => {
      updatePosition();
    };

    window.addEventListener('resize', handleWindowChange);
    window.addEventListener('orientationchange', handleWindowChange);
    window.addEventListener('scroll', handleWindowChange, true);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      window.removeEventListener('resize', handleWindowChange);
      window.removeEventListener('orientationchange', handleWindowChange);
      window.removeEventListener('scroll', handleWindowChange, true);
    };
  }, [isOpen, currentStep, updatePosition]);

  // Kontrol Navigasi Keyboard (Esc, Panah Kanan, Panah Kiri)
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
      {/* 1. Backdrop Transparan untuk Menangkap Klik di Luar Popover */}
      <div 
        className="tour-click-backdrop" 
        onClick={handleSkip}
        aria-hidden="true"
      />

      {/* 2. Spotlight Box Cutout dengan Glowing Border */}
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

      {/* Fallback Backdrop saat target rect belum terdeteksi */}
      {!spotlightRect && <div className="tour-fallback-backdrop" />}

      {/* 3. Kartu Popover Panduan Responsif */}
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
