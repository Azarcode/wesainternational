import { z } from "zod";
import { ALL_MODULES, type ModulePermission } from "@/types/permissions";
import { emailSchema, nameSchema, phoneSchema } from "./common";

const moduleEnum = z.enum(
  ALL_MODULES as [ModulePermission, ...ModulePermission[]]
);

const optionalStaffPhoneSchema = z
  .union([z.literal(""), phoneSchema])
  .optional()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  });

export const createStaffSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: optionalStaffPhoneSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
  permissions: z.array(moduleEnum).default([]),
  isActive: z.boolean().optional().default(true),
});

export const updateStaffSchema = z.object({
  name: nameSchema.optional(),
  email: emailSchema.optional(),
  phone: optionalStaffPhoneSchema,
});

export const updateStaffPermissionsSchema = z.object({
  permissions: z.array(moduleEnum),
});

export const toggleStaffStatusSchema = z.object({
  isActive: z.boolean(),
});

export const resetStaffPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password is too long"),
    confirmPassword: z.string().min(1, "Please confirm the password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
export type UpdateStaffPermissionsInput = z.infer<
  typeof updateStaffPermissionsSchema
>;
export type ResetStaffPasswordInput = z.infer<typeof resetStaffPasswordSchema>;
