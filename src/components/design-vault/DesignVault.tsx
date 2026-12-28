'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import {
  PRESET_STYLE_KITS,
  PRESET_VAULT_ASSETS,
  STORAGE_KEYS,
} from '@/lib/designVaultData';
import { triggerFileDownload } from '@/lib/designVaultExport';
import type {
  StyleKit,
  VaultAsset,
  VaultBackupPayload,
} from '@/lib/designVaultTypes';
import AgentExportPanel from '@/components/design-vault/AgentExportPanel';
import AssetVaultPanel from '@/components/design-vault/AssetVaultPanel';
import KitEditorModal from '@/components/design-vault/KitEditorModal';
import KitPreviewCard from '@/components/design-vault/KitPreviewCard';

type VaultTab = 'kits' | 'assets';
type ToastType = 'success' | 'error';

export default function DesignVault() {
  const [activeTab, setActiveTab] = useState<VaultTab>('kits');
  const [isDropOpen, setIsDropOpen] = useState(false);

  // Local-first custom data (hydrated after mount to prevent SSR mismatch)
  const [customKits, setCustomKits] = useState<StyleKit[]>([]);
  const [customAssets, setCustomAssets] = useState<VaultAsset[]>([]);

  // Selection & filtering
  const [selectedKitId, setSelectedKitId] = useState<string>(PRESET_STYLE_KITS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);

  // Modal state
  const [editorState, setEditorState] = useState<{
    open: boolean;
    mode: 'create' | 'edit' | 'duplicate';
    kit: StyleKit | null;
  }>({ open: false, mode: 'create', kit: null });

  // Toast
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    visible: boolean;
  }>({ message: '', type: 'success', visible: false });
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Refs
  const pageRef = useRef<HTMLDivElement | null>(null);
  const dropRef = useRef<HTMLDivElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type, visible: true });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
  }, []);

  // Load saved custom kits & assets on client mount
  useEffect(() => {
    try {
      const savedKits = localStorage.getItem(STORAGE_KEYS.KITS);
      if (savedKits) {
        const parsed = JSON.parse(savedKits) as StyleKit[];
        if (Array.isArray(parsed)) setCustomKits(parsed);
      }
      const savedAssets = localStorage.getItem(STORAGE_KEYS.ASSETS);
      if (savedAssets) {
        const parsed = JSON.parse(savedAssets) as VaultAsset[];
        if (Array.isArray(parsed)) setCustomAssets(parsed);
      }
    } catch {
      // Ignore malformed local storage
    }
  }, []);

  // Close top-right dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setIsDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Subtle GSAP entrance & ambient motion matching QrMaker
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.ambient-blob').forEach((blob, idx) => {
        const drift = () => {
          gsap.to(blob, {
            x: gsap.utils.random(-80, 80),
            y: gsap.utils.random(-60, 60),
            scale: gsap.utils.random(0.9, 1.15),
            duration: gsap.utils.random(9, 14) + idx,
            ease: 'sine.inOut',
            onComplete: drift,
          });
        };
        drift();
      });

      gsap.from('.dv-hero-anim', {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
      });

      gsap.to('.footer-asterisk svg', {
        rotation: 360,
        duration: 28,
        repeat: -1,
        ease: 'none',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const persistKits = useCallback(
    (next: StyleKit[]): boolean => {
      try {
        localStorage.setItem(STORAGE_KEYS.KITS, JSON.stringify(next));
        setCustomKits(next);
        return true;
      } catch {
        showToast('Penyimpanan browser penuh (quota exceeded). Hapus beberapa item lama.', 'error');
        return false;
      }
    },
    [showToast]
  );

  const persistAssets = useCallback(
    (next: VaultAsset[]): boolean => {
      try {
        localStorage.setItem(STORAGE_KEYS.ASSETS, JSON.stringify(next));
        setCustomAssets(next);
        return true;
      } catch {
        showToast('Penyimpanan browser penuh (localStorage quota). Kurangi ukuran gambar.', 'error');
        return false;
      }
    },
    [showToast]
  );

  const allKits = useMemo(() => [...customKits, ...PRESET_STYLE_KITS], [customKits]);
  const allAssets = useMemo(() => [...customAssets, ...PRESET_VAULT_ASSETS], [customAssets]);

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    const source = activeTab === 'kits' ? allKits : allAssets;
    source.forEach((item) => item.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [activeTab, allKits, allAssets]);

  const filteredKits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allKits.filter((kit) => {
      const matchesQuery =
        !q ||
        kit.name.toLowerCase().includes(q) ||
        kit.tagline.toLowerCase().includes(q) ||
        kit.description.toLowerCase().includes(q) ||
        kit.tags.some((t) => t.toLowerCase().includes(q));
      const matchesTag = !activeTag || kit.tags.includes(activeTag);
      return matchesQuery && matchesTag;
    });
  }, [allKits, searchQuery, activeTag]);

  const selectedKit = useMemo(
    () => allKits.find((k) => k.id === selectedKitId) ?? filteredKits[0] ?? PRESET_STYLE_KITS[0],
    [allKits, filteredKits, selectedKitId]
  );

  const handleSaveKit = (kit: StyleKit) => {
    const exists = customKits.some((k) => k.id === kit.id);
    const next = exists
      ? customKits.map((k) => (k.id === kit.id ? kit : k))
      : [kit, ...customKits];

    if (persistKits(next)) {
      setSelectedKitId(kit.id);
      setEditorState({ open: false, mode: 'create', kit: null });
      showToast(exists ? `Kit "${kit.name}" diperbarui!` : `Kit "${kit.name}" disimpan!`, 'success');
    }
  };

  const handleDeleteKit = (kit: StyleKit) => {
    if (kit.isPreset) return;
    const next = customKits.filter((k) => k.id !== kit.id);
    if (persistKits(next)) {
      if (selectedKitId === kit.id) {
        setSelectedKitId(PRESET_STYLE_KITS[0].id);
      }
      showToast(`Kit "${kit.name}" dihapus`, 'success');
    }
  };

  const handleAddAsset = (asset: VaultAsset) => {
    const next = [asset, ...customAssets];
    if (persistAssets(next)) {
      showToast(`Asset "${asset.name}" ditambahkan ke vault!`, 'success');
    }
  };

  const handleDeleteAsset = (id: string) => {
    const next = customAssets.filter((a) => a.id !== id);
    if (persistAssets(next)) {
      showToast('Asset dihapus dari vault', 'success');
    }
  };

  const handleCopyHex = async (label: string, hex: string) => {
    try {
      await navigator.clipboard.writeText(hex.toUpperCase());
      showToast(`${label} (${hex.toUpperCase()}) disalin!`, 'success');
    } catch {
      showToast('Gagal menyalin warna', 'error');
    }
  };

  const handleExportBackup = () => {
    const payload: VaultBackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      kits: customKits,
      assets: customAssets,
    };
    triggerFileDownload(
      `design-vault-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    showToast(
      `Backup diunduh (${customKits.length} custom kits, ${customAssets.length} custom assets)`,
      'success'
    );
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<VaultBackupPayload>;
        const importedKits = Array.isArray(parsed.kits)
          ? parsed.kits.filter((k) => k && typeof k.name === 'string' && k.colors)
          : [];
        const importedAssets = Array.isArray(parsed.assets)
          ? parsed.assets.filter((a) => a && typeof a.name === 'string' && typeof a.content === 'string')
          : [];

        if (importedKits.length === 0 && importedAssets.length === 0) {
          showToast('File backup tidak berisi kit atau asset yang valid', 'error');
          return;
        }

        const mergedKits = [
          ...importedKits.map((k) => ({ ...k, isPreset: false })),
          ...customKits.filter((existing) => !importedKits.some((ik) => ik.id === existing.id)),
        ];
        const mergedAssets = [
          ...importedAssets.map((a) => ({ ...a, isPreset: false })),
          ...customAssets.filter((existing) => !importedAssets.some((ia) => ia.id === existing.id)),
        ];

        const okKits = persistKits(mergedKits);
        const okAssets = persistAssets(mergedAssets);
        if (okKits && okAssets) {
          if (importedKits[0]) setSelectedKitId(importedKits[0].id);
          showToast(
            `Berhasil import ${importedKits.length} kit & ${importedAssets.length} asset!`,
            'success'
          );
        }
      } catch {
        showToast('Format JSON backup tidak valid', 'error');
      } finally {
        if (importInputRef.current) importInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div ref={pageRef} className="dv-page">
      {/* Ambient Liquid Blobs behind glass layers */}
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-blob blob-a" />
        <div className="ambient-blob blob-b" />
        <div className="ambient-blob blob-c" />
      </div>

      {/* Fixed Red Brand Mark linking back to Home */}
      <Link href="/" className="site-brand" aria-label="Kembali ke ALL-IN-ONE Home">
        <svg width="32" height="30" viewBox="0 0 67 60" fill="none">
          <path
            d="M66.156 51.359L65.969 52.734L65.281 53.422L65.281 54.547C65.385 54.943 65.469 55.172 65.531 55.234L65.031 56.172L62.531 56.609L61.156 58.359C60.698 58.38 59.802 58.521 58.469 58.781C57.135 59.042 56.375 59.172 56.187 59.172C55.646 59.172 54.552 59.057 52.906 58.828C51.448 58.62 50.396 58.547 49.75 58.609C48.958 58.214 48.5 57.922 48.375 57.734L47.25 57.234L46.562 56.359L43.094 55.234L42.156 54.297L39.906 53.422L39.469 52.922L38.094 52.484C37.448 51.755 36.76 51.297 36.031 51.109L36.031 50.422L33.531 49.547L31.062 47.359L29.437 46.891L29.25 46.203L26.937 44.391L26.5 42.328L26.25 42.328L25.812 41.203L23.312 40.766L22.625 38.953L21.5 37.766L21.5 37.578L21 37.078L21 36.891L20.312 36.641L20.125 35.766L18.719 34.391L18.031 34.391L17.344 35.078L17.594 35.953L17.094 36.641L17.094 36.891C16.594 37.203 16.219 37.724 15.969 38.453L15.281 38.953L15.281 39.828L15.094 39.828L14.844 40.516L15.094 40.766L14.844 40.953L13.906 43.703L13.219 44.141L12.781 46.203L12.344 46.453L12.344 47.609L9.844 49.234L9.344 50.359L9.344 50.797L8.469 51.234L8.469 51.734L8.031 52.172L8.031 52.609C6.365 53.672 5.062 54.672 4.125 55.609L2.937 56.047L1.125 55.609L0 54.422L0 53.797L0.437 53.297L1.812 53.109L2.5 53.984L2.937 53.984L3.437 53.297L4.125 52.859L4.312 52.172L5.437 51.047C5.583 50.589 6.12 49.583 7.047 48.031C7.974 46.479 8.531 45.641 8.719 45.516C8.969 44.411 9.219 43.297 9.469 42.172C9.76 40.943 10.26 39.87 10.969 38.953L11.656 38.453L11.656 35.953L10.531 35.078L8.219 35.078C7.74 35.203 7.51 35.266 7.531 35.266L6.125 34.578L6.125 32.984L5.687 32.047C5.875 31.505 5.958 31.214 5.937 31.172L7.094 29.359C8.427 28.234 10.198 27.672 12.406 27.672C12.781 27.672 13.135 27.693 13.469 27.734L13.719 26.797C14.365 26.089 15.49 25.484 17.094 24.984C18.448 22.568 19.458 20.432 20.125 18.578L20.125 17.703L20.562 17.203L21.5 17.203L21.187 16.078L21.5 13.953L22.437 13.516C23.062 12.536 23.437 11.766 23.562 11.203L24.5 10.516L24.5 10.078C24.729 9.599 25.187 8.995 25.875 8.266L26.062 7.109L24.5 6.859L22.875 5.922L20.125 5.922L20.812 7.547L20.375 8.016L20.375 8.516L19.219 8.516L18.094 8.953L16.719 8.516C16.51 8.12 16.344 7.339 16.219 6.172L16.906 5.297L16.906 4.797L18.969 3.922C20.531 4.089 21.542 4.005 22 3.672C24.354 3.734 26.542 4.276 28.562 5.297C28.917 4.943 29.458 4.484 30.187 3.922C31.875 2.984 33.24 2.443 34.281 2.297C34.469 2.109 34.781 1.964 35.219 1.859L35.219 1.609L36.344 1.172L38.156 1.172C40.531 0.255 43.354 -0.203 46.625 -0.203C46.792 -0.203 47.177 -0.151 47.781 -0.047C48.302 0.057 48.75 0.089 49.125 0.047L50.312 0.922L51.625 1.172L51.875 1.859L52.312 2.109L52.312 2.547C51.875 3.318 51.125 4.068 50.063 4.797L48.937 4.797L48 5.734C46.646 6.255 45.427 6.547 44.344 6.609L44.094 7.109L42.969 7.547C42.281 7.443 40.99 7.682 39.094 8.266C38.74 8.057 38.036 7.844 36.984 7.625C35.932 7.406 35.198 7.297 34.781 7.297C34.615 7.297 34.344 7.339 33.969 7.422C33.594 7.505 33.323 7.547 33.156 7.547C33.427 7.547 32.812 7.464 31.312 7.297L30.375 7.828C29.812 9.37 29.583 10.349 29.687 10.766L29.5 11.203L29.687 11.203C29.625 11.599 29.25 12.141 28.562 12.828L28.375 13.953L27.437 14.641C27.396 16.745 26.479 18.839 24.687 20.922L24.687 21.359L24 22.047C23.687 22.859 23.375 23.464 23.062 23.859L23.062 24.109L22.812 24.109C22.687 24.568 22.479 25.464 22.187 26.797C21.896 27.047 21.51 27.474 21.031 28.078C20.552 28.682 20.167 29.109 19.875 29.359L20.125 29.797L20.812 29.797C21.229 29.193 22.292 28.182 24 26.766C25.542 25.474 26.375 24.651 26.5 24.297L27.187 24.109L27.625 22.984L28.562 22.484L28.75 21.797C29.333 20.839 30.312 19.807 31.687 18.703C32.854 17.828 34.01 16.953 35.156 16.078C36.198 15.786 37.26 15.495 38.344 15.203C39.427 15.203 40.344 15.266 41.094 15.391C41.156 15.391 41.635 15.516 42.531 15.766C43.052 15.932 43.552 15.974 44.031 15.891L45.219 16.516L45.937 17.453L46.125 18.391L46.625 18.828L46.625 19.703L45.656 20.391L43.844 20.391C43.01 19.661 41.865 19.141 40.406 18.828C40.156 18.37 40.073 17.828 40.156 17.203L37.906 17.203C36.927 17.203 36.01 17.516 35.156 18.141L34.281 19.516C34.219 19.557 33.604 20.255 32.437 21.609L31.25 22.047L31.062 22.984L30.375 23.172L29.875 24.297L29 24.547L28.562 25.672L27.625 25.672L27.187 26.359L26.25 26.797L26.062 27.297C24.375 28.568 23.146 29.63 22.375 30.484L22.625 31.172L23.5 31.859L23.75 32.547L25.125 32.734L25.562 33.234L25.562 34.391L26.25 35.078L27.625 35.516C28.542 36.349 29.25 36.953 29.75 37.328L30.437 38.641L31.25 38.266L31.75 38.703C32.396 40.307 33.51 42.141 35.094 44.203L36.594 45.078L36.469 46.516C36.677 46.641 36.979 46.833 37.375 47.094C37.771 47.354 38.073 47.547 38.281 47.672L38.531 48.609C39.094 49.047 40.01 49.568 41.281 50.172L41.969 51.109L43.094 51.547L43.781 52.484L45.156 52.922L45.156 53.172L45.594 53.609C46.927 53.818 48.542 54.818 50.437 56.609C52.208 57.151 53.937 57.422 55.625 57.422C56.583 57.068 57.531 56.714 58.469 56.359C59.677 55.943 60.656 55.734 61.406 55.734L61.844 55.234L63.469 55.047L63.656 54.109L64.156 53.422L64.344 52.047L64.156 51.859C62.365 51.443 61.219 51.276 60.719 51.359L60.281 52.047L60.156 52.859L58.437 53.234L57.75 52.734L57.75 52.547L56.812 52.047L56.375 50.922C56.75 50.714 57.271 50.401 57.937 49.984C60 49.859 61.01 49.797 60.969 49.797C61.365 49.797 61.995 49.917 62.859 50.156C63.724 50.396 64.417 50.516 64.937 50.516C65.146 50.516 65.344 50.505 65.531 50.484L66.156 51.359ZM49.812 2.547L49.625 2.109L48.687 1.484C48.375 1.484 47.917 1.474 47.312 1.453C46.708 1.432 46.25 1.422 45.937 1.422L43.844 1.422L43.406 1.609L41.844 1.422C40.26 2.005 38.969 2.297 37.969 2.297L37.719 2.547L36.344 2.984L35.656 3.672L34.094 4.359L34.094 4.109L32.906 5.047L32.906 5.734C33.427 5.693 34.464 5.776 36.016 5.984C37.568 6.193 38.594 6.401 39.094 6.609C40.823 6.609 42.573 6.005 44.344 4.797C44.51 4.818 44.698 4.828 44.906 4.828C46.49 4.828 48.125 4.068 49.812 2.547ZM14.594 29.797L14.406 28.859L13.031 28.859C13.031 28.859 12.344 29.089 10.969 29.547L10.531 29.984L9.844 29.984L9.156 32.047L9.844 33.422L13.031 33.672C13.948 32.38 14.469 31.089 14.594 29.797Z"
            fill="#FFFFFF"
          />
        </svg>
      </Link>

      {/* Fixed Liquid Glass Menu */}
      <div className="drop-menu-wrap" ref={dropRef}>
        <button
          type="button"
          className="drop-btn"
          aria-label="Menu navigasi"
          aria-expanded={isDropOpen}
          onClick={() => setIsDropOpen((prev) => !prev)}
        >
          <svg width="32" height="20" viewBox="0 0 98 33" fill="none">
            <path d="M0 33V27.5H98V33H0ZM0 19.25V13.75H98V19.25H0ZM0 5.5V0H98V5.5H0Z" fill="#0A0A0C" />
          </svg>
        </button>

        {isDropOpen && (
          <div className="drop-panel" role="menu">
            <Link href="/" className="drop-item" onClick={() => setIsDropOpen(false)}>
              Home — QR &amp; BG Remover
            </Link>
            <Link href="/design-vault" className="drop-item active" onClick={() => setIsDropOpen(false)}>
              Design Vault (AI Hub)
            </Link>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="dv-container">
        {/* Compact Editorial Hero */}
        <header className="dv-hero">
          <span className="hero-eyebrow dv-hero-anim">AI-Ready Style &amp; Asset Hub</span>
          <h1 className="dv-hero-title dv-hero-anim">DESIGN VAULT</h1>
          <p className="hero-subtitle dv-hero-anim">
            Store reusable style kits, color tokens, and visual assets locally — then export
            1-click <code>DESIGN.md</code>, <code>tokens.json</code>, and <code>theme.css</code> for any AI coding agent.
          </p>

          <div className="dv-hero-bar dv-hero-anim">
            <div className="dv-segmented" role="tablist" aria-label="Design Vault sections">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'kits'}
                className={`dv-seg-btn ${activeTab === 'kits' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('kits');
                  setActiveTag(null);
                }}
              >
                Style Kits ({allKits.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'assets'}
                className={`dv-seg-btn ${activeTab === 'assets' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('assets');
                  setActiveTag(null);
                }}
              >
                Asset Vault ({allAssets.length})
              </button>
            </div>

            <div className="dv-top-actions">
              <button
                type="button"
                className="btn-action btn-action-primary"
                style={{ flex: 'none' }}
                onClick={() => {
                  setActiveTab('kits');
                  setEditorState({ open: true, mode: 'create', kit: null });
                }}
              >
                + New Style Kit
              </button>
              <button
                type="button"
                className="btn-action"
                style={{ flex: 'none' }}
                onClick={handleExportBackup}
              >
                Export JSON
              </button>
              <button
                type="button"
                className="btn-action"
                style={{ flex: 'none' }}
                onClick={() => importInputRef.current?.click()}
              >
                Import JSON
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                style={{ display: 'none' }}
                onChange={handleImportBackup}
              />
            </div>
          </div>
        </header>

        {/* Search & Tag Filter Bar */}
        <section className="dv-filter-bar dv-hero-anim" aria-label="Search and tag filters">
          <input
            type="search"
            className="form-input dv-search-input"
            placeholder={
              activeTab === 'kits'
                ? 'Search style kits by name, mood, or tag...'
                : 'Search assets by name, type, or tag...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="dv-tag-filter-row">
            <button
              type="button"
              className={`dv-chip ${activeTag === null ? 'active' : ''}`}
              onClick={() => setActiveTag(null)}
            >
              All
            </button>
            {availableTags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`dv-chip ${activeTag === tag ? 'active' : ''}`}
                onClick={() => setActiveTag((prev) => (prev === tag ? null : tag))}
              >
                #{tag}
              </button>
            ))}
          </div>
        </section>

        {activeTab === 'kits' ? (
          <div className="dv-workspace">
            {/* Kit Selector Strip */}
            <section className="dv-kit-grid" aria-label="Style kits">
              {filteredKits.length === 0 ? (
                <div className="dv-empty-state" style={{ gridColumn: '1 / -1' }}>
                  <p className="placeholder-text">No style kits match your filter</p>
                  <p className="placeholder-subtext">
                    Clear your search or create a brand new custom style kit.
                  </p>
                </div>
              ) : (
                filteredKits.map((kit) => {
                  const isActive = selectedKit.id === kit.id;
                  return (
                    <button
                      key={kit.id}
                      type="button"
                      className={`dv-kit-card ${isActive ? 'active' : ''}`}
                      onClick={() => setSelectedKitId(kit.id)}
                    >
                      <div className="dv-kit-card-swatches">
                        <span style={{ backgroundColor: kit.colors.bg }} />
                        <span style={{ backgroundColor: kit.colors.surface }} />
                        <span style={{ backgroundColor: kit.colors.primary }} />
                        <span style={{ backgroundColor: kit.colors.accent }} />
                      </div>
                      <div className="dv-kit-card-top">
                        <h3 className="dv-kit-card-name">{kit.name}</h3>
                        <span className="dv-kit-origin">
                          {kit.isPreset ? 'Preset' : 'Custom'}
                        </span>
                      </div>
                      <p className="dv-kit-card-tagline">{kit.tagline}</p>
                      <div className="dv-tag-list">
                        {kit.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="dv-tag-pill">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })
              )}
            </section>

            {/* Dual Liquid Glass Workspace: Left = Preview & Tokens, Right = 1-Click Agent Export */}
            <section className="app-layout dv-dual-layout">
              <div className="panel-solid dv-panel-pad">
                <div className="dv-selected-header">
                  <div>
                    <div className="dv-selected-title-row">
                      <h2 className="section-title" style={{ marginBottom: 0 }}>
                        {selectedKit.name}
                      </h2>
                      <span className="dv-kit-origin">
                        {selectedKit.isPreset ? 'Curated Preset' : 'Custom Kit'}
                      </span>
                    </div>
                    <p className="section-desc" style={{ marginTop: 6 }}>
                      {selectedKit.description}
                    </p>
                  </div>

                  <div className="dv-kit-controls">
                    <button
                      type="button"
                      className="btn-action"
                      style={{ flex: 'none', minWidth: 'auto', padding: '8px 14px' }}
                      onClick={() =>
                        setEditorState({ open: true, mode: 'duplicate', kit: selectedKit })
                      }
                    >
                      Duplicate
                    </button>
                    {!selectedKit.isPreset && (
                      <>
                        <button
                          type="button"
                          className="btn-action"
                          style={{ flex: 'none', minWidth: 'auto', padding: '8px 14px' }}
                          onClick={() =>
                            setEditorState({ open: true, mode: 'edit', kit: selectedKit })
                          }
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-action dv-btn-danger"
                          style={{ flex: 'none', minWidth: 'auto', padding: '8px 14px' }}
                          onClick={() => handleDeleteKit(selectedKit)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <KitPreviewCard kit={selectedKit} onCopyHex={handleCopyHex} />
              </div>

              <div className="panel-dashed dv-export-shell">
                <AgentExportPanel
                  kit={selectedKit}
                  assets={allAssets}
                  showToast={showToast}
                />
              </div>
            </section>
          </div>
        ) : (
          <section className="panel-solid dv-panel-pad">
            <AssetVaultPanel
              assets={allAssets}
              searchQuery={searchQuery}
              activeTag={activeTag}
              onAddAsset={handleAddAsset}
              onDeleteAsset={handleDeleteAsset}
              showToast={showToast}
            />
          </section>
        )}
      </main>

      {/* Solid Black Footer matching Homepage */}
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
          <p className="footer-title">ALL-IN-ONE · DESIGN VAULT</p>
          <p className="footer-sub">
            100% Local-First Style Kits, Assets &amp; AI Agent Exports • Liquid Glass + GSAP
          </p>
        </div>
      </footer>

      {/* Kit Editor Modal */}
      {editorState.open && (
        <KitEditorModal
          initialKit={editorState.kit}
          mode={editorState.mode}
          onClose={() => setEditorState({ open: false, mode: 'create', kit: null })}
          onSave={handleSaveKit}
        />
      )}

      {/* Toast Notification */}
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
