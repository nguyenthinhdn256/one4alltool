import { app } from "electron";
import fs from "node:fs";
import path from "node:path";
import util from "node:util";

const FALLBACK_LOG_DIR = path.resolve(process.cwd(), ".one4all-logs");
const LOG_FILE_NAME = "one4all-main.log";

function resolveLogDir(): string {
  try {
    if (app.isReady()) {
      return path.join(app.getPath("userData"), "logs");
    }
  } catch {
    // ignore and fall back
  }

  return FALLBACK_LOG_DIR;
}

export function getMainLogPath(): string {
  return path.join(resolveLogDir(), LOG_FILE_NAME);
}

function ensureLogDir(): void {
  fs.mkdirSync(resolveLogDir(), { recursive: true });
}

export function serializeError(error: unknown): unknown {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack
    };
  }

  return error;
}

function stringifyDetail(detail: unknown): string {
  if (detail === undefined) {
    return "";
  }

  return ` ${util.inspect(detail, { depth: 5, breakLength: 140, maxArrayLength: 50 })}`;
}

export function logMain(scope: string, message: string, detail?: unknown): void {
  const line = `[${new Date().toISOString()}] [${scope}] ${message}${stringifyDetail(detail)}`;

  console.log(line);

  try {
    ensureLogDir();
    fs.appendFileSync(getMainLogPath(), `${line}\n`, "utf-8");
  } catch (error) {
    console.error("[logger] Failed to write log file", serializeError(error));
  }
}
