import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  DATABASE_SENYAWA, 
  cariSenyawa, 
  identifikasiSenyawa 
} from '../data/senyawaData';
import { 
  hitungSmartPh, 
  hitungCampuranPh, 
  hitungKw, 
  getWarnaSkalaPh, 
  generatePartikelBeaker 
} from '../utils/smartPh';
import { 
  formatDesimal, 
  formatNotasiIlmiah 
} from '../utils/ph';

/**
 * Komponen Smart pH Calculator (Kalkulator pH Larutan Virtual Cerdas)
 * Fitur:
 * 1. Input senyawa otomatis & autocomplete dari database 30+ senyawa.
 * 2. Deteksi otomatis jenis senyawa: Asam Kuat, Asam Lemah, Asam Poliprotik,
 *    Basa Kuat, Basa Lemah, Garam Netral, Garam Asam, Garam Basa, Amfoter.
 * 3. Mode Campuran Larutan (Buffer / Penyangga & Netralisasi Stoikiometri).
 * 4. Ketergantungan suhu (°C) terhadap tetapan ionisasi air Kw dan pKw.
 * 5. Skala pH interaktif 0 - 14 dengan marker dinamis.
 * 6. Visualisasi partikel molekuler dalam beaker virtual.
 * 7. Tabel Kesetimbangan ICE (Mula-mula, Reaksi, Setimbang).
 * 8. Perincian langkah perhitungan rumus dan substitusi angka bertahap.
 * 9. Opsi input senyawa kustom dengan Ka / Kb manual.
 */
