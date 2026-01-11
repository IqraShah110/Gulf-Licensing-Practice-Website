# Security & Anti-Bot Protection

This document outlines the security measures implemented to protect the GulfMedExams question bank from automated scraping and abuse.

## Protection Layers

### 1. Rate Limiting
**Location:** `src/lib/rate-limit.ts`

- **Practice Exams:** 15 requests per minute per IP
- **Mock Tests:** 5 requests per minute per IP (more restrictive due to resource intensity)
- **Stats API:** 30 requests per minute per IP

Rate limits track:
- Request count per time window
- Suspicious patterns (rapid-fire requests)
- Automatic IP fingerprinting

### 2. Bot Detection
**Location:** `src/lib/bot-protection.ts`

Blocks requests from:
- Known bot user agents (crawlers, scrapers, wget, curl)
- Headless browsers (Selenium, Puppeteer, PhantomJS)
- Missing or suspicious user agent strings
- Python/Node HTTP libraries

### 3. Request Throttling

- **Minimum delays between requests:**
  - Mock tests: 3 seconds
  - Practice exams: Variable based on activity
  
- **Suspicious activity penalties:**
  - 2-second delay for flagged IPs
  - Increased scrutiny on subsequent requests

### 4. Random Delays

Small random delays (50-500ms) added to responses to:
- Make automated scraping timing unpredictable
- Prevent pattern-based automation
- Make bulk downloads impractical

### 5. Data Protection in localStorage
**Location:** `src/lib/secure-storage.ts`

Client-side data is protected through:
- **Obfuscation:** XOR cipher + Base64 encoding
- **Minimal data storage:** Only store user answers and progress, not questions/explanations
- **Mock tests:** Questions are re-fetched from server, not stored locally
- **Practice exams:** Only progress data stored, reduces exposure

This prevents:
- ❌ Easy extraction of questions from browser DevTools
- ❌ Casual copying from localStorage
- ❌ Simple JSON parsing of sensitive data

### 6. Response Monitoring

The system tracks:
- Requests per IP address
- Time between consecutive requests
- User agent consistency
- Access patterns

### 6. Client Fingerprinting

Uses multiple headers to identify clients:
- `x-forwarded-for` (for proxied requests)
- `x-real-ip`
- User agent
- Accept-language
- Combination fingerprinting for anonymous users

## How It Works

### Normal User Flow
1. User accesses exam → Fast response
2. User navigates between questions → Smooth experience
3. User completes exam → No interruption

### Bot Detection Flow
1. Bot sends request → User agent checked
2. Rate limit evaluated → Request counted
3. Pattern analysis → Suspicious behavior flagged
4. Response delayed or blocked

### Rate Limit Response
When rate limited, users receive:
- HTTP 429 status code
- Error message explaining the limit
- `Retry-After` header indicating wait time
- Remaining request count

## Protected Endpoints

| Endpoint | Rate Limit | Throttle | Bot Check |
|----------|------------|----------|-----------|
| `/api/exams/practice` | 15/min | Yes | Yes |
| `/api/exams/mock` | 5/min | 3s | Yes |
| `/api/exams/stats` | 30/min | No | Yes |
| `/api/exams/progress` | N/A | No | No |

## Legitimate Use Cases Protected

✅ **Students practicing exams** - Unaffected, normal usage well within limits
✅ **Reviewing answers** - No impact on navigation
✅ **Taking mock tests** - Full access with reasonable spacing
✅ **Tracking progress** - Progress saving unrestricted

## What Gets Blocked

❌ **Automated scrapers** - Bot user agents blocked immediately
❌ **Bulk downloads** - Rate limits prevent mass data extraction
❌ **Rapid automation** - Throttling detects and blocks rapid requests
❌ **Headless browsers** - Selenium/Puppeteer blocked

## Monitoring

The in-memory rate limiter:
- Automatically cleans up old entries every 5 minutes
- Tracks suspicious IPs for enhanced scrutiny
- Logs rate limit violations (console)

## Advantages of This Approach

1. **No User Impact** - Legitimate users never hit limits
2. **Zero Configuration** - Works out of the box
3. **No External Services** - No Redis/external dependencies needed
4. **Cost Effective** - In-memory tracking, no additional costs
5. **Privacy Friendly** - No tracking cookies or persistent identifiers
6. **Scalable** - Can easily add Redis later if needed

## Future Enhancements (Optional)

Consider implementing:
- CAPTCHA for highly suspicious activity
- Redis-based rate limiting for multi-server deployments
- IP reputation scoring
- Machine learning for bot detection
- Cloudflare or similar CDN protection

## Testing

To test rate limiting:
```bash
# Will be blocked after 15 requests in 1 minute
for i in {1..20}; do
  curl http://localhost:3000/api/exams/practice?type=subject&subject=Medicine
done
```

## Notes

- Rate limits reset every minute
- Multiple tabs/windows share the same limits (same IP)
- VPN users are tracked by IP, may share limits with others on same VPN
- Mobile users on cellular may share IP with other users (carrier NAT)

---

**Last Updated:** January 11, 2026
**Maintained By:** Development Team
