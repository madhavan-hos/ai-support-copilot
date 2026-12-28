import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getTicketDetails } from "@/services/ticketService";
import { analyzeTicket, classifyTicket } from "@/services/aiService";

const processTicketSchema = z.object({
  ticket_id: z.string().uuid("Valid ticket_id UUID is required"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = processTicketSchema.safeParse(body);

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

    let updatedTicket = details.ticket;
    let classification = null;
    let analysis = null;
    const errors: string[] = [];

    // Step 1: Classify ticket (routed to support-fast)
    try {
      const result = await classifyTicket(updatedTicket);
      classification = result.classification;
      updatedTicket = result.ticket;
    } catch (err) {
      errors.push(
        `Classification error: ${err instanceof Error ? err.message : "Unknown"}`
      );
    }

    // Step 2: Analyze ticket (routed to support-reasoning, with fallback configured in LiteLLM)
    try {
      analysis = await analyzeTicket(updatedTicket);
    } catch (err) {
      errors.push(
        `Analysis error: ${err instanceof Error ? err.message : "Unknown"}`
      );
    }

    return NextResponse.json({
      ticket: updatedTicket,
      classification,
      analysis,
      errors,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "AI workflow processing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
