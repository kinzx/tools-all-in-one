'use client';

import { useMemo, useState } from 'react';
import {
  createZipBlob,
  generateDesignMd,
  generateQuickPrompt,
  generateThemeCss,
  generateTokensJson,
  triggerFileDownload,
} from '@/lib/designVaultExport';
import type { StyleKit, VaultAsset } from '@/lib/designVaultTypes';

type ExportFormat = 'design-md' | 'tokens-json' | 'theme-css' | 'quick-prompt';

interface AgentExportPanelProps {
  kit: StyleKit;
  assets: VaultAsset[];
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const FORMAT_TABS: Array<{ id: ExportFormat; label: string; filename: string; mime: string }> = [
  { id: 'design-md', label: 'DESIGN.md', filename: 'DESIGN.md', mime: 'text/markdown;charset=utf-8' },
  { id: 'tokens-json', label: 'tokens.json', filename: 'tokens.json', mime: 'application/json;charset=utf-8' },
  { id: 'theme-css', label: 'theme.css', filename: 'theme.css', mime: 'text/css;charset=utf-8' },
  { id: 'quick-prompt', label: 'Quick Prompt', filename: 'agent-prompt.txt', mime: 'text/plain;charset=utf-8' },
];

export default function AgentExportPanel({
  kit,
  assets,
  showToast,
}: AgentExportPanelProps) {
  const [format, setFormat] = useState<ExportFormat>('design-md');
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const attachedAssets = useMemo(
    () => assets.filter((asset) => selectedAssetIds.includes(asset.id)),
    [assets, selectedAssetIds]
  );

  const outputs = useMemo(
    () => ({
      'design-md': generateDesignMd(kit, attachedAssets),
      'tokens-json': generateTokensJson(kit),
      'theme-css': generateThemeCss(kit),
      'quick-prompt': generateQuickPrompt(kit, attachedAssets),
    }),
    [kit, attachedAssets]
  );

  const activeTab = FORMAT_TABS.find((t) => t.id === format) ?? FORMAT_TABS[0];
  const activeOutput = outputs[format];

  const toggleAsset = (id: string) => {
    setSelectedAssetIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeOutput);
      setCopiedKey(format);
      showToast(`${activeTab.label} disalin ke clipboard!`, 'success');
      setTimeout(() => setCopiedKey((prev) => (prev === format ? null : prev)), 1800);
    } catch {
      showToast('Gagal menyalin ke clipboard', 'error');
    }
  };

  const handleDownloadSingle = () => {
    triggerFileDownload(activeTab.filename, activeOutput, activeTab.mime);
    showToast(`${activeTab.filename} berhasil diunduh!`, 'success');
  };

  const handleDownloadZip = () => {
    const zipBlob = createZipBlob([
      { name: 'DESIGN.md', content: outputs['design-md'] },
      { name: 'tokens.json', content: outputs['tokens-json'] },
      { name: 'theme.css', content: outputs['theme-css'] },
      { name: 'agent-prompt.txt', content: outputs['quick-prompt'] },
    ]);
    triggerFileDownload(`${kit.slug}-agent-kit.zip`, zipBlob, 'application/zip');
    showToast(`Bundle ${kit.slug}-agent-kit.zip diunduh!`, 'success');
  };

  return (
    <div className="dv-export-panel">
      <div className="section-header" style={{ marginBottom: 16 }}>
        <div className="section-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <div>
          <h2 className="section-title">Export for Agent</h2>
          <p className="section-desc">
            1-click AI-ready context for Claude, Codex, Cursor, or Antigravity
          </p>
        </div>
      </div>

      {/* Format Switcher Pills */}
      <div className="dv-format-tabs" role="tablist" aria-label="Agent export formats">
        {FORMAT_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={format === tab.id}
            className={`dv-format-pill ${format === tab.id ? 'active' : ''}`}
            onClick={() => setFormat(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Optional Asset Attachment (for DESIGN.md & Quick Prompt) */}
      {(format === 'design-md' || format === 'quick-prompt') && assets.length > 0 && (
        <div className="dv-attach-bar">
          <span className="dv-attach-label">Attach Vault Assets:</span>
          <div className="dv-attach-chips">
            {assets.slice(0, 8).map((asset) => {
              const checked = selectedAssetIds.includes(asset.id);
              return (
                <button
                  key={asset.id}
                  type="button"
                  className={`dv-chip ${checked ? 'active' : ''}`}
                  onClick={() => toggleAsset(asset.id)}
                >
                  {checked ? '✓ ' : '+ '}
                  {asset.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Code Preview Box */}
      <div className="dv-code-box">
        <div className="dv-code-toolbar">
          <span className="dv-code-filename">{activeTab.filename}</span>
          <span className="dv-code-size">{activeOutput.length} chars</span>
        </div>
        <pre className="dv-code-pre">
          <code>{activeOutput}</code>
        </pre>
      </div>

      {/* 1-Click Actions */}
      <div className="dv-export-actions">
        <button
          type="button"
          className="btn-action btn-action-primary"
          onClick={() => void handleCopy()}
        >
          {copiedKey === format ? '✓ Copied' : `Copy ${activeTab.label}`}
        </button>
        <button
          type="button"
          className="btn-action"
          onClick={handleDownloadSingle}
        >
          Download {activeTab.filename}
        </button>
        <button
          type="button"
          className="btn-action"
          onClick={handleDownloadZip}
        >
          Download .ZIP Bundle
        </button>
      </div>
    </div>
  );
}
