import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getTicketDetails } from "@/services/ticketService";
import { classifyTicket } from "@/services/aiService";

const classifyRequestSchema = z.object({
  ticket_id: z.string().uuid("Valid ticket_id UUID is required"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = classifyRequestSchema.safeParse(body);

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

    const result = await classifyTicket(details.ticket);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Classification failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
