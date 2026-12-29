export type Locale = 'id' | 'en';

export interface Copy {
  nav: {
    qrCode: string;
    removeBg: string;
    designVault: string;
    menuLabel: string;
  };
  hero: {
    title: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
    spec: string;
  };
  tabs: {
    text: string;
    wifi: string;
    contact: string;
    removebg: string;
  };
  qr: {
    textTitle: string;
    textDesc: string;
    textLabel: string;
    textPlaceholder: string;
    chars: string;
    wifiTitle: string;
    wifiDesc: string;
    wifiSsidLabel: string;
    wifiSsidPlaceholder: string;
    wifiPassLabel: string;
    wifiPassPlaceholder: string;
    wifiShowPass: string;
    wifiSecLabel: string;
    wifiSecNone: string;
    contactTitle: string;
    contactDesc: string;
    contactNameLabel: string;
    contactNamePlaceholder: string;
    contactPhoneLabel: string;
    contactEmailLabel: string;
    contactEmailPlaceholder: string;
    contactOrgLabel: string;
    contactOrgPlaceholder: string;
    contactUrlLabel: string;
    customize: string;
    sizeLabel: string;
    errorLevelLabel: string;
    errL: string;
    errM: string;
    errQ: string;
    errH: string;
    colorsLabel: string;
    colorDark: string;
    colorLight: string;
    generate: string;
    generating: string;
    shortcutHint: string;
    sampleNote: string;
    outputTitle: string;
    outputEmpty: string;
    outputEmptyHint: string;
    downloadPng: string;
    downloadSvg: string;
    copyImage: string;
    historyTitle: string;
    clearHistory: string;
  };
  bg: {
    title: string;
    desc: string;
    dropTitle: string;
    dropHint: string;
    thresholdLabel: string;
    thresholdSoft: string;
    process: string;
    processing: string;
    changeImage: string;
    outputTitle: string;
    outputEmpty: string;
    outputEmptyHint: string;
    downloadPng: string;
    metaSuffix: string;
    secUnit: string;
    loadingRuntime: string;
    loadingModel: string;
    runningInference: string;
    invalidFile: string;
    missingImage: string;
    success: string;
    failed: string;
    downloaded: string;
  };
  vault: {
    title: string;
    desc: string;
    cta: string;
  };
  footer: {
    tagline: string;
  };
  toasts: {
    fillContent: string;
    qrCreated: string;
    qrFailed: string;
    makeQrFirst: string;
    pngDownloaded: string;
    svgDownloaded: string;
    svgFailed: string;
    copied: string;
    copyUnsupported: string;
    historyCleared: string;
  };
}

