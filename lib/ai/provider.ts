export type AIProviderName = "none" | "openai" | "local";

export interface AIProvider {
  readonly name: AIProviderName;
  generateText(input: { system?: string; prompt: string }): Promise<string>;
}

export class NoopAIProvider implements AIProvider {
  readonly name = "none" as const;
  async generateText(): Promise<string> {
    return "AI provider is not configured. Phase 1 intentionally uses no paid AI API.";
  }
}

export function getAIProvider(): AIProvider { return new NoopAIProvider(); }
