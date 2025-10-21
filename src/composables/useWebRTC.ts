// src/composables/useWebRTC.ts
import { ref } from 'vue';

export function useWebRTC() {
  const localIp = ref<string | null>(null);
  const publicIp = ref<string | null>(null);
  const error = ref<string | null>(null);

  const getWebRTCIPs = (): Promise<{ local: string | null; public: string | null }> => {
    return new Promise((resolve, reject) => {
      const peerConnection = new RTCPeerConnection({ iceServers: [] });
      const ips: { local: string[]; public: string[] } = { local: [], public: [] };

      peerConnection.createDataChannel('');

      peerConnection.onicecandidate = (e) => {
        if (!e.candidate || !e.candidate.candidate) {
          if (ips.local.length > 0 || ips.public.length > 0) {
            const result = {
              local: ips.local[0] || null,
              public: ips.public[0] || null,
            };
            localIp.value = result.local;
            publicIp.value = result.public;
            resolve(result);
          } else {
            error.value = 'WebRTC IP detection failed.';
            reject(new Error('WebRTC IP detection failed.'));
          }
          return;
        }

        const candidate = e.candidate.candidate;
        const ipRegex = /([0-9]{1,3}(\.[0-9]{1,3}){3}|[a-f0-9]{1,4}(:[a-f0-9]{1,4}){7})/;
        const match = ipRegex.exec(candidate);

        if (match) {
          const ip = match[1];
          if (candidate.includes('typ host')) {
            ips.local.push(ip);
          } else if (candidate.includes('typ srflx')) {
            ips.public.push(ip);
          }
        }
      };

      peerConnection.createOffer()
        .then(offer => peerConnection.setLocalDescription(offer))
        .catch(err => {
          error.value = `WebRTC offer creation failed: ${err.message}`;
          reject(err);
        });
    });
  };

  return { localIp, publicIp, error, getWebRTCIPs };
}
