import type { CommandDefinition } from "./types";
import { assertTextCommand } from "./commands/browser/assertText";
import { clickCommand } from "./commands/browser/click";
import { extractTextCommand } from "./commands/browser/extractText";
import { logMessageCommand } from "./commands/browser/logMessage";
import { openUrlCommand } from "./commands/browser/openUrl";
import { screenshotCommand } from "./commands/browser/screenshot";
import { scrollCommand } from "./commands/browser/scroll";
import { setVariableCommand } from "./commands/browser/setVariable";
import { typeTextCommand } from "./commands/browser/typeText";
import { waitCommand } from "./commands/browser/wait";
import { waitForSelectorCommand } from "./commands/browser/waitForSelector";

export const commandRegistry: CommandDefinition[] = [
  openUrlCommand,
  waitCommand,
  clickCommand,
  typeTextCommand,
  extractTextCommand,
  screenshotCommand,
  logMessageCommand,
  setVariableCommand,
  scrollCommand,
  waitForSelectorCommand,
  assertTextCommand
];

export const commandMap = new Map(commandRegistry.map((definition) => [definition.id, definition]));

export function getCommandDefinition(commandId: string): CommandDefinition | undefined {
  return commandMap.get(commandId);
}

export function getCommandDefinitions(): CommandDefinition[] {
  return commandRegistry;
}
