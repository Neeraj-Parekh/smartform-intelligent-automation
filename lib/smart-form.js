/**
 * SmartForm - Advanced Form Automation Library
 * Enterprise-grade form testing with intelligent selector strategies
 * 
 * @version 2.0.0
 * @author SmartForm Team
 * @license MIT
 */

export class SmartForm {
  constructor(page, options = {}) {
    this.page = page;
    this.config = {
      timeout: options.timeout || 10000,
      retries: options.retries || 3,
      debug: options.debug || false,
      waitForStable: options.waitForStable || true,
      customSelectors: options.customSelectors || {},
      smartWait: options.smartWait !== false,
      analytics: options.analytics !== false,
      ...options
    };
    
    // Performance tracking
    this.metrics = {
      operations: 0,
      successes: 0,
      failures: 0,
      avgTime: 0,
      selectorStats: new Map()
    };
    
    // Enhanced selector patterns with weights
    this.selectorStrategies = [
      { pattern: '[data-testid="{field}"]', weight: 10, type: 'data-testid' },
      { pattern: '[data-cy="{field}"]', weight: 9, type: 'cypress' },
      { pattern: '[data-test="{field}"]', weight: 8, type: 'data-test' },
      { pattern: '[name="{field}"]', weight: 7, type: 'name' },
      { pattern: '[id="{field}"]', weight: 6, type: 'id' },
      { pattern: 'input[type="{type}"][name*="{field}" i]', weight: 5, type: 'type-name' },
      { pattern: 'input[placeholder*="{field}" i]', weight: 4, type: 'placeholder' },
      { pattern: '[aria-label*="{field}" i]', weight: 3, type: 'aria-label' },
      { pattern: 'label:has-text("{field}") + input', weight: 2, type: 'label-adjacent' },
      { pattern: 'input[class*="{field}" i]', weight: 1, type: 'class-name' }
    ];
  }

  /**
   * Fill form fields with smart detection and advanced features
   * @param {Object} data - Key-value pairs of field names and values
   * @param {Object} options - Additional options for filling
   * @returns {Promise<Object>} Detailed results with analytics
   */
  async fill(data, options = {}) {
    const startTime = performance.now();
    const results = {
      success: true,
      fields: [],
      totalTime: 0,
      analytics: {
        strategiesUsed: new Set(),
        avgTimePerField: 0,
        errors: []
      }
    };

    this.log('🚀 Starting form fill operation', data);

    // Pre-fill preparation
    if (this.config.waitForStable) {
      await this._waitForPageStable();
    }

    // Fill fields with enhanced error handling
    for (const [field, value] of Object.entries(data)) {
      const fieldStartTime = performance.now();
      
      try {
        const fieldResult = await this.fillField(field, value, options);
        const fieldTime = performance.now() - fieldStartTime;
        
        results.fields.push({
          field,
          value,
          success: fieldResult.success,
          strategy: fieldResult.strategy,
          selector: fieldResult.selector,
          time: fieldTime,
          retries: fieldResult.retries || 0
        });

        if (fieldResult.success) {
          results.analytics.strategiesUsed.add(fieldResult.strategy);
          this.metrics.successes++;
        } else {
          results.success = false;
          results.analytics.errors.push({
            field,
            error: fieldResult.error || 'Field not found'
          });
          this.metrics.failures++;
        }

      } catch (error) {
        results.success = false;
        results.fields.push({
          field,
          value,
          success: false,
          error: error.message,
          time: performance.now() - fieldStartTime
        });
        results.analytics.errors.push({ field, error: error.message });
        this.metrics.failures++;
      }

      this.metrics.operations++;
    }

    results.totalTime = performance.now() - startTime;
    results.analytics.avgTimePerField = results.totalTime / Object.keys(data).length;
    
    this._updateMetrics(results);
    this.log('📊 Form fill completed', results);

    return results;
  }

