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
import DitherBackground from '@/components/DitherBackground';

type VaultTab = 'kits' | 'assets';
type DrawerTab = 'preview' | 'export';
type ToastType = 'success' | 'error';

export default function DesignVault() {
  const [activeTab, setActiveTab] = useState<VaultTab>('kits');

  // Local-first custom data (hydrated after mount to prevent SSR mismatch)
  const [customKits, setCustomKits] = useState<StyleKit[]>([]);
  const [customAssets, setCustomAssets] = useState<VaultAsset[]>([]);

  // Selection & filtering (null = sidebar closed)
  const [selectedKitId, setSelectedKitId] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('preview');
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

  // Close detail sidebar on Escape key & lock body scroll while open
  useEffect(() => {
    if (!selectedKitId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !editorState.open) {
        setSelectedKitId(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedKitId, editorState.open]);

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
    () => (selectedKitId ? allKits.find((k) => k.id === selectedKitId) ?? null : null),
    [allKits, selectedKitId]
  );

  const handleOpenKit = (kitId: string) => {
    setSelectedKitId(kitId);
    setDrawerTab('preview');
  };

  const handleSaveKit = (kit: StyleKit) => {
    const exists = customKits.some((k) => k.id === kit.id);
    const next = exists
      ? customKits.map((k) => (k.id === kit.id ? kit : k))
      : [kit, ...customKits];

    if (persistKits(next)) {
      setSelectedKitId(kit.id);
      setDrawerTab('preview');
      setEditorState({ open: false, mode: 'create', kit: null });
      showToast(exists ? `Kit "${kit.name}" diperbarui!` : `Kit "${kit.name}" disimpan!`, 'success');
    }
  };

  const handleDeleteKit = (kit: StyleKit) => {
    if (kit.isPreset) return;
    const next = customKits.filter((k) => k.id !== kit.id);
    if (persistKits(next)) {
      if (selectedKitId === kit.id) {
        setSelectedKitId(null);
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

      {/* Main Content */}
      <main className="dv-container">
        {/* Compact Editorial Hero with Bayer Dither Texture */}
        <header className="dv-hero">
          <DitherBackground opacity={0.18} scale={6} dotColor="#111110" />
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
                  setSelectedKitId(null);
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
            {/* Kit Selector Grid — click any card to open the detail sidebar */}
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
                  const isActive = selectedKit?.id === kit.id;
                  return (
                    <button
                      key={kit.id}
                      type="button"
                      className={`dv-kit-card ${isActive ? 'active' : ''}`}
                      onClick={() => handleOpenKit(kit.id)}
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
                      <div className="dv-kit-card-footer">
                        <div className="dv-tag-list">
                          {kit.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="dv-tag-pill">
                              #{tag}
                            </span>
                          ))}
                        </div>
                        <span className="dv-kit-open-hint" aria-hidden="true">
                          Open &rarr;
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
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
        <div className="footer-inner">
          <div className="footer-top">
            <p className="footer-sub">
              100% Local-First Style Kits, Assets &amp; AI Agent Exports
            </p>
            <div className="footer-links">
              <Link href="/" className="footer-link">
                Home
              </Link>
              <Link href="/design-vault" className="footer-link">
                Design Vault
              </Link>
            </div>
          </div>

          <div className="footer-showcase">
            <p className="footer-wordmark">TOOLS ALL-IN-ONE</p>
          </div>
        </div>
      </footer>

      {/* Slide-Over Detail Sidebar (No scrolling needed to inspect or export a kit) */}
      {selectedKit && (
        <div
          className="dv-drawer-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedKitId(null);
          }}
        >
          <aside
            className="dv-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedKit.name} details`}
          >
            <div className="dv-drawer-header">
              <div className="dv-drawer-header-top">
                <div className="dv-selected-title-row">
                  <h2 className="section-title" style={{ marginBottom: 0 }}>
                    {selectedKit.name}
                  </h2>
                  <span className="dv-kit-origin">
                    {selectedKit.isPreset ? 'Curated Preset' : 'Custom Kit'}
                  </span>
                </div>
                <button
                  type="button"
                  className="dv-icon-close"
                  aria-label="Close sidebar"
                  onClick={() => setSelectedKitId(null)}
                >
                  ✕
                </button>
              </div>

              <p className="section-desc">{selectedKit.description}</p>

              <div className="dv-drawer-toolbar">
                <div className="dv-drawer-tabs" role="tablist" aria-label="Kit detail view">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={drawerTab === 'preview'}
                    className={`dv-drawer-tab ${drawerTab === 'preview' ? 'active' : ''}`}
                    onClick={() => setDrawerTab('preview')}
                  >
                    Preview &amp; Tokens
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={drawerTab === 'export'}
                    className={`dv-drawer-tab ${drawerTab === 'export' ? 'active' : ''}`}
                    onClick={() => setDrawerTab('export')}
                  >
                    Export for Agent
                  </button>
                </div>

                <div className="dv-kit-controls">
                  <button
                    type="button"
                    className="btn-action"
                    style={{ flex: 'none', minWidth: 'auto', padding: '7px 12px', fontSize: '0.8rem' }}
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
                        style={{ flex: 'none', minWidth: 'auto', padding: '7px 12px', fontSize: '0.8rem' }}
                        onClick={() =>
                          setEditorState({ open: true, mode: 'edit', kit: selectedKit })
                        }
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-action dv-btn-danger"
                        style={{ flex: 'none', minWidth: 'auto', padding: '7px 12px', fontSize: '0.8rem' }}
                        onClick={() => handleDeleteKit(selectedKit)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="dv-drawer-body">
              {drawerTab === 'preview' ? (
                <KitPreviewCard kit={selectedKit} onCopyHex={handleCopyHex} />
              ) : (
                <AgentExportPanel
                  kit={selectedKit}
                  assets={allAssets}
                  showToast={showToast}
                />
              )}
            </div>
          </aside>
        </div>
      )}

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
