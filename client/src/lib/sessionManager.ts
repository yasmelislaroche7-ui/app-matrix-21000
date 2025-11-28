/**
 * Session Manager
 * Handles user session timeout and activity tracking
 */

import { SESSION_CONFIG } from './securityConfig';

class SessionManager {
  private sessionTimeout: NodeJS.Timeout | null = null;
  private activityCheckTimeout: NodeJS.Timeout | null = null;
  private lastActivityTime = Date.now();

  /**
   * Start session monitoring
   */
  startSession(): void {
    this.resetSessionTimer();
    this.attachActivityListeners();
  }

  /**
   * Stop session monitoring
   */
  stopSession(): void {
    this.clearTimers();
    this.detachActivityListeners();
    this.clearSessionData();
  }

  /**
   * Reset session timer
   */
  private resetSessionTimer(): void {
    if (this.sessionTimeout) {
      clearTimeout(this.sessionTimeout);
    }

    this.sessionTimeout = setTimeout(() => {
      this.handleSessionExpired();
    }, SESSION_CONFIG.TIMEOUT_MS);
  }

  /**
   * Check activity periodically
   */
  private startActivityCheck(): void {
    this.activityCheckTimeout = setInterval(() => {
      const inactiveTime = Date.now() - this.lastActivityTime;
      if (inactiveTime > SESSION_CONFIG.TIMEOUT_MS) {
        this.handleSessionExpired();
      }
    }, SESSION_CONFIG.ACTIVITY_CHECK_INTERVAL);
  }

  /**
   * Handle activity from user
   */
  private handleActivity(): void {
    this.lastActivityTime = Date.now();
    this.resetSessionTimer();
  }

  /**
   * Attach activity listeners to window
   */
  private attachActivityListeners(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('mousemove', () => this.handleActivity());
    window.addEventListener('keypress', () => this.handleActivity());
    window.addEventListener('click', () => this.handleActivity());
    window.addEventListener('touchstart', () => this.handleActivity());

    this.startActivityCheck();
  }

  /**
   * Detach activity listeners
   */
  private detachActivityListeners(): void {
    if (typeof window === 'undefined') return;

    window.removeEventListener('mousemove', () => this.handleActivity());
    window.removeEventListener('keypress', () => this.handleActivity());
    window.removeEventListener('click', () => this.handleActivity());
    window.removeEventListener('touchstart', () => this.handleActivity());
  }

  /**
   * Handle session expiration
   */
  private handleSessionExpired(): void {
    // Clear sensitive data
    this.clearSessionData();

    // Clear all timers
    this.clearTimers();

    // Notify user and redirect
    if (typeof window !== 'undefined') {
      localStorage.removeItem('appAccessed');
      sessionStorage.clear();
      window.location.href = '/welcome?sessionExpired=true';
    }
  }

  /**
   * Clear session data
   */
  private clearSessionData(): void {
    if (typeof window === 'undefined') return;

    const keysToKeep = ['userWallet', 'worldIdHash', 'appAccessed'];

    // Clear sessionStorage completely
    sessionStorage.clear();

    // Clear localStorage except safe keys
    Object.keys(localStorage).forEach((key) => {
      if (!keysToKeep.includes(key)) {
        localStorage.removeItem(key);
      }
    });
  }

  /**
   * Clear timers
   */
  private clearTimers(): void {
    if (this.sessionTimeout) {
      clearTimeout(this.sessionTimeout);
      this.sessionTimeout = null;
    }

    if (this.activityCheckTimeout) {
      clearInterval(this.activityCheckTimeout);
      this.activityCheckTimeout = null;
    }
  }

  /**
   * Get session status
   */
  isSessionActive(): boolean {
    const inactiveTime = Date.now() - this.lastActivityTime;
    return inactiveTime < SESSION_CONFIG.TIMEOUT_MS;
  }

  /**
   * Get remaining session time in seconds
   */
  getRemainingTime(): number {
    const inactiveTime = Date.now() - this.lastActivityTime;
    const remaining = SESSION_CONFIG.TIMEOUT_MS - inactiveTime;
    return Math.ceil(remaining / 1000);
  }
}

export const sessionManager = new SessionManager();
