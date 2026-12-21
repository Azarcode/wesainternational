import { z } from "zod";
import { ENQUIRY_STATUSES } from "@/types/entities";
import {
  addressSchema,
  emailSchema,
  nameSchema,
  phoneSchema,
} from "./common";

export const publicEnquirySchema = z.object({
  fullName: nameSchema,
  phone: phoneSchema,
  email: emailSchema,
  address: addressSchema,
  message: z
    .string()
    .trim()
    .min(10, "Please describe your requirements (at least 10 characters)")
    .max(2000, "Message must be 2000 characters or fewer"),
  website: z.string().max(0, "Spam detected").optional().default(""),
  submittedAtToken: z.number().optional(),
});

export const createEnquirySchema = z.object({
  fullName: nameSchema,
  phone: phoneSchema,
  email: emailSchema,
  address: addressSchema,
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters")
    .max(2000, "Message must be 2000 characters or fewer"),
  status: z.enum(ENQUIRY_STATUSES).optional().default("Pending"),
  internalNotes: z
    .string()
    .trim()
    .max(4000, "Internal notes are too long")
    .optional()
    .default(""),
});

export const updateEnquirySchema = z.object({
  fullName: nameSchema.optional(),
  phone: phoneSchema.optional(),
  email: emailSchema.optional(),
  address: addressSchema.optional(),
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters")
    .max(2000, "Message must be 2000 characters or fewer")
    .optional(),
  internalNotes: z
    .string()
    .trim()
    .max(4000, "Internal notes are too long")
    .optional(),
});

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES),
});

export type PublicEnquiryInput = z.infer<typeof publicEnquirySchema>;
export type CreateEnquiryInput = z.infer<typeof createEnquirySchema>;
export type UpdateEnquiryInput = z.infer<typeof updateEnquirySchema>;
export type UpdateEnquiryStatusInput = z.infer<typeof updateEnquiryStatusSchema>;
