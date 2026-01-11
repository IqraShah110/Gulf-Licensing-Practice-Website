// Simple in-memory rate limiter to protect against bots
interface RateLimitEntry {
  count: number;
  resetTime: number;
  suspicious: boolean;
  lastRequest: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

// Clean up old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    if (entry.resetTime < now) {
      rateLimitMap.delete(key);
    }
  }
}, 5 * 60 * 1000);

export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests per window
  suspiciousThreshold: number; // Requests that trigger suspicious flag
}

export function rateLimit(
  identifier: string,
  config: RateLimitConfig = {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 20, // 20 requests per minute
    suspiciousThreshold: 10, // Flag as suspicious after 10 requests
  }
): { allowed: boolean; remaining: number; resetTime: number; suspicious: boolean } {
  const now = Date.now();
  const entry = rateLimitMap.get(identifier);

  if (!entry || entry.resetTime < now) {
    // New window
    rateLimitMap.set(identifier, {
      count: 1,
      resetTime: now + config.windowMs,
      suspicious: false,
      lastRequest: now,
    });
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetTime: now + config.windowMs,
      suspicious: false,
    };
  }

  // Check for rapid sequential requests (bot pattern)
  const timeSinceLastRequest = now - entry.lastRequest;
  const isRapidFire = timeSinceLastRequest < 500; // Less than 500ms between requests

  entry.count++;
  entry.lastRequest = now;

  // Mark as suspicious if threshold exceeded or rapid fire detected
  if (entry.count >= config.suspiciousThreshold || isRapidFire) {
    entry.suspicious = true;
  }

  const allowed = entry.count <= config.maxRequests;
  const remaining = Math.max(0, config.maxRequests - entry.count);

  return {
    allowed,
    remaining,
    resetTime: entry.resetTime,
    suspicious: entry.suspicious,
  };
}

// Additional throttling for specific endpoints
export function throttle(identifier: string, minDelayMs: number = 2000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(identifier);

  if (!entry) {
    rateLimitMap.set(identifier, {
      count: 1,
      resetTime: now + 60000,
      suspicious: false,
      lastRequest: now,
    });
    return true;
  }

  const timeSinceLastRequest = now - entry.lastRequest;
  if (timeSinceLastRequest < minDelayMs) {
    return false; // Too fast, throttle
  }

  entry.lastRequest = now;
  return true;
}

// Get client identifier (IP address)
export function getClientIdentifier(request: Request): string {
  // Try to get real IP from headers (for proxies/load balancers)
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  if (realIp) {
    return realIp;
  }

  // Fallback to a combination of headers for fingerprinting
  const userAgent = request.headers.get('user-agent') || '';
  const acceptLanguage = request.headers.get('accept-language') || '';
  return `${userAgent}-${acceptLanguage}`.substring(0, 100);
}
