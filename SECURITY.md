# Security Policy

## Supported Versions

We take security seriously. The following versions of the Agentic Interface Standard are currently being supported with security updates:

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability in the Agentic Interface Standard, please report it to us as follows:

1. **Do not** create a public GitHub issue for the vulnerability.
2. Email security@agentic-interface-standard.com with details of the vulnerability.
3. Include:
   - A clear description of the vulnerability
   - Steps to reproduce the issue
   - Potential impact and severity
   - Any suggested fixes or mitigations

## Security Considerations

### JWT Token Security
- Tokens expire after 24 hours by default
- Use HTTPS in production environments
- Implement proper token storage on client side

### Permission Levels
- READ: Schema access only
- AUTOFILL: Form population capabilities
- ACTION: Button clicks and form submissions
- ADMIN: Full system control

### Best Practices
- Regularly update dependencies
- Use environment variables for sensitive configuration
- Implement rate limiting on API endpoints
- Monitor audit logs for suspicious activity

## Security Updates

Security updates will be released as patch versions and communicated through:
- GitHub Security Advisories
- Release notes
- Security mailing list (if subscribed)

## Contact

For security-related questions or concerns, please contact the maintainers at security@agentic-interface-standard.com.
