# Quick Start Guide

Get up and running with the Agentic Interface Standard in minutes.

## Starting the Server

1. **Navigate to your project directory**
   ```bash
   cd your-project-directory
   ```

2. **Start the development server**
   ```bash
   npm start
   ```

3. **Open your browser**
   Visit `http://localhost:3000` to see the interactive dashboard.

## Your First Schema

Let's generate a schema from a simple HTML form:

```javascript
const { AgenticGenerator } = require('agentic-interface-standard');

const html = `
  <form>
    <input type="email" name="email" placeholder="Enter your email">
    <input type="password" name="password" placeholder="Enter password">
    <button type="submit">Login</button>
  </form>
`;

const generator = new AgenticGenerator();
const schema = generator.generateSchema(html);

console.log(JSON.stringify(schema, null, 2));
```

## Basic Agent Interaction

```javascript
const { AgentInteractor } = require('agentic-interface-standard');

const agent = new AgentInteractor(schema);

// Fill in the form
await agent.fillField('email', 'user@example.com');
await agent.fillField('password', 'securepassword');

// Submit the form
await agent.clickButton('submit');
```

## What's Next?

- [Learn about schema generation](first-schema.md)
- [Explore API endpoints](../api/endpoints.md)
- [See more examples](../examples/basic-form.md)
