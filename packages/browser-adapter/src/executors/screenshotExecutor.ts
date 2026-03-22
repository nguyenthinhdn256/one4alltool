import fs from "node:fs/promises";
import path from "node:path";
import { BrowserSession } from "../session/browserSession";

export async function screenshotExecutor(
  session: BrowserSession,
  inputs: Record<string, unknown>,
  artifactsDir: string
): Promise<Record<string, unknown>> {
  const page = session.getPage();
  await fs.mkdir(artifactsDir, { recursive: true });
  const filePath = path.join(artifactsDir, String(inputs.filename));
  await page.screenshot({
    path: filePath,
    fullPage: Boolean(inputs.fullPage)
  });
  return { path: filePath };
}
