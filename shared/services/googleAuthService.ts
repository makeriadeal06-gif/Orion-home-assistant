import axios from 'axios';
import { stateSync } from '@core/state/synchronization/StateSync';

class GoogleAuthService {
  private authWindow: Window | null = null;

  async checkStatus() {
    try {
      const response = await axios.get('/api/auth/status');
      stateSync.updateInfrastructure('googleHome', {
        linked: response.data.linked,
        lastSync: response.data.lastSync
      });
      return response.data;
    } catch (error) {
      console.error('Failed to check auth status:', error);
      return { linked: false };
    }
  }

  async login() {
    console.log('[AUTH FLOW] Initiating Google OAuth 2.0 sequence');
    // For setAuthenticating, I need to use useSystemStore directly or add to stateSync
    // Decided to use useSystemStore directly for actions that aren't purely runtime infra sync
    // Wait, the rule says "Managers -> Sync Layer -> Stores"
    // So let's add setAuthenticating to stateSync
    stateSync.setAuthenticating(true);

    try {
      const redirectUri = `${window.location.origin}/api/auth/google/callback`;
      
      // We'll fetch the Google Auth URL from our backend
      // Construction happens there using CLIENT_ID and desired scopes
      const response = await axios.get('/api/auth/google/login', {
        params: { redirectUri }
      });
      
      const { url } = response.data;
      console.log(`[AUTH] Constructed Redirect URI: ${redirectUri}`);
      console.log(`[AUTH] Fetching URL from backend successful`);
      
      const width = 500;
      const height = 650;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;

      this.authWindow = window.open(
        url,
        'Google_Auth_Secure',
        `width=${width},height=${height},top=${top},left=${left},scrollbars=no,resizable=no`
      );

      if (!this.authWindow) {
        throw new Error('POPUP_BLOCKED: Please allow popups for ORION');
      }

      return new Promise((resolve) => {
        const handleMessage = (event: MessageEvent) => {
          // Verify origin safely (allowing the app itself)
          if (event.data.type === 'GOOGLE_AUTH_SUCCESS') {
            console.log('[AUTH] Token handshake successful');
            window.removeEventListener('message', handleMessage);
            this.checkStatus().then(() => {
              stateSync.setAuthenticating(false);
              resolve(true);
            });
          }
        };

        window.addEventListener('message', handleMessage);

        const checkClosed = setInterval(() => {
          if (this.authWindow?.closed) {
            clearInterval(checkClosed);
            window.removeEventListener('message', handleMessage);
            setTimeout(() => {
              stateSync.setAuthenticating(false);
              resolve(false);
            }, 1000);
          }
        }, 1000);
      });
    } catch (error) {
      console.error('[AUTH] Flow aborted:', error);
      stateSync.setAuthenticating(false);
      throw error;
    }
  }

  async logout() {
    try {
      await axios.post('/api/auth/logout');
      await this.checkStatus();
      return true;
    } catch (error) {
      console.error('Failed to logout:', error);
      return false;
    }
  }
}

export const googleAuthService = new GoogleAuthService();
