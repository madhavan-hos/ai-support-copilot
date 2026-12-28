import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = getSupabaseServerClient();

    const [ticketsRes, usageRes] = await Promise.all([
      supabase
        .from("tickets")
        .select("id, subject, status, category, priority, created_at, customer:customers(name)")
        .order("created_at", { ascending: false }),
      supabase
        .from("ai_usage_logs")
        .select("total_tokens, latency_ms, estimated_cost_usd, status"),
    ]);

    if (ticketsRes.error) {
      throw new Error(`Failed to fetch tickets: ${ticketsRes.error.message}`);
    }
    if (usageRes.error) {
      throw new Error(`Failed to fetch AI usage: ${usageRes.error.message}`);
    }

    const tickets = ticketsRes.data ?? [];
    const logs = usageRes.data ?? [];

    const total_tickets = tickets.length;
    const open_tickets = tickets.filter((t) => t.status === "Open").length;
    const resolved_tickets = tickets.filter((t) => t.status === "Resolved").length;
    const high_priority_tickets = tickets.filter(
      (t) => t.priority === "High" || t.priority === "Critical"
    ).length;

    const categoryCounts = new Map<string, number>();
    for (const t of tickets) {
      const cat = t.category ?? "Uncategorized";
      categoryCounts.set(cat, (categoryCounts.get(cat) ?? 0) + 1);
    }

    const category_distribution = Array.from(categoryCounts.entries())
      .map(([category, count]) => ({
        category,
        count,
        pct: total_tickets > 0 ? Math.round((count / total_tickets) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const total_ai_calls = logs.length;
    const total_tokens = logs.reduce(
      (sum, r) => sum + (Number(r.total_tokens) || 0),
      0
    );
    const estimated_cost_usd = Number(
      logs
        .reduce((sum, r) => sum + (Number(r.estimated_cost_usd) || 0), 0)
        .toFixed(6)
    );
    const avg_latency_ms =
      total_ai_calls > 0
        ? Math.round(
            logs.reduce((sum, r) => sum + (Number(r.latency_ms) || 0), 0) /
              total_ai_calls
          )
        : 0;

    return NextResponse.json({
      metrics: {
        total_tickets,
        open_tickets,
        resolved_tickets,
        high_priority_tickets,
      },
      category_distribution,
      recent_tickets: tickets.slice(0, 5),
      ai_snapshot: {
        total_ai_calls,
        total_tokens,
        estimated_cost_usd,
        avg_latency_ms,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load dashboard stats";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
