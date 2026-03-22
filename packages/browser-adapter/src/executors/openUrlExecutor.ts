import { BrowserSession } from "../session/browserSession";

export async function openUrlExecutor(
  session: BrowserSession,
  inputs: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const page = session.getPage();
  await page.goto(String(inputs.url), { waitUntil: inputs.waitUntil as "load" | "domcontentloaded" | "networkidle" });
  return {};
}
