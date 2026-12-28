# Tools All-In-One

Kumpulan alat utilitas web praktis dalam satu antarmuka bergaya **Liquid Glass** dengan animasi motion **GSAP**, dibangun menggunakan **Next.js (App Router + TypeScript)**. Semua proses berjalan **100% lokal di browser** tanpa mengirim data atau gambar ke server.

## Fitur Utama

### 1. QR Code Generator
- **Teks / URL**: Ubah teks atau tautan menjadi QR Code instan.
- **WiFi QR**: Buat QR konfigurasi WiFi (`WPA/WPA2`, `WEP`, atau tanpa password) agar perangkat otomatis terhubung saat di-scan.
- **Kontak (vCard 3.0)**: Bagikan nama, nomor telepon, email, organisasi, dan website dalam satu QR.
- **Kustomisasi Lengkap**: Atur ukuran (`128px` – `512px`), level koreksi error (`L`, `M`, `Q`, `H`), serta warna gelap/terang.
- **Ekspor & Riwayat**:
  - Unduh sebagai **PNG** maupun **SVG vektor asli** (via paket `qrcode`).
  - **Salin gambar** langsung ke clipboard.
  - **Riwayat terbaru** tersimpan otomatis di `localStorage` (hingga 8 entri terakhir).
  - Shortcut keyboard `Ctrl/Cmd + Enter` untuk membuat QR lebih cepat.

### 2. AI Background Remover (ONNX)
- Menghapus latar belakang gambar (PNG, JPG, WebP) langsung di browser menggunakan **U²-Netp (`u2netp.onnx`, ~4,4 MB)** melalui `onnxruntime-web/wasm`.
- Model dan runtime WASM disimpan lokal di `public/models/` dan `public/ort/` sehingga aman dari masalah CORS/CDN.
- Dilengkapi *drag & drop*, pengaturan **ketajaman potongan (threshold)**, preview *checkerboard* transparansi, indikator durasi inferensi, dan tombol **Unduh PNG Transparan**.

### 3. Design Vault (`/design-vault`)
- **AI-Ready Style Kits**: Tersedia 4 kit kurasi siap pakai (**CachyOS Dark Terminal**, **Liquid Glass Studio**, **Clean Editorial**, **Minimal SaaS Light**) lengkap dengan palet warna interaktif (klik untuk salin hex), tipografi, spacing/radius/shadow, panduan Do/Don't, dan *live mini UI preview*.
- **Custom Kits & Asset Vault (Local-First)**: Buat, duplikasi, edit, atau hapus Style Kit kustom, simpan aset ringan (snippet SVG, CSS gradient, gambar ≤ 350 KB) di `localStorage`, serta ekspor/impor backup JSON.
- **1-Click Export for Agent**: Salin atau unduh langsung `DESIGN.md`, `tokens.json`, `theme.css`, *Quick Agent Prompt*, atau paket `.zip` lengkap untuk langsung digunakan AI coding agent.

### 4. Desain & Animasi
- **Liquid Glass Monochrome Aesthetic**: palet putih/perak/hitam dengan aksen logo merah, tipografi editorial (`Libre Baskerville` + `Inter`), efek refraksi `backdrop-filter`, serta panel input kaca dan output *dashed*.
- **GSAP + ScrollTrigger**:
  - Kartu fitur di hero **mengorbit secara acak** mengelilingi judul `ALL-IN-ONE`.
  - *Interactive mouse parallax* pada area hero.
  - Animasi masuk bertahap (*stagger*) pada navigasi, strip 5 ikon alat, dan panel workspace saat di-scroll.

## Teknologi

- [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- [React 19](https://react.dev/) & TypeScript
- [GSAP](https://gsap.com/) + ScrollTrigger
- [qrcode](https://www.npmjs.com/package/qrcode)
- [onnxruntime-web](https://onnxruntime.ai/) (WASM) + model **U²-Netp**

## Cara Menjalankan

```bash
# Install dependensi
npm install

# Jalankan server development
npm run dev
```

Buka `http://localhost:3000` di browser.

### Build Produksi

```bash
npm run build
npm run start
```

## Struktur Projek

```text
├── public/
│   ├── models/u2netp.onnx          # Model AI ringan untuk hapus background
│   └── ort/                        # Runtime WASM onnxruntime-web lokal
├── src/
│   ├── app/
│   │   ├── design-vault/           # Halaman & styling Design Vault (/design-vault)
│   │   ├── globals.css             # Styling Liquid Glass & responsif
│   │   ├── layout.tsx              # Font Libre Baskerville, Inter, JetBrains Mono & metadata
│   │   └── page.tsx                # Halaman utama
│   ├── components/
│   │   ├── design-vault/           # Komponen Style Kits, Asset Vault & Agent Exporter
│   │   ├── QrMaker.tsx             # Hero GSAP, navigasi, & QR Generator
│   │   └── BgRemover.tsx           # Antarmuka Hapus Background (ONNX)
│   └── lib/
│       ├── designVaultData.ts      # Preset Style Kits & Vault Assets
│       ├── designVaultExport.ts    # Generator DESIGN.md, tokens.json, theme.css & ZIP
│       ├── designVaultTypes.ts     # Tipe TypeScript Design Vault
│       └── removeBackground.ts     # Pipeline preprocessing & inferensi ONNX
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Lisensi

Bebas digunakan dan dikembangkan untuk kebutuhan pribadi maupun portofolio.
