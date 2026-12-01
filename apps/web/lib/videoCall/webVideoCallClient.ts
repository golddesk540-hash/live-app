/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F2: WEB AGORA 1-TO-1 MEDIA CLIENT
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F2)
 *
 * Capabilities:
 *  1. Agora Web SDK (`agora-rtc-sdk-ng`) 1-to-1 client wrapper.
 *  2. Media track creation: local microphone audio & camera video tracks.
 *  3. In-call controls: mute/unmute microphone, enable/disable camera.
 *  4. Connection state handling: CONNECTED, CONNECTING, RECONNECTING, DISCONNECTED.
 *  5. Clean teardown and leave operation.
 * =============================================================================
 */

export interface WebVideoCallConfig {
  appId: string;
  channelName: string;
  token: string;
  uid: number;
}

export type MediaConnectionState =
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'RECONNECTING'
  | 'FAILED';

export interface WebVideoCallCallbacks {
  onConnectionStateChanged?: (state: MediaConnectionState) => void;
  onRemoteUserJoined?: (uid: number) => void;
  onRemoteUserLeft?: (uid: number, reason: string) => void;
  onError?: (error: Error) => void;
}

export class WebVideoCallClient {
  private client: any = null;
  private localAudioTrack: any = null;
  private localVideoTrack: any = null;
  private isAudioMuted: boolean = false;
  private isVideoMuted: boolean = false;
  private connectionState: MediaConnectionState = 'DISCONNECTED';
  private callbacks: WebVideoCallCallbacks = {};

  constructor(callbacks: WebVideoCallCallbacks = {}) {
    this.callbacks = callbacks;
  }

  public getConnectionState(): MediaConnectionState {
    return this.connectionState;
  }

  public isMuted(): boolean {
    return this.isAudioMuted;
  }

  public isCameraEnabled(): boolean {
    return !this.isVideoMuted;
  }

  /**
   * Initializes Agora WebRTC client and joins the 1-to-1 channel.
   */
  public async join(config: WebVideoCallConfig): Promise<{ success: boolean; error?: string }> {
    try {
      this.updateState('CONNECTING');

      // Dynamically import AgoraRTC to support SSR environments
      const AgoraRTC = (await import('agora-rtc-sdk-ng')).default;

      this.client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

      // Setup event listeners
      this.client.on('connection-state-change', (curState: string) => {
        const stateMap: Record<string, MediaConnectionState> = {
          DISCONNECTED: 'DISCONNECTED',
          CONNECTING: 'CONNECTING',
          CONNECTED: 'CONNECTED',
          RECONNECTING: 'RECONNECTING',
        };
        const mapped = stateMap[curState] || 'DISCONNECTED';
        this.updateState(mapped);
      });

      this.client.on('user-published', async (user: any, mediaType: string) => {
        await this.client.subscribe(user, mediaType);
        if (mediaType === 'video' && user.videoTrack) {
          // Play remote video in designated remote container if found
          const remoteContainer = document.getElementById('remote-video-container');
          if (remoteContainer) {
            user.videoTrack.play(remoteContainer);
          }
        }
        if (mediaType === 'audio' && user.audioTrack) {
          user.audioTrack.play();
        }
        this.callbacks.onRemoteUserJoined?.(Number(user.uid));
      });

      this.client.on('user-unpublished', (user: any) => {
        this.callbacks.onRemoteUserLeft?.(Number(user.uid), 'unpublished');
      });

      this.client.on('user-left', (user: any, reason: string) => {
        this.callbacks.onRemoteUserLeft?.(Number(user.uid), reason);
      });

      // Join channel
      await this.client.join(config.appId, config.channelName, config.token, config.uid);

      // Create local microphone and camera tracks
      try {
        const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
        this.localAudioTrack = audioTrack;
        this.localVideoTrack = videoTrack;

        // Play local camera preview if container present
        const localContainer = document.getElementById('local-video-preview');
        if (localContainer && this.localVideoTrack) {
          this.localVideoTrack.play(localContainer);
        }

        // Publish local media tracks to 1-to-1 channel
        await this.client.publish([this.localAudioTrack, this.localVideoTrack]);
      } catch (permErr: any) {
        // Handle camera/mic permission denial
        console.warn('Microphone or Camera permission denied in browser:', permErr);
        this.callbacks.onError?.(
          new Error('DEVICE_PERMISSION_DENIED: Camera or microphone access was denied.')
        );
      }

      this.updateState('CONNECTED');
      return { success: true };
    } catch (err: any) {
      this.updateState('FAILED');
      this.callbacks.onError?.(err);
      return { success: false, error: err.message };
    }
  }

  /**
   * Toggles microphone audio track.
   */
  public async setMuted(muted: boolean): Promise<boolean> {
    this.isAudioMuted = muted;
    if (this.localAudioTrack) {
      await this.localAudioTrack.setEnabled(!muted);
      return true;
    }
    return false;
  }

  /**
   * Toggles camera video track.
   */
  public async setCameraEnabled(enabled: boolean): Promise<boolean> {
    this.isVideoMuted = !enabled;
    if (this.localVideoTrack) {
      await this.localVideoTrack.setEnabled(enabled);
      return true;
    }
    return false;
  }

  /**
   * Leaves the Agora channel and closes all local media tracks.
   */
  public async leave(): Promise<void> {
    try {
      if (this.localAudioTrack) {
        this.localAudioTrack.stop();
        this.localAudioTrack.close();
        this.localAudioTrack = null;
      }
      if (this.localVideoTrack) {
        this.localVideoTrack.stop();
        this.localVideoTrack.close();
        this.localVideoTrack = null;
      }
      if (this.client) {
        await this.client.leave();
        this.client = null;
      }
    } catch (err) {
      console.warn('Error during Web Agora client leave:', err);
    } finally {
      this.updateState('DISCONNECTED');
    }
  }

  private updateState(newState: MediaConnectionState): void {
    this.connectionState = newState;
    this.callbacks.onConnectionStateChanged?.(newState);
  }
}
