import type { StyleKit, VaultAsset } from '@/lib/designVaultTypes';

export const PRESET_STYLE_KITS: StyleKit[] = [
  {
    id: 'preset-cachyos-dark-terminal',
    slug: 'cachyos-dark-terminal',
    name: 'CachyOS Dark Terminal',
    tagline: 'High-contrast Arch/Linux telemetry interface with cyan precision.',
    description:
      'Built for developer dashboards, CLI companions, and system monitors. Combines deep obsidian surfaces with crisp cyan-teal highlights, sharp radii, and monospaced numeric telemetry.',
    tags: ['dark', 'terminal', 'developer', 'cyber', 'high-contrast'],
    isPreset: true,
    createdAt: '2026-01-10T00:00:00.000Z',
    updatedAt: '2026-01-10T00:00:00.000Z',
    colors: {
      bg: '#0B0F14',
      surface: '#121821',
      primary: '#00D4AA',
      accent: '#38BDF8',
      text: '#E6EDF3',
      muted: '#8B9BB4',
      border: '#1E293B',
    },
    typography: {
      display: "'JetBrains Mono', 'Fira Code', monospace",
      body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
      scale: {
        h1: '2.25rem',
        h2: '1.35rem',
        body: '0.94rem',
        small: '0.78rem',
      },
      weights: {
        display: '700',
        body: '400',
      },
    },
    spacing: {
      base: '4px',
      cardPadding: '20px',
      sectionGap: '32px',
    },
    radius: {
      sm: '4px',
      md: '8px',
      lg: '12px',
      pill: '9999px',
    },
    shadow: {
      sm: '0 1px 2px rgba(0, 0, 0, 0.5)',
      md: '0 8px 24px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(0, 212, 170, 0.08)',
      lg: '0 18px 48px rgba(0, 0, 0, 0.65), 0 0 24px rgba(0, 212, 170, 0.12)',
    },
    guidelines: {
      dos: [
        'Use tabular monospace numerals for metrics, statuses, and timestamps.',
        'Maintain 1px crisp borders (#1E293B) to separate elevated surfaces.',
        'Reserve #00D4AA primary exclusively for active states, primary CTAs, and live indicators.',
      ],
      donts: [
        'Avoid large soft drop shadows or pastel gradients that muddy dark contrast.',
        'Never use pure #000000 backgrounds; keep #0B0F14 for optical depth.',
        'Avoid overly rounded bubbly corners (> 12px) on data containers.',
      ],
    },
    notes: 'Prefer subtle 1px glowing focus rings in primary cyan and crisp 150ms cubic-bezier transitions.',
  },
  {
    id: 'preset-liquid-glass-studio',
    slug: 'liquid-glass-studio',
    name: 'Liquid Glass Studio',
    tagline: 'Monochrome frosted glass with editorial serif typography and specular sheen.',
    description:
      'Signature translucent aesthetic inspired by optical glass refraction. Pairs cool silver-white blurred panels with high-contrast obsidian controls, Libre Baskerville display headings, and an occasional crimson accent.',
    tags: ['light', 'glassmorphism', 'editorial', 'minimal', 'studio'],
    isPreset: true,
    createdAt: '2026-01-12T00:00:00.000Z',
    updatedAt: '2026-01-12T00:00:00.000Z',
    colors: {
      bg: '#F5F5F7',
      surface: '#FFFFFF',
      primary: '#0A0A0C',
      accent: '#FF0000',
      text: '#0A0A0C',
      muted: '#6E6E73',
      border: '#E2E2E8',
    },
    typography: {
      display: "'Libre Baskerville', Georgia, serif",
      body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
      scale: {
        h1: '3.25rem',
        h2: '1.45rem',
        body: '0.94rem',
        small: '0.78rem',
      },
      weights: {
        display: '400',
        body: '500',
      },
    },
    spacing: {
      base: '8px',
      cardPadding: '32px',
      sectionGap: '64px',
    },
    radius: {
      sm: '10px',
      md: '18px',
      lg: '32px',
      pill: '9999px',
    },
    shadow: {
      sm: 'inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 4px 12px rgba(0, 0, 0, 0.05)',
      md: 'inset 0 1.5px 0 rgba(255, 255, 255, 0.95), 0 16px 40px rgba(0, 0, 0, 0.08)',
      lg: 'inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 24px 56px rgba(0, 0, 0, 0.12)',
    },
    guidelines: {
      dos: [
        'Layer translucent panels (rgba(255,255,255,0.68) + backdrop-filter: blur(22px)) over soft ambient gradients.',
        'Pair editorial serif headings with uppercase wide-tracked sans labels.',
        'Use pill-shaped buttons and generous 28px–36px outer panel radii.',
      ],
      donts: [
        'Avoid saturated multicolor backgrounds that overpower the monochrome glass.',
        'Never overuse the red accent — keep it strictly for brand mark or destructive states.',
        'Do not omit top inset specular highlights on frosted cards.',
      ],
    },
    notes: 'Works best with GSAP power3.out entrance motion and subtle hover elevation.',
  },
  {
    id: 'preset-clean-editorial',
    slug: 'clean-editorial',
    name: 'Clean Editorial',
    tagline: 'Warm archival paper, terracotta accents, and magazine-grade typographic hierarchy.',
    description:
      'Designed for long-form publishing, portfolios, and curated knowledge hubs. Uses warm off-white paper surfaces, crisp hairline rules, and deliberate whitespace to maximize reading comfort.',
    tags: ['light', 'editorial', 'warm', 'typography', 'portfolio'],
    isPreset: true,
    createdAt: '2026-01-14T00:00:00.000Z',
    updatedAt: '2026-01-14T00:00:00.000Z',
    colors: {
      bg: '#FAF8F5',
      surface: '#FFFFFF',
      primary: '#1C1917',
      accent: '#C2410C',
      text: '#1C1917',
      muted: '#78716C',
      border: '#E7E5E4',
    },
    typography: {
      display: "'Libre Baskerville', 'Playfair Display', Georgia, serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
      scale: {
        h1: '3rem',
        h2: '1.55rem',
        body: '1rem',
        small: '0.82rem',
      },
      weights: {
        display: '400',
        body: '400',
      },
    },
    spacing: {
      base: '8px',
      cardPadding: '28px',
      sectionGap: '72px',
    },
    radius: {
      sm: '2px',
      md: '6px',
      lg: '10px',
      pill: '9999px',
    },
    shadow: {
      sm: '0 1px 2px rgba(28, 25, 23, 0.05)',
      md: '0 6px 20px rgba(28, 25, 23, 0.06)',
      lg: '0 16px 40px rgba(28, 25, 23, 0.09)',
    },
    guidelines: {
      dos: [
        'Use generous vertical rhythm and 65ch–72ch max measure for readable copy.',
        'Separate sections with crisp 1px warm stone hairlines (#E7E5E4).',
        'Apply terracotta (#C2410C) sparingly for links, category tags, and pull-quote rules.',
      ],
      donts: [
        'Avoid heavy drop shadows or glossy glass effects.',
        'Do not mix cool blue-gray tones with the warm stone palette.',
        'Avoid cramped multi-column grids without clear breathing room.',
      ],
    },
    notes: 'Emphasize typographic contrast (size + weight + serif/sans pairing) over decorative borders.',
  },
  {
    id: 'preset-minimal-saas-light',
    slug: 'minimal-saas-light',
    name: 'Minimal SaaS Light',
    tagline: 'Clean, structured productivity UI with indigo focus and crisp elevation.',
    description:
      'Production-ready SaaS application system inspired by modern linear and developer workflow tools. Balances high information density with calm slate neutrals and trustworthy indigo/emerald semantic cues.',
    tags: ['light', 'saas', 'dashboard', 'clean', 'product'],
    isPreset: true,
    createdAt: '2026-01-16T00:00:00.000Z',
    updatedAt: '2026-01-16T00:00:00.000Z',
    colors: {
      bg: '#F8FAFC',
      surface: '#FFFFFF',
      primary: '#4F46E5',
      accent: '#10B981',
      text: '#0F172A',
      muted: '#64748B',
      border: '#E2E8F0',
    },
    typography: {
      display: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
      scale: {
        h1: '2rem',
        h2: '1.25rem',
        body: '0.9rem',
        small: '0.78rem',
      },
      weights: {
        display: '700',
        body: '400',
      },
    },
    spacing: {
      base: '4px',
      cardPadding: '20px',
      sectionGap: '40px',
    },
    radius: {
      sm: '6px',
      md: '10px',
      lg: '16px',
      pill: '9999px',
    },
    shadow: {
      sm: '0 1px 2px rgba(15, 23, 42, 0.05)',
      md: '0 4px 12px rgba(15, 23, 42, 0.07), 0 1px 2px rgba(15, 23, 42, 0.04)',
      lg: '0 14px 32px rgba(15, 23, 42, 0.1), 0 4px 8px rgba(15, 23, 42, 0.04)',
    },
    guidelines: {
      dos: [
        'Use tight negative letter-spacing (-0.02em) on Inter display headings.',
        'Pair subtle 1px borders (#E2E8F0) with soft layered shadows for cards and popovers.',
        'Use #10B981 emerald for positive metrics, status badges, and completion states.',
      ],
      donts: [
        'Avoid competing primary buttons in the same viewport; keep one clear primary CTA.',
        'Do not use low-contrast gray text below #64748B on white surfaces.',
        'Avoid decorative animations that slow down frequent user workflows.',
      ],
    },
    notes: 'Optimize for keyboard navigation, visible 2px indigo focus rings, and compact table density.',
  },
];

