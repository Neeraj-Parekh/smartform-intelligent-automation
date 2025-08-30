/**
 * Simple Form Automation Demo
 * Shows the core value: robust form filling that doesn't break
 */

import { chromium } from 'playwright';
import { SmartForm } from '../lib/smart-form.js';

async function demo() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    // Example 1: Login form
    console.log('Testing login form...');
    await page.goto('https://example.com/login'); // Replace with real test site

    const form = new SmartForm(page);
    await form.fill({
      email: 'test@example.com',
      password: 'password123'
    });
    await form.submit();
    await form.waitForSubmission();

    console.log('✅ Login form filled successfully');

    // Example 2: Contact form
    console.log('Testing contact form...');
    await page.goto('https://example.com/contact');

    await form.fill({
      name: 'John Doe',
      email: 'john@example.com',
      message: 'Test message'
    });
    await form.submit();

    console.log('✅ Contact form filled successfully');

  } catch (error) {
    console.error('❌ Demo failed:', error.message);
  } finally {
    await browser.close();
  }
}

// Run demo if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  demo().catch(console.error);
}

export { demo };
