import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kigio Live News & Updates — Stay Connected. Stay Updated.',
  description:
    'Discover the latest platform updates, community announcements, creator activities and upcoming events from Kigio Live.',
};

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
