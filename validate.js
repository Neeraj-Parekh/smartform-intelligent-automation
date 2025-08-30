/**
 * Simple Validation Test
 * Tests SmartForm core functionality without external websites
 */

import { SmartForm } from './lib/smart-form.js';

// Mock Playwright page for testing
class MockPage {
  constructor() {
    this.elements = new Map();
    this.actions = [];
  }

  async $(selector) {
    return this.elements.get(selector) || null;
  }

  async fill(value) {
    this.actions.push({ type: 'fill', value });
  }

  async click() {
    this.actions.push({ type: 'click' });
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

async function validateCoreFunctionality() {
  console.log('🧪 Validating SmartForm Core Functionality\n');

  const page = new MockPage();
  const form = new SmartForm(page);

  let testsPassed = 0;
  let totalTests = 0;

  // Test 1: Basic field filling with name attribute
  console.log('Test 1: Field filling with name attribute');
  totalTests++;
  const emailElement = new MockElement();
  page.addElement('[name="email"]', emailElement);

  await form.fillField('email', 'test@example.com');

  if (emailElement.filledValue === 'test@example.com') {
    console.log('✅ PASSED: Email field filled correctly');
    testsPassed++;
  } else {
    console.log('❌ FAILED: Email field not filled');
  }

  // Test 2: Field filling with id attribute
  console.log('\nTest 2: Field filling with id attribute');
  totalTests++;
  const passwordElement = new MockElement();
  page.addElement('[id="password"]', passwordElement);

  await form.fillField('password', 'secret123');

  if (passwordElement.filledValue === 'secret123') {
    console.log('✅ PASSED: Password field found by ID');
    testsPassed++;
  } else {
    console.log('❌ FAILED: Password field not found');
  }

  // Test 3: Form submission
  console.log('\nTest 3: Form submission');
  totalTests++;
  const submitElement = new MockElement();
  page.addElement('button[type="submit"]', submitElement);

  await form.submit();

  if (submitElement.clicked) {
    console.log('✅ PASSED: Submit button clicked');
    testsPassed++;
  } else {
    console.log('❌ FAILED: Submit button not clicked');
  }

  // Test 4: Input type detection
  console.log('\nTest 4: Input type detection');
  totalTests++;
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

  if (correctTypes === Object.keys(typeMap).length) {
    console.log('✅ PASSED: All input types detected correctly');
    testsPassed++;
  } else {
    console.log(`❌ FAILED: ${correctTypes}/${Object.keys(typeMap).length} types correct`);
  }

  // Test 5: Multiple selector fallback
  console.log('\nTest 5: Multiple selector fallback');
  totalTests++;
  const usernameElement = new MockElement();
  page.addElement('[data-testid="username"]', usernameElement);

  await form.fillField('username', 'testuser');

  if (usernameElement.filledValue === 'testuser') {
    console.log('✅ PASSED: Found field by data-testid (preferred selector)');
    testsPassed++;
  } else {
    console.log('❌ FAILED: Preferred selector not working');
  }

  // Summary
  console.log('\n📊 Test Results:');
  console.log(`✅ Passed: ${testsPassed}/${totalTests} (${Math.round(testsPassed/totalTests * 100)}%)`);

  if (testsPassed === totalTests) {
    console.log('\n🎉 All core functionality tests PASSED!');
    console.log('SmartForm is ready for real-world testing.');
  } else {
    console.log('\n⚠️  Some tests failed. Review implementation.');
  }

  return testsPassed === totalTests;
}

// Run validation
if (import.meta.url === `file://${process.argv[1]}`) {
  validateCoreFunctionality().catch(console.error);
}

export { validateCoreFunctionality };
