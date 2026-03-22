import type {
  AdapterExecutionContext,
  AdapterExecutionResult,
  AdapterSessionOptions,
  IAutomationAdapter
} from "@one4all/automation-core";
import { BrowserSession } from "./session/browserSession";
import { assertTextExecutor } from "./executors/assertTextExecutor";
import { clickExecutor } from "./executors/clickExecutor";
import { extractTextExecutor } from "./executors/extractTextExecutor";
import { openUrlExecutor } from "./executors/openUrlExecutor";
import { screenshotExecutor } from "./executors/screenshotExecutor";
import { scrollExecutor } from "./executors/scrollExecutor";
import { typeTextExecutor } from "./executors/typeTextExecutor";
import { waitExecutor } from "./executors/waitExecutor";
import { waitForSelectorExecutor } from "./executors/waitForSelectorExecutor";

type ExecutorFn = (
  session: BrowserSession,
  inputs: Record<string, unknown>,
  context: AdapterExecutionContext,
  artifactsDir: string
) => Promise<Record<string, unknown>>;

export class BrowserAutomationAdapter implements IAutomationAdapter {
  readonly platform = "browser" as const;
  private readonly session = new BrowserSession();
  private artifactsDir = "artifacts";

  private readonly executors: Record<string, ExecutorFn> = {
    "browser:openUrl": async (session, inputs) => openUrlExecutor(session, inputs),
    "browser:wait": async (session, inputs) => waitExecutor(session, inputs),
    "browser:click": async (session, inputs) => clickExecutor(session, inputs),
    "browser:typeText": async (session, inputs) => typeTextExecutor(session, inputs),
    "browser:extractText": async (session, inputs) => extractTextExecutor(session, inputs),
    "browser:screenshot": async (session, inputs, _context, artifactsDir) =>
      screenshotExecutor(session, inputs, artifactsDir),
    "browser:scroll": async (session, inputs) => scrollExecutor(session, inputs),
    "browser:waitForSelector": async (session, inputs) => waitForSelectorExecutor(session, inputs),
    "browser:assertText": async (session, inputs) => assertTextExecutor(session, inputs)
  };

  async startSession(options: AdapterSessionOptions): Promise<void> {
    this.artifactsDir = options.artifactsDir;
    await this.session.start(options.headless, options.timeoutMs);
  }

  async execute(
    executorKey: string,
    inputs: Record<string, unknown>,
    context: AdapterExecutionContext
  ): Promise<AdapterExecutionResult> {
    if (context.signal?.aborted) {
      throw new Error("Run stopped by user.");
    }

    const executor = this.executors[executorKey];
    if (!executor) {
      throw new Error(`No browser executor registered for ${executorKey}`);
    }

    const outputs = await executor(this.session, inputs, context, this.artifactsDir);
    return { outputs };
  }

  async stop(): Promise<void> {
    await this.session.close();
  }

  async dispose(): Promise<void> {
    await this.session.close();
  }
}
