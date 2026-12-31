import { beforeEach, describe, expect, it } from "vitest";
import {
  clearCapturedMailMessages,
  getCapturedMailMessages,
  sendPasswordResetEmailMessage,
  sendVerificationEmailMessage,
} from "@/server/mail";

describe("local/test mail transport", () => {
  beforeEach(() => {
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/test";
    process.env.MAIL_TRANSPORT = "memory";
    clearCapturedMailMessages();
  });

  it("captures verification and password-reset emails in memory during tests", async () => {
    await sendVerificationEmailMessage({
      to: "newuser@example.com",
      name: "New User",
      verificationUrl: "http://localhost:3000/verify-email?token=verify-123",
    });

    await sendPasswordResetEmailMessage({
      to: "newuser@example.com",
      name: "New User",
      resetUrl: "http://localhost:3000/reset-password?token=reset-456",
    });

    const messages = getCapturedMailMessages();
    expect(messages).toHaveLength(2);
    expect(messages[0]?.category).toBe("verification");
    expect(messages[0]?.text).toContain("verify-123");
    expect(messages[1]?.category).toBe("password-reset");
    expect(messages[1]?.text).toContain("reset-456");
  });
});
