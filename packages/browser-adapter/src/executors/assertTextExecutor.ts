import { BrowserSession } from "../session/browserSession";

export async function assertTextExecutor(
  session: BrowserSession,
  inputs: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const page = session.getPage();
  const text = await page.locator(String(inputs.selector)).textContent();
  const expected = String(inputs.expectedText ?? "");
  if (!(text ?? "").includes(expected)) {
    throw new Error(`Assertion failed. Expected "${expected}" in "${text ?? ""}"`);
  }
  return {};
}
