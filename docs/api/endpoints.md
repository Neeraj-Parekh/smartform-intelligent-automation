# API Endpoints

Complete reference for the Agentic Interface Standard REST API.

## Base URL

All API endpoints are relative to `http://localhost:3000/api`

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### POST /generate-schema

Generate an agentic schema from HTML content.

**Request Body:**
```json
{
  "html": "<html><body><form>...</form></body></html>",
  "url": "https://example.com/page",
  "options": {
    "includeConstraints": true,
    "semanticAnalysis": true
  }
}
```

**Response:**
```json
{
  "schema": {
    "version": "1.0",
    "fields": [...],
    "actions": [...]
  },
  "metadata": {
    "generationTime": 150,
    "fieldCount": 5,
    "actionCount": 2
  }
}
```

### POST /validate-schema

Validate an agentic schema and return quality metrics.

**Request Body:**
```json
{
  "schema": {
    "version": "1.0",
    "fields": [...],
    "actions": [...]
  }
}
```

**Response:**
```json
{
  "valid": true,
  "score": 0.95,
  "issues": [],
  "recommendations": [
    "Consider adding more specific constraints"
  ]
}
```

### POST /auth/token

Generate a JWT token for agent authentication.

**Request Body:**
```json
{
  "agentId": "my-agent",
  "permissions": ["read", "autofill"],
  "expiresIn": "24h"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresAt": "2025-08-31T12:00:00Z",
  "permissions": ["read", "autofill"]
}
```

### GET /health

Check system health and status.

**Response:**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime": 3600,
  "memory": {
    "used": "45MB",
    "total": "512MB"
  }
}
```

### GET /examples

List available example implementations.

**Response:**
```json
{
  "examples": [
    {
      "name": "login-form",
      "description": "Basic login form example",
      "url": "/examples/login"
    },
    {
      "name": "contact-form",
      "description": "Contact form with validation",
      "url": "/examples/contact"
    }
  ]
}
```

## Error Handling

All endpoints return standard HTTP status codes:

- `200`: Success
- `400`: Bad Request (invalid input)
- `401`: Unauthorized (missing/invalid token)
- `403`: Forbidden (insufficient permissions)
- `500`: Internal Server Error

Error responses include:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Schema validation failed",
    "details": [...]
  }
}
```

## Rate Limiting

API endpoints are rate limited to prevent abuse:
- 100 requests per minute for schema generation
- 1000 requests per hour for validation
- Unlimited for health checks

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1638360000
```
