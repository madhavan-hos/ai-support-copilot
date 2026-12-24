"use client";

import { useState } from "react";
import { Plus, ShieldCheck, Activity } from "lucide-react";
import {
  TICKET_CATEGORIES,
  type AIUsageLog,
  type SupportPolicy,
  type TicketCategory,
} from "@/types/support";

const INITIAL_POLICIES: SupportPolicy[] = [
  {
    id: "pol-1",
    title: "Duplicate Charge & Refund Timeline",
    category: "Refunds",
    content:
      "Confirmed duplicate charges are eligible for a full refund to the original payment method within 5–7 business days. Always request the transaction ID or last 4 digits of the card.",
    is_active: true,
    updated_at: "Today",
  },
  {
    id: "pol-2",
    title: "Tone & Empathy Guidelines",
    category: "General",
    content:
      "Always acknowledge the customer's frustration empathetically, avoid blaming the user, provide clear next steps, and never promise unverified ETAs or unauthorized credits.",
    is_active: true,
    updated_at: "2 days ago",
  },
];

const DEMO_USAGE_LOGS: AIUsageLog[] = [
  {
    id: "log-1",
    ticket_id: "demo-1",
    operation: "response_generation",
    model_alias: "support-writer",
    model_used: "gemini/gemini-2.5-flash",
    prompt_tokens: 410,
    completion_tokens: 185,
    total_tokens: 595,
    latency_ms: 820,
    estimated_cost_usd: 0.0004,
    status: "success",
    error_message: null,
    created_at: "2 mins ago",
  },
  {
    id: "log-2",
    ticket_id: "demo-1",
    operation: "validation",
    model_alias: "support-fast",
    model_used: "gemini/gemini-2.5-flash",
    prompt_tokens: 520,
    completion_tokens: 110,
    total_tokens: 630,
    latency_ms: 540,
    estimated_cost_usd: 0.0003,
    status: "success",
    error_message: null,
    created_at: "1 min ago",
  },
  {
    id: "log-3",
    ticket_id: "demo-2",
    operation: "classification",
    model_alias: "support-fast",
    model_used: "gemini/gemini-2.5-flash",
    prompt_tokens: 190,
    completion_tokens: 48,
    total_tokens: 238,
    latency_ms: 410,
    estimated_cost_usd: 0.0001,
    status: "success",
    error_message: null,
    created_at: "44 mins ago",
  },
];

export default function SettingsPage() {
  const [policies, setPolicies] = useState<SupportPolicy[]>(INITIAL_POLICIES);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TicketCategory | "General">(
    "General"
  );
  const [content, setContent] = useState("");

  function handleAddPolicy(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setPolicies((prev) => [
      {
        id: `pol-${Date.now()}`,
        title: title.trim(),
        category,
        content: content.trim(),
        is_active: true,
        updated_at: "Just now",
      },
      ...prev,
    ]);
    setTitle("");
    setContent("");
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Policies & AI Usage
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure support policies used by AI prompts and monitor LiteLLM
          gateway request logs.
        </p>
      </div>

      {/* Support Policies */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-semibold text-slate-900">
            Support Policies
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Policy List */}
          <div className="lg:col-span-2 space-y-3">
            {policies.map((policy) => (
              <div
                key={policy.id}
                className="bg-white rounded-xl border border-slate-200 p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {policy.title}
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">
                    {policy.category}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {policy.content}
                </p>
                <p className="text-xs text-slate-400">
                  Updated {policy.updated_at}
                </p>
              </div>
            ))}
          </div>

          {/* Add Policy Form */}
          <form
            onSubmit={handleAddPolicy}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              Add New Policy
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Policy Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. SLA Response Time"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as TicketCategory | "General")
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="General">General</option>
                {TICKET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Policy Guidelines
              </label>
              <textarea
                rows={4}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the rule AI should follow when generating and validating responses..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Policy
            </button>
          </form>
        </div>
      </section>

      {/* AI Usage Logs */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-semibold text-slate-900">
            Recent AI Usage Logs (LiteLLM)
          </h2>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3">Operation</th>
                <th className="px-4 py-3">Alias</th>
                <th className="px-4 py-3">Model Used</th>
                <th className="px-4 py-3">Tokens</th>
                <th className="px-4 py-3">Latency</th>
                <th className="px-4 py-3">Est. Cost</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DEMO_USAGE_LOGS.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-slate-900">
                    {log.operation.replace("_", " ")}
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-indigo-700">
                    {log.model_alias}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {log.model_used}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {log.total_tokens}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {log.latency_ms} ms
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    ${log.estimated_cost_usd.toFixed(4)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        log.status === "success"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right text-xs text-slate-500">
                    {log.created_at}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
