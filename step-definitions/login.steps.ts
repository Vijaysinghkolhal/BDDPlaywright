import { Given, When, Then } from '@cucumber/cucumber';
import { testConfig } from '../config/config';

// Step definitions translate readable Gherkin statements into reusable page-object calls.
Given('I navigate to the login page', async function () {
  await this.getLoginPage().navigateToLoginPage();
});

When('I enter valid username and password', async function () {
  await this.getLoginPage().enterUsername(testConfig.username);
  await this.getLoginPage().enterPassword(testConfig.password);
});

When('I enter invalid username and password', async function () {
  await this.getLoginPage().enterInvalidCredentials();
});

When('I click the login button', async function () {
  await this.getLoginPage().clickLogin();
});

Then('I should be successfully logged in', async function () {
  await this.getLoginPage().verifySuccessfulLogin();
});

Then('I should see a login error', async function () {
  await this.getLoginPage().verifyLoginError();
});