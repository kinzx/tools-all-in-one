'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import QRCode from 'qrcode';
import BgRemover from '@/components/BgRemover';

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

export default function QrMaker() {
  // Active tab & menu
  const [currentTab, setCurrentTab] = useState<Tab>('text');
  const [isDropOpen, setIsDropOpen] = useState(false);

  // Text / URL
  const [inputText, setInputText] = useState('');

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
  const [qrColorDark, setQrColorDark] = useState('#000000');
  const [qrColorLight, setQrColorLight] = useState('#ffffff');

  // Output & status
  const [currentQRContent, setCurrentQRContent] = useState('');
  const [qrMeta, setQrMeta] = useState('');
  const [hasResult, setHasResult] = useState(false);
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
  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const workspaceRef = useRef<HTMLElement | null>(null);
  const dropRef = useRef<HTMLDivElement | null>(null);

  // GSAP Motion System
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // 1. Ambient liquid blobs drifting slowly
      gsap.utils.toArray<HTMLElement>('.ambient-blob').forEach((blob, idx) => {
        const drift = () => {
          gsap.to(blob, {
            x: gsap.utils.random(-90, 90),
            y: gsap.utils.random(-70, 70),
            scale: gsap.utils.random(0.88, 1.18),
            duration: gsap.utils.random(8, 13) + idx,
            ease: 'sine.inOut',
            onComplete: drift,
          });
        };
        drift();
      });

      // 2. Hero entrance timeline
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTl
        .from('.site-brand, .drop-btn', {
          y: -24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
        })
        .from(
          '.hero-center',
          {
            scale: 0.92,
            y: 30,
            opacity: 0,
            duration: 0.85,
          },
          '-=0.45'
        )
        .from(
          '.hero-eyebrow, .hero-title, .hero-subtitle, .hero-cta-wrap',
          {
            y: 22,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
          },
          '-=0.55'
        )
        .from(
          '.collage-card',
          {
            scale: 0.75,
            opacity: 0,
            y: 36,
            duration: 0.9,
            stagger: { amount: 0.55, from: 'random' },
            ease: 'back.out(1.4)',
          },
          '-=0.7'
        );

      // 3. Random continuous orbital drift around "ALL-IN-ONE"
      gsap.utils.toArray<HTMLElement>('.collage-card').forEach((card, i) => {
        const radiusX = gsap.utils.random(42, 95);
        const radiusY = gsap.utils.random(32, 72);
        const startAngle = (i / 8) * Math.PI * 2;

        // Smooth randomized wandering orbit
        const orbitLoop = (angle: number) => {
          const nextAngle = angle + gsap.utils.random(0.85, 1.55);
          const rx = radiusX * gsap.utils.random(0.7, 1.25);
          const ry = radiusY * gsap.utils.random(0.7, 1.25);

          gsap.to(card, {
            x: Math.cos(nextAngle) * rx,
            y: Math.sin(nextAngle) * ry,
            rotation: gsap.utils.random(-9, 9),
            scale: gsap.utils.random(0.94, 1.06),
            duration: gsap.utils.random(3.2, 5.4),
            ease: 'sine.inOut',
            onComplete: () => orbitLoop(nextAngle),
          });
        };

        // Kick off after entrance completes with slight stagger
        gsap.delayedCall(0.7 + i * 0.14, () => orbitLoop(startAngle));
      });

      // 4. Cursor bob next to Create pill
      gsap.to('.hero-cursor', {
        x: -10,
        y: -12,
        rotation: -6,
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // 5. Tool strip ScrollTrigger reveal
      gsap.from('.tool-tile-btn', {
        y: 44,
        opacity: 0,
        scale: 0.9,
        duration: 0.7,
        stagger: 0.09,
        ease: 'back.out(1.4)',
        scrollTrigger: {
          trigger: '.tool-strip-section',
          start: 'top 86%',
          once: true,
        },
      });

      // 6. Workspace panels ScrollTrigger reveal
      gsap.from('.workspace-section', {
        y: 48,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.workspace-section',
          start: 'top 84%',
          once: true,
        },
      });

      // 7. Continuous gentle spin on footer asterisk
      gsap.to('.footer-asterisk svg', {
        rotation: 360,
        duration: 28,
        repeat: -1,
        ease: 'none',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // Animate workspace panel softly when switching tabs
  useEffect(() => {
    if (!workspaceRef.current) return;
    gsap.fromTo(
      workspaceRef.current.querySelectorAll('.panel-solid, .panel-dashed'),
      { y: 18, opacity: 0.75 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      }
    );
  }, [currentTab]);

  // Interactive mouse parallax on hero stage
  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const hero = heroRef.current;
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to('.hero-center', {
      x: relX * 14,
      y: relY * 12,
      duration: 0.6,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    gsap.to('.orbit-field', {
      x: relX * -28,
      y: relY * -22,
      duration: 0.9,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleHeroMouseLeave = () => {
    gsap.to('.hero-center, .orbit-field', {
      x: 0,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  // Load history from localStorage on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        setQrHistory(JSON.parse(saved) as HistoryEntry[]);
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setIsDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type, visible: true });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
  }, []);

  const scrollToWorkspace = () => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectTool = (tab: Tab, shouldScroll = false) => {
    setCurrentTab(tab);
    setIsDropOpen(false);
    if (shouldScroll) scrollToWorkspace();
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

  const addToHistory = useCallback((data: { content: string; label: string }, thumb: string) => {
    const entry: HistoryEntry = {
      id: Date.now(),
      content: data.content,
      label: data.label,
      thumb,
      time: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setQrHistory((prev) => {
      const next = [entry, ...prev].slice(0, 8);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const renderQRCode = useCallback(
    async (data: { content: string; label: string }) => {
      setIsGenerating(true);
      try {
        setHasResult(true);
        const canvas = canvasRef.current;
        if (!canvas) return;

        await QRCode.toCanvas(canvas, data.content, {
          width: Math.min(qrSize, 320),
          margin: 1,
          color: {
            dark: qrColorDark,
            light: qrColorLight,
          },
          errorCorrectionLevel: errorLevel,
        });

        setCurrentQRContent(data.content);
        const preview =
          data.label.length > 80 ? `${data.label.slice(0, 80)}…` : data.label;
        setQrMeta(preview);

        const thumb = canvas.toDataURL('image/png');
        addToHistory(data, thumb);
        showToast('QR Code berhasil dibuat!', 'success');
      } catch (err) {
        console.error(err);
        showToast('Gagal membuat QR Code. Coba lagi.', 'error');
      } finally {
        setIsGenerating(false);
      }
    },
    [qrSize, qrColorDark, qrColorLight, errorLevel, addToHistory, showToast]
  );

  const handleGenerate = useCallback(() => {
    const data = buildQRContent();
    if (!data) {
      showToast('Mohon isi konten terlebih dahulu', 'error');
      return;
    }
    void renderQRCode(data);
  }, [buildQRContent, renderQRCode, showToast]);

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
      showToast('Buat QR Code terlebih dahulu', 'error');
      return;
    }
    const link = document.createElement('a');
    link.download = `qrcode-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('PNG berhasil diunduh!', 'success');
  };

  const handleDownloadSvg = async () => {
    if (!currentQRContent) {
      showToast('Buat QR Code terlebih dahulu', 'error');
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
      showToast('SVG berhasil diunduh!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Gagal membuat file SVG', 'error');
    }
  };

  const handleCopy = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasResult) {
      showToast('Buat QR Code terlebih dahulu', 'error');
      return;
    }
    try {
      canvas.toBlob(async (blob) => {
        if (!blob) {
          showToast('Browser tidak mendukung salin gambar', 'error');
          return;
        }
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob }),
          ]);
          showToast('Gambar berhasil disalin ke clipboard!', 'success');
        } catch {
          showToast('Browser tidak mendukung salin gambar', 'error');
        }
      });
    } catch {
      showToast('Browser tidak mendukung salin gambar', 'error');
    }
  };

  const handleRestoreHistory = (entry: HistoryEntry) => {
    setCurrentTab('text');
    setInputText(entry.content);
    void renderQRCode({ content: entry.content, label: entry.content });
  };

  const handleClearHistory = () => {
    setQrHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast('Riwayat dihapus', 'success');
  };

  return (
    <div ref={pageRef}>
      {/* Ambient Liquid Blobs behind glass layers */}
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-blob blob-a" />
        <div className="ambient-blob blob-b" />
        <div className="ambient-blob blob-c" />
      </div>

      {/* Fixed Red Brand Mark from Figcraft */}
      <a href="#top" className="site-brand" aria-label="ALL-IN-ONE Home">
        <svg width="32" height="30" viewBox="0 0 67 60" fill="none">
          <path
            d="M66.156 51.359L65.969 52.734L65.281 53.422L65.281 54.547C65.385 54.943 65.469 55.172 65.531 55.234L65.031 56.172L62.531 56.609L61.156 58.359C60.698 58.38 59.802 58.521 58.469 58.781C57.135 59.042 56.375 59.172 56.187 59.172C55.646 59.172 54.552 59.057 52.906 58.828C51.448 58.62 50.396 58.547 49.75 58.609C48.958 58.214 48.5 57.922 48.375 57.734L47.25 57.234L46.562 56.359L43.094 55.234L42.156 54.297L39.906 53.422L39.469 52.922L38.094 52.484C37.448 51.755 36.76 51.297 36.031 51.109L36.031 50.422L33.531 49.547L31.062 47.359L29.437 46.891L29.25 46.203L26.937 44.391L26.5 42.328L26.25 42.328L25.812 41.203L23.312 40.766L22.625 38.953L21.5 37.766L21.5 37.578L21 37.078L21 36.891L20.312 36.641L20.125 35.766L18.719 34.391L18.031 34.391L17.344 35.078L17.594 35.953L17.094 36.641L17.094 36.891C16.594 37.203 16.219 37.724 15.969 38.453L15.281 38.953L15.281 39.828L15.094 39.828L14.844 40.516L15.094 40.766L14.844 40.953L13.906 43.703L13.219 44.141L12.781 46.203L12.344 46.453L12.344 47.609L9.844 49.234L9.344 50.359L9.344 50.797L8.469 51.234L8.469 51.734L8.031 52.172L8.031 52.609C6.365 53.672 5.062 54.672 4.125 55.609L2.937 56.047L1.125 55.609L0 54.422L0 53.797L0.437 53.297L1.812 53.109L2.5 53.984L2.937 53.984L3.437 53.297L4.125 52.859L4.312 52.172L5.437 51.047C5.583 50.589 6.12 49.583 7.047 48.031C7.974 46.479 8.531 45.641 8.719 45.516C8.969 44.411 9.219 43.297 9.469 42.172C9.76 40.943 10.26 39.87 10.969 38.953L11.656 38.453L11.656 35.953L10.531 35.078L8.219 35.078C7.74 35.203 7.51 35.266 7.531 35.266L6.125 34.578L6.125 32.984L5.687 32.047C5.875 31.505 5.958 31.214 5.937 31.172L7.094 29.359C8.427 28.234 10.198 27.672 12.406 27.672C12.781 27.672 13.135 27.693 13.469 27.734L13.719 26.797C14.365 26.089 15.49 25.484 17.094 24.984C18.448 22.568 19.458 20.432 20.125 18.578L20.125 17.703L20.562 17.203L21.5 17.203L21.187 16.078L21.5 13.953L22.437 13.516C23.062 12.536 23.437 11.766 23.562 11.203L24.5 10.516L24.5 10.078C24.729 9.599 25.187 8.995 25.875 8.266L26.062 7.109L24.5 6.859L22.875 5.922L20.125 5.922L20.812 7.547L20.375 8.016L20.375 8.516L19.219 8.516L18.094 8.953L16.719 8.516C16.51 8.12 16.344 7.339 16.219 6.172L16.906 5.297L16.906 4.797L18.969 3.922C20.531 4.089 21.542 4.005 22 3.672C24.354 3.734 26.542 4.276 28.562 5.297C28.917 4.943 29.458 4.484 30.187 3.922C31.875 2.984 33.24 2.443 34.281 2.297C34.469 2.109 34.781 1.964 35.219 1.859L35.219 1.609L36.344 1.172L38.156 1.172C40.531 0.255 43.354 -0.203 46.625 -0.203C46.792 -0.203 47.177 -0.151 47.781 -0.047C48.302 0.057 48.75 0.089 49.125 0.047L50.312 0.922L51.625 1.172L51.875 1.859L52.312 2.109L52.312 2.547C51.875 3.318 51.125 4.068 50.063 4.797L48.937 4.797L48 5.734C46.646 6.255 45.427 6.547 44.344 6.609L44.094 7.109L42.969 7.547C42.281 7.443 40.99 7.682 39.094 8.266C38.74 8.057 38.036 7.844 36.984 7.625C35.932 7.406 35.198 7.297 34.781 7.297C34.615 7.297 34.344 7.339 33.969 7.422C33.594 7.505 33.323 7.547 33.156 7.547C33.427 7.547 32.812 7.464 31.312 7.297L30.375 7.828C29.812 9.37 29.583 10.349 29.687 10.766L29.5 11.203L29.687 11.203C29.625 11.599 29.25 12.141 28.562 12.828L28.375 13.953L27.437 14.641C27.396 16.745 26.479 18.839 24.687 20.922L24.687 21.359L24 22.047C23.687 22.859 23.375 23.464 23.062 23.859L23.062 24.109L22.812 24.109C22.687 24.568 22.479 25.464 22.187 26.797C21.896 27.047 21.51 27.474 21.031 28.078C20.552 28.682 20.167 29.109 19.875 29.359L20.125 29.797L20.812 29.797C21.229 29.193 22.292 28.182 24 26.766C25.542 25.474 26.375 24.651 26.5 24.297L27.187 24.109L27.625 22.984L28.562 22.484L28.75 21.797C29.333 20.839 30.312 19.807 31.687 18.703C32.854 17.828 34.01 16.953 35.156 16.078C36.198 15.786 37.26 15.495 38.344 15.203C39.427 15.203 40.344 15.266 41.094 15.391C41.156 15.391 41.635 15.516 42.531 15.766C43.052 15.932 43.552 15.974 44.031 15.891L45.219 16.516L45.937 17.453L46.125 18.391L46.625 18.828L46.625 19.703L45.656 20.391L43.844 20.391C43.01 19.661 41.865 19.141 40.406 18.828C40.156 18.37 40.073 17.828 40.156 17.203L37.906 17.203C36.927 17.203 36.01 17.516 35.156 18.141L34.281 19.516C34.219 19.557 33.604 20.255 32.437 21.609L31.25 22.047L31.062 22.984L30.375 23.172L29.875 24.297L29 24.547L28.562 25.672L27.625 25.672L27.187 26.359L26.25 26.797L26.062 27.297C24.375 28.568 23.146 29.63 22.375 30.484L22.625 31.172L23.5 31.859L23.75 32.547L25.125 32.734L25.562 33.234L25.562 34.391L26.25 35.078L27.625 35.516C28.542 36.349 29.25 36.953 29.75 37.328L30.437 38.641L31.25 38.266L31.75 38.703C32.396 40.307 33.51 42.141 35.094 44.203L36.594 45.078L36.469 46.516C36.677 46.641 36.979 46.833 37.375 47.094C37.771 47.354 38.073 47.547 38.281 47.672L38.531 48.609C39.094 49.047 40.01 49.568 41.281 50.172L41.969 51.109L43.094 51.547L43.781 52.484L45.156 52.922L45.156 53.172L45.594 53.609C46.927 53.818 48.542 54.818 50.437 56.609C52.208 57.151 53.937 57.422 55.625 57.422C56.583 57.068 57.531 56.714 58.469 56.359C59.677 55.943 60.656 55.734 61.406 55.734L61.844 55.234L63.469 55.047L63.656 54.109L64.156 53.422L64.344 52.047L64.156 51.859C62.365 51.443 61.219 51.276 60.719 51.359L60.281 52.047L60.156 52.859L58.437 53.234L57.75 52.734L57.75 52.547L56.812 52.047L56.375 50.922C56.75 50.714 57.271 50.401 57.937 49.984C60 49.859 61.01 49.797 60.969 49.797C61.365 49.797 61.995 49.917 62.859 50.156C63.724 50.396 64.417 50.516 64.937 50.516C65.146 50.516 65.344 50.505 65.531 50.484L66.156 51.359ZM49.812 2.547L49.625 2.109L48.687 1.484C48.375 1.484 47.917 1.474 47.312 1.453C46.708 1.432 46.25 1.422 45.937 1.422L43.844 1.422L43.406 1.609L41.844 1.422C40.26 2.005 38.969 2.297 37.969 2.297L37.719 2.547L36.344 2.984L35.656 3.672L34.094 4.359L34.094 4.109L32.906 5.047L32.906 5.734C33.427 5.693 34.464 5.776 36.016 5.984C37.568 6.193 38.594 6.401 39.094 6.609C40.823 6.609 42.573 6.005 44.344 4.797C44.51 4.818 44.698 4.828 44.906 4.828C46.49 4.828 48.125 4.068 49.812 2.547ZM14.594 29.797L14.406 28.859L13.031 28.859C13.031 28.859 12.344 29.089 10.969 29.547L10.531 29.984L9.844 29.984L9.156 32.047L9.844 33.422L13.031 33.672C13.948 32.38 14.469 31.089 14.594 29.797Z"
            fill="#FFFFFF"
          />
        </svg>
      </a>

      {/* Fixed Liquid Glass Hamburger Menu */}
      <div className="drop-menu-wrap" ref={dropRef}>
        <button
          type="button"
          className="drop-btn"
          aria-label="Menu alat"
          aria-expanded={isDropOpen}
          onClick={() => setIsDropOpen((prev) => !prev)}
        >
          <svg width="32" height="20" viewBox="0 0 98 33" fill="none">
            <path d="M0 33V27.5H98V33H0ZM0 19.25V13.75H98V19.25H0ZM0 5.5V0H98V5.5H0Z" fill="#0A0A0C" />
          </svg>
        </button>

        {isDropOpen && (
          <div className="drop-panel" role="menu">
            <button
              type="button"
              className={`drop-item ${currentTab === 'text' ? 'active' : ''}`}
              onClick={() => selectTool('text', true)}
            >
              Teks / URL QR
            </button>
            <button
              type="button"
              className={`drop-item ${currentTab === 'wifi' ? 'active' : ''}`}
              onClick={() => selectTool('wifi', true)}
            >
              WiFi QR
            </button>
            <button
              type="button"
              className={`drop-item ${currentTab === 'contact' ? 'active' : ''}`}
              onClick={() => selectTool('contact', true)}
            >
              Kontak vCard
            </button>
            <button
              type="button"
              className={`drop-item ${currentTab === 'removebg' ? 'active' : ''}`}
              onClick={() => selectTool('removebg', true)}
            >
              Hapus Background
            </button>
            <Link
              href="/design-vault"
              className="drop-item"
              onClick={() => setIsDropOpen(false)}
            >
              Design Vault (AI Hub) ↗
            </Link>
          </div>
        )}
      </div>

      {/* Liquid Glass Hero with Randomly Orbiting Cards */}
      <section
        className="hero-stage"
        id="top"
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
      >
        <div className="orbit-field" aria-hidden="true">
          <div className="collage-card c-2">
            <div className="collage-glass">
              <span className="collage-badge">100% Lokal</span>
            </div>
          </div>

          <div className="collage-card c-1" onClick={() => selectTool('text', true)}>
            <div className="collage-glass">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="3" height="3" fill="currentColor" stroke="none" />
                <rect x="18" y="18" width="3" height="3" fill="currentColor" stroke="none" />
              </svg>
              <span className="collage-badge">QR Teks</span>
            </div>
            <span className="collage-caption">Teks / URL</span>
          </div>

          <div className="collage-card c-3">
            <div className="collage-glass">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <span className="collage-badge">Vector</span>
            </div>
            <span className="collage-caption">Export SVG</span>
          </div>

          <div className="collage-card c-4" onClick={() => selectTool('wifi', true)}>
            <div className="collage-glass">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M5 12.55a11 11 0 0114.08 0" />
                <path d="M1.42 9a16 16 0 0121.16 0" />
                <path d="M8.53 16.11a6 6 0 016.95 0" />
                <circle cx="12" cy="20" r="1" fill="currentColor" />
              </svg>
              <span className="collage-badge">Auto Connect</span>
            </div>
            <span className="collage-caption">WiFi QR</span>
          </div>

          <div className="collage-card c-5" onClick={() => selectTool('removebg', true)}>
            <div className="collage-glass">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              <span className="collage-badge">U²-Netp</span>
            </div>
            <span className="collage-caption">ONNX AI</span>
          </div>

          <div className="collage-card c-6" onClick={() => selectTool('contact', true)}>
            <div className="collage-glass">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              <span className="collage-badge">vCard 3.0</span>
            </div>
            <span className="collage-caption">Kartu Kontak</span>
          </div>

          <div className="collage-card c-7" onClick={() => selectTool('removebg', true)}>
            <div className="collage-glass dark">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <line x1="20" y1="4" x2="8.12" y2="15.88" />
                <line x1="14.47" y1="14.48" x2="20" y2="20" />
              </svg>
              <span className="collage-badge">Cutout</span>
            </div>
            <span className="collage-caption">Hapus BG</span>
          </div>

          <div className="collage-card c-8">
            <div className="collage-glass">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              <span className="collage-badge">Gratis &amp; Cepat</span>
            </div>
            <span className="collage-caption">Instan &amp; Privat</span>
          </div>
        </div>

        {/* Center Liquid Glass Lockup */}
        <div className="hero-center">
          <span className="hero-eyebrow">QR Studio &amp; AI Tools</span>
          <h1 className="hero-title">ALL-IN-ONE</h1>
          <p className="hero-subtitle">
            Buat QR Code vektor untuk teks, WiFi, atau kontak — dan hapus background gambar secara lokal dengan AI ONNX.
          </p>
          <div className="hero-cta-wrap">
            <button
              type="button"
              className="hero-create-btn"
              onClick={scrollToWorkspace}
            >
              Create
            </button>
            <svg
              className="hero-cursor"
              width="40"
              height="46"
              viewBox="0 0 40 50"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 2L2 42L12.5 32L21 48L27 45L18.5 29L33 29L2 2Z"
                fill="#0A0A0C"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* Tool Strip (5 Liquid Glass Tiles) */}
      <section className="tool-strip-section" aria-label="Pilih alat">
        <div className="tool-strip">
          <button
            type="button"
            className={`tool-tile-btn ${currentTab === 'text' ? 'active' : ''}`}
            onClick={() => selectTool('text', true)}
          >
            <span className="tool-tile-box">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="3" height="3" fill="currentColor" stroke="none" />
                <rect x="18" y="18" width="3" height="3" fill="currentColor" stroke="none" />
                <rect x="14" y="18" width="3" height="3" fill="currentColor" stroke="none" />
                <rect x="18" y="14" width="3" height="3" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="tool-tile-label">Teks / URL</span>
          </button>

          <button
            type="button"
            className={`tool-tile-btn ${currentTab === 'wifi' ? 'active' : ''}`}
            onClick={() => selectTool('wifi', true)}
          >
            <span className="tool-tile-box">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 12.55a11 11 0 0114.08 0" />
                <path d="M1.42 9a16 16 0 0121.16 0" />
                <path d="M8.53 16.11a6 6 0 016.95 0" />
                <circle cx="12" cy="20" r="1" fill="currentColor" />
              </svg>
            </span>
            <span className="tool-tile-label">WiFi</span>
          </button>

          <button
            type="button"
            className={`tool-tile-btn ${currentTab === 'contact' ? 'active' : ''}`}
            onClick={() => selectTool('contact', true)}
          >
            <span className="tool-tile-box">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            </span>
            <span className="tool-tile-label">Kontak</span>
          </button>

          <button
            type="button"
            className={`tool-tile-btn ${currentTab === 'removebg' ? 'active' : ''}`}
            onClick={() => selectTool('removebg', true)}
          >
            <span className="tool-tile-box">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <line x1="20" y1="4" x2="8.12" y2="15.88" />
                <line x1="14.47" y1="14.48" x2="20" y2="20" />
                <line x1="8.12" y1="8.12" x2="12" y2="12" />
              </svg>
            </span>
            <span className="tool-tile-label">Hapus BG</span>
          </button>

          <button
            type="button"
            className="tool-tile-btn"
            onClick={() => {
              if (currentTab === 'removebg') setCurrentTab('text');
              setIsCustomOpen(true);
              scrollToWorkspace();
            }}
          >
            <span className="tool-tile-box">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
              </svg>
            </span>
            <span className="tool-tile-label">Kustom</span>
          </button>

          <Link href="/design-vault" className="tool-tile-btn">
            <span className="tool-tile-box">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <rect x="3" y="3" width="8" height="8" rx="2" />
                <rect x="13" y="3" width="8" height="8" rx="2" />
                <rect x="3" y="13" width="8" height="8" rx="2" />
                <path d="M17 13v8M13 17h8" />
              </svg>
            </span>
            <span className="tool-tile-label">Design Vault</span>
          </Link>
        </div>
      </section>

      {/* Main Workspace Section (Liquid Glass Panels) */}
      <main className="workspace-section" id="workspace" ref={workspaceRef}>
        {currentTab === 'removebg' ? (
          <BgRemover showToast={showToast} />
        ) : (
          <div className="app-layout">
            {/* Left Frosted Glass Panel */}
            <div className="panel-solid">
              <div>
                {/* Tab: Text/URL */}
                <div className={`tab-content ${currentTab === 'text' ? 'active' : ''}`}>
                  <div className="section-header">
                    <div className="section-icon" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="section-title">Teks atau URL</h2>
                      <p className="section-desc">Masukkan teks, link, atau konten apa pun</p>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="input-text">
                      Konten QR Code
                    </label>
                    <textarea
                      id="input-text"
                      className="form-textarea"
                      placeholder="Contoh: https://example.com atau teks apa saja..."
                      rows={4}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                    />
                    <div className="char-count">
                      <span>{inputText.length}</span> karakter
                    </div>
                  </div>
                </div>

                {/* Tab: WiFi */}
                <div className={`tab-content ${currentTab === 'wifi' ? 'active' : ''}`}>
                  <div className="section-header">
                    <div className="section-icon" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 12.55a11 11 0 0114.08 0" />
                        <path d="M1.42 9a16 16 0 0121.16 0" />
                        <path d="M8.53 16.11a6 6 0 016.95 0" />
                        <circle cx="12" cy="20" r="1" fill="currentColor" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="section-title">Konfigurasi WiFi</h2>
                      <p className="section-desc">Scan QR untuk otomatis terhubung ke WiFi</p>
                    </div>
                  </div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label" htmlFor="wifi-ssid">
                        Nama Jaringan (SSID)
                      </label>
                      <input
                        type="text"
                        id="wifi-ssid"
                        className="form-input"
                        placeholder="Nama WiFi Anda"
                        value={wifiSsid}
                        onChange={(e) => setWifiSsid(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="wifi-pass">
                        Password
                      </label>
                      <div className="input-with-icon">
                        <input
                          type={showPass ? 'text' : 'password'}
                          id="wifi-pass"
                          className="form-input"
                          placeholder="Password WiFi"
                          value={wifiPass}
                          onChange={(e) => setWifiPass(e.target.value)}
                        />
                        <button
                          type="button"
                          className="input-icon-btn"
                          title="Tampilkan/sembunyikan password"
                          onClick={() => setShowPass((prev) => !prev)}
                        >
                          <svg
                            width="18"
                            height="18"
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
                        Tipe Keamanan
                      </label>
                      <select
                        id="wifi-security"
                        className="form-select"
                        value={wifiSecurity}
                        onChange={(e) => setWifiSecurity(e.target.value)}
                      >
                        <option value="WPA">WPA/WPA2</option>
                        <option value="WEP">WEP</option>
                        <option value="">Tanpa Password</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Tab: Contact */}
                <div className={`tab-content ${currentTab === 'contact' ? 'active' : ''}`}>
                  <div className="section-header">
                    <div className="section-icon" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="section-title">Kartu Kontak</h2>
                      <p className="section-desc">Buat QR vCard untuk berbagi kontak</p>
                    </div>
                  </div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-name">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        id="contact-name"
                        className="form-input"
                        placeholder="Nama Anda"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-phone">
                        Nomor Telepon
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
                        Email
                      </label>
                      <input
                        type="email"
                        id="contact-email"
                        className="form-input"
                        placeholder="email@example.com"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-org">
                        Organisasi
                      </label>
                      <input
                        type="text"
                        id="contact-org"
                        className="form-input"
                        placeholder="Nama perusahaan / organisasi"
                        value={contactOrg}
                        onChange={(e) => setContactOrg(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-url">
                        Website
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
                </div>

                {/* Customization */}
                <div className="customization-panel">
                  <button
                    type="button"
                    className="toggle-custom"
                    onClick={() => setIsCustomOpen((prev) => !prev)}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.07 4.93l-1.41 1.41M5.34 18.66l-1.41 1.41M1 12h2M21 12h2M5.34 5.34L3.93 3.93M18.66 18.66l1.41 1.41M12 1v2M12 21v2" />
                    </svg>
                    Kustomisasi QR Code
                    <span className={`toggle-arrow ${isCustomOpen ? 'open' : ''}`}>▼</span>
                  </button>
                  <div className={`custom-options ${isCustomOpen ? 'visible' : ''}`}>
                    <div className="custom-grid">
                      <div className="form-group">
                        <label className="form-label" htmlFor="qr-size">
                          Ukuran QR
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
                          Koreksi Error
                        </label>
                        <select
                          id="error-level"
                          className="form-select"
                          value={errorLevel}
                          onChange={(e) =>
                            setErrorLevel(e.target.value as ErrorCorrectionLevel)
                          }
                        >
                          <option value="L">Rendah (7%)</option>
                          <option value="M">Sedang (15%)</option>
                          <option value="Q">Tinggi (25%)</option>
                          <option value="H">Sangat Tinggi (30%)</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Warna QR</label>
                        <div className="color-group">
                          <div className="color-item">
                            <label className="form-label-sm" htmlFor="qr-color-dark">
                              Gelap
                            </label>
                            <input
                              type="color"
                              id="qr-color-dark"
                              className="form-color"
                              value={qrColorDark}
                              onChange={(e) => setQrColorDark(e.target.value)}
                            />
                          </div>
                          <div className="color-item">
                            <label className="form-label-sm" htmlFor="qr-color-light">
                              Terang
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
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn-generate"
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <div className="loading-spinner" /> Membuat QR Code...
                  </>
                ) : (
                  'Generate QR Code'
                )}
              </button>
            </div>

            {/* Right Dashed Liquid Glass Panel */}
            <div className="panel-dashed">
              {!hasResult && (
                <div className="output-placeholder">
                  <svg width="58" height="58" viewBox="0 0 24 24" fill="none">
                    <rect
                      x="3"
                      y="3"
                      width="7"
                      height="7"
                      rx="1"
                      stroke="currentColor"
                      strokeWidth="1.3"
                    />
                    <rect
                      x="14"
                      y="3"
                      width="7"
                      height="7"
                      rx="1"
                      stroke="currentColor"
                      strokeWidth="1.3"
                    />
                    <rect
                      x="3"
                      y="14"
                      width="7"
                      height="7"
                      rx="1"
                      stroke="currentColor"
                      strokeWidth="1.3"
                    />
                    <rect x="14" y="14" width="3" height="3" fill="currentColor" opacity="0.4" />
                    <rect x="18" y="18" width="3" height="3" fill="currentColor" opacity="0.4" />
                  </svg>
                  <p className="placeholder-text">QR Code akan muncul di sini</p>
                  <p className="placeholder-subtext">
                    Isi konten di panel kiri lalu klik &quot;Generate QR Code&quot;
                  </p>
                </div>
              )}

              <div
                className="output-result"
                style={{ display: hasResult ? 'flex' : 'none' }}
              >
                <div className="qr-wrapper">
                  <div className="qr-display">
                    <canvas ref={canvasRef} />
                  </div>
                </div>
                <div className="qr-meta">{qrMeta}</div>
                <div className="action-buttons">
                  <button
                    type="button"
                    className="btn-action btn-action-primary"
                    onClick={handleDownloadPng}
                  >
                    Unduh PNG
                  </button>
                  <button
                    type="button"
                    className="btn-action"
                    onClick={() => void handleDownloadSvg()}
                  >
                    Unduh SVG
                  </button>
                  <button
                    type="button"
                    className="btn-action"
                    onClick={handleCopy}
                  >
                    Salin
                  </button>
                </div>
              </div>

              {/* History Preview */}
              {qrHistory.length > 0 && (
                <div className="history-section">
                  <div className="history-header">
                    <h3 className="history-title">Riwayat Terbaru</h3>
                    <button
                      type="button"
                      className="btn-clear-history"
                      onClick={handleClearHistory}
                    >
                      Hapus Semua
                    </button>
                  </div>
                  <div className="history-list">
                    {qrHistory.map((entry) => (
                      <div
                        key={entry.id}
                        className="history-item"
                        title={entry.content}
                        onClick={() => handleRestoreHistory(entry)}
                      >
                        <div className="history-thumb">
                          {entry.thumb ? (
                            <img src={entry.thumb} alt="QR" />
                          ) : (
                            'QR'
                          )}
                        </div>
                        <div className="history-info">
                          <div className="history-content">{entry.label}</div>
                          <div className="history-time">{entry.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Solid Black Footer with Slowly Rotating White Asterisk */}
      <footer className="site-footer">
        <div className="footer-asterisk" aria-hidden="true">
          <svg width="110" height="110" viewBox="0 0 36 60" fill="none">
            <path
              d="M15.289 46.224L15.739 35.234L6.448 41.163L3.952 36.794L13.729 31.733L3.952 26.671L6.448 22.234L15.739 28.162L15.289 17.172L20.281 17.172L19.865 28.162L29.121 22.234L31.617 26.671L21.841 31.733L31.617 36.794L29.121 41.163L19.865 35.234L20.281 46.224L15.289 46.224Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
        <div className="footer-meta">
          <p className="footer-title">ALL-IN-ONE</p>
          <p className="footer-sub">QR Maker &amp; ONNX Background Remover • Liquid Glass + GSAP</p>
        </div>
      </footer>

      {/* Toast notification */}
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
