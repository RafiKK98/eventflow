import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * Minimal M0 foundation table used solely to verify Drizzle ORM schema
 * generation, direct Neon migrations, and server-side connectivity.
 *
 * Feature tables (users, organizations, events, tickets, reservations, etc.)
 * are intentionally deferred to M1+.
 */
export const systemMetadata = pgTable("system_metadata", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type SystemMetadata = typeof systemMetadata.$inferSelect;
export type NewSystemMetadata = typeof systemMetadata.$inferInsert;
