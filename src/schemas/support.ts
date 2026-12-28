import { z } from "zod";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_SENTIMENTS,
  TICKET_STATUSES,
} from "@/types/support";

export const createTicketSchema = z.object({
  customer_name: z.string().trim().min(2, "Customer name is required").max(120),
  customer_email: z.string().trim().email("Valid customer email is required"),
  subject: z.string().trim().min(4, "Subject must be at least 4 characters").max(200),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000),
});

export const updateTicketSchema = z
  .object({
    status: z.enum(TICKET_STATUSES).optional(),
    category: z.enum(TICKET_CATEGORIES).optional(),
    priority: z.enum(TICKET_PRIORITIES).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field (status, category, or priority) is required",
  });

export const createPolicySchema = z.object({
  title: z.string().trim().min(3).max(160),
  category: z.enum(["General", ...TICKET_CATEGORIES]),
  content: z.string().trim().min(10).max(3000),
});

// Structured AI output schemas (used in Tasks 9 & 10)
export const classificationOutputSchema = z.object({
  category: z.enum(TICKET_CATEGORIES),
  priority: z.enum(TICKET_PRIORITIES),
  sentiment: z.enum(TICKET_SENTIMENTS),
});

export const analysisOutputSchema = z.object({
  problem_summary: z.string().min(1),
  customer_requirements: z.array(z.string()).min(1),
  recommended_steps: z.array(z.string()).min(1),
});

export const validationOutputSchema = z.object({
  overall_status: z.enum(["pass", "needs_review"]),
  relevance: z.object({ passed: z.boolean(), notes: z.string() }),
  completeness: z.object({ passed: z.boolean(), notes: z.string() }),
  tone: z.object({ passed: z.boolean(), notes: z.string() }),
  policy_consistency: z.object({ passed: z.boolean(), notes: z.string() }),
  suggested_improvements: z.array(z.string()),
});
