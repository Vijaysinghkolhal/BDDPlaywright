import type { Page } from 'playwright';
import { testConfig } from '../config/config';

// The Page Object Model keeps selectors and browser interactions out of step definitions.
export class LoginPage {
  private readonly usernameInput;
  private readonly passwordInput;
  private readonly loginButton;
  private readonly loginError;

  constructor(private readonly page: Page) {
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.loginError = page.locator('[data-test="error"]');
  }

  async navigateToLoginPage(): Promise<void> {
    await this.page.goto(testConfig.baseUrl);
  }

  async enterUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
  }

  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }

  async verifySuccessfulLogin(): Promise<void> {
    await this.page.waitForURL('**/inventory.html');
    await this.page.locator('[data-test="inventory-container"]').waitFor({ state: 'visible' });
  }

  async verifyLoginError(): Promise<void> {
    await this.loginError.waitFor({ state: 'visible' });
    const errorMessage = await this.loginError.textContent();

    if (!errorMessage?.trim()) {
      throw new Error('The login error message was empty.');
    }
  }

  async enterValidCredentials(): Promise<void> {
    await this.enterUsername(testConfig.username);
    await this.enterPassword(testConfig.password);
  }

  async enterInvalidCredentials(): Promise<void> {
    await this.enterUsername('invalid_user');
    await this.enterPassword('invalid_password');
  }
}