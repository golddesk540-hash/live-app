import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Community Guidelines | Kigio Live Trust & Safety Standards',
  description:
    'Explore the Kigio Live Community Guidelines promoting mutual respect, anti-harassment rules, strict 18+ safety standards, and zero-tolerance safety policies.',
};

export default function CommunityGuidelinesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
