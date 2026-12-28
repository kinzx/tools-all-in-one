import type { Metadata } from 'next';
import DesignVault from '@/components/design-vault/DesignVault';
import './design-vault.css';

export const metadata: Metadata = {
  title: 'Design Vault — AI-Ready Style & Asset Hub | ALL-IN-ONE',
  description:
    'Store, preview, and export reusable design style kits and lightweight visual assets in AI-ready DESIGN.md, tokens.json, and theme.css formats.',
};

export default function DesignVaultPage() {
  return <DesignVault />;
}
