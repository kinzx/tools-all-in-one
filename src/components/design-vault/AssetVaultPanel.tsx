'use client';

import { useRef, useState } from 'react';
import { MAX_IMAGE_ASSET_BYTES, MAX_SVG_ASSET_BYTES } from '@/lib/designVaultData';
import type { AssetType, VaultAsset } from '@/lib/designVaultTypes';

interface AssetVaultPanelProps {
  assets: VaultAsset[];
  searchQuery: string;
  activeTag: string | null;
  onAddAsset: (asset: VaultAsset) => void;
  onDeleteAsset: (id: string) => void;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

export default function AssetVaultPanel({
  assets,
  searchQuery,
  activeTag,
  onAddAsset,
  onDeleteAsset,
  showToast,
}: AssetVaultPanelProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [assetType, setAssetType] = useState<AssetType>('svg');
  const [name, setName] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [imageSizeBytes, setImageSizeBytes] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredAssets = assets.filter((asset) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      asset.name.toLowerCase().includes(q) ||
      (asset.description ?? '').toLowerCase().includes(q) ||
      asset.tags.some((t) => t.toLowerCase().includes(q)) ||
      asset.type.toLowerCase().includes(q);
    const matchesTag = !activeTag || asset.tags.includes(activeTag);
    return matchesQuery && matchesTag;
  });

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Pilih file gambar valid (PNG, JPG, WebP, SVG)', 'error');
      return;
    }
    if (file.size > MAX_IMAGE_ASSET_BYTES) {
      showToast(
        `Gambar terlalu besar (${Math.round(file.size / 1024)} KB). Maksimal ${Math.round(MAX_IMAGE_ASSET_BYTES / 1024)} KB untuk localStorage.`,
        'error'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setContent(reader.result);
        setImageSizeBytes(file.size);
        if (!name.trim()) {
          setName(file.name.replace(/\.[^.]+$/, ''));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedContent = content.trim();
    if (!trimmedName || !trimmedContent) {
      showToast('Isi nama dan konten asset terlebih dahulu', 'error');
      return;
    }

    if (assetType === 'svg') {
      if (!trimmedContent.includes('<svg')) {
        showToast('Snippet SVG harus mengandung tag <svg>', 'error');
        return;
      }
      if (new Blob([trimmedContent]).size > MAX_SVG_ASSET_BYTES) {
        showToast('Ukuran SVG melebihi batas 100 KB', 'error');
        return;
      }
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const newAsset: VaultAsset = {
      id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmedName,
      type: assetType,
      content: trimmedContent,
      tags: tags.length > 0 ? tags : [assetType],
      description: description.trim() || undefined,
      sizeBytes:
        assetType === 'image' && imageSizeBytes > 0
          ? imageSizeBytes
          : new Blob([trimmedContent]).size,
      isPreset: false,
      createdAt: new Date().toISOString(),
    };

    onAddAsset(newAsset);
    setName('');
    setTagsInput('');
    setDescription('');
    setContent('');
    setImageSizeBytes(0);
    setIsAdding(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCopyAsset = async (asset: VaultAsset) => {
    try {
      const copyPayload =
        asset.type === 'gradient' ? `background: ${asset.content};` : asset.content;
      await navigator.clipboard.writeText(copyPayload);
      showToast(`${asset.name} disalin ke clipboard!`, 'success');
    } catch {
      showToast('Gagal menyalin asset', 'error');
    }
  };

  return (
    <div className="dv-asset-vault">
      <div className="dv-asset-header">
        <div>
          <h2 className="section-title">Asset Vault</h2>
          <p className="section-desc">
            Store reusable SVG snippets, CSS gradients, and lightweight images locally (max 350 KB/image).
          </p>
        </div>
        <button
          type="button"
          className="btn-action btn-action-primary"
          style={{ flex: 'none' }}
          onClick={() => setIsAdding((prev) => !prev)}
        >
          {isAdding ? 'Close Form' : '+ Add Asset'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleCreateAsset} className="dv-add-asset-card">
          <div className="dv-format-tabs" style={{ marginBottom: 16 }}>
            {(['svg', 'gradient', 'image'] as AssetType[]).map((t) => (
              <button
                key={t}
                type="button"
                className={`dv-format-pill ${assetType === t ? 'active' : ''}`}
                onClick={() => {
                  setAssetType(t);
                  setContent('');
                  setImageSizeBytes(0);
                }}
              >
                {t === 'svg' ? 'SVG Snippet' : t === 'gradient' ? 'CSS Gradient' : 'Image Upload'}
              </button>
            ))}
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="asset-name">Asset Name *</label>
              <input
                id="asset-name"
                type="text"
                className="form-input"
                placeholder="e.g. Hero Grid Pattern"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="asset-tags">Tags (comma-separated)</label>
              <input
                id="asset-tags"
                type="text"
                className="form-input"
                placeholder="icon, dark, hero"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="asset-desc">Short Note (optional)</label>
            <input
              id="asset-desc"
              type="text"
              className="form-input"
              placeholder="How AI agents should use this asset..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {assetType === 'image' ? (
            <div className="form-group">
              <label className="form-label">Upload Lightweight Image (≤ 350 KB)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="form-input"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageFile(file);
                }}
              />
              {content && (
                <div className="dv-asset-upload-preview">
                  <img src={content} alt="Upload preview" />
                  <span>{Math.max(1, Math.round(imageSizeBytes / 1024))} KB ready</span>
                </div>
              )}
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label" htmlFor="asset-content">
                {assetType === 'svg' ? 'Raw SVG Markup *' : 'CSS Gradient / Background Value *'}
              </label>
              <textarea
                id="asset-content"
                className="form-textarea"
                style={{ minHeight: 96, fontFamily: 'var(--font-mono), monospace', fontSize: '0.82rem' }}
                placeholder={
                  assetType === 'svg'
                    ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">...</svg>'
                    : 'linear-gradient(135deg, #0b0f14 0%, #1e293b 100%)'
                }
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
          )}

          <div className="dv-modal-footer" style={{ paddingTop: 4 }}>
            <button type="button" className="btn-action" onClick={() => setIsAdding(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-action btn-action-primary">
              Save to Vault
            </button>
          </div>
        </form>
      )}

      {filteredAssets.length === 0 ? (
        <div className="dv-empty-state">
          <p className="placeholder-text">No matching assets found</p>
          <p className="placeholder-subtext">
            Try clearing your search filter or add a new SVG, gradient, or image asset.
          </p>
        </div>
      ) : (
        <div className="dv-asset-grid">
          {filteredAssets.map((asset) => {
            const svgDataUrl =
              asset.type === 'svg'
                ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(asset.content)}`
                : null;

            return (
              <article key={asset.id} className="dv-asset-card">
                <div className="dv-asset-preview">
                  {asset.type === 'gradient' && (
                    <div
                      className="dv-asset-gradient-box"
                      style={{ background: asset.content }}
                    />
                  )}
                  {asset.type === 'svg' && svgDataUrl && (
                    <img
                      src={svgDataUrl}
                      alt={asset.name}
                      className="dv-asset-img"
                    />
                  )}
                  {asset.type === 'image' && (
                    <img
                      src={asset.content}
                      alt={asset.name}
                      className="dv-asset-img"
                    />
                  )}
                  <span className="dv-asset-type-badge">{asset.type.toUpperCase()}</span>
                </div>

                <div className="dv-asset-body">
                  <div className="dv-asset-title-row">
                    <h3 className="dv-asset-name">{asset.name}</h3>
                    <span className="dv-asset-size">
                      {asset.sizeBytes < 1024
                        ? `${asset.sizeBytes} B`
                        : `${(asset.sizeBytes / 1024).toFixed(1)} KB`}
                    </span>
                  </div>
                  {asset.description && (
                    <p className="dv-asset-desc">{asset.description}</p>
                  )}
                  <div className="dv-tag-list">
                    {asset.tags.map((tag) => (
                      <span key={tag} className="dv-tag-pill">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="dv-asset-actions">
                  <button
                    type="button"
                    className="btn-action"
                    onClick={() => void handleCopyAsset(asset)}
                  >
                    Copy {asset.type === 'gradient' ? 'CSS' : asset.type.toUpperCase()}
                  </button>
                  {!asset.isPreset && (
                    <button
                      type="button"
                      className="btn-action dv-btn-danger"
                      style={{ flex: 'none', minWidth: 'auto', padding: '10px 14px' }}
                      onClick={() => onDeleteAsset(asset.id)}
                      title="Delete custom asset"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
