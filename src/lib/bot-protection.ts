// Additional bot protection utilities

// Detect bot-like user agents
export function isSuspiciousUserAgent(userAgent: string | null): boolean {
  if (!userAgent) return true;
  
  const suspiciousPatterns = [
    /bot/i,
    /crawl/i,
    /spider/i,
    /scrape/i,
    /curl/i,
    /wget/i,
    /python/i,
    /axios/i,
    /node-fetch/i,
  ];
  
  return suspiciousPatterns.some(pattern => pattern.test(userAgent));
}

// Detect headless browsers
export function isHeadlessBrowser(request: Request): boolean {
  const userAgent = request.headers.get('user-agent') || '';
  const headlessPatterns = [
    /headless/i,
    /phantom/i,
    /selenium/i,
    /webdriver/i,
  ];
  
  return headlessPatterns.some(pattern => pattern.test(userAgent));
}

// Simple honeypot check - bots often send all form fields
export function checkHoneypot(data: any): boolean {
  // If honeypot field is filled, it's likely a bot
  return data.honeypot || data.website || data._trap;
}

// Add random delay to make scraping harder to automate
export async function addRandomDelay(min: number = 100, max: number = 500): Promise<void> {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  await new Promise(resolve => setTimeout(resolve, delay));
}

// Shuffle array to prevent predictable scraping patterns
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Limit data exposure - don't return all fields to prevent easy scraping
export function sanitizeForPublic<T extends Record<string, any>>(
  item: T,
  allowedFields: string[]
): Partial<T> {
  const sanitized: any = {};
  allowedFields.forEach(field => {
    if (field in item) {
      sanitized[field] = item[field];
    }
  });
  return sanitized;
}
