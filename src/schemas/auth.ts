import { z } from "zod";

export const GLOBAL_ROLES = [
  "PLATFORM_ADMIN",
  "ORGANIZER",
  "EVENT_MANAGER",
  "CHECK_IN_STAFF",
  "ATTENDEE",
] as const;

export type GlobalRole = (typeof GLOBAL_ROLES)[number];

export const DEFAULT_GLOBAL_ROLE: GlobalRole = "ATTENDEE";

export const globalRoleSchema = z.enum(GLOBAL_ROLES);

export const normalizedEmailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address")
  .max(254, "Email must be at most 254 characters")
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters");

export const displayNameSchema = z
  .string()
  .trim()
  .min(2, "Display name must be at least 2 characters")
  .max(80, "Display name must be at most 80 characters");

export const signUpSchema = z.object({
  name: displayNameSchema,
  email: normalizedEmailSchema,
  password: passwordSchema,
});

export const signInSchema = z.object({
  email: normalizedEmailSchema,
  password: z.string().min(1, "Password is required").max(128),
});

export const forgotPasswordSchema = z.object({
  email: normalizedEmailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1, "Reset token is missing or invalid"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const resendVerificationSchema = z.object({
  email: normalizedEmailSchema,
});

/**
 * Only explicitly permitted profile fields are accepted.
 * Strictly strips/ignores unknown keys so clients cannot escalate `role`,
 * toggle `emailVerified`, or mutate `id`/`email`.
 */
export const updateProfileSchema = z
  .object({
    name: displayNameSchema,
  })
  .strict();

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: GlobalRole;
  image: string | null;
  createdAt: string;
  updatedAt: string;
}

export function isValidGlobalRole(value: unknown): value is GlobalRole {
  return typeof value === "string" && (GLOBAL_ROLES as readonly string[]).includes(value);
}
