import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  inviteCode: z.string().trim().min(3).max(64),
  targetCalories: z.coerce.number().int().min(800).max(6000)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const profileSchema = z.object({
  displayName: z.string().trim().max(80).optional().or(z.literal("")),
  basalMetabolicRate: z.coerce.number().int().min(500).max(5000).optional().or(z.literal("")),
  targetCalories: z.coerce.number().int().min(800).max(6000),
  heightCm: z.coerce.number().int().min(50).max(260).optional().or(z.literal("")),
  weightKg: z.coerce.number().min(20).max(400).optional().or(z.literal(""))
});

export const mealSchema = z.object({
  mealType: z.enum(["breakfast", "lunch", "afternoon_tea", "dinner", "late_night", "snack"]),
  note: z.string().trim().max(500).optional(),
  imageBase64: z.string().min(100),
  imageMimeType: z.enum(["image/jpeg", "image/png", "image/webp"])
});
