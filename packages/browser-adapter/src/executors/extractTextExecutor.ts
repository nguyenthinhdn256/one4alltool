import { BrowserSession } from "../session/browserSession";

export async function extractTextExecutor(
  session: BrowserSession,
  inputs: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const page = session.getPage();
  const text = await page.locator(String(inputs.selector)).textContent();
  return { text: text ?? "" };
}
