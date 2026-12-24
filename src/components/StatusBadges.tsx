import type {
  TicketCategory,
  TicketPriority,
  TicketSentiment,
  TicketStatus,
} from "@/types/support";

const STATUS_STYLES: Record<TicketStatus, string> = {
  Open: "bg-blue-50 text-blue-700 border-blue-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  "Waiting for Customer": "bg-purple-50 text-purple-700 border-purple-200",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  Low: "bg-slate-100 text-slate-700 border-slate-200",
  Medium: "bg-sky-50 text-sky-700 border-sky-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Critical: "bg-red-50 text-red-700 border-red-200",
};

const SENTIMENT_STYLES: Record<TicketSentiment, string> = {
  Positive: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Neutral: "bg-slate-100 text-slate-700 border-slate-200",
  Negative: "bg-rose-50 text-rose-700 border-rose-200",
  "Urgent/Frustrated": "bg-red-50 text-red-700 border-red-200",
};

function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${className}`}
    >
      {label}
    </span>
  );
}

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <Badge label={status} className={STATUS_STYLES[status]} />;
}

export function PriorityBadge({ priority }: { priority: TicketPriority | null }) {
  if (!priority) {
    return (
      <Badge
        label="Unassigned"
        className="bg-slate-50 text-slate-500 border-slate-200"
      />
    );
  }
  return <Badge label={priority} className={PRIORITY_STYLES[priority]} />;
}

export function SentimentBadge({
  sentiment,
}: {
  sentiment: TicketSentiment | null;
}) {
  if (!sentiment) return null;
  return <Badge label={sentiment} className={SENTIMENT_STYLES[sentiment]} />;
}

export function CategoryBadge({ category }: { category: TicketCategory | null }) {
  if (!category) {
    return (
      <Badge
        label="Uncategorized"
        className="bg-slate-50 text-slate-500 border-slate-200"
      />
    );
  }
  return (
    <Badge
      label={category}
      className="bg-indigo-50 text-indigo-700 border-indigo-200"
    />
  );
}
