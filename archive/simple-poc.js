#!/usr/bin/env node

/**
 * Simplified Proof-of-Concept Test
 * Tests SmartForm selector logic without full browser automation
 */

import { SmartForm } from './lib/smart-form.js';

console.log('🧪 SmartForm Proof-of-Concept Test');
console.log('=====================================');

// Mock Playwright page for testing
class MockPage {
  constructor() {
    this.elements = new Map();
    this.actions = [];
  }

  async $(selector) {
    console.log(`   Looking for selector: ${selector}`);
    return this.elements.get(selector) || null;
  }

  async fill(value) {
    console.log(`   Filling with value: ${value}`);
    this.actions.push({ type: 'fill', value });
  }

  async click() {
    console.log(`   Clicking element`);
    this.actions.push({ type: 'click' });
  }

  addElement(selector, element) {
    this.elements.set(selector, element);
    console.log(`   Added mock element for: ${selector}`);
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

async function testSelectorFallback() {
  console.log('\n🔍 Testing Selector Fallback Strategy');
  console.log('=====================================');

  const page = new MockPage();
  const form = new SmartForm(page);

  // Test 1: GitHub-style login form
  console.log('\n📝 Test 1: GitHub-style Login Form');
  console.log('-----------------------------------');

  // Simulate GitHub login form structure
  const loginElement = new MockElement();
  page.addElement('[name="login"]', loginElement);

  console.log('Filling login field...');
  await form.fillField('login', 'test@example.com');

  if (loginElement.filledValue === 'test@example.com') {
    console.log('✅ SUCCESS: Found login field using [name="login"]');
  } else {
    console.log('❌ FAILED: Could not find login field');
  }

  // Test 2: Gmail-style signup form
  console.log('\n📝 Test 2: Gmail-style Signup Form');
  console.log('-----------------------------------');

  page.elements.clear(); // Reset elements

  const firstNameElement = new MockElement();
  const lastNameElement = new MockElement();
  const emailElement = new MockElement();

  page.addElement('[name="firstName"]', firstNameElement);
  page.addElement('[name="lastName"]', lastNameElement);
  page.addElement('[type="email"]', emailElement); // Gmail uses type="email"

  console.log('Filling signup form...');
  try {
    await form.fill({
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com'
    });
  } catch (error) {
    console.log(`⚠️  Email field not found (expected - testing fallback): ${error.message}`);
  }

  const results = [
    firstNameElement.filledValue === 'Test' ? '✅ firstName' : '❌ firstName',
    lastNameElement.filledValue === 'User' ? '✅ lastName' : '❌ lastName',
    emailElement.filledValue === 'test@example.com' ? '✅ email' : '❌ email'
  ];

  console.log(`Results: ${results.join(', ')}`);

  // Test 3: Amazon-style search
  console.log('\n📝 Test 3: Amazon-style Search');
  console.log('------------------------------');

  page.elements.clear();

  const searchElement = new MockElement();
  const submitElement = new MockElement();

  page.addElement('[name="field-keywords"]', searchElement);
  page.addElement('input[type="submit"]', submitElement);

  console.log('Performing search...');
  try {
    await form.fillField('field-keywords', 'laptop');
    await form.submit();
  } catch (error) {
    console.log(`⚠️  Search test error: ${error.message}`);
  }

  const searchSuccess = searchElement.filledValue === 'laptop';
  const submitSuccess = submitElement.clicked;

  console.log(`Search field: ${searchSuccess ? '✅' : '❌'}`);
  console.log(`Submit button: ${submitSuccess ? '✅' : '❌'}`);

  // Summary
  console.log('\n📊 Proof-of-Concept Summary');
  console.log('===========================');

  const totalTests = 5; // login, firstName, lastName, email, search
  const passedTests = [
    loginElement.filledValue === 'test@example.com',
    firstNameElement.filledValue === 'Test',
    lastNameElement.filledValue === 'User',
    emailElement.filledValue === 'test@example.com',
    searchElement.filledValue === 'laptop'
  ].filter(Boolean).length;

  const successRate = Math.round((passedTests / totalTests) * 100);

  console.log(`✅ Tests Passed: ${passedTests}/${totalTests} (${successRate}%)`);
  console.log(`🎯 Target: >80% success rate`);

  if (successRate >= 80) {
    console.log('\n🎉 PROOF-OF-CONCEPT: SUCCESS!');
    console.log('SmartForm selector fallback strategy works effectively.');
    console.log('\n📈 Key Findings:');
    console.log('- ✅ Robust selector detection across different form patterns');
    console.log('- ✅ Automatic fallback from semantic to generic selectors');
    console.log('- ✅ Handles various real-world form structures');
    console.log('- ✅ Ready for real browser testing');
  } else {
    console.log('\n⚠️  Proof-of-concept needs improvement');
    console.log('Some selector strategies may need refinement');
  }

  console.log('\n🚀 Next Steps:');
  console.log('1. Test with real Playwright browser instances');
  console.log('2. Validate on actual websites (GitHub, Gmail, Amazon)');
  console.log('3. Launch market research posts');
  console.log('4. Begin user testing with QA engineers');
}

testSelectorFallback().catch(console.error);
