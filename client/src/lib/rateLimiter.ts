/**
 * Rate Limiter Implementation
 * Prevents API abuse and DOS attacks
 */

import { RATE_LIMIT_CONFIG } from './securityConfig';
import { toast } from 'sonner';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

class RateLimiter {
  private requests = new Map<string, RateLimitEntry>();

  /**
   * Check if request should be allowed
   * @param endpoint - API endpoint identifier
   * @param limit - Max requests per window
   * @returns true if allowed, false if rate limited
   */
  isAllowed(endpoint: string, limit?: number): boolean {
    const now = Date.now();
    const maxRequests = limit || RATE_LIMIT_CONFIG.DEFAULT;
    const entry = this.requests.get(endpoint);

    // First request or window expired
    if (!entry || now > entry.resetTime) {
      this.requests.set(endpoint, {
        count: 1,
        resetTime: now + RATE_LIMIT_CONFIG.WINDOW_MS,
      });
      return true;
    }

    // Check if within limit
    if (entry.count < maxRequests) {
      entry.count++;
      return true;
    }

    // Rate limited
    const waitSeconds = Math.ceil((entry.resetTime - now) / 1000);
    toast.error(`Rate limited. Try again in ${waitSeconds}s`);
    return false;
  }

  /**
   * Get remaining requests for endpoint
   */
  getRemaining(endpoint: string, limit?: number): number {
    const now = Date.now();
    const maxRequests = limit || RATE_LIMIT_CONFIG.DEFAULT;
    const entry = this.requests.get(endpoint);

    if (!entry || now > entry.resetTime) {
      return maxRequests;
    }

    return Math.max(0, maxRequests - entry.count);
  }

  /**
   * Reset rate limiter (for testing)
   */
  reset(endpoint?: string): void {
    if (endpoint) {
      this.requests.delete(endpoint);
    } else {
      this.requests.clear();
    }
  }
}

export const rateLimiter = new RateLimiter();
