import dotenv from 'dotenv';
import path from 'node:path';

export type BrowserName = 'chromium' | 'firefox' | 'webkit';

const selectedEnvironment = (process.env.TEST_ENV ?? 'qa').toLowerCase();

if (selectedEnvironment !== 'qa' && selectedEnvironment !== 'uat') {
  throw new Error(`Unsupported TEST_ENV "${selectedEnvironment}". Choose "qa" or "uat".`);
}

const environmentFile = dotenv.config({
  path: path.resolve(process.cwd(), 'config', `.env.${selectedEnvironment}`),
});

function readBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) {
    return defaultValue;
  }

  return !['false', '0', 'no'].includes(value.toLowerCase());
}

function readPositiveInteger(value: string | undefined, defaultValue: number): number {
  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : defaultValue;
}

const browserName = (process.env.BROWSER ?? 'chromium').toLowerCase();

if (!['chromium', 'firefox', 'webkit'].includes(browserName)) {
  throw new Error(`Unsupported BROWSER "${browserName}". Choose chromium, firefox, or webkit.`);
}

const username = process.env.TEST_USERNAME ?? environmentFile.parsed?.USERNAME ?? process.env.USERNAME;
const password = process.env.PASSWORD;

if (!username || !password) {
  throw new Error(`USERNAME and PASSWORD must be set in config/.env.${selectedEnvironment} or the environment.`);
}

export const testConfig = {
  environment: selectedEnvironment,
  baseUrl: process.env.BASE_URL ?? 'https://www.saucedemo.com/',
  username,
  password,
  browserName: browserName as BrowserName,
  headless: readBoolean(process.env.HEADLESS, true),
  timeout: readPositiveInteger(process.env.TIMEOUT, 30_000),
};