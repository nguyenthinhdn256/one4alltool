import type {
  AdapterExecutionContext,
  AdapterExecutionResult,
  AdapterSessionOptions,
  IAutomationAdapter
} from "./IAutomationAdapter";

export class MobileAutomationAdapterStub implements IAutomationAdapter {
  readonly platform = "mobile" as const;

  async startSession(_options: AdapterSessionOptions): Promise<void> {
    return;
  }

  async execute(
    _executorKey: string,
    _inputs: Record<string, unknown>,
    _context: AdapterExecutionContext
  ): Promise<AdapterExecutionResult> {
    throw new Error("Mobile adapter is not implemented in the MVP.");
  }

  async stop(): Promise<void> {
    return;
  }

  async dispose(): Promise<void> {
    return;
  }
}
