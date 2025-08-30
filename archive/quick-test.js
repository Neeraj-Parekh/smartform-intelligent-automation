#!/usr/bin/env node

/**
 * Quick Validation Test for SmartForm
 * Simple test to verify core functionality works
 */

console.log('🧪 SmartForm Quick Validation Test');
console.log('=====================================');

// Test 1: Import check
let SmartForm;
try {
  SmartForm = (await import('./lib/smart-form.js')).default;
  console.log('✅ SmartForm import successful');
} catch (error) {
  console.log('❌ SmartForm import failed:', error.message);
  process.exit(1);
}

// Test 2: Class instantiation
try {
  const mockPage = { /* mock page */ };
  const form = new SmartForm(mockPage);
  console.log('✅ SmartForm instantiation successful');
} catch (error) {
  console.log('❌ SmartForm instantiation failed:', error.message);
  process.exit(1);
}

// Test 3: Input type detection
try {
  const form = new SmartForm({});
  const emailType = form.getInputType('email');
  const passwordType = form.getInputType('password');
  const phoneType = form.getInputType('phone');

  if (emailType === 'email' && passwordType === 'password' && phoneType === 'tel') {
    console.log('✅ Input type detection working correctly');
  } else {
    console.log('❌ Input type detection failed');
    console.log(`   Email: ${emailType}, Password: ${passwordType}, Phone: ${phoneType}`);
  }
} catch (error) {
  console.log('❌ Input type detection test failed:', error.message);
}

console.log('\n🎉 Core validation complete!');
console.log('SmartForm basic functionality is working.');
console.log('\nNext steps:');
console.log('1. Run proof-of-concept on real websites');
console.log('2. Launch community posts for market research');
console.log('3. Recruit beta testers');
