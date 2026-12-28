export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LiteLLMUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface LiteLLMCompletionResult {
  content: string;
  model_used: string;
  usage: LiteLLMUsage;
  latency_ms: number;
  estimated_cost_usd: number;
}

export interface LiteLLMRequestOptions {
  modelAlias: string;
  messages: ChatMessage[];
  temperature?: number;
  responseFormat?: { type: "json_object" };
}

function getLiteLLMConfig() {
  const baseUrl = process.env.LITELLM_BASE_URL || "http://localhost:4000";
  const masterKey = process.env.LITELLM_MASTER_KEY;

  if (!masterKey) {
    throw new Error(
      "Missing LITELLM_MASTER_KEY environment variable on the server."
    );
  }

  return {
    baseUrl: baseUrl.replace(/\/$/, ""),
    masterKey,
  };
}

/**
 * Simple fallback cost estimate per 1K tokens when LiteLLM doesn't return x-litellm-response-cost.
 */
function estimateCostUsd(usage: LiteLLMUsage): number {
  const inputCost = (usage.prompt_tokens / 1000) * 0.00015;
  const outputCost = (usage.completion_tokens / 1000) * 0.0006;
  return Number((inputCost + outputCost).toFixed(6));
}

/**
 * Non-streaming chat completion routed through LiteLLM Proxy Server.
 */
export async function callLiteLLM(
  options: LiteLLMRequestOptions
): Promise<LiteLLMCompletionResult> {
  const { baseUrl, masterKey } = getLiteLLMConfig();
  const startedAt = Date.now();

  const body: Record<string, unknown> = {
    model: options.modelAlias,
    messages: options.messages,
    temperature: options.temperature ?? 0.2,
  };

  if (options.responseFormat) {
    body.response_format = options.responseFormat;
  }

  const response = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${masterKey}`,
    },
    body: JSON.stringify(body),
  });

  const latency_ms = Date.now() - startedAt;

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(
      `LiteLLM request failed (${response.status}): ${errorText}`
    );
  }

  const data = await response.json();
  const content: string = data.choices?.[0]?.message?.content ?? "";
  const model_used: string = data.model ?? options.modelAlias;
  const usage: LiteLLMUsage = {
    prompt_tokens: data.usage?.prompt_tokens ?? 0,
    completion_tokens: data.usage?.completion_tokens ?? 0,
    total_tokens: data.usage?.total_tokens ?? 0,
  };

  const headerCost = response.headers.get("x-litellm-response-cost");
  const parsedCost = headerCost ? Number.parseFloat(headerCost) : NaN;
  const estimated_cost_usd = Number.isFinite(parsedCost)
    ? parsedCost
    : estimateCostUsd(usage);

  return {
    content,
    model_used,
    usage,
    latency_ms,
    estimated_cost_usd,
  };
}

/**
 * Streaming chat completion routed through LiteLLM Proxy Server.
 * Returns a ReadableStream of plain text chunks for the Next.js API route.
 */
export async function streamLiteLLM(
  options: LiteLLMRequestOptions
): Promise<ReadableStream<Uint8Array>> {
  const { baseUrl, masterKey } = getLiteLLMConfig();

  const response = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${masterKey}`,
    },
    body: JSON.stringify({
      model: options.modelAlias,
      messages: options.messages,
      temperature: options.temperature ?? 0.3,
      stream: true,
    }),
  });

  if (!response.ok || !response.body) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(
      `LiteLLM stream failed (${response.status}): ${errorText}`
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const payload = trimmed.slice(5).trim();
            if (payload === "[DONE]") {
              controller.close();
              return;
            }
            try {
              const json = JSON.parse(payload);
              const delta = json.choices?.[0]?.delta?.content;
              if (delta) {
                controller.enqueue(encoder.encode(delta));
              }
            } catch {
              // Ignore partial SSE JSON chunks
            }
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}
