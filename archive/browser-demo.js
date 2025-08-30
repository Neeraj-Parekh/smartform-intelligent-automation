import { chromium } from 'playwright';
import { SmartForm } from './lib/smart-form.js';

async function runBrowserDemo() {
    console.log('🚀 SmartForm Browser Demo');
    console.log('========================');
    
    // Launch browser
    const browser = await chromium.launch({ 
        headless: false,  // Show browser window
        slowMo: 1000      // Slow down for demo visibility
    });
    
    const context = await browser.newContext();
    const page = await context.newPage();
    
    // Initialize SmartForm
    const smartForm = new SmartForm(page);
    
    try {
        console.log('\n📝 Demo 1: GitHub Login Form');
        console.log('-----------------------------');
        
        // Navigate to GitHub
        await page.goto('https://github.com/login');
        await page.waitForLoadState('networkidle');
        
        console.log('✅ Navigated to GitHub login page');
        
        // Try to fill login form using SmartForm
        console.log('🔍 Attempting to fill username field...');
        const usernameResult = await smartForm.fillField('login', 'demo-user-123');
        console.log(`Username fill result: ${usernameResult ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        console.log('🔍 Attempting to fill password field...');
        const passwordResult = await smartForm.fillField('password', 'demo-password-123');
        console.log(`Password fill result: ${passwordResult ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        // Don't actually submit - just demonstrate
        console.log('ℹ️  Demo mode - not submitting form');
        
        // Wait to see results
        await page.waitForTimeout(3000);
        
        console.log('\n📝 Demo 2: Google Search');
        console.log('-------------------------');
        
        // Navigate to Google
        await page.goto('https://www.google.com');
        await page.waitForLoadState('networkidle');
        
        console.log('✅ Navigated to Google');
        
        // Try to fill search box
        console.log('🔍 Attempting to fill search field...');
        const searchResult = await smartForm.fillField('q', 'SmartForm automation testing');
        console.log(`Search fill result: ${searchResult ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        // Wait to see results
        await page.waitForTimeout(3000);
        
        console.log('\n📝 Demo 3: Form Detection Test');
        console.log('-------------------------------');
        
        // Create a test HTML page
        await page.setContent(`
            <!DOCTYPE html>
            <html>
            <head><title>SmartForm Test Page</title></head>
            <body>
                <h1>SmartForm Selector Fallback Demo</h1>
                
                <form id="test-form">
                    <h2>Contact Form</h2>
                    
                    <!-- Test different selector strategies -->
                    <div>
                        <label>Name (data-testid):</label>
                        <input data-testid="user-name" type="text" />
                    </div>
                    
                    <div>
                        <label>Email (name attribute):</label>
                        <input name="email" type="email" />
                    </div>
                    
                    <div>
                        <label>Phone (id attribute):</label>
                        <input id="phone-number" type="tel" />
                    </div>
                    
                    <div>
                        <label>Message (placeholder fallback):</label>
                        <textarea placeholder="Enter your message here"></textarea>
                    </div>
                    
                    <div>
                        <label>Country (aria-label fallback):</label>
                        <select aria-label="Select your country">
                            <option>USA</option>
                            <option>Canada</option>
                            <option>UK</option>
                        </select>
                    </div>
                    
                    <button type="submit">Submit Form</button>
                </form>
                
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    form { max-width: 500px; }
                    div { margin: 15px 0; }
                    label { display: block; margin-bottom: 5px; font-weight: bold; }
                    input, textarea, select { width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; }
                    button { background: #007cba; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; }
                    button:hover { background: #005a87; }
                </style>
            </body>
            </html>
        `);
        
        console.log('✅ Created test form page');
        
        // Test all selector fallback strategies
        console.log('\n🔍 Testing 6-tier selector fallback strategy:');
        
        // 1. data-testid selector
        console.log('1. Testing [data-testid] selector...');
        const nameResult = await smartForm.fillField('user-name', 'John Doe');
        console.log(`   Name field: ${nameResult ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        // 2. name attribute selector  
        console.log('2. Testing [name] selector...');
        const emailResult = await smartForm.fillField('email', 'john@example.com');
        console.log(`   Email field: ${emailResult ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        // 3. id attribute selector
        console.log('3. Testing [id] selector...');
        const phoneResult = await smartForm.fillField('phone-number', '+1-555-123-4567');
        console.log(`   Phone field: ${phoneResult ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        // 4. placeholder fallback
        console.log('4. Testing [placeholder*] selector...');
        const messageResult = await smartForm.fillField('message', 'This is a test message from SmartForm!');
        console.log(`   Message field: ${messageResult ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        // 5. aria-label fallback
        console.log('5. Testing [aria-label*] selector...');
        const countryResult = await smartForm.fillField('country', 'Canada');
        console.log(`   Country field: ${countryResult ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        // Calculate success rate
        const results = [nameResult, emailResult, phoneResult, messageResult, countryResult];
        const successCount = results.filter(r => r).length;
        const successRate = Math.round((successCount / results.length) * 100);
        
        console.log('\n📊 Demo Results Summary:');
        console.log('========================');
        console.log(`✅ Fields filled successfully: ${successCount}/${results.length}`);
        console.log(`📈 Success rate: ${successRate}%`);
        console.log(`🎯 Target rate: >80% - ${successRate >= 80 ? 'ACHIEVED ✅' : 'MISSED ❌'}`);
        
        // Wait to see final results
        console.log('\n⏳ Keeping browser open for 10 seconds to view results...');
        await page.waitForTimeout(10000);
        
    } catch (error) {
        console.error('❌ Demo error:', error.message);
    } finally {
        await browser.close();
        console.log('\n🏁 Browser demo complete!');
    }
}

// Run the demo
runBrowserDemo().catch(console.error);