export const PRESET_VAULT_ASSETS: VaultAsset[] = [
  {
    id: 'preset-asset-liquid-mesh',
    name: 'Liquid Glass Ambient Mesh',
    type: 'gradient',
    content:
      'radial-gradient(circle at 15% 18%, rgba(215, 215, 224, 0.9) 0%, transparent 44%), radial-gradient(circle at 86% 22%, rgba(235, 222, 224, 0.78) 0%, transparent 42%), linear-gradient(180deg, #fafafa 0%, #efeff3 55%, #f6f6f8 100%)',
    tags: ['background', 'glass', 'light', 'mesh'],
    description: 'Soft silver-pearl ambient backdrop designed to sit behind frosted glass layers.',
    sizeBytes: 242,
    isPreset: true,
    createdAt: '2026-01-10T00:00:00.000Z',
  },
  {
    id: 'preset-asset-terminal-grid',
    name: 'Cyber Terminal Dot Grid',
    type: 'svg',
    content: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" fill="none">
  <rect width="120" height="120" fill="#0B0F14"/>
  <path d="M0 30H120M0 60H120M0 90H120M30 0V120M60 0V120M90 0V120" stroke="#1E293B" stroke-width="1"/>
  <circle cx="30" cy="30" r="2" fill="#00D4AA"/>
  <circle cx="90" cy="30" r="2" fill="#38BDF8" opacity="0.7"/>
  <circle cx="30" cy="90" r="2" fill="#38BDF8" opacity="0.7"/>
  <circle cx="90" cy="90" r="2" fill="#00D4AA"/>
</svg>`,
    tags: ['pattern', 'dark', 'terminal', 'svg'],
    description: 'Seamless 120x120 SVG telemetry grid tile with Cachy cyan intersection markers.',
    sizeBytes: 446,
    isPreset: true,
    createdAt: '2026-01-12T00:00:00.000Z',
  },
  {
    id: 'preset-asset-editorial-mark',
    name: 'Editorial Asterisk Emblem',
    type: 'svg',
    content: `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="16" fill="#0A0A0C"/>
  <path d="M32 14V50M16.4 23L47.6 41M47.6 23L16.4 41" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="32" cy="32" r="4" fill="#FF0000"/>
</svg>`,
    tags: ['icon', 'brand', 'editorial', 'svg'],
    description: 'Minimal monochrome brand mark with crimson center pin.',
    sizeBytes: 312,
    isPreset: true,
    createdAt: '2026-01-14T00:00:00.000Z',
  },
  {
    id: 'preset-asset-aurora-indigo',
    name: 'SaaS Aurora Indigo Glow',
    type: 'gradient',
    content:
      'radial-gradient(ellipse at 20% 20%, rgba(79, 70, 229, 0.22) 0%, transparent 55%), radial-gradient(ellipse at 85% 30%, rgba(16, 185, 129, 0.18) 0%, transparent 50%), linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)',
    tags: ['gradient', 'saas', 'indigo', 'hero'],
    description: 'Clean SaaS hero background blending soft indigo and emerald highlights.',
    sizeBytes: 218,
    isPreset: true,
    createdAt: '2026-01-16T00:00:00.000Z',
  },
];

export const STORAGE_KEYS = {
  KITS: 'design_vault_custom_kits_v1',
  ASSETS: 'design_vault_custom_assets_v1',
} as const;

export const MAX_IMAGE_ASSET_BYTES = 350 * 1024; // 350 KB safe localStorage limit
export const MAX_SVG_ASSET_BYTES = 100 * 1024; // 100 KB
