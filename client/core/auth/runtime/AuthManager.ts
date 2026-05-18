import { FirebaseAdapter } from '../adapters/FirebaseAdapter';
import { useAuthStore, AuthState } from '../../state/stores/useAuthStore';
import { logger } from '../../logger/Logger';
import { authApi } from '../../api/endpoints/auth';
import { stateSync } from '../../state/synchronization/StateSync';
import { SessionPersistence } from '../persistence/SessionPersistence';
import { AuthGuard } from '../guards/AuthGuard';

class AuthManager {
  private static instance: AuthManager;
  private initialized = false;

  private constructor() {}

  public static getInstance(): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager();
    }
    return AuthManager.instance;
  }

  public init() {
    if (this.initialized) return;

    logger.info('AUTH_RUNTIME', 'Initializing Firebase Auth transition layer...');
    useAuthStore.getState().setAuth(null, AuthState.RESTORING_SESSION);
    
    FirebaseAdapter.onAuthChanged(async (user) => {
      if (user) {
        logger.info('AUTH_SESSION', `Authenticated: ${user.email}`);
        useAuthStore.getState().setAuth(user, AuthState.AUTHENTICATED);
        stateSync.updateAuthState(true);
        SessionPersistence.setStickySession(true);
        
        try {
          await authApi.syncSession(true);
        } catch (e) {
          logger.error('AUTH_RUNTIME', 'Backend sync failed');
        }
      } else {
        logger.info('AUTH_SESSION', 'Session cleared.');
        useAuthStore.getState().setAuth(null, AuthState.UNAUTHENTICATED);
        stateSync.updateAuthState(false);
        SessionPersistence.setStickySession(false);
        
        try {
          await authApi.syncSession(false);
        } catch (e) {
          // Silent cleanup
        }
      }
    });

    this.initialized = true;
  }

  public async login() {
    if (AuthGuard.isAuthenticating()) return;
    
    logger.info('FIREBASE_AUTH', 'Popup intent: GOOGLE_PROVIDER');
    useAuthStore.getState().setAuth(null, AuthState.AUTHENTICATING);
    
    try {
      await FirebaseAdapter.signInWithGoogle();
      logger.info('FIREBASE_AUTH', 'Handshake complete');
    } catch (error: any) {
      logger.error('FIREBASE_AUTH', `Auth failure: ${error.message}`);
      useAuthStore.getState().setAuth(null, AuthState.AUTH_ERROR, error.message);
    }
  }

  public async logout() {
    logger.info('FIREBASE_AUTH', 'Revoking credentials...');
    try {
      await FirebaseAdapter.signOut();
      logger.info('FIREBASE_AUTH', 'Session terminated.');
    } catch (error: any) {
      logger.error('FIREBASE_AUTH', `Logout error: ${error.message}`);
    }
  }
}

export const authManager = AuthManager.getInstance();
