# WorldSwap V3 - Security Implementation Guide

## Overview
This document outlines the security measures implemented in WorldSwap V3 to protect against common web application attacks.

## Security Features Implemented

### 1. **Helmet.js - HTTP Security Headers**
- **Content Security Policy (CSP)**: Restricts resource loading to approved sources
- **X-Frame-Options**: Prevents clickjacking attacks
- **X-Content-Type-Options**: Prevents MIME sniffing
- **Strict-Transport-Security (HSTS)**: Forces HTTPS connections
- **Referrer-Policy**: Controls referrer information leakage
- **X-XSS-Protection**: Browser XSS filters enabled

### 2. **CORS (Cross-Origin Resource Sharing)**
- **Whitelist Configuration**: Only approved origins can access the API
- **Credentials Support**: Proper handling of cookies and authentication
- **Method Restrictions**: Only necessary HTTP methods allowed (GET, POST, PUT, DELETE, PATCH)
- **Header Validation**: Only approved headers accepted

### 3. **Rate Limiting**
- **API Rate Limiter**: 100 requests per 15 minutes per IP
- **Chat Rate Limiter**: 10 messages per minute per IP (prevents spam)
- **Auth Rate Limiter**: 5 attempts per 15 minutes per IP (prevents brute force)
- **WebSocket Rate Limiter**: 5 connections per minute per IP
- **Respects Successful Requests**: Auth limiter doesn't count successful attempts

### 4. **Input Validation & Sanitization**

#### Wallet Address Validation
```typescript
// Only accepts valid Ethereum addresses
// Format: 0x + 40 hexadecimal characters
isValidWalletAddress("0x1234567890123456789012345678901234567890") // ✓ Valid
isValidWalletAddress("invalid_address") // ✗ Invalid
```

#### Input Sanitization
- **HTML Escaping**: Prevents XSS by escaping HTML characters
- **Script Removal**: Removes `<script>` tags from inputs
- **Length Limits**: Restricts maximum input length to 5000 characters
- **Whitespace Trimming**: Removes leading/trailing whitespace

### 5. **SQL Injection Prevention**
- **Parameterized Queries**: Drizzle ORM uses parameterized queries exclusively
- **No Raw SQL**: All database operations go through ORM with type safety
- **Type Safety**: TypeScript ensures type correctness

### 6. **Authentication & Authorization**
- **Wallet Validation**: All wallet addresses validated before processing
- **Owner-Only Functions**: Emergency controls require exact owner wallet match
- **Case-Insensitive Comparison**: Wallet addresses compared in lowercase
- **Security Logging**: All auth failures logged with IP and details

### 7. **Security Event Logging**
All security events are logged with:
- **Timestamp**: Exact time of event
- **Event Type**: Classification of security event
- **IP Address**: Source IP address
- **User Agent**: Browser/client information
- **Additional Details**: Context-specific information

#### Logged Events
- `INVALID_WALLET_ADDRESS`: Invalid wallet format detected
- `INVALID_WALLET_FORMAT`: Wallet validation failed
- `UNAUTHORIZED_PAUSE_ATTEMPT`: Non-owner tried to pause contract
- `UNAUTHORIZED_UNPAUSE_ATTEMPT`: Non-owner tried to resume contract
- `CONTRACT_PAUSED`: Contract pause action
- `CONTRACT_RESUMED`: Contract resume action
- `CHAT_MESSAGE_ERROR`: Chat operation error
- `REQUEST`: Non-GET request logging

### 8. **Error Handling**
- **Generic Error Messages**: Prevents information leakage
- **Detailed Logging**: Full error details logged server-side only
- **Status Codes**: Appropriate HTTP status codes for different errors
  - 400: Bad Request (invalid input)
  - 403: Forbidden (authorization failure)
  - 404: Not Found
  - 500: Internal Server Error

### 9. **Body Size Limits**
- **JSON Limit**: 1MB maximum
- **URL Encoded Limit**: 1MB maximum
- **Prevents**: Large payload attacks

### 10. **WebSocket Security**
- **Message Validation**: All WebSocket messages validated
- **Rate Limiting**: Connection rate limiting enabled
- **Sanitization**: Message content sanitized before broadcast

## Environment Variables

```env
# Owner wallet address for emergency controls
VITE_OWNER_WALLET=0xf64631733443d6d3c637fef03de7e24088daf12c

# Allowed origins for CORS
ALLOWED_ORIGINS=http://localhost:5000,http://localhost:3000,https://yourdomain.com
```

## Best Practices

### For Developers
1. **Always validate inputs** - Use the provided validation functions
2. **Check wallet addresses** - Use `isValidWalletAddress()` before processing
3. **Log security events** - Use `logSecurityEvent()` for important actions
4. **Sanitize outputs** - Always escape data before sending to clients
5. **Use HTTPS in production** - HSTS header expects HTTPS

### For Users
1. **Never share wallet private keys** - The app doesn't request private keys
2. **Verify wallet address** - Always verify you're connected to the correct address
3. **Use strong passwords** - If using password-protected wallets
4. **Report vulnerabilities** - Contact security team with vulnerability details

## Testing Security

### Rate Limiting Test
```bash
# Make multiple requests quickly
for i in {1..105}; do curl http://localhost:5000/api/chat/messages; done
# Should return 429 Too Many Requests after 100 requests
```

### Input Validation Test
```bash
# Send invalid wallet address
curl -X POST http://localhost:5000/api/reactions \
  -H "Content-Type: application/json" \
  -d '{"wallet_address":"invalid","reaction_type":"like"}'
# Should return 400 Bad Request
```

### XSS Protection Test
```bash
# Try to inject HTML/JavaScript
curl -X POST http://localhost:5000/api/chat/messages \
  -H "Content-Type: application/json" \
  -d '{"message":"<script>alert(1)</script>"}'
# Should be escaped and rendered as text, not executed
```

## Security Headers Response

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; ...
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
```

## Incident Response

If a security vulnerability is discovered:

1. **Stop the Attack**: Enable contract pause if necessary
2. **Assess Damage**: Review logs for unauthorized access
3. **Notify Users**: Communicate any security events
4. **Fix Vulnerability**: Deploy patched version
5. **Monitor**: Watch for follow-up attacks

## Future Enhancements

- [ ] Rate limiting by wallet address (not just IP)
- [ ] Two-factor authentication (2FA)
- [ ] Multi-signature approval for emergency functions
- [ ] DDoS protection with reverse proxy (Cloudflare)
- [ ] API key management for integrations
- [ ] Audit trail in database instead of memory
- [ ] Automated security scanning (OWASP ZAP)
- [ ] Penetration testing quarterly

## References

- **OWASP Top 10**: https://owasp.org/www-project-top-ten/
- **Helmet.js Docs**: https://helmetjs.github.io/
- **Express Rate Limit**: https://github.com/nfriedly/express-rate-limit
- **CORS Security**: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
