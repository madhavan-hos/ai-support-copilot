import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { TICKET_STATUSES } from "@/types/support";

const replyRequestSchema = z.object({
  content: z.string().trim().min(1, "Reply content cannot be empty").max(5000),
  next_status: z.enum(TICKET_STATUSES).optional().default("Waiting for Customer"),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = replyRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid reply payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();

    // 1. Insert approved agent reply into conversation thread
    const { data: message, error: msgError } = await supabase
      .from("ticket_messages")
      .insert({
        ticket_id: id,
        sender_type: "agent",
        content: parsed.data.content,
      })
      .select("*")
      .single();

    if (msgError || !message) {
      throw new Error(`Failed to save approved reply: ${msgError?.message}`);
    }

    // 2. Update ticket status & timestamp
    const { data: ticket, error: ticketError } = await supabase
      .from("tickets")
      .update({
        status: parsed.data.next_status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*, customer:customers(*)")
      .single();

    if (ticketError || !ticket) {
      throw new Error(`Failed to update ticket status: ${ticketError?.message}`);
    }

    return NextResponse.json({ message, ticket }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to send approved reply";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
