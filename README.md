# Playwright BDD Framework

This project automates SauceDemo with Playwright as the browser library and Cucumber as the BDD runner. The feature file contains Gherkin, step definitions connect Gherkin to the `LoginPage` page object, and hooks manage an isolated browser context for every scenario.

## Project Architecture

```text
playwright-bdd-framework/
├── features/login.feature              # Human-readable, tagged Gherkin scenarios
├── step-definitions/login.steps.ts     # Cucumber Given/When/Then implementations
├── pages/LoginPage.ts                  # Login selectors and browser interactions
├── hooks/hooks.ts                      # Before/After browser lifecycle and failure screenshots
├── config/config.ts                    # Environment loading and typed runtime settings
├── config/.env.qa                       # QA base URL and credentials
├── config/.env.uat                      # UAT base URL and credentials
├── test-runner/runner.ts                # Cucumber CLI launcher and headed-mode option
├── cucumber.js                          # Direct Cucumber CLI imports and report formatters
├── playwright.config.ts                 # Shared Playwright settings, not a Playwright Test suite
├── reports/                             # Generated HTML and JSON Cucumber reports
├── screenshots/                         # PNG files from failed scenarios
├── utils/                               # Reserved for shared helpers as the suite grows
├── package.json                         # Dependencies and npm scripts
└── tsconfig.json                        # TypeScript and ts-node compiler settings
```

The feature file uses Gherkin's `Given`, `When`, `And`, and `Then` keywords to describe behavior. Step definitions contain no selectors; they call the page object. The hooks create a Playwright `Browser`, an isolated `BrowserContext`, and a `Page` for each scenario, then close them even when a scenario fails. The Cucumber runner executes scenarios and writes HTML and JSON reports.

## Installation

```bash
npm install
npx playwright install
```

To install only the default Chromium browser, use `npx playwright install chromium`.

## Environment Configuration

Select an environment with `TEST_ENV=qa` or `TEST_ENV=uat`. The corresponding `config/.env.qa` or `config/.env.uat` file supplies `BASE_URL`, `USERNAME`, `PASSWORD`, `BROWSER`, `HEADLESS`, and `TIMEOUT`. Replace the URL and credential values for your own environment; shell environment variables override dotenv values. On Windows, use `TEST_USERNAME` to override the test username because Windows already defines `USERNAME` for the current account.

Supported browsers are `chromium`, `firefox`, and `webkit`. `HEADLESS` defaults to `true`; set it to `false` for a visible browser. `TIMEOUT` is in milliseconds.

## Running Tests

Run all features:

```bash
npm run test:bdd
```

Run a specific feature:

```bash
npm run test:bdd -- features/login.feature
```

Run a tagged scenario or tag group:

```bash
npm run test:bdd -- --tags "@smoke"
npx cucumber-js --tags "@regression"
```

Run in headed mode:

```bash
npm run test:bdd:headed
```

The npm commands and direct `npx cucumber-js` command execute Cucumber scenarios. Playwright is used only for browser automation; Playwright Test is not used.

## Reports and Failure Screenshots

Every run generates `reports/cucumber-report.html` and `reports/cucumber-report.json`. The report includes feature/scenario/step results, timing, and failure details. When a scenario fails, the `After` hook saves a full-page PNG in `screenshots/` and attaches the image to the Cucumber result; the HTML report can display the attached image.

## End-to-End Flow

```text
Feature File
     ↓
Cucumber
     ↓
Step Definition
     ↓
Page Object
     ↓
Playwright
     ↓
Browser
     ↓
Application
     ↓
Cucumber Report
```

The feature is selected by Cucumber, each Gherkin step invokes its TypeScript implementation, and that implementation calls a reusable page-object method. The page object drives Playwright's `Page` in the scenario's browser context. Cucumber records step outcomes and execution duration; failed scenarios additionally produce an attached screenshot.