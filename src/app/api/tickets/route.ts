import { NextRequest, NextResponse } from "next/server";
import { createTicketSchema } from "@/schemas/support";
import {
  createTicketWithCustomer,
  listTickets,
} from "@/services/ticketService";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tickets = await listTickets({
      status: searchParams.get("status") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      priority: searchParams.get("priority") ?? undefined,
      search: searchParams.get("search") ?? undefined,
    });

    return NextResponse.json({ tickets });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch tickets";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createTicketSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid ticket payload",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const ticket = await createTicketWithCustomer(parsed.data);
    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create ticket";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
