import { z } from "zod";
import { normalizePhoneNumber } from "../utils/phone.utils.js";

const leadSources = [
  "website",
  "instagram",
  "facebook",
  "phone",
  "referral",
];

const leadStatuses = [
  "new",
  "contacted",
  "qualified",
  "closed_won",
  "closed_lost",
];

export const createLeadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(150, "Name cannot exceed 150 characters"),

  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .transform((phone, ctx) => {
      try {
        return normalizePhoneNumber(phone);
      } catch {
        ctx.addIssue({
          code: "custom",
          message: "Please provide a valid Canadian phone number",
        });

        return z.NEVER;
      }
    }),

  email: z
    .string()
    .trim()
    .email("Invalid email address")
    .max(255)
    .optional()
    .or(z.literal("")),

  source: z.enum(leadSources),

  budget: z
    .number()
    .finite()
    .nonnegative("Budget cannot be negative")
    .optional(),

  looking_for: z
    .string()
    .trim()
    .max(2000)
    .optional(),
});

export const getLeadsQuerySchema = z.object({
  status: z.enum(leadStatuses).optional(),

  source: z.enum(leadSources).optional(),

  page: z.coerce
    .number()
    .int()
    .positive()
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20),

  sort: z
    .enum(["created_at", "updated_at", "name"])
    .default("created_at"),

  order: z
    .enum(["asc", "desc"])
    .default("desc"),
});

export const leadIdSchema = z.object({
  id: z.string().uuid("Invalid lead ID"),
});


export const updateLeadSchema = z
  .object({
    status: z.enum(leadStatuses).optional(),
    note: z.string().trim().min(1).max(2000).optional(),
  })
  .refine(
    (data) => data.status !== undefined || data.note !== undefined,
    {
      message: "At least one field (status or note) must be provided",
    }
  );