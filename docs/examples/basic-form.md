# Basic Form Example

Learn how to work with simple web forms using the Agentic Interface Standard.

## Example HTML

```html
<!DOCTYPE html>
<html>
<head>
  <title>Login Form</title>
</head>
<body>
  <form id="loginForm">
    <div>
      <label for="email">Email:</label>
      <input type="email" id="email" name="email" required>
    </div>
    
    <div>
      <label for="password">Password:</label>
      <input type="password" id="password" name="password" required>
    </div>
    
    <div>
      <input type="checkbox" id="remember" name="remember">
      <label for="remember">Remember me</label>
    </div>
    
    <button type="submit" id="loginBtn">Login</button>
    <button type="button" id="forgotBtn">Forgot Password?</button>
  </form>
</body>
</html>
```

## Generated Schema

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
      "label": "Email",
      "constraints": {
        "pattern": "^[^@]+@[^@]+\\.[^@]+$"
      }
    },
    {
      "id": "password",
      "type": "password",
      "semanticType": "password",
      "required": true,
      "label": "Password",
      "constraints": {
        "minLength": 8
      }
    },
    {
      "id": "remember",
      "type": "checkbox",
      "semanticType": "preference",
      "required": false,
      "label": "Remember me"
    }
  ],
  "actions": [
    {
      "id": "loginBtn",
      "type": "submit",
      "semanticType": "submit",
      "text": "Login",
      "primary": true
    },
    {
      "id": "forgotBtn",
      "type": "button",
      "semanticType": "navigation",
      "text": "Forgot Password?"
    }
  ]
}
```

## Agent Interaction

```javascript
const { AgentInteractor } = require('agentic-interface-standard');

async function loginUser(email, password) {
  const agent = new AgentInteractor(schema);
  
  // Fill in credentials
  await agent.fillField('email', email);
  await agent.fillField('password', password);
  
  // Check "remember me" if desired
  await agent.checkCheckbox('remember', true);
  
  // Submit the form
  await agent.clickButton('loginBtn');
  
  // Wait for navigation or success message
  await agent.waitForNavigation();
}
```

## Advanced Usage

### Conditional Logic

```javascript
async function smartLogin(email, password, remember = false) {
  const agent = new AgentInteractor(schema);
  
  await agent.fillField('email', email);
  await agent.fillField('password', password);
  
  if (remember) {
    await agent.checkCheckbox('remember', true);
  }
  
  // Check if login button is enabled
  const canSubmit = await agent.isElementEnabled('loginBtn');
  
  if (canSubmit) {
    await agent.clickButton('loginBtn');
  } else {
    throw new Error('Login form validation failed');
  }
}
```

### Error Handling

```javascript
async function loginWithErrorHandling(email, password) {
  try {
    await loginUser(email, password);
    console.log('Login successful!');
  } catch (error) {
    if (error.message.includes('validation')) {
      console.log('Please check your input');
    } else if (error.message.includes('network')) {
      console.log('Network error, please try again');
    } else {
      console.log('Login failed:', error.message);
    }
  }
}
```

## Testing the Example

You can test this example by:

1. Starting the development server: `npm start`
2. Visiting the example at: `http://localhost:3000/examples/login`
3. Using the interactive demo to see the schema generation
4. Testing agent interactions through the API

## Next Steps

- [E-commerce Example](e-commerce.md)
- [Enterprise Integration](enterprise-integration.md)