  /**
   * Fill a single field with enhanced smart selector detection
   * @param {string} fieldName - Name of the field (email, password, etc.)
   * @param {string|boolean|number} value - Value to fill
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Result with strategy and selector used
   */
  async fillField(fieldName, value, options = {}) {
    const startTime = performance.now();
    let attempts = 0;
    const maxRetries = options.retries || this.config.retries;

    this.log(`🔍 Searching for field: ${fieldName}`, { value, options });

    while (attempts <= maxRetries) {
      attempts++;
      
      // Generate smart selectors based on field name and type
      const selectors = this._generateSmartSelectors(fieldName, value);
      
      for (const selectorInfo of selectors) {
        try {
          this.log(`   Trying strategy "${selectorInfo.type}": ${selectorInfo.selector}`);
          
          const element = await this.page.$(selectorInfo.selector, { timeout: this.config.timeout / selectors.length });
          
          if (element) {
            const isVisible = await element.isVisible();
            const isEnabled = await element.isEnabled();
            
            if (isVisible && isEnabled) {
              // Smart value handling based on element type
              const success = await this._smartFillElement(element, selectorInfo.selector, value);
              
              if (success) {
                // Update selector success statistics
                this._updateSelectorStats(selectorInfo.type, true);
                
                const result = {
                  success: true,
                  strategy: selectorInfo.type,
                  selector: selectorInfo.selector,
                  time: performance.now() - startTime,
                  retries: attempts - 1
                };
                
                this.log(`✅ SUCCESS: Found ${fieldName} using ${selectorInfo.type}`, result);
                return result;
              }
            } else {
              this.log(`   Element found but not interactive (visible: ${isVisible}, enabled: ${isEnabled})`);
            }
          }
        } catch (error) {
          this.log(`   ❌ Strategy "${selectorInfo.type}" failed: ${error.message}`);
          this._updateSelectorStats(selectorInfo.type, false);
        }
      }

      // Wait before retry
      if (attempts <= maxRetries) {
        this.log(`   ⏳ Retry ${attempts}/${maxRetries} for field: ${fieldName}`);
        await this.page.waitForTimeout(500 * attempts);
      }
    }

    const errorMsg = `Field "${fieldName}" not found after ${attempts} attempts`;
    this.log(`⚠️ FAILED: ${errorMsg}`);
    
    return {
      success: false,
      error: errorMsg,
      time: performance.now() - startTime,
      retries: attempts - 1
    };
  }

  /**
   * Submit the form with enhanced smart detection and validation
   * @param {Object} options - Submit options
   * @returns {Promise<Object>} Submit result with navigation handling
   */
  async submit(options = {}) {
    const startTime = performance.now();
    this.log('🚀 Attempting form submission', options);

    // Enhanced submit button detection strategies
    const submitStrategies = [
      { selector: 'button[type="submit"]', weight: 10, type: 'submit-button' },
      { selector: 'input[type="submit"]', weight: 9, type: 'submit-input' },
      { selector: '[data-testid*="submit" i]', weight: 8, type: 'data-testid' },
      { selector: 'button:has-text("Submit")', weight: 7, type: 'text-submit' },
      { selector: 'button:has-text("Login")', weight: 6, type: 'text-login' },
      { selector: 'button:has-text("Sign In")', weight: 5, type: 'text-signin' },
      { selector: 'button:has-text("Continue")', weight: 4, type: 'text-continue' },
      { selector: 'button:has-text("Next")', weight: 3, type: 'text-next' },
      { selector: 'form button:last-child', weight: 2, type: 'last-button' },
      { selector: 'button[class*="submit" i]', weight: 1, type: 'class-submit' }
    ];

    // Try each strategy with enhanced error handling
    for (const strategy of submitStrategies) {
      try {
        this.log(`   Trying submit strategy: ${strategy.type} - ${strategy.selector}`);
        
        const element = await this.page.$(strategy.selector, { timeout: 2000 });
        if (element) {
          const isVisible = await element.isVisible();
          const isEnabled = await element.isEnabled();
          
          if (isVisible && isEnabled) {
            // Prepare for navigation/response
            const navigationPromise = options.expectNavigation !== false 
              ? this.page.waitForLoadState('networkidle', { timeout: this.config.timeout })
              : Promise.resolve();

            // Click submit button
            await element.click();
            this.log(`✅ Submit button clicked using strategy: ${strategy.type}`);

            // Wait for response
            if (options.expectNavigation !== false) {
              await navigationPromise;
            }

            const result = {
              success: true,
              strategy: strategy.type,
              selector: strategy.selector,
              time: performance.now() - startTime,
              navigationOccurred: options.expectNavigation !== false
            };

            this.log('🎉 Form submission successful', result);
            return result;
          } else {
            this.log(`   Submit element found but not interactive (visible: ${isVisible}, enabled: ${isEnabled})`);
          }
        }
      } catch (error) {
        this.log(`   ❌ Submit strategy "${strategy.type}" failed: ${error.message}`);
      }
    }

    // Fallback: Try Enter key on the last focused element
    try {
      this.log('   Trying Enter key fallback...');
      await this.page.keyboard.press('Enter');
      await this.page.waitForTimeout(1000);
      
      return {
        success: true,
        strategy: 'keyboard-enter',
        selector: 'N/A',
        time: performance.now() - startTime,
        navigationOccurred: false
      };
    } catch (error) {
      this.log(`   ❌ Enter key fallback failed: ${error.message}`);
    }

    const errorMsg = 'No submit button found with any strategy';
    this.log(`⚠️ FAILED: ${errorMsg}`);
    
    return {
      success: false,
      error: errorMsg,
      time: performance.now() - startTime
    };
  }

