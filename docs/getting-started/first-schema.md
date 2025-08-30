# Creating Your First Schema

Learn how to generate agentic schemas from web pages.

## Understanding Schemas

An agentic schema is a JSON representation of a web page that AI agents can understand and interact with. It includes:

- **Fields**: Input elements with semantic types
- **Actions**: Buttons and interactive elements
- **Constraints**: Validation rules and requirements
- **Workflows**: Sequences of interactions

## Basic Schema Generation

```javascript
const { AgenticGenerator } = require('agentic-interface-standard');

const generator = new AgenticGenerator();

// From HTML string
const html = '<input type="email" name="userEmail">';
const schema = generator.generateSchema(html);

// From DOM element (in browser)
const element = document.querySelector('form');
const schema = generator.scanPage(element);
```

## Schema Structure

A typical schema looks like this:

```json
{
  "version": "1.0",
  "url": "https://example.com/login",
  "fields": [
    {
      "id": "email",
      "type": "email",
      "semanticType": "email",
      "required": true,
      "constraints": {
        "pattern": "^[^@]+@[^@]+\\.[^@]+$"
      }
    }
  ],
  "actions": [
    {
      "id": "submit",
      "type": "button",
      "semanticType": "submit",
      "text": "Login"
    }
  ]
}
```

## Advanced Features

### Custom Semantic Types

```javascript
generator.addSemanticType('customField', {
  patterns: ['custom-*'],
  validator: (value) => value.startsWith('custom-')
});
```

### Schema Validation

```javascript
const { SchemaValidator } = require('agentic-interface-standard');

const validator = new SchemaValidator();
const result = validator.validate(schema);

if (result.valid) {
  console.log('Schema is valid!');
} else {
  console.log('Validation errors:', result.errors);
}
```

## Next Steps

- [API Reference](../api/endpoints.md)
- [Security Configuration](../advanced/security-configuration.md)
- [Performance Optimization](../advanced/performance-optimization.md)
