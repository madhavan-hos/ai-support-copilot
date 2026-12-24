"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Send,
  RefreshCw,
  XCircle,
  CheckCircle2,
  AlertCircle,
  User,
} from "lucide-react";
import { SentimentBadge } from "@/components/StatusBadges";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type ResponseValidationResult,
  type TicketCategory,
  type TicketMessage,
  type TicketPriority,
  type TicketStatus,
} from "@/types/support";

const SAMPLE_DRAFT = `Hi Ananya,

Thank you for reaching out, and I sincerely apologize for the inconvenience of seeing a duplicate charge on your monthly Pro subscription.

I have flagged this billing issue as critical and initiated a review of your recent payment records. If the duplicate transaction is confirmed, a full refund for the extra charge will be issued to your original payment method within 5–7 business days.

Could you please share the last 4 digits of the card used or the second transaction reference ID so we can expedite this right away?

Best regards,
Support Team`;

const SAMPLE_VALIDATION: ResponseValidationResult = {
  overall_status: "pass",
  relevance: {
    passed: true,
    notes: "Directly addresses the duplicate Pro subscription charge.",
  },
  completeness: {
    passed: true,
    notes: "Acknowledges the issue, states next steps, and requests reference details.",
  },
  tone: {
    passed: true,
    notes: "Empathetic, calm, and professional.",
  },
  policy_consistency: {
    passed: true,
    notes: "Refund timeline (5–7 business days) aligns with the Billing & Refund Policy.",
  },
  suggested_improvements: [],
};

export default function TicketDetailPage() {
  const [status, setStatus] = useState<TicketStatus>("Open");
  const [category, setCategory] = useState<TicketCategory>("Billing");
  const [priority, setPriority] = useState<TicketPriority>("Critical");

  const [messages, setMessages] = useState<TicketMessage[]>([
    {
      id: "msg-1",
      ticket_id: "demo-1",
      sender_type: "customer",
      content:
        "Hi team, I was just charged twice ($49 x 2) for my monthly Pro subscription today. Please refund the duplicate charge as soon as possible as this was unexpected.",
      created_at: "12 mins ago",
    },
  ]);

  const [draft, setDraft] = useState<string>("");
  const [validation, setValidation] =
    useState<ResponseValidationResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleGenerate() {
    setIsGenerating(true);
    setValidation(null);
    setFeedback(null);
    await new Promise((r) => setTimeout(r, 500));
    setDraft(SAMPLE_DRAFT);
    setIsGenerating(false);
  }

  async function handleValidate() {
    if (!draft.trim()) return;
    setIsValidating(true);
    setFeedback(null);
    await new Promise((r) => setTimeout(r, 400));
    setValidation(SAMPLE_VALIDATION);
    setIsValidating(false);
  }

  function handleApproveAndSend() {
    if (!draft.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        ticket_id: "demo-1",
        sender_type: "agent",
        content: draft.trim(),
        created_at: "Just now",
      },
    ]);
    setDraft("");
    setValidation(null);
    setStatus("Waiting for Customer");
    setFeedback("Response approved and added to conversation thread.");
  }

  function handleReject() {
    setDraft("");
    setValidation(null);
    setFeedback("Draft rejected. No message was sent to the customer.");
  }

  const checks = validation
    ? [
        { label: "Relevance", data: validation.relevance },
        { label: "Completeness", data: validation.completeness },
        { label: "Tone", data: validation.tone },
        { label: "Policy Consistency", data: validation.policy_consistency },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div>
        <Link
          href="/tickets"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 mb-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Tickets
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Charged twice for monthly Pro subscription
            </h1>
            <p className="text-sm text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1">
                <User className="h-3.5 w-3.5" /> Ananya Sharma (ananya.sharma@example.com)
              </span>
              <span>·</span>
              <span>Opened 12 mins ago</span>
              <SentimentBadge sentiment="Urgent/Frustrated" />
            </p>
          </div>

          {/* Agent Override Controls */}
          <div className="flex flex-wrap gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TicketStatus)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white font-medium"
            >
              {TICKET_STATUSES.map((s) => (
                <option key={s} value={s}>
                  Status: {s}
                </option>
              ))}
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TicketCategory)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white font-medium"
            >
              {TICKET_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white font-medium"
            >
              {TICKET_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  Priority: {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Conversation Thread */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <h2 className="text-sm font-semibold text-slate-900">
                Conversation Thread
              </h2>
            </div>
            <div className="p-5 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl p-4 text-sm border ${
                    msg.sender_type === "customer"
                      ? "bg-slate-50 border-slate-200 text-slate-800"
                      : "bg-indigo-50 border-indigo-200 text-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold">
                      {msg.sender_type === "customer"
                        ? "Customer · Ananya Sharma"
                        : "Support Agent (Approved & Sent)"}
                    </span>
                    <span className="text-slate-500">{msg.created_at}</span>
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {msg.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: AI Copilot Panel */}
        <div className="lg:col-span-6 space-y-4">
          {/* AI Insights */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                AI Issue Analysis
              </h2>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                support-reasoning
              </span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Customer reports a duplicate $49 monthly Pro subscription charge
              and requests an immediate refund for the extra transaction.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                <p className="font-semibold text-slate-700 mb-1.5">
                  Customer Requirements
                </p>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  <li>Confirm whether charge was duplicated</li>
                  <li>Issue refund for extra $49 charge</li>
                </ul>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                <p className="font-semibold text-slate-700 mb-1.5">
                  Recommended Next Steps
                </p>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  <li>Verify billing log & transaction IDs</li>
                  <li>Acknowledge & share 5–7 day refund SLA</li>
                </ul>
              </div>
            </div>
          </div>

          {/* AI Response Composer */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                AI Response Draft
              </h2>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 disabled:opacity-60"
              >
                {draft ? (
                  <RefreshCw className="h-3.5 w-3.5" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {isGenerating
                  ? "Generating..."
                  : draft
                  ? "Regenerate"
                  : "Generate Response"}
              </button>
            </div>

            {feedback && (
              <div className="text-xs px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
                {feedback}
              </div>
            )}

            <textarea
              rows={8}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder='Click "Generate Response" to draft a policy-aware reply via LiteLLM, or type your own...'
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            />

            {/* Approval Gate Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleValidate}
                disabled={!draft.trim() || isValidating}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                {isValidating ? "Validating..." : "Validate Response"}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReject}
                  disabled={!draft.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </button>
                <button
                  type="button"
                  onClick={handleApproveAndSend}
                  disabled={!draft.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  Approve & Send
                </button>
              </div>
            </div>
          </div>

          {/* Validation Results */}
          {validation && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Response Validation
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    validation.overall_status === "pass"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {validation.overall_status === "pass" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5" />
                  )}
                  {validation.overall_status === "pass"
                    ? "Pass"
                    : "Needs Review"}
                </span>
              </div>

              <div className="space-y-2">
                {checks.map(({ label, data }) => (
                  <div
                    key={label}
                    className="flex items-start gap-2.5 text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    {data.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold text-slate-800">{label}</p>
                      <p className="text-slate-600 mt-0.5">{data.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
