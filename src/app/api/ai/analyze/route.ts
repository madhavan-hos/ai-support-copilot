import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getTicketDetails } from "@/services/ticketService";
import { analyzeTicket } from "@/services/aiService";

const analyzeRequestSchema = z.object({
  ticket_id: z.string().uuid("Valid ticket_id UUID is required"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = analyzeRequestSchema.safeParse(body);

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

    const analysis = await analyzeTicket(details.ticket);
    return NextResponse.json({ analysis });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Issue analysis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
