import { describe, expect, it } from "vitest";
import { parsePublicEnv, parseServerEnv } from "@/schemas/env";

describe("environment validation schemas", () => {
  it("accepts valid PostgreSQL and AMQP URLs", () => {
    const parsed = parseServerEnv({
      NODE_ENV: "development",
      APP_URL: "http://localhost:3000",
      DATABASE_URL: "postgresql://user:pass@example-pooler.neon.tech/neondb?sslmode=require",
      DATABASE_URL_UNPOOLED: "postgresql://user:pass@example.neon.tech/neondb?sslmode=require",
      DB_POOL_MAX: "5",
      RABBITMQ_URL: "amqp://eventflow:secret@127.0.0.1:5672/eventflow",
    });

    expect(parsed.NODE_ENV).toBe("development");
    expect(parsed.DB_POOL_MAX).toBe(5);
  });

  it("rejects non-PostgreSQL DATABASE_URL values", () => {
    expect(() =>
      parseServerEnv({
        DATABASE_URL: "mysql://user:pass@localhost:3306/eventflow",
      })
    ).toThrow(/PostgreSQL/);
  });

  it("rejects missing DATABASE_URL", () => {
    expect(() => parseServerEnv({})).toThrow();
  });

  it("rejects excessive DB_POOL_MAX values", () => {
    expect(() =>
      parseServerEnv({
        DATABASE_URL: "postgresql://user:pass@example.neon.tech/neondb",
        DB_POOL_MAX: "100",
      })
    ).toThrow();
  });

  it("parses public env with default URL", () => {
    const parsed = parsePublicEnv({});
    expect(parsed.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
  });
});
