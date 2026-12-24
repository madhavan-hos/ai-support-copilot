import Link from "next/link";
import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Coins,
  Zap,
  Plus,
} from "lucide-react";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadges";
import type { TicketPriority, TicketStatus } from "@/types/support";

const METRICS = [
  { label: "Total Tickets", value: "128", icon: Ticket, color: "text-slate-700" },
  { label: "Open Tickets", value: "34", icon: Clock, color: "text-blue-600" },
  { label: "Resolved", value: "82", icon: CheckCircle2, color: "text-emerald-600" },
  { label: "High / Critical", value: "9", icon: AlertTriangle, color: "text-red-600" },
];

const CATEGORY_BREAKDOWN = [
  { category: "Technical Support", count: 42, pct: 33 },
  { category: "Billing", count: 29, pct: 23 },
  { category: "Account Issues", count: 22, pct: 17 },
  { category: "Refunds", count: 16, pct: 13 },
  { category: "Product Issues", count: 12, pct: 9 },
  { category: "General Enquiries", count: 7, pct: 5 },
];

const RECENT_TICKETS: {
  id: string;
  subject: string;
  customer: string;
  status: TicketStatus;
  priority: TicketPriority;
  time: string;
}[] = [
  {
    id: "demo-1",
    subject: "Charged twice for monthly Pro subscription",
    customer: "Ananya Sharma",
    status: "Open",
    priority: "Critical",
    time: "12 mins ago",
  },
  {
    id: "demo-2",
    subject: "API webhook returning 502 Bad Gateway",
    customer: "Rohan Verma",
    status: "In Progress",
    priority: "High",
    time: "45 mins ago",
  },
  {
    id: "demo-3",
    subject: "Unable to update team billing address",
    customer: "Priya Nair",
    status: "Waiting for Customer",
    priority: "Medium",
    time: "2 hours ago",
  },
  {
    id: "demo-4",
    subject: "Requesting invoice PDF for March",
    customer: "Karthik Iyer",
    status: "Resolved",
    priority: "Low",
    time: "5 hours ago",
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Overview of customer support tickets and LiteLLM AI usage.
          </p>
        </div>
        <Link
          href="/tickets/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Ticket
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {METRICS.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between"
          >
            <div>
              <p className="text-sm text-slate-500 font-medium">{label}</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{value}</p>
            </div>
            <div className={`p-2 rounded-lg bg-slate-50 ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tickets */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Activity
            </h2>
            <Link
              href="/tickets"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {RECENT_TICKETS.map((ticket) => (
              <Link
                key={ticket.id}
                href={`/tickets/${ticket.id}`}
                className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {ticket.subject}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {ticket.customer} · {ticket.time}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <PriorityBadge priority={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Tickets by Category
          </h2>
          <div className="space-y-4">
            {CATEGORY_BREAKDOWN.map(({ category, count, pct }) => (
              <div key={category}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700">{category}</span>
                  <span className="text-slate-500">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Usage Snapshot */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              AI Usage Snapshot (LiteLLM Gateway)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Placeholder metrics — will connect to live Supabase logs in Task 13.
            </p>
          </div>
          <Link
            href="/settings"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View usage logs
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-3">
            <Cpu className="h-5 w-5 text-indigo-600" />
            <div>
              <p className="text-xs text-slate-500">Total AI Calls</p>
              <p className="text-lg font-semibold text-slate-900">412</p>
            </div>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-3">
            <Zap className="h-5 w-5 text-amber-500" />
            <div>
              <p className="text-xs text-slate-500">Avg. Latency</p>
              <p className="text-lg font-semibold text-slate-900">680 ms</p>
            </div>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-3">
            <Coins className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500">Estimated Cost</p>
              <p className="text-lg font-semibold text-slate-900">$0.42</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
