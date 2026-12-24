import "server-only";

/**
 * The seam for future AI features. Nothing in the app calls a model today, and no provider is
 * bundled: this file only fixes the shape, so features never depend on one company's API.
 *
 * To connect a model: implement AIProvider in ./providers/<name>.ts, register it below, and set
 * AI_PROVIDER plus the provider's own key in the server environment.
 */
export interface AIMessage { role: "user" | "assistant"; content: string }

export interface AIRequest {
  /** Instructions written by us. User content never goes here. */
  system: string;
  messages: AIMessage[];
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface AIProvider {
  readonly name: string;
  generate(request: AIRequest): Promise<string>;
  stream(request: AIRequest): AsyncIterable<string>;
}

const providers: Record<string, () => AIProvider> = {};

/** null means "not set up", and features must then stay hidden rather than show dead buttons. */
export function getAIProvider(): AIProvider | null {
  const name = process.env.AI_PROVIDER;
  if (!name) return null;
  const create = providers[name];
  if (!create) throw new Error(`AI_PROVIDER is "${name}", but no such provider is registered in lib/ai/provider.ts`);
  return create();
}
