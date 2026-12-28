import type { StyleKit, VaultAsset } from '@/lib/designVaultTypes';

export function slugifyKitName(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'custom-style-kit'
  );
}

export function generateDesignMd(kit: StyleKit, attachedAssets: VaultAsset[] = []): string {
  const assetSection =
    attachedAssets.length > 0
      ? `\n## Attached Visual Assets\n${attachedAssets
          .map((asset) => {
            const snippet =
              asset.type === 'image'
                ? `Embedded image data URL (${Math.round(asset.sizeBytes / 1024)} KB)`
                : asset.content.length > 420
                  ? `${asset.content.slice(0, 420)}...`
                  : asset.content;
            return `### ${asset.name} (\`${asset.type}\`)\n${asset.description ? `${asset.description}\n` : ''}\`\`\`${asset.type === 'svg' ? 'svg' : asset.type === 'gradient' ? 'css' : 'text'}\n${snippet}\n\`\`\``;
          })
          .join('\n\n')}\n`
      : '';

  const quickPrompt = generateQuickPrompt(kit, attachedAssets);

  return `# DESIGN.md — ${kit.name}

> ${kit.tagline}

- **Slug:** \`${kit.slug}\`
- **Mood Tags:** ${kit.tags.map((t) => `\`${t}\``).join(', ')}
- **Summary:** ${kit.description}

## Color Palette

| Token | Hex | Role |
| :--- | :--- | :--- |
| \`--color-bg\` | \`${kit.colors.bg}\` | Primary page canvas background |
| \`--color-surface\` | \`${kit.colors.surface}\` | Elevated cards, panels, modals |
| \`--color-primary\` | \`${kit.colors.primary}\` | Primary actions, active indicators |
| \`--color-accent\` | \`${kit.colors.accent}\` | Secondary highlights, badges, emphasis |
| \`--color-text\` | \`${kit.colors.text}\` | Primary foreground copy |
| \`--color-muted\` | \`${kit.colors.muted}\` | Secondary labels, metadata, captions |
| \`--color-border\` | \`${kit.colors.border}\` | Dividers, strokes, input outlines |

## Typography

- **Display Font:** \`${kit.typography.display}\` (weight \`${kit.typography.weights.display}\`)
- **Body Font:** \`${kit.typography.body}\` (weight \`${kit.typography.weights.body}\`)
- **Mono Font:** \`${kit.typography.mono}\`
- **Scale:** H1 \`${kit.typography.scale.h1}\` · H2 \`${kit.typography.scale.h2}\` · Body \`${kit.typography.scale.body}\` · Small \`${kit.typography.scale.small}\`

## Spacing, Radii & Shadows

- **Spacing:** Base \`${kit.spacing.base}\` · Card Padding \`${kit.spacing.cardPadding}\` · Section Gap \`${kit.spacing.sectionGap}\`
- **Border Radius:** SM \`${kit.radius.sm}\` · MD \`${kit.radius.md}\` · LG \`${kit.radius.lg}\` · Pill \`${kit.radius.pill}\`
- **Shadows:**
  - \`sm\`: \`${kit.shadow.sm}\`
  - \`md\`: \`${kit.shadow.md}\`
  - \`lg\`: \`${kit.shadow.lg}\`

## Do / Don't Guidelines

### Do
${kit.guidelines.dos.map((item) => `- ${item}`).join('\n')}

### Don't
${kit.guidelines.donts.map((item) => `- ${item}`).join('\n')}
${kit.notes ? `\n## Implementation Notes\n${kit.notes}\n` : ''}${assetSection}
## Starter AI Agent Prompt

\`\`\`text
${quickPrompt}
\`\`\`
`;
}