  /**
   * Enhanced field type detection with semantic analysis
   * @param {string} fieldName - Field identifier
   * @returns {string} Detected input type
   */
  getInputType(fieldName) {
    const fieldLower = fieldName.toLowerCase();
    
    // Enhanced semantic mapping
    const semanticTypes = {
      // Contact information
      email: ['email', 'e-mail', 'mail', 'user', 'username', 'login'],
      tel: ['phone', 'tel', 'mobile', 'cell', 'number'],
      url: ['website', 'url', 'link', 'homepage'],
      
      // Personal information
      text: ['name', 'first', 'last', 'title', 'company', 'organization'],
      date: ['date', 'birth', 'dob', 'birthday'],
      
      // Security
      password: ['password', 'pass', 'pwd', 'secret', 'confirm'],
      
      // Numeric
      number: ['age', 'quantity', 'amount', 'count', 'num'],
      
      // Search
      search: ['search', 'query', 'find', 'filter']
    };

    // Find matching semantic type
    for (const [type, keywords] of Object.entries(semanticTypes)) {
      if (keywords.some(keyword => fieldLower.includes(keyword))) {
        return type;
      }
    }

    return 'text'; // Default fallback
  }

  /**
   * Wait for form submission with advanced response handling
   * @param {Object} options - Wait options
   * @returns {Promise<Object>} Submission result
   */
  async waitForSubmission(options = {}) {
    const timeout = options.timeout || this.config.timeout;
    const expectedOutcome = options.expect || 'navigation'; // 'navigation', 'error', 'success'
    
    this.log('⏳ Waiting for form submission response', { expectedOutcome, timeout });

    try {
      const startTime = performance.now();
      
      // Wait for different types of responses
      switch (expectedOutcome) {
        case 'navigation':
          await this.page.waitForLoadState('networkidle', { timeout });
          break;
          
        case 'error':
          await this.page.waitForSelector('.error, .alert-danger, [role="alert"]', { timeout });
          break;
          
        case 'success':
          await this.page.waitForSelector('.success, .alert-success, .confirmation', { timeout });
          break;
          
        default:
          // Smart wait - detect what actually happened
          await Promise.race([
            this.page.waitForLoadState('networkidle'),
            this.page.waitForSelector('.error, .success, .alert'),
            this.page.waitForTimeout(timeout)
          ]);
      }

      const result = {
        success: true,
        time: performance.now() - startTime,
        currentUrl: this.page.url(),
        expectedOutcome
      };

      this.log('✅ Form submission response detected', result);
      return result;

    } catch (error) {
      this.log(`⚠️ Submission wait failed: ${error.message}`);
      return {
        success: false,
        error: error.message,
        currentUrl: this.page.url()
      };
    }
  }

  /**
   * Validate form before submission
   * @param {Array<string>} requiredFields - Fields that must be filled
   * @returns {Promise<Object>} Validation result
   */
  async validateForm(requiredFields = []) {
    this.log('🔍 Validating form before submission', { requiredFields });
    
    const validation = {
      valid: true,
      errors: [],
      warnings: [],
      fieldStates: {}
    };

    // Check required fields
    for (const fieldName of requiredFields) {
      const selectors = this._generateSmartSelectors(fieldName);
      let fieldFound = false;
      let fieldValue = '';

      for (const selectorInfo of selectors) {
        try {
          const element = await this.page.$(selectorInfo.selector);
          if (element) {
            fieldFound = true;
            fieldValue = await element.inputValue().catch(() => '');
            break;
          }
        } catch (error) {
          // Continue checking
        }
      }

      validation.fieldStates[fieldName] = {
        found: fieldFound,
        filled: fieldValue.length > 0,
        value: fieldValue
      };

      if (!fieldFound) {
        validation.valid = false;
        validation.errors.push(`Required field "${fieldName}" not found`);
      } else if (!fieldValue) {
        validation.valid = false;
        validation.errors.push(`Required field "${fieldName}" is empty`);
      }
    }

    // Check for browser validation errors
    try {
      const invalidElements = await this.page.$$(':invalid');
      if (invalidElements.length > 0) {
        validation.valid = false;
        validation.errors.push(`${invalidElements.length} fields have browser validation errors`);
      }
    } catch (error) {
      validation.warnings.push('Could not check browser validation state');
    }

    this.log(validation.valid ? '✅ Form validation passed' : '❌ Form validation failed', validation);
    return validation;
  }

