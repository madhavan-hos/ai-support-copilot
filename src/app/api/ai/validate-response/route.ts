import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { callLiteLLM } from "@/lib/litellm";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { validationOutputSchema } from "@/schemas/support";
import { getTicketDetails } from "@/services/ticketService";
import { logAIUsage } from "@/services/usageService";

const validateRequestSchema = z.object({
  ticket_id: z.string().uuid("Valid ticket_id UUID is required"),
  draft_content: z.string().trim().min(5, "Draft response is required"),
});

const MODEL_FAST = process.env.LITELLM_MODEL_FAST || "support-fast";

function parseJsonSafely(raw: string): unknown {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = validateRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const details = await getTicketDetails(parsed.data.ticket_id);
    if (!details) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const supabase = getSupabaseServerClient();
    const { data: policies } = await supabase
      .from("support_policies")
      .select("title, category, content")
      .eq("is_active", true);

    const policyText =
      policies && policies.length > 0
        ? policies
            .map((p) => `- ${p.title} (${p.category}): ${p.content}`)
            .join("\n")
        : "Be empathetic, clear, and professional.";

    const systemPrompt = `You are a customer support QA reviewer AI.
Evaluate the drafted response against the customer ticket and support policies.
Return strict JSON with exactly these keys:
- "overall_status": "pass" or "needs_review"
- "relevance": { "passed": boolean, "notes": string }
- "completeness": { "passed": boolean, "notes": string }
- "tone": { "passed": boolean, "notes": string }
- "policy_consistency": { "passed": boolean, "notes": string }
- "suggested_improvements": array of short strings (empty if overall_status is "pass")

Return ONLY valid JSON with no extra text.`;

    const userPrompt = `Support Policies:
${policyText}

Ticket Subject: ${details.ticket.subject}
Ticket Description: ${details.ticket.description}

Drafted Agent Response:
${parsed.data.draft_content}`;

    const result = await callLiteLLM({
      modelAlias: MODEL_FAST,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.1,
      responseFormat: { type: "json_object" },
    });

    const validation = validationOutputSchema.parse(
      parseJsonSafely(result.content)
    );

    await logAIUsage({
      ticket_id: details.ticket.id,
      operation: "validation",
      model_alias: MODEL_FAST,
      model_used: result.model_used,
      prompt_tokens: result.usage.prompt_tokens,
      completion_tokens: result.usage.completion_tokens,
      total_tokens: result.usage.total_tokens,
      latency_ms: result.latency_ms,
      estimated_cost_usd: result.estimated_cost_usd,
      status: "success",
    });

    return NextResponse.json({
      validation,
      model_used: result.model_used,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Response validation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
