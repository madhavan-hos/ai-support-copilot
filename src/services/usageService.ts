import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { AIUsageLog } from "@/types/support";

export interface LogAIUsageInput {
  ticket_id: string | null;
  operation: AIUsageLog["operation"];
  model_alias: string;
  model_used: string;
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  latency_ms?: number;
  estimated_cost_usd?: number;
  status: "success" | "failure";
  error_message?: string | null;
}

export async function logAIUsage(input: LogAIUsageInput): Promise<void> {
  try {
    const supabase = getSupabaseServerClient();
    const { error } = await supabase.from("ai_usage_logs").insert({
      ticket_id: input.ticket_id,
      operation: input.operation,
      model_alias: input.model_alias,
      model_used: input.model_used,
      prompt_tokens: input.prompt_tokens ?? 0,
      completion_tokens: input.completion_tokens ?? 0,
      total_tokens: input.total_tokens ?? 0,
      latency_ms: input.latency_ms ?? 0,
      estimated_cost_usd: input.estimated_cost_usd ?? 0,
      status: input.status,
      error_message: input.error_message ?? null,
    });

    if (error) {
      console.error("Failed to insert ai_usage_log:", error.message);
    }
  } catch (err) {
    console.error("Unexpected error logging AI usage:", err);
  }
}
