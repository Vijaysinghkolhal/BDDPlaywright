import {
  After,
  Before,
  Status,
  World,
  setDefaultTimeout,
  setWorldConstructor,
  type ITestCaseHookParameter,
} from '@cucumber/cucumber';
import { chromium, firefox, webkit, type Browser, type BrowserContext, type BrowserType, type Page } from 'playwright';
import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { LoginPage } from '../pages/LoginPage';
import { testConfig, type BrowserName } from '../config/config';

// A Browser is the launched browser process; each scenario gets an isolated BrowserContext and Page.
class ScenarioWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  loginPage?: LoginPage;

  getLoginPage(): LoginPage {
    if (!this.loginPage) {
      throw new Error('The login page is unavailable. The Before hook may not have completed.');
    }

    return this.loginPage;
  }
}

setWorldConstructor(ScenarioWorld);
setDefaultTimeout(testConfig.timeout);

const browserTypes: Record<BrowserName, BrowserType> = { chromium, firefox, webkit };

// Hooks create fresh browser state before each scenario and always release it afterward.
Before(async function (this: ScenarioWorld) {
  this.browser = await browserTypes[testConfig.browserName].launch({ headless: testConfig.headless });
  this.context = await this.browser.newContext();
  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(testConfig.timeout);
  this.loginPage = new LoginPage(this.page);
});

After(async function (this: ScenarioWorld, scenario: ITestCaseHookParameter) {
  try {
    if (scenario.result?.status === Status.FAILED && this.page) {
      const screenshotDirectory = path.resolve(process.cwd(), 'screenshots');
      const safeScenarioName = scenario.pickle.name.replace(/[^a-zA-Z0-9_-]+/g, '-');
      const screenshotPath = path.join(screenshotDirectory, `${safeScenarioName}-${randomUUID()}.png`);

      await mkdir(screenshotDirectory, { recursive: true });
      const screenshot = await this.page.screenshot({ path: screenshotPath, fullPage: true });
      await this.attach(screenshot, 'image/png');
    }
  } catch (error) {
    console.error('Unable to capture or attach the failed scenario screenshot:', error);
  } finally {
    await this.page?.close().catch(() => undefined);
    await this.context?.close().catch(() => undefined);
    await this.browser?.close().catch(() => undefined);
  }
});