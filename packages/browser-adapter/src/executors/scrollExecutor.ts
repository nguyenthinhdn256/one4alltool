import { BrowserSession } from "../session/browserSession";

export async function scrollExecutor(
  session: BrowserSession,
  inputs: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const page = session.getPage();
  await page.mouse.wheel(Number(inputs.x ?? 0), Number(inputs.y ?? 0));
  return {};
}
