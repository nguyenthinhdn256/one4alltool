import { BrowserSession } from "../session/browserSession";

export async function typeTextExecutor(
  session: BrowserSession,
  inputs: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const page = session.getPage();
  await page.locator(String(inputs.selector)).fill(String(inputs.text ?? ""));
  return {};
}
