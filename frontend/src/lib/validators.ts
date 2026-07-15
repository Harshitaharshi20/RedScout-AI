import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords must match",
  path: ["confirmPassword"],
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const jobCreateSchema = z.object({
  title: z.string().min(2, "Job title is required"),
  department: z.string().optional(),
  location: z.string().optional(),
  employment_type: z.string().optional(),
  experience_level: z.string().optional(),
  salary_range: z.string().optional(),
  description_raw: z.string().min(10, "Description must be at least 10 characters"),
});

export type JobCreateInput = z.infer<typeof jobCreateSchema>;
