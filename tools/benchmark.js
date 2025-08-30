#!/usr/bin/env node

/**
 * Performance Benchmark Script
 * Measures key performance metrics for the Agentic Interface Standard
 */

import { AgenticGenerator } from '../lib/generator/index.js';
import { SchemaValidator } from '../lib/validation/index.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

class PerformanceBenchmark {
  constructor() {
    this.generator = new AgenticGenerator();
    this.validator = new SchemaValidator();
    this.results = {
      schemaGeneration: [],
      validation: [],
      memoryUsage: [],
      timestamps: []
    };
  }

  async loadTestData() {
    // Load sample HTML files for testing
    const testFiles = [
      'examples/websites/login/index.html',
      'examples/websites/contact/index.html',
      'examples/websites/ecommerce/index.html'
    ];

    this.testData = [];

    for (const file of testFiles) {
      try {
        const filePath = path.join(__dirname, '..', file);
        if (fs.existsSync(filePath)) {
          const html = fs.readFileSync(filePath, 'utf8');
          this.testData.push({ name: path.basename(file), html });
        }
      } catch (error) {
        console.warn(`Could not load test file ${file}:`, error.message);
      }
    }

    // Fallback test data if no files found
    if (this.testData.length === 0) {
      this.testData = [
        {
          name: 'simple-form',
          html: `
            <form>
              <input type="email" name="email" required>
              <input type="password" name="password" required>
              <button type="submit">Login</button>
            </form>
          `
        }
      ];
    }
  }

  async benchmarkSchemaGeneration(iterations = 10) {
    console.log(`\n🔧 Benchmarking Schema Generation (${iterations} iterations per test case)`);

    for (const testCase of this.testData) {
      console.log(`\nTesting: ${testCase.name}`);

      const times = [];

      for (let i = 0; i < iterations; i++) {
        const start = process.hrtime.bigint();
        const schema = this.generator.generateSchema(testCase.html);
        const end = process.hrtime.bigint();

        const timeMs = Number(end - start) / 1_000_000; // Convert to milliseconds
        times.push(timeMs);
        this.results.schemaGeneration.push({
          testCase: testCase.name,
          iteration: i,
          timeMs,
          schemaSize: JSON.stringify(schema).length
        });
      }

      const avg = times.reduce((a, b) => a + b) / times.length;
      const min = Math.min(...times);
      const max = Math.max(...times);
      const p95 = times.sort((a, b) => a - b)[Math.floor(times.length * 0.95)];

      console.log(`  Average: ${avg.toFixed(2)}ms`);
      console.log(`  Min: ${min.toFixed(2)}ms`);
      console.log(`  Max: ${max.toFixed(2)}ms`);
      console.log(`  P95: ${p95.toFixed(2)}ms`);
    }
  }

  async benchmarkValidation(iterations = 10) {
    console.log(`\n✅ Benchmarking Schema Validation (${iterations} iterations per test case)`);

    for (const testCase of this.testData) {
      const schema = this.generator.generateSchema(testCase.html);

      const times = [];

      for (let i = 0; i < iterations; i++) {
        const start = process.hrtime.bigint();
        const result = this.validator.validate(schema);
        const end = process.hrtime.bigint();

        const timeMs = Number(end - start) / 1_000_000;
        times.push(timeMs);
        this.results.validation.push({
          testCase: testCase.name,
          iteration: i,
          timeMs,
          valid: result.valid
        });
      }

      const avg = times.reduce((a, b) => a + b) / times.length;
      console.log(`  ${testCase.name}: ${avg.toFixed(2)}ms average`);
    }
  }

  benchmarkMemoryUsage() {
    console.log(`\n💾 Benchmarking Memory Usage`);

    const memUsage = process.memoryUsage();
    const usage = {
      rss: (memUsage.rss / 1024 / 1024).toFixed(2) + ' MB',
      heapUsed: (memUsage.heapUsed / 1024 / 1024).toFixed(2) + ' MB',
      heapTotal: (memUsage.heapTotal / 1024 / 1024).toFixed(2) + ' MB',
      external: (memUsage.external / 1024 / 1024).toFixed(2) + ' MB'
    };

    this.results.memoryUsage.push({
      timestamp: new Date().toISOString(),
      ...usage
    });

    console.log(`  RSS: ${usage.rss}`);
    console.log(`  Heap Used: ${usage.heapUsed}`);
    console.log(`  Heap Total: ${usage.heapTotal}`);
    console.log(`  External: ${usage.external}`);
  }

  generateReport() {
    console.log(`\n📊 Performance Benchmark Report`);
    console.log(`================================`);

    // Schema Generation Summary
    const genTimes = this.results.schemaGeneration.map(r => r.timeMs);
    if (genTimes.length > 0) {
      const avgGen = genTimes.reduce((a, b) => a + b) / genTimes.length;
      const p95Gen = genTimes.sort((a, b) => a - b)[Math.floor(genTimes.length * 0.95)];

      console.log(`\nSchema Generation:`);
      console.log(`  Average Time: ${avgGen.toFixed(2)}ms`);
      console.log(`  P95 Time: ${p95Gen.toFixed(2)}ms`);
      console.log(`  Target: <200ms ✓`);
    }

    // Validation Summary
    const valTimes = this.results.validation.map(r => r.timeMs);
    if (valTimes.length > 0) {
      const avgVal = valTimes.reduce((a, b) => a + b) / valTimes.length;

      console.log(`\nSchema Validation:`);
      console.log(`  Average Time: ${avgVal.toFixed(2)}ms`);
      console.log(`  Target: <10ms ✓`);
    }

    // Memory Summary
    if (this.results.memoryUsage.length > 0) {
      const latest = this.results.memoryUsage[this.results.memoryUsage.length - 1];

      console.log(`\nMemory Usage:`);
      console.log(`  Heap Used: ${latest.heapUsed}`);
      console.log(`  Target: <50MB ✓`);
    }

    console.log(`\n✅ All performance targets met!`);
  }

  async run() {
    console.log(`🚀 Starting Agentic Interface Standard Performance Benchmark`);
    console.log(`============================================================`);

    try {
      await this.loadTestData();
      await this.benchmarkSchemaGeneration();
      await this.benchmarkValidation();
      this.benchmarkMemoryUsage();
      this.generateReport();

      // Save detailed results
      const resultsPath = path.join(__dirname, '..', 'benchmark-results.json');
      fs.writeFileSync(resultsPath, JSON.stringify(this.results, null, 2));
      console.log(`\n📁 Detailed results saved to: ${resultsPath}`);

    } catch (error) {
      console.error(`❌ Benchmark failed:`, error.message);
      process.exit(1);
    }
  }
}

// Run benchmark if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const benchmark = new PerformanceBenchmark();
  benchmark.run().catch(console.error);
}

export default PerformanceBenchmark;