export default function KalkulatorSection() {
  // Mode: 'tunggal' (Senyawa Tunggal) atau 'campuran' (Campuran Larutan)
  const [mode, setMode] = useState('tunggal');

  // -------------------------------------------------------------
  // STATE SENYAWA TUNGGAL
  // -------------------------------------------------------------
  const [searchQuery, setSearchQuery] = useState('CH3COOH');
  const [senyawaTerpilih, setSenyawaTerpilih] = useState(
    () => identifikasiSenyawa('CH3COOH') || DATABASE_SENYAWA[6]
  );
  const [konsentrasi, setKonsentrasi] = useState('0,1');
  const [suhu, setSuhu] = useState('25');
  const [showDropdown, setShowDropdown] = useState(false);
  const [kategoriPreset, setKategoriPreset] = useState('semua');
  const [tampilkanLangkah, setTampilkanLangkah] = useState(true);
  const [modeKustom, setModeKustom] = useState(false);

  // Parameter Senyawa Kustom
  const [customNama, setCustomNama] = useState('');
  const [customRumus, setCustomRumus] = useState('');
  const [customKategori, setCustomKategori] = useState('asam_lemah');
  const [customKa, setCustomKa] = useState('0,000018');
  const [customKb, setCustomKb] = useState('0,000018');
  const [customValensi, setCustomValensi] = useState(1);

  // -------------------------------------------------------------
  // STATE CAMPURAN LARUTAN (BUFFER / NETRALISASI)
  // -------------------------------------------------------------
  const [asamCampuranId, setAsamCampuranId] = useState('ch3cooh');
  const [konsAsamCampuran, setKonsAsamCampuran] = useState('0,1');
  const [volAsamCampuran, setVolAsamCampuran] = useState('50');

  const [basaCampuranId, setBasaCampuranId] = useState('naoh');
  const [konsBasaCampuran, setKonsBasaCampuran] = useState('0,1');
  const [volBasaCampuran, setVolBasaCampuran] = useState('25');

  const dropdownRef = useRef(null);

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Hasil pencarian autocomplete
  const rekomendasiSenyawa = useMemo(() => {
    if (!searchQuery.trim()) return DATABASE_SENYAWA.slice(0, 8);
    return cariSenyawa(searchQuery);
  }, [searchQuery]);

  // Data Kw sesuai suhu
  const dataKw = useMemo(() => {
    return hitungKw(suhu);
  }, [suhu]);

  // Filter preset senyawa berdasarkan kategori tab
  const listPresetTampil = useMemo(() => {
    if (kategoriPreset === 'semua') return DATABASE_SENYAWA.slice(0, 10);
    return DATABASE_SENYAWA.filter(s => s.kategori.includes(kategoriPreset));
  }, [kategoriPreset]);

  // Handle pemilihan senyawa dari autocomplete atau preset
  const handlePilihSenyawa = (senyawa) => {
    setSenyawaTerpilih(senyawa);
    setSearchQuery(senyawa.rumusFormat || senyawa.rumus);
    if (senyawa.contohMolaritas) {
      setKonsentrasi(senyawa.contohMolaritas);
    }
    setShowDropdown(false);
    setModeKustom(false);
  };

  // Handle tombol identifikasi manual
  const handleIdentifikasi = () => {
    const hasil = identifikasiSenyawa(searchQuery);
    if (hasil) {
      setSenyawaTerpilih(hasil);
      setModeKustom(false);
    } else {
      // Tidak ditemukan di database, anjurkan mode kustom
      setModeKustom(true);
      setCustomNama(searchQuery || 'Senyawa Kustom');
      setCustomRumus(searchQuery || 'HX');
    }
    setShowDropdown(false);
  };

  // Data kustom jika aktif
  const customDataObj = useMemo(() => {
    if (!modeKustom) return null;
    const kaNum = parseFloat(String(customKa).replace(',', '.'));
    const kbNum = parseFloat(String(customKb).replace(',', '.'));
    return {
      id: 'custom',
      rumus: customRumus || 'HX',
      rumusFormat: customRumus || 'HX',
      nama: customNama || 'Senyawa Kustom',
      kategori: customKategori,
      kategoriLabel: customKategori === 'asam_kuat' ? 'Asam Kuat' :
                     customKategori === 'asam_lemah' ? 'Asam Lemah' :
                     customKategori === 'basa_kuat' ? 'Basa Kuat' :
                     customKategori === 'basa_lemah' ? 'Basa Lemah' :
                     customKategori === 'garam_asam' ? 'Garam Asam' :
                     customKategori === 'garam_basa' ? 'Garam Basa' : 'Senyawa Kustom',
      valensi: Number(customValensi) || 1,
      ka: isNaN(kaNum) ? 1.8e-5 : kaNum,
      kb: isNaN(kbNum) ? 1.8e-5 : kbNum,
      reaksi: `${customRumus || 'HX'} dalam larutan air`,
      deskripsi: 'Senyawa kustom yang parameter kesetimbangannya ditentukan secara manual oleh pengguna.'
    };
  }, [modeKustom, customNama, customRumus, customKategori, customKa, customKb, customValensi]);

  // Kalkulasi Senyawa Tunggal
  const hasilTunggal = useMemo(() => {
    return hitungSmartPh({
      senyawa: senyawaTerpilih,
      konsentrasiM: konsentrasi,
      suhuC: suhu,
      customData: customDataObj
    });
  }, [senyawaTerpilih, konsentrasi, suhu, customDataObj]);

  // Kalkulasi Campuran Larutan
  const hasilCampuran = useMemo(() => {
    const senyawaAsam = DATABASE_SENYAWA.find(s => s.id === asamCampuranId) || DATABASE_SENYAWA[6];
    const senyawaBasa = DATABASE_SENYAWA.find(s => s.id === basaCampuranId) || DATABASE_SENYAWA[16];

    return hitungCampuranPh({
      senyawaAsam,
      konsAsam: konsAsamCampuran,
      volAsamMl: volAsamCampuran,
      senyawaBasa,
      konsBasa: konsBasaCampuran,
      volBasaMl: volBasaCampuran,
      suhuC: suhu
    });
  }, [asamCampuranId, konsAsamCampuran, volAsamCampuran, basaCampuranId, konsBasaCampuran, volBasaCampuran, suhu]);

  // Hasil aktif sesuai mode yang dipilih
  const hasilAktif = mode === 'tunggal' ? hasilTunggal : hasilCampuran;

  // Visualizer partikel beaker
  const partikelBeaker = useMemo(() => {
    return generatePartikelBeaker(hasilAktif);
  }, [hasilAktif]);

  // Posisi persentase marker skala pH (0 - 14)
  const markerPosPercent = useMemo(() => {
    if (!hasilAktif || !hasilAktif.sukses) return 50;
    const p = Math.max(0, Math.min(14, hasilAktif.ph));
    return (p / 14) * 100;
  }, [hasilAktif]);

  // Warna indikator pH
  const warnaAktif = useMemo(() => {
    if (!hasilAktif || !hasilAktif.sukses) return '#22c55e';
    return getWarnaSkalaPh(hasilAktif.ph);
  }, [hasilAktif]);

  return (
    <section className="lab-feature-section" id="kalkulator-ph" aria-labelledby="calc-heading">
      <div className="container">
        {/* Header Seksi */}
        <div className="section-header">
          <div className="section-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <path d="M8 10h8M8 14h4" />
            </svg>
            <span>Laboratorium Komputasi Sains & Kesetimbangan</span>
          </div>
          <h2 id="calc-heading" className="section-title">
            Smart pH <span className="text-highlight">Calculator</span> Virtual
          </h2>
          <p className="section-subtitle">
            Kalkulator cerdas dengan pengenal senyawa otomatis, perhitungan kesetimbangan kimia eksak (asam kuat, asam lemah, poliprotik, basa, hidrolisis garam, senyawa amfoter, dan sistem penyangga), serta visualisasi partikel molekuler.
          </p>
        </div>

        {/* Mode Switcher Nav */}
        <div className="smart-mode-nav" role="tablist" aria-label="Mode Kalkulator pH">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'tunggal'}
            className={`btn-mode-tab ${mode === 'tunggal' ? 'active' : ''}`}
            onClick={() => setMode('tunggal')}
          >
            <span aria-hidden="true">🧪</span>
            <span>Senyawa Tunggal & Hidrolisis</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'campuran'}
            className={`btn-mode-tab ${mode === 'campuran' ? 'active' : ''}`}
            onClick={() => setMode('campuran')}
          >
            <span aria-hidden="true">⚗️</span>
            <span>Campuran Larutan (Buffer / Netralisasi)</span>
          </button>
        </div>

        {/* ========================================================= */}
        {/* MODE 1: SENYAWA TUNGGAL */}
        {/* ========================================================= */}
        {mode === 'tunggal' && (
          <>
            {/* Filter Kategori Preset Senyawa */}
            <div className="calc-presets-category-wrap">
              <div className="preset-category-tabs" role="tablist" aria-label="Kategori Preset">
                {[
                  { id: 'semua', label: 'Semua Senyawa' },
                  { id: 'asam_kuat', label: 'Asam Kuat' },
                  { id: 'asam_lemah', label: 'Asam Lemah' },
                  { id: 'poliprotik', label: 'Asam Poliprotik' },
                  { id: 'basa_kuat', label: 'Basa Kuat' },
                  { id: 'basa_lemah', label: 'Basa Lemah' },
                  { id: 'garam', label: 'Garam Hidrolisis' },
                  { id: 'amfoter', label: 'Amfoter / Amfiprotik' }
                ].map((kat) => (
                  <button
                    key={kat.id}
                    type="button"
                    className={`preset-tab-btn ${kategoriPreset === kat.id ? 'active' : ''}`}
                    onClick={() => setKategoriPreset(kat.id)}
                  >
                    {kat.label}
                  </button>
                ))}
              </div>

              {/* Chips Preset */}
              <div className="preset-chips">
                {listPresetTampil.map((senyawa) => (
                  <button
                    key={senyawa.id}
                    type="button"
                    className={`btn-preset-chip ${senyawaTerpilih?.id === senyawa.id && !modeKustom ? 'active' : ''}`}
                    onClick={() => handlePilihSenyawa(senyawa)}
                  >
                    {senyawa.rumusFormat} ({senyawa.nama})
                  </button>
                ))}
              </div>
            </div>

            <div className="calculator-box">
              {/* Panel Input Senyawa Tunggal */}
              <div className="calc-inputs">
                {/* Input Nama / Rumus Kimia dengan Autocomplete */}
                <div className="input-group" ref={dropdownRef}>
                  <label htmlFor="smart-compound-input" className="input-label">
                    Nama atau Rumus Kimia Senyawa:
                  </label>
                  <div className="autocomplete-wrapper">
                    <div className="calc-input-icon-wrap">
                      <input
                        id="smart-compound-input"
                        type="text"
                        className="calc-input"
                        value={searchQuery}
                        placeholder="Ketik rumus (cth: HCl, H2SO4, CH3COOH, NaHCO3, NH4Cl)..."
                        autoComplete="off"
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setShowDropdown(true);
                        }}
                        onFocus={() => setShowDropdown(true)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleIdentifikasi();
                          }
                        }}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          className="input-clear-btn"
                          aria-label="Bersihkan input"
                          onClick={() => {
                            setSearchQuery('');
                            setShowDropdown(true);
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    {/* Dropdown Rekomendasi Autocomplete */}
                    {showDropdown && rekomendasiSenyawa.length > 0 && (
                      <div className="autocomplete-dropdown" role="listbox">
                        {rekomendasiSenyawa.map((senyawa) => (
                          <button
                            key={senyawa.id}
                            type="button"
                            className="autocomplete-item"
                            role="option"
                            onClick={() => handlePilihSenyawa(senyawa)}
                          >
                            <div className="autocomplete-info">
                              <span className="autocomplete-name">
                                {senyawa.rumusFormat} — {senyawa.nama}
                              </span>
                              <span className="autocomplete-sub">{senyawa.reaksi.split('\n')[0]}</span>
                            </div>
                            <span className="autocomplete-badge">{senyawa.kategoriLabel}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="input-hint">Ketik rumus atau nama senyawa, lalu tekan tombol "Identifikasi Senyawa".</span>
                </div>

                {/* Tombol Aksi Identifikasi & Hitung */}
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ flex: '1 1 auto', padding: '0.65rem 1rem', fontSize: '0.88rem' }}
                    onClick={handleIdentifikasi}
                  >
                    🔍 Identifikasi Senyawa
                  </button>
                  <button
                    type="button"
                    className={`btn ${modeKustom ? 'btn-primary' : 'btn-outline'}`}
                    style={{ padding: '0.65rem 1rem', fontSize: '0.88rem' }}
                    onClick={() => setModeKustom(!modeKustom)}
                  >
                    ⚙️ {modeKustom ? 'Tutup Senyawa Kustom' : 'Senyawa Kustom (Manual)'}
                  </button>
                </div>

                {/* Kartu Ringkasan Senyawa Teridentifikasi */}
                {senyawaTerpilih && !modeKustom && (
                  <div className="compound-identified-card">
                    <div className="compound-header-row">
                      <span className="compound-formula-badge">{senyawaTerpilih.rumusFormat}</span>
                      <span className={`compound-type-tag ${
                        senyawaTerpilih.kategori.includes('asam') ? 'tag-asam' :
                        senyawaTerpilih.kategori.includes('basa') ? 'tag-basa' :
                        senyawaTerpilih.kategori.includes('garam') ? 'tag-garam' : 'tag-amfoter'
                      }`}>
                        {senyawaTerpilih.kategoriLabel}
                      </span>
                    </div>
                    <div className="compound-fullname">{senyawaTerpilih.nama}</div>
                    <div className="compound-reaction-box">
                      {senyawaTerpilih.reaksi}
                    </div>
                    <p className="compound-desc-text">{senyawaTerpilih.deskripsi}</p>
                  </div>
                )}

                {/* Formulir Senyawa Kustom (Jika Diaktifkan) */}
                {modeKustom && (
                  <div className="custom-compound-box">
                    <div className="custom-compound-header">
                      <span>⚙️ Parameter Senyawa Kustom (Input Manual)</span>
                    </div>
                    <div className="custom-fields-grid">
                      <div className="input-group">
                        <label className="input-label">Nama Senyawa:</label>
                        <input
                          type="text"
                          className="calc-input"
                          value={customNama}
                          placeholder="Contoh: Asam Laktat"
                          onChange={(e) => setCustomNama(e.target.value)}
                        />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Rumus Kimia:</label>
                        <input
                          type="text"
                          className="calc-input"
                          value={customRumus}
                          placeholder="Contoh: C3H6O3"
                          onChange={(e) => setCustomRumus(e.target.value)}
                        />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Klasifikasi Senyawa:</label>
                        <select
                          className="calc-select"
                          value={customKategori}
                          onChange={(e) => setCustomKategori(e.target.value)}
                        >
                          <option value="asam_kuat">Asam Kuat</option>
                          <option value="asam_lemah">Asam Lemah</option>
                          <option value="basa_kuat">Basa Kuat</option>
                          <option value="basa_lemah">Basa Lemah</option>
                          <option value="garam_asam">Garam Asam (Hidrolisis Kation)</option>
                          <option value="garam_basa">Garam Basa (Hidrolisis Anion)</option>
                        </select>
                      </div>

                      {customKategori.includes('kuat') ? (
                        <div className="input-group">
                          <label className="input-label">Valensi (a atau b):</label>
                          <select
                            className="calc-select"
                            value={customValensi}
                            onChange={(e) => setCustomValensi(Number(e.target.value))}
                          >
                            <option value={1}>1 (Monovalen)</option>
                            <option value={2}>2 (Divalen)</option>
                            <option value={3}>3 (Trivalen)</option>
                          </select>
                        </div>
                      ) : customKategori.includes('asam') ? (
                        <div className="input-group">
                          <label className="input-label">Tetapan Ka:</label>
                          <input
                            type="text"
                            className="calc-input"
                            value={customKa}
                            placeholder="Contoh: 1,8e-5 atau 0,000018"
                            onChange={(e) => setCustomKa(e.target.value)}
                          />
                        </div>
                      ) : (
                        <div className="input-group">
                          <label className="input-label">Tetapan Kb:</label>
                          <input
                            type="text"
                            className="calc-input"
                            value={customKb}
                            placeholder="Contoh: 1,8e-5 atau 0,000018"
                            onChange={(e) => setCustomKb(e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Input Konsentrasi Molaritas dan Suhu */}
                <div className="input-row">
                  <div className="input-group">
                    <label htmlFor="konsentrasi-input" className="input-label">
                      Konsentrasi Molaritas (M):
                    </label>
                    <input
                      id="konsentrasi-input"
                      type="text"
                      className="calc-input"
                      value={konsentrasi}
                      placeholder="Contoh: 0,1 atau 0,01"
                      onChange={(e) => setKonsentrasi(e.target.value)}
                    />
                    <span className="input-hint">Satuan mol/L (M), masukkan angka lebih dari 0</span>
                  </div>

                  <div className="input-group">
                    <label htmlFor="suhu-input" className="input-label">
                      Suhu Larutan (°C):
                    </label>
                    <input
                      id="suhu-input"
                      type="number"
                      className="calc-input"
                      value={suhu}
                      min="0"
                      max="100"
                      onChange={(e) => setSuhu(e.target.value)}
                    />
                    <span className="input-hint">Kondisi standar ruangan = 25 °C</span>
                  </div>
                </div>

                {/* Status Nilai Kw pada Suhu Tersebut */}
                <div className="temp-kw-badge">
                  <span>Tetapan Air pada {suhu || 25} °C:</span>
                  <span className="temp-kw-val">
                    Kw = {formatNotasiIlmiah(dataKw.kw)} | pKw = {formatDesimal(dataKw.pKw, 2)} | pH Netral = {formatDesimal(dataKw.phNetral, 2)}
                  </span>
                </div>

                {/* Pesan Galat jika input tidak valid */}
                {!hasilTunggal.sukses && (
                  <div className="calc-alert-error" role="alert">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <div className="alert-content">
                      <strong>Peringatan Input:</strong> {hasilTunggal.galat}
                    </div>
                  </div>
                )}
              </div>

              {/* Panel Hasil & Visualisasi */}
              <div className="calc-results-panel">
                {hasilTunggal.sukses ? (
                  <>
                    {/* Kartu Utama Nilai pH */}
                    <div className="result-card primary-result" style={{ borderColor: warnaAktif }}>
                      <span className="result-label">Derajat Keasaman Terhitung</span>
                      <span className="result-value-big" style={{ color: warnaAktif }}>
                        {formatDesimal(hasilTunggal.ph, 2)}
                      </span>
                      <span className={`result-tag ${
                        hasilTunggal.ph < dataKw.phNetral - 0.2 ? 'tag-acid' :
                        hasilTunggal.ph > dataKw.phNetral + 0.2 ? 'tag-base' : 'tag-neutral'
                      }`}>
                        {hasilTunggal.ph < dataKw.phNetral - 0.2
                          ? `Sifat Larutan Asam (${hasilTunggal.kategoriLabel})`
                          : hasilTunggal.ph > dataKw.phNetral + 0.2
                          ? `Sifat Larutan Basa (${hasilTunggal.kategoriLabel})`
                          : 'Sifat Larutan Netral'}
                      </span>
                    </div>

                    {/* Sub-Hasil Konsentrasi Ion */}
                    <div className="sub-results-grid">
                      <div className="sub-result-item">
                        <span className="sub-label">Nilai pOH</span>
                        <span className="sub-val">{formatDesimal(hasilTunggal.pOH, 2)}</span>
                      </div>
                      <div className="sub-result-item">
                        <span className="sub-label">[H⁺] / [H₃O⁺]</span>
                        <span className="sub-val">{formatNotasiIlmiah(hasilTunggal.hPlus)} M</span>
                      </div>
                      <div className="sub-result-item">
                        <span className="sub-label">[OH⁻]</span>
                        <span className="sub-val">{formatNotasiIlmiah(hasilTunggal.ohMinus)} M</span>
                      </div>
                      <div className="sub-result-item">
                        <span className="sub-label">Derajat Ionisasi (α)</span>
                        <span className="sub-val">{formatDesimal(hasilTunggal.derajatIonisasi * 100, 2)}%</span>
                      </div>
                    </div>

                    {/* Skala pH Interaktif (0 - 14) */}
                    <div className="ph-scale-wrapper">
                      <div className="ph-scale-title">
                        <span>Skala Derajat Keasaman (pH)</span>
                        <span style={{ color: warnaAktif }}>pH = {formatDesimal(hasilTunggal.ph, 2)}</span>
                      </div>
                      <div className="ph-track-container">
                        <div
                          className="ph-marker-indicator"
                          style={{ left: `${markerPosPercent}%` }}
                        >
                          <div className="ph-marker-bubble" style={{ borderColor: warnaAktif, color: warnaAktif }}>
                            pH {formatDesimal(hasilTunggal.ph, 2)}
                          </div>
                          <div className="ph-marker-pin" style={{ borderTopColor: warnaAktif }} />
                        </div>
                        <div className="ph-scale-gradient-bar" />
                      </div>
                      <div className="ph-scale-ticks">
                        <span>0 (Asam Kuat)</span>
                        <span>7 (Netral)</span>
                        <span>14 (Basa Kuat)</span>
                      </div>
                    </div>

                    {/* Visualisasi Partikel Molekuler dalam Beaker */}
                    <div className="beaker-visualizer-container">
                      <div className="beaker-visualizer-title">
                        <span>🔬 Mikroskopis: Distribusi Spesi dalam Larutan</span>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          α = {formatDesimal(hasilTunggal.derajatIonisasi * 100, 1)}%
                        </span>
                      </div>
                      <div className="beaker-chamber-wrap">
                        <div className="beaker-glass">
                          <div className="beaker-lip" />
                          <div className="beaker-liquid">
                            {partikelBeaker.map((p, idx) => (
                              <div
                                key={idx}
                                className="beaker-particle"
                                style={{
                                  background: p.warna,
                                  animationDelay: `${(idx % 6) * 0.4}s`
                                }}
                                title={p.label}
                              >
                                {p.simbol}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="beaker-legend">
                        <div className="legend-item"><span className="legend-dot" style={{ background: '#ef4444' }} /> H⁺</div>
                        <div className="legend-item"><span className="legend-dot" style={{ background: '#3b82f6' }} /> OH⁻</div>
                        <div className="legend-item"><span className="legend-dot" style={{ background: '#10b981' }} /> {hasilTunggal.anion || 'Anion⁻'}</div>
                        <div className="legend-item"><span className="legend-dot" style={{ background: '#f59e0b' }} /> {hasilTunggal.kation || 'Kation⁺'}</div>
                        {hasilTunggal.kategori.includes('lemah') && (
                          <div className="legend-item"><span className="legend-dot" style={{ background: '#8b5cf6' }} /> Molekul Utuh ({hasilTunggal.rumusFormat})</div>
                        )}
                      </div>
                    </div>

                    {/* Tabel ICE Kesetimbangan (Jika Tersedia) */}
                    {hasilTunggal.tabelIce && (
                      <div className="ice-table-container">
                        <div className="ice-table-title">
                          <span aria-hidden="true">📊</span>
                          <span>{hasilTunggal.tabelIce.judul}</span>
                        </div>
                        <table className="ice-table">
                          <thead>
                            <tr>
                              <th className="ice-th ice-row-header">Kondisi</th>
                              {hasilTunggal.tabelIce.kolom.map((col, idx) => (
                                <th key={idx} className="ice-th">{col}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="ice-td ice-row-header">Mula-mula (I)</td>
                              {hasilTunggal.tabelIce.mula.map((val, idx) => (
                                <td key={idx} className="ice-td">{val}</td>
                              ))}
                            </tr>
                            <tr>
                              <td className="ice-td ice-row-header">Reaksi (C)</td>
                              {hasilTunggal.tabelIce.reaksi.map((val, idx) => (
                                <td key={idx} className="ice-td" style={{ color: '#38bdf8' }}>{val}</td>
                              ))}
                            </tr>
                            <tr>
                              <td className="ice-td ice-row-header">Setimbang (E)</td>
                              {hasilTunggal.tabelIce.setimbang.map((val, idx) => (
                                <td key={idx} className="ice-td" style={{ fontWeight: 700 }}>{val}</td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Tombol Toggle Langkah Perhitungan */}
                    <div className="steps-toggle-wrap">
                      <button
                        type="button"
                        className="btn-toggle-steps"
                        onClick={() => setTampilkanLangkah(!tampilkanLangkah)}
                        aria-expanded={tampilkanLangkah}
                      >
                        <span>{tampilkanLangkah ? 'Sembunyikan Langkah Hitung' : 'Lihat Langkah Perhitungan Lengkap'}</span>
                        <span className="toggle-chevron" aria-hidden="true">{tampilkanLangkah ? '▲' : '▼'}</span>
                      </button>
                    </div>

                    {/* Kotak Perincian Langkah Hitung Lengkap */}
                    {tampilkanLangkah && hasilTunggal.langkahHitung && (
                      <div className="calc-steps-box" aria-label="Langkah-Langkah Perhitungan">
                        <h4 className="steps-title">
                          <span className="steps-icon" aria-hidden="true">📝</span>
                          Langkah Perhitungan Rumus & Substitusi Angka:
                        </h4>
                        <ol className="steps-list">
                          {hasilTunggal.langkahHitung.map((item, idx) => (
                            <li key={idx} className="step-item">
                              <strong className="step-heading">{item.langkah}</strong>
                              {item.deskripsi && <p className="step-desc" style={{ whiteSpace: 'pre-wrap' }}>{item.deskripsi}</p>}
                              {item.rumus && (
                                <div className="step-math">
                                  <span className="math-label">Rumus:</span>
                                  <code className="math-code">{item.rumus}</code>
                                </div>
                              )}
                              {item.substitusi && (
                                <div className="step-math">
                                  <span className="math-label">Substitusi:</span>
                                  <code className="math-code">{item.substitusi}</code>
                                </div>
                              )}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="calc-placeholder-empty">
                    <p>Masukkan angka konsentrasi yang valid di sebelah kiri untuk melihat hasil kalkulasi pH dan visualisasinya.</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* ========================================================= */}
        {/* MODE 2: CAMPURAN LARUTAN (BUFFER / NETRALISASI) */}
        {/* ========================================================= */}
        {mode === 'campuran' && (
          <div className="calculator-box">
            {/* Panel Input Komponen Campuran */}
            <div className="calc-inputs">
              <div className="mixture-panel-grid">
                {/* Komponen Asam */}
                <div className="mixture-card-box">
                  <h4 className="mixture-card-title">
                    <span aria-hidden="true">🧪</span>
                    <span>Komponen Asam</span>
                  </h4>
                  <div className="input-group">
                    <label htmlFor="select-asam-campuran" className="input-label">Pilih Senyawa Asam:</label>
                    <select
                      id="select-asam-campuran"
                      className="calc-select"
                      value={asamCampuranId}
                      onChange={(e) => setAsamCampuranId(e.target.value)}
                    >
                      <optgroup label="Asam Lemah (Penyusun Buffer)">
                        <option value="ch3cooh">CH₃COOH (Asam Asetat, Ka = 1,8×10⁻⁵)</option>
                        <option value="hcooh">HCOOH (Asam Format, Ka = 1,8×10⁻⁴)</option>
                        <option value="hf">HF (Asam Fluorida, Ka = 6,8×10⁻⁴)</option>
                        <option value="hcn">HCN (Asam Sianida, Ka = 6,2×10⁻¹⁰)</option>
                      </optgroup>
                      <optgroup label="Asam Kuat">
                        <option value="hcl">HCl (Asam Klorida, Monoprotik)</option>
                        <option value="hno3">HNO₃ (Asam Nitrat, Monoprotik)</option>
                        <option value="h2so4">H₂SO₄ (Asam Sulfat, Diprotik)</option>
                      </optgroup>
                    </select>
                  </div>
                  <div className="input-row">
                    <div className="input-group">
                      <label htmlFor="kons-asam-campuran" className="input-label">Konsentrasi (M):</label>
                      <input
                        id="kons-asam-campuran"
                        type="text"
                        className="calc-input"
                        value={konsAsamCampuran}
                        placeholder="Contoh: 0,1"
                        onChange={(e) => setKonsAsamCampuran(e.target.value)}
                      />
                    </div>
                    <div className="input-group">
                      <label htmlFor="vol-asam-campuran" className="input-label">Volume (mL):</label>
                      <input
                        id="vol-asam-campuran"
                        type="number"
                        className="calc-input"
                        value={volAsamCampuran}
                        placeholder="Contoh: 50"
                        min="1"
                        onChange={(e) => setVolAsamCampuran(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Komponen Basa */}
                <div className="mixture-card-box">
                  <h4 className="mixture-card-title">
                    <span aria-hidden="true">🧴</span>
                    <span>Komponen Basa</span>
                  </h4>
                  <div className="input-group">
                    <label htmlFor="select-basa-campuran" className="input-label">Pilih Senyawa Basa:</label>
                    <select
                      id="select-basa-campuran"
                      className="calc-select"
                      value={basaCampuranId}
                      onChange={(e) => setBasaCampuranId(e.target.value)}
                    >
                      <optgroup label="Basa Kuat">
                        <option value="naoh">NaOH (Natrium Hidroksida, Monovalen)</option>
                        <option value="koh">KOH (Kalium Hidroksida, Monovalen)</option>
                        <option value="ba_oh_2">Ba(OH)₂ (Barium Hidroksida, Divalen)</option>
                        <option value="ca_oh_2">Ca(OH)₂ (Kalsium Hidroksida, Divalen)</option>
                      </optgroup>
                      <optgroup label="Basa Lemah (Penyusun Buffer Basa)">
                        <option value="nh3">NH₃ / NH₄OH (Amonia, Kb = 1,8×10⁻⁵)</option>
                        <option value="ch3nh2">CH₃NH₂ (Metilamina, Kb = 4,4×10⁻⁴)</option>
                      </optgroup>
                    </select>
                  </div>
                  <div className="input-row">
                    <div className="input-group">
                      <label htmlFor="kons-basa-campuran" className="input-label">Konsentrasi (M):</label>
                      <input
                        id="kons-basa-campuran"
                        type="text"
                        className="calc-input"
                        value={konsBasaCampuran}
                        placeholder="Contoh: 0,1"
                        onChange={(e) => setKonsBasaCampuran(e.target.value)}
                      />
                    </div>
                    <div className="input-group">
                      <label htmlFor="vol-basa-campuran" className="input-label">Volume (mL):</label>
                      <input
                        id="vol-basa-campuran"
                        type="number"
                        className="calc-input"
                        value={volBasaCampuran}
                        placeholder="Contoh: 25"
                        min="1"
                        onChange={(e) => setVolBasaCampuran(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Suhu */}
              <div className="input-group" style={{ marginTop: '0.75rem' }}>
                <label htmlFor="suhu-campuran-input" className="input-label">Suhu Larutan (°C):</label>
                <input
                  id="suhu-campuran-input"
                  type="number"
                  className="calc-input"
                  value={suhu}
                  min="0"
                  max="100"
                  onChange={(e) => setSuhu(e.target.value)}
                />
              </div>

              {/* Galat Campuran */}
              {!hasilCampuran.sukses && (
                <div className="calc-alert-error" role="alert">
                  <strong>Peringatan Input:</strong> {hasilCampuran.galat}
                </div>
              )}
            </div>

            {/* Panel Hasil Campuran */}
            <div className="calc-results-panel">
              {hasilCampuran.sukses ? (
                <>
                  <div className="result-card primary-result" style={{ borderColor: warnaAktif }}>
                    <span className="result-label">Derajat Keasaman Campuran</span>
                    <span className="result-value-big" style={{ color: warnaAktif }}>
                      {formatDesimal(hasilCampuran.ph, 2)}
                    </span>
                    <span className="result-tag tag-neutral" style={{ color: '#38bdf8', borderColor: '#38bdf8' }}>
                      {hasilCampuran.sifatCampuran}
                    </span>
                  </div>

                  <div className="sub-results-grid">
                    <div className="sub-result-item">
                      <span className="sub-label">Nilai pOH</span>
                      <span className="sub-val">{formatDesimal(hasilCampuran.pOH, 2)}</span>
                    </div>
                    <div className="sub-result-item">
                      <span className="sub-label">Volume Total</span>
                      <span className="sub-val">{formatDesimal(hasilCampuran.Vtot, 1)} mL</span>
                    </div>
                    <div className="sub-result-item">
                      <span className="sub-label">[H⁺]</span>
                      <span className="sub-val">{formatNotasiIlmiah(hasilCampuran.hPlus)} M</span>
                    </div>
                    <div className="sub-result-item">
                      <span className="sub-label">[OH⁻]</span>
                      <span className="sub-val">{formatNotasiIlmiah(hasilCampuran.ohMinus)} M</span>
                    </div>
                  </div>

                  {/* Skala pH Campuran */}
                  <div className="ph-scale-wrapper">
                    <div className="ph-scale-title">
                      <span>Posisi pH Campuran</span>
                      <span style={{ color: warnaAktif }}>pH = {formatDesimal(hasilCampuran.ph, 2)}</span>
                    </div>
                    <div className="ph-track-container">
                      <div
                        className="ph-marker-indicator"
                        style={{ left: `${markerPosPercent}%` }}
                      >
                        <div className="ph-marker-bubble" style={{ borderColor: warnaAktif, color: warnaAktif }}>
                          pH {formatDesimal(hasilCampuran.ph, 2)}
                        </div>
                        <div className="ph-marker-pin" style={{ borderTopColor: warnaAktif }} />
                      </div>
                      <div className="ph-scale-gradient-bar" />
                    </div>
                    <div className="ph-scale-ticks">
                      <span>0 (Asam Kuat)</span>
                      <span>7 (Netral)</span>
                      <span>14 (Basa Kuat)</span>
                    </div>
                  </div>

                  {/* Tabel Stoikiometri ICE Campuran */}
                  {hasilCampuran.tabelIce && (
                    <div className="ice-table-container">
                      <div className="ice-table-title">
                        <span aria-hidden="true">📊</span>
                        <span>{hasilCampuran.tabelIce.judul}</span>
                      </div>
                      <table className="ice-table">
                        <thead>
                          <tr>
                            <th className="ice-th ice-row-header">Tahap</th>
                            {hasilCampuran.tabelIce.kolom.map((col, idx) => (
                              <th key={idx} className="ice-th">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="ice-td ice-row-header">Mula-mula (M)</td>
                            {hasilCampuran.tabelIce.mula.map((val, idx) => (
                              <td key={idx} className="ice-td">{val}</td>
                            ))}
                          </tr>
                          <tr>
                            <td className="ice-td ice-row-header">Reaksi (R)</td>
                            {hasilCampuran.tabelIce.reaksi.map((val, idx) => (
                              <td key={idx} className="ice-td" style={{ color: '#38bdf8' }}>{val}</td>
                            ))}
                          </tr>
                          <tr>
                            <td className="ice-td ice-row-header">Sisa (S)</td>
                            {hasilCampuran.tabelIce.setimbang.map((val, idx) => (
                              <td key={idx} className="ice-td" style={{ fontWeight: 700 }}>{val}</td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Kotak Langkah Perhitungan Campuran */}
                  <div className="calc-steps-box" style={{ marginTop: '1.25rem' }}>
                    <h4 className="steps-title">
                      <span className="steps-icon" aria-hidden="true">📝</span>
                      Perincian Stoikiometri & Penentuan pH Campuran:
                    </h4>
                    <ol className="steps-list">
                      {hasilCampuran.langkahHitung.map((item, idx) => (
                        <li key={idx} className="step-item">
                          <strong className="step-heading">{item.langkah}</strong>
                          {item.deskripsi && <p className="step-desc" style={{ whiteSpace: 'pre-wrap' }}>{item.deskripsi}</p>}
                          {item.rumus && (
                            <div className="step-math">
                              <span className="math-label">Rumus:</span>
                              <code className="math-code">{item.rumus}</code>
                            </div>
                          )}
                          {item.substitusi && (
                            <div className="step-math">
                              <span className="math-label">Substitusi:</span>
                              <code className="math-code">{item.substitusi}</code>
                            </div>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                </>
              ) : (
                <div className="calc-placeholder-empty">
                  <p>Masukkan konsentrasi dan volume yang valid untuk menghitung sifat pH campuran larutan.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
