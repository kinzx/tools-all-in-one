'use client';

import { useRef, useState } from 'react';
import { removeBackgroundWithOnnx } from '@/lib/removeBackground';
import type { Copy } from '@/lib/i18n';

interface BgRemoverProps {
  showToast: (message: string, type?: 'success' | 'error') => void;
  t: Copy['bg'];
}

export default function BgRemover({ showToast, t }: BgRemoverProps) {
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
      showToast(t.invalidFile, 'error');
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
      showToast(t.missingImage, 'error');
      return;
    }

    setIsProcessing(true);
    setStatusText(t.loadingRuntime);
    try {
      const result = await removeBackgroundWithOnnx(originalUrl, {
        threshold,
        onProgress: (status) => {
          if (status.includes('runtime')) setStatusText(t.loadingRuntime);
          else if (status.includes('model')) setStatusText(t.loadingModel);
          else setStatusText(t.runningInference);
        },
      });
      setResultUrl(result.dataUrl);
      setMetaText(
        `${result.width}×${result.height}px · ${(result.durationMs / 1000).toFixed(2)} ${t.secUnit} · ${t.metaSuffix}`
      );
      showToast(t.success, 'success');
    } catch (err) {
      console.error(err);
      showToast(t.failed, 'error');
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
    showToast(t.downloaded, 'success');
  };

  const handleReset = () => {
    setOriginalUrl(null);
    setResultUrl(null);
    setMetaText('');
    setFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="workbench-grid">
      {/* Left Input Pane */}
      <div className="pane pane-input">
        <div>
          <div className="pane-header">
            <div>
              <h2 className="pane-title">{t.title}</h2>
              <p className="pane-desc">{t.desc}</p>
            </div>
            <span className="pane-kicker">ONNX</span>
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
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            {originalUrl ? (
              <img src={originalUrl} alt={t.dropTitle} className="dropzone-preview" />
            ) : (
              <div className="dropzone-empty">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
                <p className="dropzone-title">{t.dropTitle}</p>
                <p className="dropzone-hint">{t.dropHint}</p>
              </div>
            )}
          </div>

          <div className="custom-section" style={{ marginTop: 20 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="bg-threshold">
                {t.thresholdLabel}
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
                  {threshold === 0 ? t.thresholdSoft : threshold.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="submit-stack">
          <button
            type="button"
            className="btn-primary full"
            onClick={() => void handleRemoveBg()}
            disabled={isProcessing || !originalUrl}
          >
            {isProcessing ? (
              <>
                <span className="spinner" aria-hidden="true" />
                {statusText || t.processing}
              </>
            ) : (
              t.process
            )}
          </button>

          {originalUrl && (
            <button
              type="button"
              className="btn-secondary full"
              onClick={handleReset}
              disabled={isProcessing}
            >
              {t.changeImage}
            </button>
          )}
        </div>
      </div>

      {/* Right Output Pane */}
      <div className="pane pane-output">
        <div>
          <div className="pane-header">
            <div>
              <h2 className="pane-title">{t.outputTitle}</h2>
            </div>
            <span className="pane-kicker">PNG</span>
          </div>

          {!resultUrl ? (
            <div className="output-empty">
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
              <p className="output-empty-title">{t.outputEmpty}</p>
              <p className="output-empty-hint">
                {isProcessing ? statusText || t.processing : t.outputEmptyHint}
              </p>
            </div>
          ) : (
            <>
              <div className="checker-stage">
                <img src={resultUrl} alt={t.outputTitle} className="checker-img" />
              </div>
              <p className="output-meta">{metaText}</p>
              <div className="action-row single">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleDownload}
                >
                  {t.downloadPng}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
