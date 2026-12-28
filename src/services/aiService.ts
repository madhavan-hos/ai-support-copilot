import { callLiteLLM } from "@/lib/litellm";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import {
  analysisOutputSchema,
  classificationOutputSchema,
} from "@/schemas/support";
import { logAIUsage } from "@/services/usageService";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_SENTIMENTS,
  type AIAnalysis,
  type Ticket,
} from "@/types/support";

const MODEL_FAST = process.env.LITELLM_MODEL_FAST || "support-fast";
const MODEL_REASONING =
  process.env.LITELLM_MODEL_REASONING || "support-reasoning";

/**
 * Strips optional markdown code fences (```json ... ```) before JSON.parse.
 */
function parseJsonSafely(raw: string): unknown {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

/**
 * Classifies a ticket into category, priority, and sentiment via LiteLLM
 * and updates the ticket row in Supabase.
 */
export async function classifyTicket(ticket: Ticket) {
  const modelAlias = MODEL_FAST;

  const systemPrompt = `You are a customer support triage AI.
Classify the support ticket into strict JSON with exactly these keys:
- "category": one of ${JSON.stringify(TICKET_CATEGORIES)}
- "priority": one of ${JSON.stringify(TICKET_PRIORITIES)}
- "sentiment": one of ${JSON.stringify(TICKET_SENTIMENTS)}

Return ONLY valid JSON with no extra text.`;

  const userPrompt = `Subject: ${ticket.subject}\n\nDescription: ${ticket.description}`;

  try {
    const result = await callLiteLLM({
      modelAlias,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.1,
      responseFormat: { type: "json_object" },
    });

    const parsed = classificationOutputSchema.parse(
      parseJsonSafely(result.content)
    );

    const supabase = getSupabaseServerClient();
    const { data: updated, error } = await supabase
      .from("tickets")
      .update({
        category: parsed.category,
        priority: parsed.priority,
        sentiment: parsed.sentiment,
        updated_at: new Date().toISOString(),
      })
      .eq("id", ticket.id)
      .select("*, customer:customers(*)")
      .single();

    if (error) {
      throw new Error(`Failed to save classification: ${error.message}`);
    }

    await logAIUsage({
      ticket_id: ticket.id,
      operation: "classification",
      model_alias: modelAlias,
      model_used: result.model_used,
      prompt_tokens: result.usage.prompt_tokens,
      completion_tokens: result.usage.completion_tokens,
      total_tokens: result.usage.total_tokens,
      latency_ms: result.latency_ms,
      estimated_cost_usd: result.estimated_cost_usd,
      status: "success",
    });

    return { classification: parsed, ticket: updated as Ticket };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Classification failed";
    await logAIUsage({
      ticket_id: ticket.id,
      operation: "classification",
      model_alias: modelAlias,
      model_used: modelAlias,
      status: "failure",
      error_message: message,
    });
    throw err;
  }
}

/**
 * Analyses a ticket to extract problem summary, customer requirements,
 * and recommended next steps via LiteLLM and stores the result in ai_analyses.
 */
export async function analyzeTicket(ticket: Ticket): Promise<AIAnalysis> {
  const modelAlias = MODEL_REASONING;

  const systemPrompt = `You are a senior customer support analyst AI.
Analyze the ticket and return strict JSON with exactly these keys:
- "problem_summary": concise 1-2 sentence explanation of the customer's issue
- "customer_requirements": array of short bullet strings describing what the customer wants
- "recommended_steps": array of short actionable steps for the support agent

Return ONLY valid JSON with no extra text.`;

  const userPrompt = `Subject: ${ticket.subject}\nCategory: ${ticket.category ?? "Unknown"}\nPriority: ${ticket.priority ?? "Unknown"}\n\nDescription: ${ticket.description}`;

  try {
    const result = await callLiteLLM({
      modelAlias,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.2,
      responseFormat: { type: "json_object" },
    });

    const parsed = analysisOutputSchema.parse(parseJsonSafely(result.content));

    const supabase = getSupabaseServerClient();
    const { data: saved, error } = await supabase
      .from("ai_analyses")
      .insert({
        ticket_id: ticket.id,
        problem_summary: parsed.problem_summary,
        customer_requirements: parsed.customer_requirements,
        recommended_steps: parsed.recommended_steps,
        model_used: result.model_used,
      })
      .select("*")
      .single();

    if (error || !saved) {
      throw new Error(`Failed to save AI analysis: ${error?.message}`);
    }

    await logAIUsage({
      ticket_id: ticket.id,
      operation: "analysis",
      model_alias: modelAlias,
      model_used: result.model_used,
      prompt_tokens: result.usage.prompt_tokens,
      completion_tokens: result.usage.completion_tokens,
      total_tokens: result.usage.total_tokens,
      latency_ms: result.latency_ms,
      estimated_cost_usd: result.estimated_cost_usd,
      status: "success",
    });

    return saved as AIAnalysis;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Issue analysis failed";
    await logAIUsage({
      ticket_id: ticket.id,
      operation: "analysis",
      model_alias: modelAlias,
      model_used: modelAlias,
      status: "failure",
      error_message: message,
    });
    throw err;
  }
}
