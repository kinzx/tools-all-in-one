export interface ColorTokens {
  bg: string;
  surface: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  border: string;
}

export interface TypographyTokens {
  display: string;
  body: string;
  mono: string;
  scale: {
    h1: string;
    h2: string;
    body: string;
    small: string;
  };
  weights: {
    display: string;
    body: string;
  };
}

export interface SpacingTokens {
  base: string;
  cardPadding: string;
  sectionGap: string;
}

export interface RadiusTokens {
  sm: string;
  md: string;
  lg: string;
  pill: string;
}

export interface ShadowTokens {
  sm: string;
  md: string;
  lg: string;
}

export interface KitGuidelines {
  dos: string[];
  donts: string[];
}

export interface StyleKit {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  tags: string[];
  isPreset?: boolean;
  createdAt: string;
  updatedAt: string;
  colors: ColorTokens;
  typography: TypographyTokens;
  spacing: SpacingTokens;
  radius: RadiusTokens;
  shadow: ShadowTokens;
  guidelines: KitGuidelines;
  notes?: string;
}

export type AssetType = 'svg' | 'image' | 'gradient';

export interface VaultAsset {
  id: string;
  name: string;
  type: AssetType;
  content: string;
  tags: string[];
  description?: string;
  sizeBytes: number;
  isPreset?: boolean;
  createdAt: string;
}

export interface VaultBackupPayload {
  version: 1;
  exportedAt: string;
  kits: StyleKit[];
  assets: VaultAsset[];
}
