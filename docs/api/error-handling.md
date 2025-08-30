# Error Handling

Comprehensive guide to handling errors in the Agentic Interface Standard.

## HTTP Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 422 | Unprocessable Entity | Validation failed |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

## Error Response Format

All errors follow a consistent format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [...],
    "timestamp": "2025-08-30T10:00:00Z",
    "requestId": "req-12345"
  }
}
```

## Common Error Codes

### Authentication Errors

#### INVALID_TOKEN
```json
{
  "error": {
    "code": "INVALID_TOKEN",
    "message": "JWT token is invalid or expired",
    "details": ["Token signature verification failed"]
  }
}
```

#### TOKEN_EXPIRED
```json
{
  "error": {
    "code": "TOKEN_EXPIRED",
    "message": "JWT token has expired",
    "details": ["Token expired at 2025-08-30T09:00:00Z"]
  }
}
```

#### INSUFFICIENT_PERMISSIONS
```json
{
  "error": {
    "code": "INSUFFICIENT_PERMISSIONS",
    "message": "Agent lacks required permissions",
    "details": {
      "required": ["action"],
      "granted": ["read", "autofill"]
    }
  }
}
```

### Validation Errors

#### SCHEMA_VALIDATION_FAILED
```json
{
  "error": {
    "code": "SCHEMA_VALIDATION_FAILED",
    "message": "Schema validation failed",
    "details": [
      {
        "field": "fields[0].type",
        "message": "Invalid field type",
        "expected": "string",
        "received": "number"
      }
    ]
  }
}
```

#### HTML_PARSING_ERROR
```json
{
  "error": {
    "code": "HTML_PARSING_ERROR",
    "message": "Failed to parse HTML content",
    "details": ["Invalid HTML structure at line 15"]
  }
}
```

### Rate Limiting

#### RATE_LIMIT_EXCEEDED
```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded",
    "details": {
      "limit": 100,
      "remaining": 0,
      "resetTime": "2025-08-30T10:15:00Z"
    }
  }
}
```

## Client-Side Error Handling

```javascript
async function makeApiRequest(endpoint, data) {
  try {
    const response = await fetch(`/api/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new ApiError(error);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      handleApiError(error);
    } else {
      handleNetworkError(error);
    }
  }
}

class ApiError extends Error {
  constructor(errorResponse) {
    super(errorResponse.error.message);
    this.code = errorResponse.error.code;
    this.details = errorResponse.error.details;
  }
}
```

## Best Practices

1. **Always check response status** before processing data
2. **Implement exponential backoff** for retries
3. **Log errors** for debugging and monitoring
4. **Provide user-friendly messages** for client applications
5. **Handle network errors** separately from API errors

## Monitoring and Logging

Enable detailed error logging:

```javascript
const logger = {
  error: (error) => {
    console.error(`[${error.code}] ${error.message}`, {
      details: error.details,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent
    });
  }
};
```

## Next Steps

- [API Endpoints](endpoints.md)
- [Authentication](authentication.md)
