import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getServerEnv } from "@/server/env";

export interface MailMessage {
  id: string;
  to: string;
  from: string;
  subject: string;
  text: string;
  html: string;
  category: "verification" | "password-reset" | "general";
  sentAt: string;
}

export interface MailTransport {
  send(message: Omit<MailMessage, "id" | "sentAt" | "from">): Promise<MailMessage>;
}

const LOCAL_MAIL_DIR = path.join(process.cwd(), ".eventflow-mail");
const LOCAL_MAIL_FILE = path.join(LOCAL_MAIL_DIR, "outbox.jsonl");

const inMemoryMessages: MailMessage[] = [];

export function getCapturedMailMessages(): readonly MailMessage[] {
  return inMemoryMessages;
}

export function clearCapturedMailMessages(): void {
  inMemoryMessages.length = 0;
}

class LocalFileMailTransport implements MailTransport {
  async send(input: Omit<MailMessage, "id" | "sentAt" | "from">): Promise<MailMessage> {
    const env = getServerEnv();
    const message: MailMessage = {
      id: crypto.randomUUID(),
      from: env.MAIL_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
      category: input.category,
      sentAt: new Date().toISOString(),
    };

    // Never persist verification/reset tokens to local disk in production.
    if (env.NODE_ENV !== "production") {
      inMemoryMessages.push(message);
      await fs.mkdir(LOCAL_MAIL_DIR, { recursive: true });
      await fs.appendFile(LOCAL_MAIL_FILE, `${JSON.stringify(message)}\n`, "utf8");
    }

    return message;
  }
}

class MemoryMailTransport implements MailTransport {
  async send(input: Omit<MailMessage, "id" | "sentAt" | "from">): Promise<MailMessage> {
    const env = getServerEnv();
    const message: MailMessage = {
      id: crypto.randomUUID(),
      from: env.MAIL_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
      category: input.category,
      sentAt: new Date().toISOString(),
    };
    inMemoryMessages.push(message);
    return message;
  }
}

class LogOnlyMailTransport implements MailTransport {
  async send(input: Omit<MailMessage, "id" | "sentAt" | "from">): Promise<MailMessage> {
    const env = getServerEnv();
    const message: MailMessage = {
      id: crypto.randomUUID(),
      from: env.MAIL_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
      category: input.category,
      sentAt: new Date().toISOString(),
    };
    // Safe structured log: never logs message body, links, or tokens.
    console.info(
      JSON.stringify({
        event: "mail.queued",
        id: message.id,
        category: message.category,
        sentAt: message.sentAt,
      })
    );
    return message;
  }
}

let activeTransport: MailTransport | null = null;

export function getMailTransport(): MailTransport {
  if (!activeTransport) {
    const env = getServerEnv();
    if (env.MAIL_TRANSPORT === "memory" || env.NODE_ENV === "test") {
      activeTransport = new MemoryMailTransport();
    } else if (env.MAIL_TRANSPORT === "log" || env.NODE_ENV === "production") {
      activeTransport = new LogOnlyMailTransport();
    } else {
      activeTransport = new LocalFileMailTransport();
    }
  }
  return activeTransport;
}

export function setMailTransportForTests(transport: MailTransport | null): void {
  activeTransport = transport;
}

export async function sendVerificationEmailMessage(params: {
  to: string;
  name: string;
  verificationUrl: string;
}) {
  const transport = getMailTransport();
  return transport.send({
    to: params.to,
    subject: "Verify your EventFlow email address",
    category: "verification",
    text: `Hi ${params.name},\n\nVerify your EventFlow email address by opening this link:\n${params.verificationUrl}\n\nThis link expires in 1 hour and can only be used once.`,
    html: `<p>Hi ${escapeHtml(params.name)},</p><p>Verify your EventFlow email address by clicking the link below:</p><p><a href="${escapeHtml(params.verificationUrl)}">Verify Email Address</a></p><p>This link expires in 1 hour and can only be used once.</p>`,
  });
}

export async function sendPasswordResetEmailMessage(params: {
  to: string;
  name: string;
  resetUrl: string;
}) {
  const transport = getMailTransport();
  return transport.send({
    to: params.to,
    subject: "Reset your EventFlow password",
    category: "password-reset",
    text: `Hi ${params.name},\n\nWe received a request to reset your EventFlow password. Open this link to choose a new password:\n${params.resetUrl}\n\nThis link expires in 1 hour and can only be used once. If you did not request this, you can safely ignore this email.`,
    html: `<p>Hi ${escapeHtml(params.name)},</p><p>We received a request to reset your EventFlow password. Click the link below to choose a new password:</p><p><a href="${escapeHtml(params.resetUrl)}">Reset Password</a></p><p>This link expires in 1 hour and can only be used once. If you did not request this, you can safely ignore this email.</p>`,
  });
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
