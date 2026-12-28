'use client';

import { useState } from 'react';
import { slugifyKitName } from '@/lib/designVaultExport';
import type { ColorTokens, StyleKit } from '@/lib/designVaultTypes';

interface KitEditorModalProps {
  initialKit: StyleKit | null;
  mode: 'create' | 'edit' | 'duplicate';
  onClose: () => void;
  onSave: (kit: StyleKit) => void;
}

const DEFAULT_COLORS: ColorTokens = {
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  primary: '#0A0A0C',
  accent: '#4F46E5',
  text: '#0F172A',
  muted: '#64748B',
  border: '#E2E8F0',
};

const COLOR_FIELDS: Array<{ key: keyof ColorTokens; label: string }> = [
  { key: 'bg', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'primary', label: 'Primary' },
  { key: 'accent', label: 'Accent' },
  { key: 'text', label: 'Text' },
  { key: 'muted', label: 'Muted' },
  { key: 'border', label: 'Border' },
];

export default function KitEditorModal({
  initialKit,
  mode,
  onClose,
  onSave,
}: KitEditorModalProps) {
  const [name, setName] = useState(
    mode === 'duplicate' && initialKit
      ? `${initialKit.name} Copy`
      : initialKit?.name ?? ''
  );
  const [tagline, setTagline] = useState(initialKit?.tagline ?? '');
  const [description, setDescription] = useState(initialKit?.description ?? '');
  const [tagsInput, setTagsInput] = useState(
    initialKit ? initialKit.tags.join(', ') : 'custom, minimal'
  );
  const [colors, setColors] = useState<ColorTokens>(
    initialKit ? { ...initialKit.colors } : { ...DEFAULT_COLORS }
  );

  const [displayFont, setDisplayFont] = useState(
    initialKit?.typography.display ?? "'Libre Baskerville', Georgia, serif"
  );
  const [bodyFont, setBodyFont] = useState(
    initialKit?.typography.body ?? "'Inter', system-ui, sans-serif"
  );
  const [monoFont, setMonoFont] = useState(
    initialKit?.typography.mono ?? "'JetBrains Mono', ui-monospace, monospace"
  );
  const [radiusMd, setRadiusMd] = useState(initialKit?.radius.md ?? '12px');
  const [radiusLg, setRadiusLg] = useState(initialKit?.radius.lg ?? '24px');
  const [cardPadding, setCardPadding] = useState(
    initialKit?.spacing.cardPadding ?? '24px'
  );
  const [shadowMd, setShadowMd] = useState(
    initialKit?.shadow.md ?? '0 10px 28px rgba(0, 0, 0, 0.08)'
  );
  const [dosText, setDosText] = useState(
    initialKit
      ? initialKit.guidelines.dos.join('\n')
      : 'Keep high contrast between text and surface.\nUse consistent spacing rhythm.'
  );
  const [dontsText, setDontsText] = useState(
    initialKit
      ? initialKit.guidelines.donts.join('\n')
      : 'Avoid mixing unrelated accent hues.\nAvoid cluttered multi-border nesting.'
  );
  const [notes, setNotes] = useState(initialKit?.notes ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const now = new Date().toISOString();
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const dos = dosText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const donts = dontsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const kit: StyleKit = {
      id:
        mode === 'edit' && initialKit && !initialKit.isPreset
          ? initialKit.id
          : `kit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      slug: slugifyKitName(trimmedName),
      name: trimmedName,
      tagline: tagline.trim() || 'Custom reusable design kit.',
      description:
        description.trim() || 'User-created style kit stored locally in Design Vault.',
      tags: tags.length > 0 ? tags : ['custom'],
      isPreset: false,
      createdAt:
        mode === 'edit' && initialKit ? initialKit.createdAt : now,
      updatedAt: now,
      colors,
      typography: {
        display: displayFont.trim() || "'Inter', sans-serif",
        body: bodyFont.trim() || "'Inter', sans-serif",
        mono: monoFont.trim() || "'JetBrains Mono', monospace",
        scale: initialKit?.typography.scale ?? {
          h1: '2.5rem',
          h2: '1.35rem',
          body: '0.94rem',
          small: '0.78rem',
        },
        weights: initialKit?.typography.weights ?? {
          display: '600',
          body: '400',
        },
      },
      spacing: {
        base: initialKit?.spacing.base ?? '4px',
        cardPadding: cardPadding.trim() || '24px',
        sectionGap: initialKit?.spacing.sectionGap ?? '48px',
      },
      radius: {
        sm: initialKit?.radius.sm ?? '6px',
        md: radiusMd.trim() || '12px',
        lg: radiusLg.trim() || '24px',
        pill: '9999px',
      },
      shadow: {
        sm: initialKit?.shadow.sm ?? '0 2px 6px rgba(0, 0, 0, 0.06)',
        md: shadowMd.trim() || '0 10px 28px rgba(0, 0, 0, 0.08)',
        lg: initialKit?.shadow.lg ?? '0 20px 44px rgba(0, 0, 0, 0.14)',
      },
      guidelines: {
        dos: dos.length > 0 ? dos : ['Follow the defined color and typography tokens consistently.'],
        donts: donts.length > 0 ? donts : ['Do not introduce unmapped hex colors.'],
      },
      notes: notes.trim() || undefined,
    };

    onSave(kit);
  };

  return (
    <div className="dv-modal-backdrop" role="dialog" aria-modal="true" aria-label="Style Kit Editor">
      <div className="dv-modal-card">
        <div className="dv-modal-header">
          <div>
            <h2 className="section-title" style={{ marginBottom: 2 }}>
              {mode === 'edit'
                ? 'Edit Style Kit'
                : mode === 'duplicate'
                  ? 'Duplicate & Customize Kit'
                  : 'Create Style Kit'}
            </h2>
            <p className="section-desc">Saved locally in your browser (localStorage)</p>
          </div>
          <button type="button" className="dv-icon-close" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="dv-modal-body">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="kit-name">Kit Name *</label>
              <input
                id="kit-name"
                type="text"
                className="form-input"
                placeholder="e.g. Obsidian Studio"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="kit-tags">Mood Tags (comma-separated)</label>
              <input
                id="kit-tags"
                type="text"
                className="form-input"
                placeholder="dark, minimal, saas"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="kit-tagline">Tagline</label>
            <input
              id="kit-tagline"
              type="text"
              className="form-input"
              placeholder="One-line aesthetic summary..."
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="kit-desc">Description</label>
            <textarea
              id="kit-desc"
              className="form-textarea"
              style={{ minHeight: 72 }}
              placeholder="When to use this design system..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Color Palette Tokens</label>
            <div className="dv-color-editor-grid">
              {COLOR_FIELDS.map(({ key, label }) => (
                <div key={key} className="dv-color-field">
                  <span className="form-label-sm">{label}</span>
                  <div className="dv-color-input-pair">
                    <input
                      type="color"
                      className="form-color"
                      style={{ width: 40, height: 34 }}
                      value={colors[key]}
                      onChange={(e) =>
                        setColors((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                    />
                    <input
                      type="text"
                      className="form-input"
                      style={{ padding: '7px 10px', fontSize: '0.8rem' }}
                      value={colors[key]}
                      onChange={(e) =>
                        setColors((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="kit-display-font">Display Font</label>
              <input
                id="kit-display-font"
                type="text"
                className="form-input"
                value={displayFont}
                onChange={(e) => setDisplayFont(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="kit-body-font">Body Font</label>
              <input
                id="kit-body-font"
                type="text"
                className="form-input"
                value={bodyFont}
                onChange={(e) => setBodyFont(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="kit-mono-font">Mono Font</label>
              <input
                id="kit-mono-font"
                type="text"
                className="form-input"
                value={monoFont}
                onChange={(e) => setMonoFont(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="kit-padding">Card Padding</label>
              <input
                id="kit-padding"
                type="text"
                className="form-input"
                value={cardPadding}
                onChange={(e) => setCardPadding(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="kit-radius-md">Radius MD</label>
              <input
                id="kit-radius-md"
                type="text"
                className="form-input"
                value={radiusMd}
                onChange={(e) => setRadiusMd(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="kit-radius-lg">Radius LG</label>
              <input
                id="kit-radius-lg"
                type="text"
                className="form-input"
                value={radiusLg}
                onChange={(e) => setRadiusLg(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="kit-shadow">Shadow MD</label>
            <input
              id="kit-shadow"
              type="text"
              className="form-input"
              value={shadowMd}
              onChange={(e) => setShadowMd(e.target.value)}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="kit-dos">Do Guidelines (1 per line)</label>
              <textarea
                id="kit-dos"
                className="form-textarea"
                style={{ minHeight: 88 }}
                value={dosText}
                onChange={(e) => setDosText(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="kit-donts">Don&apos;t Guidelines (1 per line)</label>
              <textarea
                id="kit-donts"
                className="form-textarea"
                style={{ minHeight: 88 }}
                value={dontsText}
                onChange={(e) => setDontsText(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="kit-notes">Extra Agent Notes (optional)</label>
            <input
              id="kit-notes"
              type="text"
              className="form-input"
              placeholder="e.g. Prefer GSAP power3.out transitions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="dv-modal-footer">
            <button type="button" className="btn-action" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-action btn-action-primary">
              Save Style Kit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