  /**
   * Get comprehensive form analytics and performance metrics
   * @returns {Object} Analytics data
   */
  getAnalytics() {
    const analytics = {
      performance: {
        totalOperations: this.metrics.operations,
        successRate: this.metrics.operations > 0 ? (this.metrics.successes / this.metrics.operations * 100).toFixed(2) + '%' : '0%',
        averageTime: this.metrics.avgTime.toFixed(2) + 'ms',
        totalSuccesses: this.metrics.successes,
        totalFailures: this.metrics.failures
      },
      selectorEffectiveness: {},
      recommendations: []
    };

    // Analyze selector strategy effectiveness
    for (const [strategy, stats] of this.metrics.selectorStats.entries()) {
      const successRate = stats.attempts > 0 ? (stats.successes / stats.attempts * 100).toFixed(2) : '0';
      analytics.selectorEffectiveness[strategy] = {
        attempts: stats.attempts,
        successes: stats.successes,
        successRate: successRate + '%',
        avgTime: stats.totalTime > 0 ? (stats.totalTime / stats.attempts).toFixed(2) + 'ms' : '0ms'
      };
    }

    // Generate recommendations
    if (this.metrics.operations > 5) {
      const successRate = this.metrics.successes / this.metrics.operations;
      
      if (successRate < 0.8) {
        analytics.recommendations.push('Consider adding data-testid attributes to improve selector reliability');
      }
      
      if (this.metrics.avgTime > 1000) {
        analytics.recommendations.push('Form operations are slow - consider optimizing selectors or page performance');
      }
    }

    return analytics;
  }

  // --- PRIVATE HELPER METHODS ---

  /**
   * Generate smart selectors based on field name and context
   * @private
   */
  _generateSmartSelectors(fieldName, value = null) {
    const selectors = [];
    const fieldType = this.getInputType(fieldName);

    // Add custom selectors if configured
    if (this.config.customSelectors[fieldName]) {
      selectors.push({
        selector: this.config.customSelectors[fieldName],
        weight: 15,
        type: 'custom'
      });
    }

    // Generate selectors from strategies
    for (const strategy of this.selectorStrategies) {
      let selector = strategy.pattern
        .replace('{field}', fieldName)
        .replace('{type}', fieldType);

      // Special handling for different patterns
      if (strategy.type === 'type-name' && fieldType === 'text') {
        continue; // Skip generic text inputs for this strategy
      }

      selectors.push({
        selector,
        weight: strategy.weight,
        type: strategy.type
      });
    }

    // Sort by weight (highest first)
    return selectors.sort((a, b) => b.weight - a.weight);
  }

  /**
   * Smart element filling based on element type
   * @private
   */
  async _smartFillElement(element, selector, value) {
    try {
      const tagName = await element.evaluate(el => el.tagName.toLowerCase());
      const inputType = await element.evaluate(el => el.type || '').catch(() => '');

      // Handle different element types intelligently
      switch (tagName) {
        case 'select':
          await this.page.selectOption(selector, value.toString());
          break;
          
        case 'input':
          switch (inputType) {
            case 'checkbox':
            case 'radio':
              if (value) await element.check();
              else await element.uncheck();
              break;
              
            case 'file':
              if (typeof value === 'string') {
                await element.setInputFiles(value);
              }
              break;
              
            default:
              await element.fill(value.toString());
          }
          break;
          
        case 'textarea':
          await element.fill(value.toString());
          break;
          
        default:
          // Try generic fill for other elements
          await element.fill(value.toString());
      }

      // Verify the value was set correctly
      const currentValue = await element.inputValue().catch(() => '');
      return currentValue === value.toString() || tagName === 'select';

    } catch (error) {
      this.log(`   Element filling failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Wait for page to be stable before operations
   * @private
   */
  async _waitForPageStable() {
    try {
      await this.page.waitForLoadState('domcontentloaded');
      await this.page.waitForFunction(() => {
        return document.readyState === 'complete';
      });
      await this.page.waitForTimeout(100); // Small buffer
    } catch (error) {
      this.log('Warning: Page stability wait failed, continuing anyway');
    }
  }

  /**
   * Update selector statistics
   * @private
   */
  _updateSelectorStats(strategy, success) {
    if (!this.metrics.selectorStats.has(strategy)) {
      this.metrics.selectorStats.set(strategy, {
        attempts: 0,
        successes: 0,
        totalTime: 0
      });
    }

    const stats = this.metrics.selectorStats.get(strategy);
    stats.attempts++;
    if (success) stats.successes++;
  }

  /**
   * Update overall metrics
   * @private
   */
  _updateMetrics(results) {
    this.metrics.avgTime = (this.metrics.avgTime * (this.metrics.operations - results.fields.length) + results.totalTime) / this.metrics.operations;
  }

  /**
   * Enhanced logging with debug levels
   * @private
   */
  log(message, data = null) {
    if (this.config.debug) {
      const timestamp = new Date().toISOString().substr(11, 12);
      console.log(`[${timestamp}] SmartForm: ${message}`);
      if (data && this.config.debug === 'verbose') {
        console.log('  Data:', data);
      }
    }
  }
}

export default SmartForm;
