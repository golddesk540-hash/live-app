import type { Metadata } from 'next';
import { isVideoCallFeatureEnabled } from '@/lib/featureFlags';
import { VideoCallDisabledScreen } from '@/components/video-call/VideoCallDisabledScreen';
import { WebVideoCallDashboard } from '@/components/video-call/WebVideoCallDashboard';

export const metadata: Metadata = {
  title: '1-to-1 Video Calls | Popo Live',
  description:
    'Private 1-to-1 video calls with Agora media, wallet billing and call history on Popo Live.',
};

export default function VideoCallPage() {
  const isEnabled = isVideoCallFeatureEnabled();

  if (!isEnabled) {
    return <VideoCallDisabledScreen />;
  }

  return <WebVideoCallDashboard isFeatureEnabled={true} />;
}
