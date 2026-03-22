import { BrowserSession } from "../session/browserSession";

export async function clickExecutor(
  session: BrowserSession,
  inputs: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const page = session.getPage();
  await page.locator(String(inputs.selector)).click();
  return {};
}
