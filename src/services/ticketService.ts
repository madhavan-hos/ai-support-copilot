import { getSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketSentiment,
  TicketStatus,
} from "@/types/support";

export interface TicketFilters {
  status?: string;
  category?: string;
  priority?: string;
  search?: string;
}

export interface CreateTicketInput {
  customer_name: string;
  customer_email: string;
  subject: string;
  description: string;
}

export interface UpdateTicketInput {
  status?: TicketStatus;
  category?: TicketCategory;
  priority?: TicketPriority;
  sentiment?: TicketSentiment;
}

export async function listTickets(filters: TicketFilters = {}): Promise<Ticket[]> {
  const supabase = getSupabaseServerClient();

  let query = supabase
    .from("tickets")
    .select("*, customer:customers(*)")
    .order("created_at", { ascending: false });

  if (filters.status && filters.status !== "All") {
    query = query.eq("status", filters.status);
  }
  if (filters.category && filters.category !== "All") {
    query = query.eq("category", filters.category);
  }
  if (filters.priority && filters.priority !== "All") {
    query = query.eq("priority", filters.priority);
  }
  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim();
    query = query.or(`subject.ilike.%${q}%,description.ilike.%${q}%`);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to list tickets: ${error.message}`);
  }

  return (data ?? []) as Ticket[];
}

export async function createTicketWithCustomer(
  input: CreateTicketInput
): Promise<Ticket> {
  const supabase = getSupabaseServerClient();

  // Upsert customer by email so repeat customers reuse the same record
  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .upsert(
      { name: input.customer_name, email: input.customer_email.toLowerCase() },
      { onConflict: "email" }
    )
    .select("*")
    .single();

  if (customerError || !customer) {
    throw new Error(`Failed to save customer: ${customerError?.message}`);
  }

  // Create the ticket
  const { data: ticket, error: ticketError } = await supabase
    .from("tickets")
    .insert({
      customer_id: customer.id,
      subject: input.subject,
      description: input.description,
      status: "Open",
    })
    .select("*, customer:customers(*)")
    .single();

  if (ticketError || !ticket) {
    throw new Error(`Failed to create ticket: ${ticketError?.message}`);
  }

  // Store the initial customer description as the first conversation message
  const { error: msgError } = await supabase.from("ticket_messages").insert({
    ticket_id: ticket.id,
    sender_type: "customer",
    content: input.description,
  });

  if (msgError) {
    throw new Error(`Failed to create initial message: ${msgError.message}`);
  }

  return ticket as Ticket;
}

export async function getTicketDetails(id: string) {
  const supabase = getSupabaseServerClient();

  const [ticketRes, messagesRes, analysesRes, draftsRes] = await Promise.all([
    supabase
      .from("tickets")
      .select("*, customer:customers(*)")
      .eq("id", id)
      .single(),
    supabase
      .from("ticket_messages")
      .select("*")
      .eq("ticket_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("ai_analyses")
      .select("*")
      .eq("ticket_id", id)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("ai_response_drafts")
      .select("*")
      .eq("ticket_id", id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  if (ticketRes.error || !ticketRes.data) {
    return null;
  }

  return {
    ticket: ticketRes.data as Ticket,
    messages: messagesRes.data ?? [],
    latest_analysis: analysesRes.data?.[0] ?? null,
    drafts: draftsRes.data ?? [],
  };
}

export async function updateTicket(
  id: string,
  updates: UpdateTicketInput
): Promise<Ticket> {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("tickets")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*, customer:customers(*)")
    .single();

  if (error || !data) {
    throw new Error(`Failed to update ticket: ${error?.message}`);
  }

  return data as Ticket;
}
