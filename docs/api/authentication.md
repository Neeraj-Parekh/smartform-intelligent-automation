# Authentication Guide

Learn how to authenticate with the Agentic Interface Standard API.

## JWT Authentication

The API uses JSON Web Tokens (JWT) for secure authentication of AI agents.

### Token Structure

```json
{
  "agentId": "unique-agent-identifier",
  "permissions": ["read", "autofill", "action"],
  "iat": 1638360000,
  "exp": 1638446400
}
```

### Generating Tokens

```javascript
const { PermissionManager } = require('agentic-interface-standard');

const manager = new PermissionManager();

// Generate token with specific permissions
const token = manager.generateToken(['read', 'autofill'], {
  agentId: 'my-ai-assistant',
  expiresIn: '24h'
});

console.log('JWT Token:', token);
```

### Using Tokens in Requests

```javascript
const response = await fetch('/api/generate-schema', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    html: '<form>...</form>'
  })
});
```

## Permission Levels

### READ
- Access to schema generation and validation
- View example implementations
- Health check access

### AUTOFILL
- All READ permissions
- Form field population capabilities
- Data input operations

### ACTION
- All AUTOFILL permissions
- Button clicks and form submissions
- Interactive element manipulation

### ADMIN
- All permissions
- System configuration access
- Audit log management
- User management (future)

## Token Management

### Expiration
- Default: 24 hours
- Configurable: 1 hour to 30 days
- Automatic renewal supported

### Revocation
```javascript
// Revoke a specific token
await manager.revokeToken(tokenId);

// Revoke all tokens for an agent
await manager.revokeAllTokens('agentId');
```

## Security Best Practices

1. **Use HTTPS** in production
2. **Store tokens securely** (not in localStorage for web apps)
3. **Implement token rotation** for long-running agents
4. **Monitor token usage** through audit logs
5. **Set appropriate expiration times**

## Error Handling

### Invalid Token
```json
{
  "error": {
    "code": "INVALID_TOKEN",
    "message": "JWT token is invalid or expired"
  }
}
```

### Insufficient Permissions
```json
{
  "error": {
    "code": "INSUFFICIENT_PERMISSIONS",
    "message": "Agent lacks required permissions",
    "required": ["action"],
    "granted": ["read"]
  }
}
```

## Next Steps

- [API Endpoints](endpoints.md)
- [Security Configuration](../advanced/security-configuration.md)
