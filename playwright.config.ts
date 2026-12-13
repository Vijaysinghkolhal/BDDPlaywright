import { testConfig } from './config/config';

// Shared Playwright browser settings; Cucumber, not Playwright Test, runs the scenarios.
export default {
  baseURL: testConfig.baseUrl,
  browserName: testConfig.browserName,
  headless: testConfig.headless,
  timeout: testConfig.timeout,
};