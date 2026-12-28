import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("ai_usage_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      throw new Error(`Failed to fetch AI usage logs: ${error.message}`);
    }

    const logs = data ?? [];
    const total_calls = logs.length;
    const total_tokens = logs.reduce(
      (sum, row) => sum + (Number(row.total_tokens) || 0),
      0
    );
    const estimated_cost_usd = Number(
      logs
        .reduce((sum, row) => sum + (Number(row.estimated_cost_usd) || 0), 0)
        .toFixed(6)
    );
    const avg_latency_ms =
      total_calls > 0
        ? Math.round(
            logs.reduce((sum, row) => sum + (Number(row.latency_ms) || 0), 0) /
              total_calls
          )
        : 0;
    const success_count = logs.filter((r) => r.status === "success").length;
    const success_rate =
      total_calls > 0 ? Math.round((success_count / total_calls) * 100) : 100;

    return NextResponse.json({
      logs,
      summary: {
        total_calls,
        total_tokens,
        estimated_cost_usd,
        avg_latency_ms,
        success_rate,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load AI usage";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
