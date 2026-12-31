import "server-only";
import { parseServerEnv, type ServerEnv } from "@/schemas/env";

let cachedServerEnv: ServerEnv | null = null;

/**
 * Lazily validates and returns server-only environment variables.
 * Lazy parsing keeps `next build` safe when runtime secrets are injected later.
 */
export function getServerEnv(): ServerEnv {
  if (!cachedServerEnv) {
    cachedServerEnv = parseServerEnv({
      NODE_ENV: process.env.NODE_ENV,
      APP_URL: process.env.APP_URL,
      DATABASE_URL: process.env.DATABASE_URL,
      DATABASE_URL_UNPOOLED: process.env.DATABASE_URL_UNPOOLED,
      DB_POOL_MAX: process.env.DB_POOL_MAX,
      RABBITMQ_URL: process.env.RABBITMQ_URL,
      BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
      BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
      MAIL_FROM: process.env.MAIL_FROM,
      MAIL_TRANSPORT: process.env.MAIL_TRANSPORT,
      MAIL_PROVIDER_API_KEY: process.env.MAIL_PROVIDER_API_KEY,
      TRUST_PROXY: process.env.TRUST_PROXY,
    });
  }
  return cachedServerEnv;
}

export function resetServerEnvCacheForTests() {
  cachedServerEnv = null;
}
