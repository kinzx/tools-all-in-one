'use client';

import { useRef, useState } from 'react';
import { removeBackgroundWithOnnx } from '@/lib/removeBackground';

interface BgRemoverProps {
  showToast: (message: string, type?: 'success' | 'error') => void;
}

export default function BgRemover({ showToast }: BgRemoverProps) {
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState<string>('');
  const [metaText, setMetaText] = useState<string>('');
  const [threshold, setThreshold] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Mohon pilih file gambar (PNG, JPG, WebP)', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setOriginalUrl(reader.result);
        setResultUrl(null);
        setMetaText('');
        setFileName(file.name.replace(/\.[^.]+$/, ''));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleRemoveBg = async () => {
    if (!originalUrl) {
      showToast('Upload gambar terlebih dahulu', 'error');
      return;
    }

    setIsProcessing(true);
    setStatusText('Menyiapkan model ONNX...');
    try {
      const result = await removeBackgroundWithOnnx(originalUrl, {
        threshold,
        onProgress: setStatusText,
      });
      setResultUrl(result.dataUrl);
      setMetaText(
        `${result.width}×${result.height}px • ${(result.durationMs / 1000).toFixed(2)} dtk (U²-Netp ONNX)`
      );
      showToast('Background berhasil dihapus!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Gagal menghapus background. Cek console untuk detail.', 'error');
    } finally {
      setIsProcessing(false);
      setStatusText('');
    }
  };

  const handleDownload = () => {
    if (!resultUrl) return;
    const link = document.createElement('a');
    link.download = `${fileName || 'image'}-nobg.png`;
    link.href = resultUrl;
    link.click();
    showToast('PNG transparan berhasil diunduh!', 'success');
  };

  const handleReset = () => {
    setOriginalUrl(null);
    setResultUrl(null);
    setMetaText('');
    setFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="app-layout">
      {/* Left Solid Panel: Input */}
      <div className="panel-solid">
        <div>
          <div className="section-header">
            <div className="section-icon" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <line x1="20" y1="4" x2="8.12" y2="15.88" />
                <line x1="14.47" y1="14.48" x2="20" y2="20" />
                <line x1="8.12" y1="8.12" x2="12" y2="12" />
              </svg>
            </div>
            <div>
              <h2 className="section-title">Hapus Background</h2>
              <p className="section-desc">
                Berjalan 100% lokal di browser dengan model ringan U²-Netp (ONNX, 4,4 MB)
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleInputChange}
            style={{ display: 'none' }}
          />

          <div
            className={`dropzone ${isDragging ? 'dragging' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            {originalUrl ? (
              <img src={originalUrl} alt="Preview gambar" className="dropzone-preview" />
            ) : (
              <div className="dropzone-empty">
                <div className="dropzone-icon" aria-hidden="true">
                  <svg
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                </div>
                <p className="dropzone-title">Klik atau seret gambar ke sini</p>
                <p className="dropzone-subtitle">Mendukung PNG, JPG, WebP</p>
              </div>
            )}
          </div>

          <div className="customization-panel">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="bg-threshold">
                Ketajaman Potongan (Threshold)
              </label>
              <div className="range-group">
                <input
                  type="range"
                  id="bg-threshold"
                  className="form-range"
                  min={0}
                  max={0.8}
                  step={0.05}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                />
                <span className="range-value">
                  {threshold === 0 ? 'Soft' : threshold.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <button
            type="button"
            className="btn-generate"
            onClick={() => void handleRemoveBg()}
            disabled={isProcessing || !originalUrl}
          >
            {isProcessing ? (
              <>
                <div className="loading-spinner" /> {statusText || 'Memproses...'}
              </>
            ) : (
              'Hapus Background'
            )}
          </button>

          {originalUrl && (
            <button
              type="button"
              className="btn-action"
              onClick={handleReset}
              disabled={isProcessing}
              style={{ marginTop: 10, width: '100%' }}
            >
              Ganti Gambar
            </button>
          )}
        </div>
      </div>

      {/* Right Dashed Panel: Output */}
      <div className="panel-dashed">
        {!resultUrl ? (
          <div className="output-placeholder">
            <svg
              width="56"
              height="56"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
            <p className="placeholder-text">Hasil PNG transparan</p>
            <p className="placeholder-subtext">
              {isProcessing
                ? statusText || 'Sedang memproses dengan U²-Netp...'
                : 'Upload gambar di panel kiri lalu klik "Hapus Background"'}
            </p>
          </div>
        ) : (
          <div className="output-result">
            <div className="qr-wrapper">
              <div className="bg-result-checker">
                <img src={resultUrl} alt="Hasil hapus background" className="bg-result-img" />
              </div>
            </div>
            <div className="qr-meta">{metaText}</div>
            <div className="action-buttons">
              <button
                type="button"
                className="btn-action btn-action-primary"
                onClick={handleDownload}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Unduh PNG Transparan
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
