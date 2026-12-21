import { z } from "zod";

export const PHONE_REGEX = /^\+?[0-9\s\-().]{7,20}$/;

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid identifier format");

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(120, "Name must be 120 characters or fewer");

export const phoneSchema = z
  .string()
  .trim()
  .regex(PHONE_REGEX, "Please enter a valid phone number");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please enter a valid email address")
  .max(180, "Email address is too long");

export const addressSchema = z
  .string()
  .trim()
  .min(5, "Address must be at least 5 characters")
  .max(400, "Address must be 400 characters or fewer");