export const COPY: Record<Locale, Copy> = {
  id: {
    nav: {
      qrCode: 'QR Code',
      removeBg: 'Hapus BG',
      designVault: 'Design Vault',
      menuLabel: 'Buka menu',
    },
    hero: {
      title: 'Alat web cepat untuk kerja harian.',
      lead: 'Buat QR Code vektor (teks, WiFi, vCard) dan hapus latar belakang gambar dengan AI ONNX langsung di browser. File tidak dikirim ke server.',
      ctaPrimary: 'Mulai buat QR',
      ctaSecondary: 'Hapus background',
      spec: 'PNG · SVG · vCard 3.0 · U²-Netp ONNX · Tanpa login',
    },
    tabs: {
      text: 'Teks / URL',
      wifi: 'WiFi',
      contact: 'Kontak',
      removebg: 'Hapus BG',
    },
    qr: {
      textTitle: 'Teks atau URL',
      textDesc: 'Masukkan tautan, pesan, atau kode apa saja.',
      textLabel: 'Konten QR Code',
      textPlaceholder: 'https://contoh.com atau teks bebas...',
      chars: 'karakter',
      wifiTitle: 'Jaringan WiFi',
      wifiDesc: 'Scan untuk langsung terhubung ke WiFi.',
      wifiSsidLabel: 'Nama jaringan (SSID)',
      wifiSsidPlaceholder: 'Nama WiFi',
      wifiPassLabel: 'Password',
      wifiPassPlaceholder: 'Password WiFi',
      wifiShowPass: 'Tampilkan atau sembunyikan password',
      wifiSecLabel: 'Keamanan',
      wifiSecNone: 'Tanpa password',
      contactTitle: 'Kartu Kontak (vCard)',
      contactDesc: 'Simpan info kontak langsung dari hasil scan.',
      contactNameLabel: 'Nama lengkap',
      contactNamePlaceholder: 'Nama lengkap',
      contactPhoneLabel: 'Nomor telepon',
      contactEmailLabel: 'Email',
      contactEmailPlaceholder: 'nama@domain.com',
      contactOrgLabel: 'Organisasi',
      contactOrgPlaceholder: 'Perusahaan atau tim',
      contactUrlLabel: 'Website',
      customize: 'Pengaturan tampilan',
      sizeLabel: 'Ukuran ekspor',
      errorLevelLabel: 'Koreksi error',
      errL: 'Rendah (7%)',
      errM: 'Sedang (15%)',
      errQ: 'Tinggi (25%)',
      errH: 'Maksimal (30%)',
      colorsLabel: 'Warna modul & latar',
      colorDark: 'Gelap',
      colorLight: 'Terang',
      generate: 'Buat QR Code',
      generating: 'Membuat QR...',
      shortcutHint: 'Tekan Ctrl+Enter untuk membuat ulang.',
      sampleNote: 'Contoh aktif — ubah konten di kiri lalu buat ulang.',
      outputTitle: 'Hasil QR Code',
      outputEmpty: 'Belum ada QR Code',
      outputEmptyHint: 'Isi konten di sebelah kiri lalu tekan Buat QR Code.',
      downloadPng: 'Unduh PNG',
      downloadSvg: 'Unduh SVG',
      copyImage: 'Salin gambar',
      historyTitle: 'Riwayat lokal',
      clearHistory: 'Hapus semua',
    },
    bg: {
      title: 'Hapus Background (ONNX)',
      desc: 'Proses 100% lokal di browser memakai model U²-Netp (4,4 MB).',
      dropTitle: 'Pilih atau seret gambar ke sini',
      dropHint: 'Format PNG, JPG, atau WebP',
      thresholdLabel: 'Ketajaman tepi',
      thresholdSoft: 'Halus',
      process: 'Hapus background',
      processing: 'Memproses...',
      changeImage: 'Ganti gambar',
      outputTitle: 'Hasil PNG transparan',
      outputEmpty: 'Belum ada hasil',
      outputEmptyHint: 'Upload gambar di sebelah kiri lalu tekan Hapus background.',
      downloadPng: 'Unduh PNG',
      metaSuffix: 'U²-Netp ONNX',
      secUnit: 'dtk',
      loadingRuntime: 'Memuat runtime ONNX...',
      loadingModel: 'Memuat model U²-Netp (4,4 MB)...',
      runningInference: 'Memproses gambar di browser...',
      invalidFile: 'Pilih file gambar PNG, JPG, atau WebP.',
      missingImage: 'Upload gambar terlebih dahulu.',
      success: 'Background berhasil dihapus.',
      failed: 'Gagal menghapus background. Cek console browser untuk detail.',
      downloaded: 'PNG transparan diunduh.',
    },
    vault: {
      title: 'Design Vault',
      desc: 'Kelola token warna, tipografi, dan aset desain siap ekspor untuk AI coding agent.',
      cta: 'Buka Design Vault',
    },
    footer: {
      tagline: 'QR Code Generator, ONNX Background Remover, dan Design Vault.',
    },
    toasts: {
      fillContent: 'Isi konten terlebih dahulu.',
      qrCreated: 'QR Code siap digunakan.',
      qrFailed: 'Gagal membuat QR Code. Coba lagi.',
      makeQrFirst: 'Buat QR Code terlebih dahulu.',
      pngDownloaded: 'File PNG diunduh.',
      svgDownloaded: 'File SVG diunduh.',
      svgFailed: 'Gagal membuat file SVG.',
      copied: 'Gambar disalin ke clipboard.',
      copyUnsupported: 'Browser tidak mendukung salin gambar.',
      historyCleared: 'Riwayat dihapus.',
    },
  },
  en: {
    nav: {
      qrCode: 'QR Code',
      removeBg: 'Remove BG',
      designVault: 'Design Vault',
      menuLabel: 'Open menu',
    },
    hero: {
      title: 'Fast web utilities for daily work.',
      lead: 'Generate vector QR codes (text, WiFi, vCard) and remove image backgrounds locally with ONNX AI. Nothing leaves your browser.',
      ctaPrimary: 'Create QR code',
      ctaSecondary: 'Remove background',
      spec: 'PNG · SVG · vCard 3.0 · U²-Netp ONNX · No sign-in',
    },
    tabs: {
      text: 'Text / URL',
      wifi: 'WiFi',
      contact: 'Contact',
      removebg: 'Remove BG',
    },
    qr: {
      textTitle: 'Text or URL',
      textDesc: 'Enter a link, message, or any plain text.',
      textLabel: 'QR Code content',
      textPlaceholder: 'https://example.com or any text...',
      chars: 'chars',
      wifiTitle: 'WiFi Network',
      wifiDesc: 'Scan to join this network directly.',
      wifiSsidLabel: 'Network name (SSID)',
      wifiSsidPlaceholder: 'WiFi name',
      wifiPassLabel: 'Password',
      wifiPassPlaceholder: 'WiFi password',
      wifiShowPass: 'Show or hide password',
      wifiSecLabel: 'Security',
      wifiSecNone: 'No password',
      contactTitle: 'Contact Card (vCard)',
      contactDesc: 'Save contact details straight from a scan.',
      contactNameLabel: 'Full name',
      contactNamePlaceholder: 'Full name',
      contactPhoneLabel: 'Phone number',
      contactEmailLabel: 'Email',
      contactEmailPlaceholder: 'name@domain.com',
      contactOrgLabel: 'Organization',
      contactOrgPlaceholder: 'Company or team',
      contactUrlLabel: 'Website',
      customize: 'Appearance options',
      sizeLabel: 'Export size',
      errorLevelLabel: 'Error correction',
      errL: 'Low (7%)',
      errM: 'Medium (15%)',
      errQ: 'High (25%)',
      errH: 'Max (30%)',
      colorsLabel: 'Module & background colors',
      colorDark: 'Dark',
      colorLight: 'Light',
      generate: 'Generate QR Code',
      generating: 'Generating...',
      shortcutHint: 'Press Ctrl+Enter to regenerate.',
      sampleNote: 'Live example — edit the input on the left and regenerate.',
      outputTitle: 'QR Code output',
      outputEmpty: 'No QR Code yet',
      outputEmptyHint: 'Fill in the content on the left, then select Generate QR Code.',
      downloadPng: 'Download PNG',
      downloadSvg: 'Download SVG',
      copyImage: 'Copy image',
      historyTitle: 'Local history',
      clearHistory: 'Clear all',
    },
    bg: {
      title: 'Remove Background (ONNX)',
      desc: 'Runs 100% locally in your browser with U²-Netp (4.4 MB).',
      dropTitle: 'Choose or drop an image here',
      dropHint: 'Supports PNG, JPG, or WebP',
      thresholdLabel: 'Edge threshold',
      thresholdSoft: 'Soft',
      process: 'Remove background',
      processing: 'Processing...',
      changeImage: 'Replace image',
      outputTitle: 'Transparent PNG output',
      outputEmpty: 'No output yet',
      outputEmptyHint: 'Upload an image on the left, then select Remove background.',
      downloadPng: 'Download PNG',
      metaSuffix: 'U²-Netp ONNX',
      secUnit: 's',
      loadingRuntime: 'Loading ONNX runtime...',
      loadingModel: 'Loading U²-Netp model (4.4 MB)...',
      runningInference: 'Processing image in browser...',
      invalidFile: 'Choose a PNG, JPG, or WebP image.',
      missingImage: 'Upload an image first.',
      success: 'Background removed.',
      failed: 'Could not remove background. Check browser console for details.',
      downloaded: 'Transparent PNG downloaded.',
    },
    vault: {
      title: 'Design Vault',
      desc: 'Manage color tokens, type scales, and assets ready to export for AI coding agents.',
      cta: 'Open Design Vault',
    },
    footer: {
      tagline: 'QR Code Generator, ONNX Background Remover, and Design Vault.',
    },
    toasts: {
      fillContent: 'Enter some content first.',
      qrCreated: 'QR Code is ready.',
      qrFailed: 'Could not generate QR Code. Try again.',
      makeQrFirst: 'Generate a QR Code first.',
      pngDownloaded: 'PNG file downloaded.',
      svgDownloaded: 'SVG file downloaded.',
      svgFailed: 'Could not generate SVG file.',
      copied: 'Image copied to clipboard.',
      copyUnsupported: 'Browser does not support copying images.',
      historyCleared: 'History cleared.',
    },
  },
};
