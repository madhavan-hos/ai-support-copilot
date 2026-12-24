"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import {
  CategoryBadge,
  PriorityBadge,
  SentimentBadge,
  StatusBadge,
} from "@/components/StatusBadges";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketCategory,
  type TicketPriority,
  type TicketSentiment,
  type TicketStatus,
} from "@/types/support";

interface DemoTicket {
  id: string;
  subject: string;
  customer_name: string;
  customer_email: string;
  category: TicketCategory;
  priority: TicketPriority;
  sentiment: TicketSentiment;
  status: TicketStatus;
  created_at: string;
}

const DEMO_TICKETS: DemoTicket[] = [
  {
    id: "demo-1",
    subject: "Charged twice for monthly Pro subscription",
    customer_name: "Ananya Sharma",
    customer_email: "ananya.sharma@example.com",
    category: "Billing",
    priority: "Critical",
    sentiment: "Urgent/Frustrated",
    status: "Open",
    created_at: "12 mins ago",
  },
  {
    id: "demo-2",
    subject: "API webhook returning 502 Bad Gateway",
    customer_name: "Rohan Verma",
    customer_email: "rohan.verma@example.com",
    category: "Technical Support",
    priority: "High",
    sentiment: "Negative",
    status: "In Progress",
    created_at: "45 mins ago",
  },
  {
    id: "demo-3",
    subject: "Unable to update team billing address",
    customer_name: "Priya Nair",
    customer_email: "priya.nair@example.com",
    category: "Account Issues",
    priority: "Medium",
    sentiment: "Neutral",
    status: "Waiting for Customer",
    created_at: "2 hours ago",
  },
  {
    id: "demo-4",
    subject: "Requesting invoice PDF for March",
    customer_name: "Karthik Iyer",
    customer_email: "karthik.iyer@example.com",
    category: "General Enquiries",
    priority: "Low",
    sentiment: "Positive",
    status: "Resolved",
    created_at: "5 hours ago",
  },
  {
    id: "demo-5",
    subject: "Refund request for unused annual plan",
    customer_name: "Sneha Patel",
    customer_email: "sneha.patel@example.com",
    category: "Refunds",
    priority: "High",
    sentiment: "Negative",
    status: "Open",
    created_at: "1 day ago",
  },
];

export default function TicketsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const filteredTickets = useMemo(() => {
    return DEMO_TICKETS.filter((ticket) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ticket.subject.toLowerCase().includes(q) ||
        ticket.customer_name.toLowerCase().includes(q) ||
        ticket.customer_email.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "All" || ticket.status === statusFilter;
      const matchesCategory =
        categoryFilter === "All" || ticket.category === categoryFilter;
      const matchesPriority =
        priorityFilter === "All" || ticket.priority === priorityFilter;

      return (
        matchesSearch && matchesStatus && matchesCategory && matchesPriority
      );
    });
  }, [search, statusFilter, categoryFilter, priorityFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Tickets
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Search, filter, and open customer support tickets in the AI Copilot.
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

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subject or customer..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="All">All Statuses</option>
          {TICKET_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="All">All Categories</option>
          {TICKET_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="All">All Priorities</option>
          {TICKET_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
      </div>

      {/* Ticket Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="px-6 py-3">Ticket</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Sentiment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-6 py-3 text-right">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredTickets.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-slate-500"
                >
                  No tickets match your filters.
                </td>
              </tr>
            ) : (
              filteredTickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <Link
                      href={`/tickets/${ticket.id}`}
                      className="font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {ticket.subject}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {ticket.customer_name} · {ticket.customer_email}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <CategoryBadge category={ticket.category} />
                  </td>
                  <td className="px-4 py-4">
                    <PriorityBadge priority={ticket.priority} />
                  </td>
                  <td className="px-4 py-4">
                    <SentimentBadge sentiment={ticket.sentiment} />
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-6 py-4 text-right text-xs text-slate-500 whitespace-nowrap">
                    {ticket.created_at}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