export function generateTokensJson(kit: StyleKit): string {
  const payload = {
    $schema: 'https://tr.designtokens.org/format/',
    $metadata: {
      name: kit.name,
      slug: kit.slug,
      tagline: kit.tagline,
      tags: kit.tags,
      updatedAt: kit.updatedAt,
    },
    color: {
      bg: { $value: kit.colors.bg, $type: 'color' },
      surface: { $value: kit.colors.surface, $type: 'color' },
      primary: { $value: kit.colors.primary, $type: 'color' },
      accent: { $value: kit.colors.accent, $type: 'color' },
      text: { $value: kit.colors.text, $type: 'color' },
      muted: { $value: kit.colors.muted, $type: 'color' },
      border: { $value: kit.colors.border, $type: 'color' },
    },
    typography: {
      fontFamily: {
        display: { $value: kit.typography.display, $type: 'fontFamily' },
        body: { $value: kit.typography.body, $type: 'fontFamily' },
        mono: { $value: kit.typography.mono, $type: 'fontFamily' },
      },
      fontSize: {
        h1: { $value: kit.typography.scale.h1, $type: 'dimension' },
        h2: { $value: kit.typography.scale.h2, $type: 'dimension' },
        body: { $value: kit.typography.scale.body, $type: 'dimension' },
        small: { $value: kit.typography.scale.small, $type: 'dimension' },
      },
      fontWeight: {
        display: { $value: kit.typography.weights.display, $type: 'fontWeight' },
        body: { $value: kit.typography.weights.body, $type: 'fontWeight' },
      },
    },
    spacing: {
      base: { $value: kit.spacing.base, $type: 'dimension' },
      cardPadding: { $value: kit.spacing.cardPadding, $type: 'dimension' },
      sectionGap: { $value: kit.spacing.sectionGap, $type: 'dimension' },
    },
    radius: {
      sm: { $value: kit.radius.sm, $type: 'dimension' },
      md: { $value: kit.radius.md, $type: 'dimension' },
      lg: { $value: kit.radius.lg, $type: 'dimension' },
      pill: { $value: kit.radius.pill, $type: 'dimension' },
    },
    shadow: {
      sm: { $value: kit.shadow.sm, $type: 'shadow' },
      md: { $value: kit.shadow.md, $type: 'shadow' },
      lg: { $value: kit.shadow.lg, $type: 'shadow' },
    },
  };

  return JSON.stringify(payload, null, 2);
}

export function generateThemeCss(kit: StyleKit): string {
  return `/* ${kit.name} — Design Vault Theme (${kit.slug}) */
/* Drop into globals.css (works with plain CSS and Tailwind v4 @theme) */

:root {
  --color-bg: ${kit.colors.bg};
  --color-surface: ${kit.colors.surface};
  --color-primary: ${kit.colors.primary};
  --color-accent: ${kit.colors.accent};
  --color-text: ${kit.colors.text};
  --color-muted: ${kit.colors.muted};
  --color-border: ${kit.colors.border};

  --font-display: ${kit.typography.display};
  --font-body: ${kit.typography.body};
  --font-mono: ${kit.typography.mono};

  --text-h1: ${kit.typography.scale.h1};
  --text-h2: ${kit.typography.scale.h2};
  --text-body: ${kit.typography.scale.body};
  --text-small: ${kit.typography.scale.small};

  --space-base: ${kit.spacing.base};
  --space-card: ${kit.spacing.cardPadding};
  --space-section: ${kit.spacing.sectionGap};

  --radius-sm: ${kit.radius.sm};
  --radius-md: ${kit.radius.md};
  --radius-lg: ${kit.radius.lg};
  --radius-pill: ${kit.radius.pill};

  --shadow-sm: ${kit.shadow.sm};
  --shadow-md: ${kit.shadow.md};
  --shadow-lg: ${kit.shadow.lg};
}

@theme inline {
  --color-bg: var(--color-bg);
  --color-surface: var(--color-surface);
  --color-primary: var(--color-primary);
  --color-accent: var(--color-accent);
  --color-text: var(--color-text);
  --color-muted: var(--color-muted);
  --color-border: var(--color-border);

  --font-display: var(--font-display);
  --font-sans: var(--font-body);
  --font-mono: var(--font-mono);

  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
}
`;
}

export function generateQuickPrompt(kit: StyleKit, attachedAssets: VaultAsset[] = []): string {
  const assetHint =
    attachedAssets.length > 0
      ? ` Incorporate the attached visual assets (${attachedAssets.map((a) => a.name).join(', ')}).`
      : '';
  const topDo = kit.guidelines.dos[0] ? ` Key rule: ${kit.guidelines.dos[0]}` : '';
  const topDont = kit.guidelines.donts[0] ? ` Avoid: ${kit.guidelines.donts[0]}` : '';

  return `Use the "${kit.name}" design system (${kit.tags.join(', ')}): set page background to ${kit.colors.bg}, surface cards to ${kit.colors.surface}, primary to ${kit.colors.primary}, accent to ${kit.colors.accent}, text to ${kit.colors.text}, muted copy to ${kit.colors.muted}, and borders to ${kit.colors.border}. Pair display font ${kit.typography.display} (weight ${kit.typography.weights.display}) with body font ${kit.typography.body} and mono ${kit.typography.mono}. Use ${kit.radius.md} control radius, ${kit.radius.lg} panel radius, and ${kit.spacing.cardPadding} card padding.${topDo}${topDont}${assetHint}`;
}

// Lightweight zero-dependency Store-only ZIP builder (standard PKZIP format with CRC32)
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function createZipBlob(files: Array<{ name: string; content: string }>): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = encoder.encode(file.content);
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // Store (no compression)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const blobParts: BlobPart[] = [...localParts, ...centralParts, eocd].map(
    (u8) => u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) as ArrayBuffer
  );

  return new Blob(blobParts, { type: 'application/zip' });
}

export function triggerFileDownload(filename: string, content: string | Blob, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
