# Frontend Security Guide

## Client-Side Security Measures

### 1. **Content Security Policy (CSP)**
The app respects strict CSP headers from the server:
- Only scripts from trusted sources are executed
- Inline scripts are minimized
- External resources are limited to approved domains

### 2. **XSS (Cross-Site Scripting) Prevention**
- **Output Encoding**: All user input is escaped before display
- **HTML Escaping**: HTML characters converted to entities
- **DOM Methods**: Using safe DOM methods (textContent vs innerHTML)
- **Sanitization**: Input sanitized server-side before storage

### 3. **React Security**
- **Dependencies Updated**: All packages kept up to date
- **No dangerouslySetInnerHTML**: Never used with user input
- **Context Isolation**: Sensitive data not exposed globally
- **State Management**: Proper handling of authentication state

### 4. **LocalStorage Security**
- **Wallet Address Only**: Only non-sensitive wallet address stored
- **No Passwords**: Private keys never stored in localStorage
- **No Sensitive Data**: Session tokens secured via secure cookies

### 5. **API Request Security**
- **HTTPS Only**: All API requests over HTTPS in production
- **CORS Validation**: Cross-origin requests validated by server
- **JSON Validation**: All JSON responses validated before use
- **Error Handling**: Sensitive errors not exposed to users

### 6. **Form Security**
- **Input Validation**: All form inputs validated client-side
- **CSRF Protection**: Ready for CSRF token implementation
- **File Upload**: File inputs restricted to necessary types

### 7. **Wallet Integration**
- **MetaMask Security**: Only reads public wallet address
- **No Private Key Access**: App never requests private keys
- **Message Signing**: Only for authentication, never for state changes

## Security Best Practices for Users

### Protecting Your Wallet
1. **Use Hardware Wallet**: Consider hardware wallets for security
2. **Never Share Recovery Phrase**: Keep seed phrases private
3. **Enable 2FA**: If your wallet supports it
4. **Verify Addresses**: Always verify contract and user addresses
5. **Use HTTPS**: Always access over secure HTTPS connection

### Identifying Phishing
- Check URL carefully: https://worldswap.app (not worldswap-app.com)
- Verify SSL certificate in browser
- Never connect wallet to suspicious sites
- Be wary of "limited time offers"
- Always double-check addresses before transactions

### Safe Trading Practices
1. **Small Test Amounts**: Test with small amounts first
2. **Verify Prices**: Check multiple sources before trading
3. **Review Transactions**: Always review before confirming
4. **Use Official Channels**: Only use official WorldSwap links
5. **Report Issues**: Report suspicious activity immediately

## Common Vulnerabilities & Prevention

### 1. **Man-in-the-Middle (MITM)**
- **Protection**: HTTPS with HSTS header
- **Verification**: Browser shows secure padlock
- **Prevention**: Never use public WiFi for sensitive transactions

### 2. **Session Hijacking**
- **Protection**: Secure, HTTP-only cookies
- **Prevention**: Log out when done, clear browser cache

### 3. **Clickjacking**
- **Protection**: X-Frame-Options header prevents embedding
- **Prevention**: App cannot be framed in an iframe

### 4. **Data Leakage**
- **Protection**: No sensitive data logged
- **Prevention**: Check browser console is clean of errors

## Testing Security

### Browser DevTools Security Checks
1. Open DevTools (F12)
2. Go to "Network" tab
3. Verify all requests are HTTPS
4. Check "Console" tab for errors
5. Inspect "Storage" for sensitive data

### CSP Validation
```javascript
// In browser console:
document.location.protocol // Should be "https:"
```

### Cookie Security
```javascript
// Check cookies are secure
document.cookie // Should see only non-sensitive values
```

## Reporting Security Issues

If you discover a security vulnerability:

1. **Do NOT** post publicly on social media
2. **DO** email security team at security@worldswap.app
3. **Include** reproduction steps
4. **Allow** time for patch before disclosure
5. **Expect** response within 48 hours

## Security Checklist

Before every transaction:
- [ ] URL is correct (https://worldswap.app)
- [ ] Browser shows secure padlock
- [ ] Wallet is correctly connected
- [ ] Destination address is correct
- [ ] Amount is correct
- [ ] Gas fees are reasonable
- [ ] You reviewed the transaction details
- [ ] No warnings in browser console

## Learning Resources

- **MetaMask Security**: https://metamask.io/security/
- **Ethereum Security**: https://ethereum.org/developers/docs/security/
- **OWASP Web Security**: https://owasp.org/
- **Web3 Security**: https://www.immunefi.com/
