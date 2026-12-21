import { z } from "zod";
import {
  addressSchema,
  emailSchema,
  nameSchema,
  phoneSchema,
} from "./common";

export const createCustomerSchema = z.object({
  fullName: nameSchema,
  phone: phoneSchema,
  email: emailSchema,
  address: addressSchema,
});

export const updateCustomerSchema = z.object({
  fullName: nameSchema.optional(),
  phone: phoneSchema.optional(),
  email: emailSchema.optional(),
  address: addressSchema.optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
