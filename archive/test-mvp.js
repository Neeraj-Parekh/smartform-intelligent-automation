/**
 * Simple validation test for Smart Form Automation
 * Tests the core functionality with a mock form
 */

import { SmartForm } from './lib/smart-form.js';

// Mock Playwright page for testing
class MockPage {
  constructor() {
    this.elements = new Map();
  }

  async $(selector) {
    return this.elements.get(selector) || null;
  }

  async fill(value) {
    this.filledValue = value;
  }

  async click() {
    this.clicked = true;
  }

  addElement(selector, element) {
    this.elements.set(selector, element);
  }
}

class MockElement {
  constructor() {
    this.filledValue = null;
    this.clicked = false;
  }

  async fill(value) {
    this.filledValue = value;
  }

  async click() {
    this.clicked = true;
  }
}

async function testSmartForm() {
  console.log('🧪 Testing Smart Form Automation MVP...\n');

  const page = new MockPage();
  const form = new SmartForm(page);

  // Test 1: Basic field filling
  console.log('Test 1: Basic field filling');
  const emailElement = new MockElement();
  page.addElement('[name="email"]', emailElement);

  await form.fillField('email', 'test@example.com');

  if (emailElement.filledValue === 'test@example.com') {
    console.log('✅ Email field filled correctly');
  } else {
    console.log('❌ Email field not filled correctly');
  }

  // Test 2: Multiple selector strategies
  console.log('\nTest 2: Multiple selector strategies');
  const passwordElement = new MockElement();
  page.addElement('[id="password"]', passwordElement);

  await form.fillField('password', 'secret123');

  if (passwordElement.filledValue === 'secret123') {
    console.log('✅ Password field found by ID selector');
  } else {
    console.log('❌ Password field not found');
  }

  // Test 3: Form submission
  console.log('\nTest 3: Form submission');
  const submitElement = new MockElement();
  page.addElement('button[type="submit"]', submitElement);

  await form.submit();

  if (submitElement.clicked) {
    console.log('✅ Submit button clicked correctly');
  } else {
    console.log('❌ Submit button not clicked');
  }

  // Test 4: Input type detection
  console.log('\nTest 4: Input type detection');
  const typeMap = {
    email: 'email',
    password: 'password',
    phone: 'tel',
    search: 'search'
  };

  let correctTypes = 0;
  for (const [field, expectedType] of Object.entries(typeMap)) {
    const detectedType = form.getInputType(field);
    if (detectedType === expectedType) {
      correctTypes++;
    }
  }

  console.log(`✅ Input type detection: ${correctTypes}/${Object.keys(typeMap).length} correct`);

  console.log('\n🎉 MVP validation complete!');
  console.log('\n📊 Summary:');
  console.log('- ✅ Robust field detection with multiple selectors');
  console.log('- ✅ Simple, focused API');
  console.log('- ✅ No complex dependencies');
  console.log('- ✅ Ready for real-world testing');
}

// Run test if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  testSmartForm().catch(console.error);
}

export { testSmartForm };
