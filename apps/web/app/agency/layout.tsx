import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Become a Kigio Live Agency Partner | Build Your Team. Support Creators. Grow Together.',
  description:
    'Join the Kigio Live agency program and help creators build their presence through live streaming, social interaction and community activities.',
  openGraph: {
    title: 'Become a Kigio Live Agency Partner — Kigio Live',
    description:
      'Manage and support creators, track real-time performance, and grow your talent agency with Kigio Live.',
    type: 'website',
  },
};

export default function AgencyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
