'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import BgRemover from '@/components/BgRemover';
import DitherBackground from '@/components/DitherBackground';
import { COPY, type Locale } from '@/lib/i18n';

type Tab = 'text' | 'wifi' | 'contact' | 'removebg';
type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
type ToastType = 'success' | 'error';

interface HistoryEntry {
  id: number;
  content: string;
  label: string;
  thumb: string;
  time: string;
}

const HISTORY_STORAGE_KEY = 'qr_history';
const LOCALE_STORAGE_KEY = 'app_locale';
const SAMPLE_QR_CONTENT = 'https://github.com/kinzx/tools-all-in-one';

export default function QrMaker() {
  // Language
  const [locale, setLocale] = useState<Locale>('id');
  const t = COPY[locale];

  // Active tab
  const [currentTab, setCurrentTab] = useState<Tab>('text');

  // Text / URL (starts with a working live sample)
  const [inputText, setInputText] = useState(SAMPLE_QR_CONTENT);

  // WiFi
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiSecurity, setWifiSecurity] = useState('WPA');
  const [showPass, setShowPass] = useState(false);

  // Contact (vCard)
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactUrl, setContactUrl] = useState('');

  // Customization
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [qrSize, setQrSize] = useState(256);
  const [errorLevel, setErrorLevel] = useState<ErrorCorrectionLevel>('M');
  const [qrColorDark, setQrColorDark] = useState('#111110');
  const [qrColorLight, setQrColorLight] = useState('#ffffff');

  // Output & status
  const [currentQRContent, setCurrentQRContent] = useState(SAMPLE_QR_CONTENT);
  const [qrMeta, setQrMeta] = useState(SAMPLE_QR_CONTENT);
  const [hasResult, setHasResult] = useState(true);
  const [isSample, setIsSample] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  // History
  const [qrHistory, setQrHistory] = useState<HistoryEntry[]>([]);

  // Toast
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    visible: boolean;
  }>({ message: '', type: 'success', visible: false });
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const workspaceRef = useRef<HTMLElement | null>(null);
  const textInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Load persisted locale and history
  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === 'id' || savedLocale === 'en') {
        setLocale(savedLocale);
        document.documentElement.lang = savedLocale;
      }
      const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHistory) {
        setQrHistory(JSON.parse(savedHistory) as HistoryEntry[]);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const changeLocale = (next: Locale) => {
    setLocale(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  // Render initial live sample QR Code when canvas mounts or tab returns to QR
  useEffect(() => {
    if (currentTab === 'removebg') return;
    const canvas = canvasRef.current;
    if (!canvas || !hasResult || !currentQRContent) return;

    void QRCode.toCanvas(canvas, currentQRContent, {
      width: Math.min(qrSize, 260),
      margin: 1,
      color: {
        dark: qrColorDark,
        light: qrColorLight,
      },
      errorCorrectionLevel: errorLevel,
    });
    // Only re-run on tab switch back to QR so user can preview live state cleanly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTab]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type, visible: true });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2800);
  }, []);

  // Handle initial ?tool= query param and global DropleftMenu tab-switch events
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tool') === 'removebg') {
      setCurrentTab('removebg');
      window.setTimeout(() => {
        workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }

    const handleSwitchTab = (e: Event) => {
      const target = (e as CustomEvent<Tab>).detail;
      if (target) {
        setCurrentTab(target);
        workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    window.addEventListener('tools:switch-tab', handleSwitchTab);
    return () => window.removeEventListener('tools:switch-tab', handleSwitchTab);
  }, []);

  const scrollToWorkspace = (targetTab?: Tab, focusText?: boolean) => {
    if (targetTab) setCurrentTab(targetTab);
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (focusText) {
      window.setTimeout(() => textInputRef.current?.focus(), 350);
    }
  };

  const buildQRContent = useCallback((): { content: string; label: string } | null => {
    if (currentTab === 'text') {
      const text = inputText.trim();
      if (!text) return null;
      return { content: text, label: text };
    }

    if (currentTab === 'wifi') {
      const ssid = wifiSsid.trim();
      if (!ssid) return null;
      const escapedSsid = ssid.replace(/[\\;,"]/g, (ch) => '\\' + ch);
      const escapedPass = wifiPass.replace(/[\\;,"]/g, (ch) => '\\' + ch);
      const content = `WIFI:T:${wifiSecurity};S:${escapedSsid};P:${escapedPass};;`;
      return { content, label: `WiFi: ${ssid}` };
    }

    if (currentTab === 'contact') {
      const name = contactName.trim();
      const phone = contactPhone.trim();
      const email = contactEmail.trim();
      const org = contactOrg.trim();
      const url = contactUrl.trim();
      if (!name && !phone && !email) return null;
      const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
      if (name) lines.push(`FN:${name}`);
      if (phone) lines.push(`TEL:${phone}`);
      if (email) lines.push(`EMAIL:${email}`);
      if (org) lines.push(`ORG:${org}`);
      if (url) lines.push(`URL:${url}`);
      lines.push('END:VCARD');
      return { content: lines.join('\n'), label: name || email || phone };
    }

    return null;
  }, [
    currentTab,
    inputText,
    wifiSsid,
    wifiPass,
    wifiSecurity,
    contactName,
    contactPhone,
    contactEmail,
    contactOrg,
    contactUrl,
  ]);

  const addToHistory = useCallback(
    (data: { content: string; label: string }, thumb: string) => {
      const entry: HistoryEntry = {
        id: Date.now(),
        content: data.content,
        label: data.label,
        thumb,
        time: new Date().toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setQrHistory((prev) => {
        const next = [entry, ...prev.filter((item) => item.content !== data.content)].slice(0, 8);
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    },
    [locale]
  );

  const renderQRCode = useCallback(
    async (data: { content: string; label: string }, recordHistory = true) => {
      setIsGenerating(true);
      try {
        setHasResult(true);
        const canvas = canvasRef.current;
        if (!canvas) return;

        await QRCode.toCanvas(canvas, data.content, {
          width: Math.min(qrSize, 260),
          margin: 1,
          color: {
            dark: qrColorDark,
            light: qrColorLight,
          },
          errorCorrectionLevel: errorLevel,
        });

        setCurrentQRContent(data.content);
        const preview = data.label.length > 84 ? `${data.label.slice(0, 84)}…` : data.label;
        setQrMeta(preview);

        if (recordHistory) {
          setIsSample(false);
          const thumb = canvas.toDataURL('image/png');
          addToHistory(data, thumb);
          showToast(t.toasts.qrCreated, 'success');
        }
      } catch (err) {
        console.error(err);
        showToast(t.toasts.qrFailed, 'error');
      } finally {
        setIsGenerating(false);
      }
    },
    [qrSize, qrColorDark, qrColorLight, errorLevel, addToHistory, showToast, t.toasts.qrCreated, t.toasts.qrFailed]
  );

  const handleGenerate = useCallback(() => {
    const data = buildQRContent();
    if (!data) {
      showToast(t.toasts.fillContent, 'error');
      return;
    }
    void renderQRCode(data, true);
  }, [buildQRContent, renderQRCode, showToast, t.toasts.fillContent]);

  // Keyboard shortcut: Ctrl/Cmd + Enter to generate
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && currentTab !== 'removebg') {
        handleGenerate();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [handleGenerate, currentTab]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasResult) {
      showToast(t.toasts.makeQrFirst, 'error');
      return;
    }
    const link = document.createElement('a');
    link.download = `qrcode-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast(t.toasts.pngDownloaded, 'success');
  };

  const handleDownloadSvg = async () => {
    if (!currentQRContent) {
      showToast(t.toasts.makeQrFirst, 'error');
      return;
    }
    try {
      const svgString = await QRCode.toString(currentQRContent, {
        type: 'svg',
        width: qrSize,
        margin: 1,
        color: {
          dark: qrColorDark,
          light: qrColorLight,
        },
        errorCorrectionLevel: errorLevel,
      });

      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `qrcode-${Date.now()}.svg`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
      showToast(t.toasts.svgDownloaded, 'success');
    } catch (err) {
      console.error(err);
      showToast(t.toasts.svgFailed, 'error');
    }
  };

  const handleCopy = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasResult) {
      showToast(t.toasts.makeQrFirst, 'error');
      return;
    }
    try {
      canvas.toBlob(async (blob) => {
        if (!blob) {
          showToast(t.toasts.copyUnsupported, 'error');
          return;
        }
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          showToast(t.toasts.copied, 'success');
        } catch {
          showToast(t.toasts.copyUnsupported, 'error');
        }
      });
    } catch {
      showToast(t.toasts.copyUnsupported, 'error');
    }
  };

  const handleRestoreHistory = (entry: HistoryEntry) => {
    setCurrentTab('text');
    setInputText(entry.content);
    void renderQRCode({ content: entry.content, label: entry.content }, false);
    setIsSample(false);
  };

  const handleClearHistory = () => {
    setQrHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast(t.toasts.historyCleared, 'success');
  };

  return (
    <div className="app-shell">
      <main className="page-main" id="top">
        {/* Sharp, 3-Second Clear Opening with Bayer Dither Texture */}
        <section className="intro">
          <DitherBackground opacity={0.2} scale={6} dotColor="#111110" />
          <div>
            <h1 className="intro-title">{t.hero.title}</h1>
            <p className="intro-lead">{t.hero.lead}</p>
          </div>

          <div className="intro-side">
            <div className="intro-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => scrollToWorkspace('text', true)}
              >
                {t.hero.ctaPrimary}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => scrollToWorkspace('removebg')}
              >
                {t.hero.ctaSecondary}
              </button>
            </div>
            <p className="intro-spec">{t.hero.spec}</p>
          </div>
        </section>

        {/* Live Working Tool Workbench */}
        <section className="workbench-wrap" id="workspace" ref={workspaceRef}>
          <div className="tab-bar" role="tablist" aria-label="Tools">
            <button
              type="button"
              role="tab"
              aria-selected={currentTab === 'text'}
              className={`tab-btn ${currentTab === 'text' ? 'active' : ''}`}
              onClick={() => setCurrentTab('text')}
            >
              {t.tabs.text}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={currentTab === 'wifi'}
              className={`tab-btn ${currentTab === 'wifi' ? 'active' : ''}`}
              onClick={() => setCurrentTab('wifi')}
            >
              {t.tabs.wifi}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={currentTab === 'contact'}
              className={`tab-btn ${currentTab === 'contact' ? 'active' : ''}`}
              onClick={() => setCurrentTab('contact')}
            >
              {t.tabs.contact}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={currentTab === 'removebg'}
              className={`tab-btn ${currentTab === 'removebg' ? 'active' : ''}`}
              onClick={() => setCurrentTab('removebg')}
            >
              {t.tabs.removebg}
            </button>
          </div>

          {currentTab === 'removebg' ? (
            <BgRemover showToast={showToast} t={t.bg} />
          ) : (
            <div className="workbench-grid">
              {/* Left Input Pane */}
              <div className="pane pane-input">
                <div>
                  {currentTab === 'text' && (
                    <>
                      <div className="pane-header">
                        <div>
                          <h2 className="pane-title">{t.qr.textTitle}</h2>
                          <p className="pane-desc">{t.qr.textDesc}</p>
                        </div>
                        <span className="pane-kicker">TEXT</span>
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="input-text">
                          {t.qr.textLabel}
                        </label>
                        <textarea
                          ref={textInputRef}
                          id="input-text"
                          className="form-textarea"
                          placeholder={t.qr.textPlaceholder}
                          rows={4}
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                        />
                        <div className="field-foot">
                          <span>{t.qr.shortcutHint}</span>
                          <span className="field-count">
                            {inputText.length} {t.qr.chars}
                          </span>
                        </div>
                      </div>
                    </>
                  )}

                  {currentTab === 'wifi' && (
                    <>
                      <div className="pane-header">
                        <div>
                          <h2 className="pane-title">{t.qr.wifiTitle}</h2>
                          <p className="pane-desc">{t.qr.wifiDesc}</p>
                        </div>
                        <span className="pane-kicker">WIFI</span>
                      </div>
                      <div className="form-grid">
                        <div className="form-group">
                          <label className="form-label" htmlFor="wifi-ssid">
                            {t.qr.wifiSsidLabel}
                          </label>
                          <input
                            type="text"
                            id="wifi-ssid"
                            className="form-input"
                            placeholder={t.qr.wifiSsidPlaceholder}
                            value={wifiSsid}
                            onChange={(e) => setWifiSsid(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label" htmlFor="wifi-pass">
                            {t.qr.wifiPassLabel}
                          </label>
                          <div className="input-with-icon">
                            <input
                              type={showPass ? 'text' : 'password'}
                              id="wifi-pass"
                              className="form-input"
                              placeholder={t.qr.wifiPassPlaceholder}
                              value={wifiPass}
                              onChange={(e) => setWifiPass(e.target.value)}
                            />
                            <button
                              type="button"
                              className="input-icon-btn"
                              aria-label={t.qr.wifiShowPass}
                              title={t.qr.wifiShowPass}
                              onClick={() => setShowPass((prev) => !prev)}
                            >
                              <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                {showPass ? (
                                  <>
                                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                                    <line x1="1" y1="1" x2="23" y2="23" />
                                  </>
                                ) : (
                                  <>
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                    <circle cx="12" cy="12" r="3" />
                                  </>
                                )}
                              </svg>
                            </button>
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label" htmlFor="wifi-security">
                            {t.qr.wifiSecLabel}
                          </label>
                          <select
                            id="wifi-security"
                            className="form-select"
                            value={wifiSecurity}
                            onChange={(e) => setWifiSecurity(e.target.value)}
                          >
                            <option value="WPA">WPA / WPA2</option>
                            <option value="WEP">WEP</option>
                            <option value="">{t.qr.wifiSecNone}</option>
                          </select>
                        </div>
                      </div>
                    </>
                  )}

                  {currentTab === 'contact' && (
                    <>
                      <div className="pane-header">
                        <div>
                          <h2 className="pane-title">{t.qr.contactTitle}</h2>
                          <p className="pane-desc">{t.qr.contactDesc}</p>
                        </div>
                        <span className="pane-kicker">VCARD</span>
                      </div>
                      <div className="form-grid">
                        <div className="form-group">
                          <label className="form-label" htmlFor="contact-name">
                            {t.qr.contactNameLabel}
                          </label>
                          <input
                            type="text"
                            id="contact-name"
                            className="form-input"
                            placeholder={t.qr.contactNamePlaceholder}
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label" htmlFor="contact-phone">
                            {t.qr.contactPhoneLabel}
                          </label>
                          <input
                            type="tel"
                            id="contact-phone"
                            className="form-input"
                            placeholder="+62..."
                            value={contactPhone}
                            onChange={(e) => setContactPhone(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label" htmlFor="contact-email">
                            {t.qr.contactEmailLabel}
                          </label>
                          <input
                            type="email"
                            id="contact-email"
                            className="form-input"
                            placeholder={t.qr.contactEmailPlaceholder}
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label" htmlFor="contact-org">
                            {t.qr.contactOrgLabel}
                          </label>
                          <input
                            type="text"
                            id="contact-org"
                            className="form-input"
                            placeholder={t.qr.contactOrgPlaceholder}
                            value={contactOrg}
                            onChange={(e) => setContactOrg(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label" htmlFor="contact-url">
                            {t.qr.contactUrlLabel}
                          </label>
                          <input
                            type="url"
                            id="contact-url"
                            className="form-input"
                            placeholder="https://..."
                            value={contactUrl}
                            onChange={(e) => setContactUrl(e.target.value)}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Collapsible Customization Drawer */}
                  <div className="custom-section">
                    <button
                      type="button"
                      className="custom-toggle"
                      aria-expanded={isCustomOpen}
                      onClick={() => setIsCustomOpen((prev) => !prev)}
                    >
                      <span className="custom-toggle-left">
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="12" r="3" />
                          <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                        </svg>
                        {t.qr.customize}
                      </span>
                      <svg
                        className={`custom-chevron ${isCustomOpen ? 'open' : ''}`}
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>

                    {isCustomOpen && (
                      <div className="custom-body">
                        <div className="form-group">
                          <label className="form-label" htmlFor="qr-size">
                            {t.qr.sizeLabel}
                          </label>
                          <div className="range-group">
                            <input
                              type="range"
                              id="qr-size"
                              className="form-range"
                              min={128}
                              max={512}
                              step={32}
                              value={qrSize}
                              onChange={(e) => setQrSize(Number(e.target.value))}
                            />
                            <span className="range-value">{qrSize}px</span>
                          </div>
                        </div>

                        <div className="form-group">
                          <label className="form-label" htmlFor="error-level">
                            {t.qr.errorLevelLabel}
                          </label>
                          <select
                            id="error-level"
                            className="form-select"
                            value={errorLevel}
                            onChange={(e) => setErrorLevel(e.target.value as ErrorCorrectionLevel)}
                          >
                            <option value="L">{t.qr.errL}</option>
                            <option value="M">{t.qr.errM}</option>
                            <option value="Q">{t.qr.errQ}</option>
                            <option value="H">{t.qr.errH}</option>
                          </select>
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <span className="form-label">{t.qr.colorsLabel}</span>
                          <div className="color-row">
                            <div className="color-control">
                              <label className="form-label-sm" htmlFor="qr-color-dark">
                                {t.qr.colorDark}
                              </label>
                              <input
                                type="color"
                                id="qr-color-dark"
                                className="form-color"
                                value={qrColorDark}
                                onChange={(e) => setQrColorDark(e.target.value)}
                              />
                            </div>
                            <div className="color-control">
                              <label className="form-label-sm" htmlFor="qr-color-light">
                                {t.qr.colorLight}
                              </label>
                              <input
                                type="color"
                                id="qr-color-light"
                                className="form-color"
                                value={qrColorLight}
                                onChange={(e) => setQrColorLight(e.target.value)}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="submit-stack">
                  <button
                    type="button"
                    className="btn-primary full"
                    onClick={handleGenerate}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <>
                        <span className="spinner" aria-hidden="true" />
                        {t.qr.generating}
                      </>
                    ) : (
                      t.qr.generate
                    )}
                  </button>
                </div>
              </div>

              {/* Right Output Pane */}
              <div className="pane pane-output">
                <div>
                  <div className="pane-header">
                    <div>
                      <h2 className="pane-title">{t.qr.outputTitle}</h2>
                    </div>
                    <span className="pane-kicker">
                      {qrSize}px · {errorLevel}
                    </span>
                  </div>

                  {!hasResult ? (
                    <div className="output-empty">
                      <p className="output-empty-title">{t.qr.outputEmpty}</p>
                      <p className="output-empty-hint">{t.qr.outputEmptyHint}</p>
                    </div>
                  ) : (
                    <>
                      <div className="qr-stage">
                        <canvas ref={canvasRef} />
                      </div>
                      <p className="output-meta">{qrMeta}</p>
                      {isSample && <p className="sample-note">{t.qr.sampleNote}</p>}
                      <div className="action-row">
                        <button type="button" className="btn-primary" onClick={handleDownloadPng}>
                          {t.qr.downloadPng}
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => void handleDownloadSvg()}
                        >
                          {t.qr.downloadSvg}
                        </button>
                        <button type="button" className="btn-secondary" onClick={handleCopy}>
                          {t.qr.copyImage}
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {qrHistory.length > 0 && (
                  <div className="history-block">
                    <div className="history-head">
                      <h3 className="history-title">{t.qr.historyTitle}</h3>
                      <button
                        type="button"
                        className="history-clear"
                        onClick={handleClearHistory}
                      >
                        {t.qr.clearHistory}
                      </button>
                    </div>
                    <div className="history-list">
                      {qrHistory.map((entry) => (
                        <button
                          type="button"
                          key={entry.id}
                          className="history-item"
                          title={entry.content}
                          onClick={() => handleRestoreHistory(entry)}
                        >
                          <span className="history-thumb">
                            {entry.thumb ? <img src={entry.thumb} alt="" /> : 'QR'}
                          </span>
                          <span className="history-info">
                            <span className="history-label" style={{ display: 'block' }}>
                              {entry.label}
                            </span>
                            <span className="history-time" style={{ display: 'block' }}>
                              {entry.time}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Design Vault Band (preserved from PR #2) */}
        <section className="vault-band">
          <div>
            <h2 className="vault-title">{t.vault.title}</h2>
            <p className="vault-desc">{t.vault.desc}</p>
          </div>
          <Link href="/design-vault" className="btn-secondary">
            {t.vault.cta}
          </Link>
        </section>
      </main>

      {/* Monochrome Footer with Giant Wordmark */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-top">
            <p className="footer-sub">{t.footer.tagline}</p>
            <div className="footer-links">
              <button type="button" className="footer-link" onClick={() => scrollToWorkspace('text')}>
                {t.nav.qrCode}
              </button>
              <button
                type="button"
                className="footer-link"
                onClick={() => scrollToWorkspace('removebg')}
              >
                {t.nav.removeBg}
              </button>
              <Link href="/design-vault" className="footer-link">
                {t.nav.designVault}
              </Link>
              <div className="lang-switch" role="group" aria-label="Language">
                <button
                  type="button"
                  className={`lang-btn ${locale === 'id' ? 'active' : ''}`}
                  aria-pressed={locale === 'id'}
                  onClick={() => changeLocale('id')}
                >
                  ID
                </button>
                <button
                  type="button"
                  className={`lang-btn ${locale === 'en' ? 'active' : ''}`}
                  aria-pressed={locale === 'en'}
                  onClick={() => changeLocale('en')}
                >
                  EN
                </button>
              </div>
            </div>
          </div>

          <div className="footer-showcase">
            <p className="footer-wordmark">TOOLS ALL-IN-ONE</p>
          </div>
        </div>
      </footer>

      {/* Toast */}
      <div
        className={`toast ${toast.type} ${toast.visible ? 'show' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toast.message}
      </div>
    </div>
  );
}
