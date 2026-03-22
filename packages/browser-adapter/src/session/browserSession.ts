import { chromium, type Browser, type BrowserContext, type Page } from "playwright";

export class BrowserSession {
  private browser?: Browser;
  private context?: BrowserContext;
  private page?: Page;
  private timeoutMs = 15000;

  async start(headless: boolean, timeoutMs: number): Promise<void> {
    this.timeoutMs = timeoutMs;
    this.browser = await chromium.launch({ headless });
    this.context = await this.browser.newContext();
    this.page = await this.context.newPage();
    this.page.setDefaultTimeout(timeoutMs);
  }

  getPage(): Page {
    if (!this.page) {
      throw new Error("Browser page has not been started.");
    }

    return this.page;
  }

  getTimeoutMs(): number {
    return this.timeoutMs;
  }

  async close(): Promise<void> {
    await this.context?.close();
    await this.browser?.close();
    this.context = undefined;
    this.browser = undefined;
    this.page = undefined;
  }
}
