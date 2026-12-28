'use client';

import type { ColorTokens, StyleKit } from '@/lib/designVaultTypes';

interface KitPreviewCardProps {
  kit: StyleKit;
  onCopyHex: (label: string, hex: string) => void;
}

const COLOR_ENTRIES: Array<{ key: keyof ColorTokens; label: string }> = [
  { key: 'bg', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'primary', label: 'Primary' },
  { key: 'accent', label: 'Accent' },
  { key: 'text', label: 'Text' },
  { key: 'muted', label: 'Muted' },
  { key: 'border', label: 'Border' },
];

function getContrastText(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#0A0A0C' : '#FFFFFF';
}

export default function KitPreviewCard({ kit, onCopyHex }: KitPreviewCardProps) {
  const primaryText = getContrastText(kit.colors.primary);
  const accentText = getContrastText(kit.colors.accent);

  return (
    <div className="dv-detail-stack">
      {/* Live Mini UI Preview rendered with the kit's exact tokens */}
      <div className="dv-block">
        <div className="dv-block-head">
          <h3 className="dv-block-title">Live UI Sample</h3>
          <span className="dv-meta-pill">Rendered with exact kit tokens</span>
        </div>

        <div
          className="dv-live-stage"
          style={{
            backgroundColor: kit.colors.bg,
            color: kit.colors.text,
            fontFamily: kit.typography.body,
            borderColor: kit.colors.border,
            borderRadius: kit.radius.lg,
          }}
        >
          <div
            className="dv-live-card"
            style={{
              backgroundColor: kit.colors.surface,
              borderColor: kit.colors.border,
              borderRadius: kit.radius.lg,
              boxShadow: kit.shadow.md,
              padding: kit.spacing.cardPadding,
            }}
          >
            <div className="dv-live-card-top">
              <span
                className="dv-live-badge"
                style={{
                  backgroundColor: kit.colors.accent,
                  color: accentText,
                  borderRadius: kit.radius.pill,
                  fontSize: kit.typography.scale.small,
                }}
              >
                {kit.tags[0] || 'Design System'}
              </span>
              <span
                className="dv-live-mono"
                style={{
                  color: kit.colors.muted,
                  fontFamily: kit.typography.mono,
                  fontSize: kit.typography.scale.small,
                }}
              >
                {kit.slug}.css
              </span>
            </div>

            <h4
              className="dv-live-heading"
              style={{
                fontFamily: kit.typography.display,
                fontWeight: kit.typography.weights.display,
                fontSize: kit.typography.scale.h2,
                color: kit.colors.text,
              }}
            >
              {kit.name}
            </h4>

            <p
              className="dv-live-copy"
              style={{
                color: kit.colors.muted,
                fontSize: kit.typography.scale.body,
                fontWeight: kit.typography.weights.body,
              }}
            >
              {kit.tagline}
            </p>

            <div className="dv-live-input-row">
              <input
                type="text"
                readOnly
                aria-label="Sample kit input preview"
                value="ai-agent --theme=active"
                className="dv-live-input"
                style={{
                  backgroundColor: kit.colors.bg,
                  color: kit.colors.text,
                  borderColor: kit.colors.border,
                  borderRadius: kit.radius.md,
                  fontFamily: kit.typography.mono,
                  fontSize: kit.typography.scale.small,
                }}
              />
              <button
                type="button"
                className="dv-live-btn"
                style={{
                  backgroundColor: kit.colors.primary,
                  color: primaryText,
                  borderRadius: kit.radius.md,
                  boxShadow: kit.shadow.sm,
                  fontFamily: kit.typography.body,
                  fontSize: kit.typography.scale.small,
                }}
              >
                Primary CTA
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Color Palette Swatches */}
      <div className="dv-block">
        <div className="dv-block-head">
          <h3 className="dv-block-title">Color Palette</h3>
          <span className="dv-meta-pill">Click swatch to copy hex</span>
        </div>
        <div className="dv-swatch-grid">
          {COLOR_ENTRIES.map(({ key, label }) => {
            const hex = kit.colors[key];
            return (
              <button
                key={key}
                type="button"
                className="dv-swatch-btn"
                onClick={() => onCopyHex(label, hex)}
                title={`Copy ${label} (${hex})`}
              >
                <span
                  className="dv-swatch-chip"
                  style={{ backgroundColor: hex }}
                />
                <span className="dv-swatch-meta">
                  <span className="dv-swatch-name">{label}</span>
                  <span className="dv-swatch-hex">{hex.toUpperCase()}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Typography, Spacing, Radius & Shadows */}
      <div className="dv-spec-grid">
        <div className="dv-spec-card">
          <span className="dv-spec-label">Typography</span>
          <div className="dv-spec-row">
            <span>Display</span>
            <code className="dv-code-inline">{kit.typography.display}</code>
          </div>
          <div className="dv-spec-row">
            <span>Body</span>
            <code className="dv-code-inline">{kit.typography.body}</code>
          </div>
          <div className="dv-spec-row">
            <span>Mono</span>
            <code className="dv-code-inline">{kit.typography.mono}</code>
          </div>
          <div className="dv-spec-row">
            <span>Scale</span>
            <code className="dv-code-inline">
              {kit.typography.scale.h1} / {kit.typography.scale.h2} / {kit.typography.scale.body}
            </code>
          </div>
        </div>

        <div className="dv-spec-card">
          <span className="dv-spec-label">Spacing &amp; Radius</span>
          <div className="dv-spec-row">
            <span>Spacing</span>
            <code className="dv-code-inline">
              base {kit.spacing.base} · pad {kit.spacing.cardPadding} · gap {kit.spacing.sectionGap}
            </code>
          </div>
          <div className="dv-spec-row">
            <span>Radius</span>
            <code className="dv-code-inline">
              sm {kit.radius.sm} · md {kit.radius.md} · lg {kit.radius.lg}
            </code>
          </div>
          <div className="dv-spec-row">
            <span>Shadow MD</span>
            <code className="dv-code-inline dv-truncate">{kit.shadow.md}</code>
          </div>
        </div>
      </div>

      {/* Do / Don't Guidelines */}
      <div className="dv-guidelines-grid">
        <div className="dv-guide-card dv-guide-do">
          <span className="dv-guide-badge">Do</span>
          <ul>
            {kit.guidelines.dos.map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ul>
        </div>
        <div className="dv-guide-card dv-guide-dont">
          <span className="dv-guide-badge">Don&apos;t</span>
          <ul>
            {kit.guidelines.donts.map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
