import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { streamLiteLLM } from "@/lib/litellm";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getTicketDetails } from "@/services/ticketService";
import { logAIUsage } from "@/services/usageService";

const generateRequestSchema = z.object({
  ticket_id: z.string().uuid("Valid ticket_id UUID is required"),
});

const MODEL_WRITER = process.env.LITELLM_MODEL_WRITER || "support-writer";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = generateRequestSchema.safeParse(body);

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

    const systemPrompt = `You are a professional customer support agent drafting a reply for human agent review.
Follow these active support policies strictly:
${policyText}

Write a polite, concise, empathetic response addressed to the customer. Do not include placeholder brackets like [Your Name]—sign off as "Support Team".`;

    const userPrompt = `Customer Name: ${details.ticket.customer?.name ?? "Customer"}
Subject: ${details.ticket.subject}
Category: ${details.ticket.category ?? "General"}
Priority: ${details.ticket.priority ?? "Medium"}
Sentiment: ${details.ticket.sentiment ?? "Neutral"}

Customer Message:
${details.ticket.description}`;

    const startedAt = Date.now();
    const stream = await streamLiteLLM({
      modelAlias: MODEL_WRITER,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.3,
    });

    await logAIUsage({
      ticket_id: details.ticket.id,
      operation: "response_generation",
      model_alias: MODEL_WRITER,
      model_used: MODEL_WRITER,
      latency_ms: Date.now() - startedAt,
      status: "success",
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate response";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
