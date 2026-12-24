export const TICKET_CATEGORIES = [
  "Billing",
  "Technical Support",
  "Account Issues",
  "Refunds",
  "Product Issues",
  "General Enquiries",
] as const;

export const TICKET_PRIORITIES = [
  "Low",
  "Medium",
  "High",
  "Critical",
] as const;

export const TICKET_SENTIMENTS = [
  "Positive",
  "Neutral",
  "Negative",
  "Urgent/Frustrated",
] as const;

export const TICKET_STATUSES = [
  "Open",
  "In Progress",
  "Waiting for Customer",
  "Resolved",
] as const;

export type TicketCategory = (typeof TICKET_CATEGORIES)[number];
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];
export type TicketSentiment = (typeof TICKET_SENTIMENTS)[number];
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export interface Customer {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Ticket {
  id: string;
  customer_id: string;
  subject: string;
  description: string;
  category: TicketCategory | null;
  priority: TicketPriority | null;
  sentiment: TicketSentiment | null;
  status: TicketStatus;
  created_at: string;
  updated_at: string;
  customer?: Customer;
}

export interface TicketMessage {
  id: string;
  ticket_id: string;
  sender_type: "customer" | "agent";
  content: string;
  created_at: string;
}

export interface AIAnalysis {
  id: string;
  ticket_id: string;
  problem_summary: string;
  customer_requirements: string[];
  recommended_steps: string[];
  model_used: string;
  created_at: string;
}

export interface ValidationCheck {
  passed: boolean;
  notes: string;
}

export interface ResponseValidationResult {
  overall_status: "pass" | "needs_review";
  relevance: ValidationCheck;
  completeness: ValidationCheck;
  tone: ValidationCheck;
  policy_consistency: ValidationCheck;
  suggested_improvements: string[];
}

export interface AIResponseDraft {
  id: string;
  ticket_id: string;
  content: string;
  status: "draft" | "approved" | "rejected";
  validation_result: ResponseValidationResult | null;
  model_used: string;
  created_at: string;
  updated_at: string;
}

export interface SupportPolicy {
  id: string;
  title: string;
  category: TicketCategory | "General";
  content: string;
  is_active: boolean;
  updated_at: string;
}

export interface AIUsageLog {
  id: string;
  ticket_id: string | null;
  operation: "classification" | "analysis" | "response_generation" | "validation";
  model_alias: string;
  model_used: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  latency_ms: number;
  estimated_cost_usd: number;
  status: "success" | "failure";
  error_message: string | null;
  created_at: string;
}

export interface DashboardStats {
  total_tickets: number;
  open_tickets: number;
  resolved_tickets: number;
  high_priority_tickets: number;
  category_distribution: { category: string; count: number }[];
  total_ai_calls: number;
  total_tokens: number;
  estimated_cost_usd: number;
  avg_latency_ms: number;
}
