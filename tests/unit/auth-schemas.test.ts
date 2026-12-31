import { describe, expect, it } from "vitest";
import {
  DEFAULT_GLOBAL_ROLE,
  GLOBAL_ROLES,
  isValidGlobalRole,
  normalizedEmailSchema,
  resetPasswordSchema,
  signUpSchema,
  updateProfileSchema,
} from "@/schemas/auth";

describe("auth schemas and global roles", () => {
  it("defaults global role to ATTENDEE", () => {
    expect(DEFAULT_GLOBAL_ROLE).toBe("ATTENDEE");
    expect(GLOBAL_ROLES).toEqual([
      "PLATFORM_ADMIN",
      "ORGANIZER",
      "EVENT_MANAGER",
      "CHECK_IN_STAFF",
      "ATTENDEE",
    ]);
  });

  it("validates global roles strictly", () => {
    expect(isValidGlobalRole("PLATFORM_ADMIN")).toBe(true);
    expect(isValidGlobalRole("ATTENDEE")).toBe(true);
    expect(isValidGlobalRole("SUPERUSER")).toBe(false);
    expect(isValidGlobalRole(null)).toBe(false);
  });

  it("normalizes email to trimmed lowercase", () => {
    expect(normalizedEmailSchema.parse("  User.Name@Example.COM ")).toBe("user.name@example.com");
  });

  it("enforces minimum password length on sign-up", () => {
    const result = signUpSchema.safeParse({
      name: "Test User",
      email: "test@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("requires matching passwords on reset", () => {
    const mismatch = resetPasswordSchema.safeParse({
      token: "valid-token",
      newPassword: "StrongPassword1!",
      confirmPassword: "DifferentPassword1!",
    });
    expect(mismatch.success).toBe(false);
  });

  it("strictly rejects privileged fields in updateProfileSchema", () => {
    const roleEscalation = updateProfileSchema.safeParse({
      name: "Amina Rahman",
      role: "PLATFORM_ADMIN",
    });
    expect(roleEscalation.success).toBe(false);

    const verificationTamper = updateProfileSchema.safeParse({
      name: "Amina Rahman",
      emailVerified: true,
    });
    expect(verificationTamper.success).toBe(false);

    const valid = updateProfileSchema.safeParse({ name: "Amina Rahman" });
    expect(valid.success).toBe(true);
  });
});
