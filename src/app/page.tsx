import {
  CheckCircle2,
  Database,
  Layers,
  MessageSquareCode,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EventFlowLogo } from "@/components/shared/eventflow-logo";
import { HealthCheckPanel } from "@/components/shared/health-check-panel";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { pingDatabase } from "@/server/db";

export const dynamic = "force-dynamic";

async function getInitialHealth() {
  const timestamp = new Date().toISOString();
  try {
    await pingDatabase();
    return {
      status: "ok" as const,
      service: "eventflow",
      timestamp,
      checks: { database: "up" as const },
    };
  } catch {
    return {
      status: "degraded" as const,
      service: "eventflow",
      timestamp,
      checks: { database: "down" as const },
    };
  }
}

const foundationCards = [
  {
    title: "Next.js Modular Monolith",
    description:
      "App Router with React Server Components, strict TypeScript, and standalone output.",
    icon: Layers,
    status: "Ready",
  },
  {
    title: "Neon PostgreSQL & Drizzle",
    description:
      "Pooled runtime queries with pg driver, direct unpooled migrations via Drizzle Kit.",
    icon: Database,
    status: "Connected",
  },
  {
    title: "Native RabbitMQ",
    description:
      "Windows-native Erlang & RabbitMQ 4.4 with management UI and dedicated EventFlow vhost.",
    icon: MessageSquareCode,
    status: "Configured",
  },
  {
    title: "Jenkins CI Pipeline",
    description:
      "PowerShell-compatible Jenkinsfile for lint, format, typecheck, tests, DB checks, and build.",
    icon: Workflow,
    status: "Ready",
  },
];

export default async function HomePage() {
  const initialHealth = await getInitialHealth();

  return (
    <div className="bg-background min-h-screen">
      <header className="border-border bg-card/80 sticky top-0 z-10 border-b backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <EventFlowLogo />
          <div className="flex items-center gap-3">
            <Badge variant="accent">M0 Foundation</Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6">
        <section className="space-y-4">
          <Badge variant="secondary" className="gap-1.5">
            <CheckCircle2 className="text-success h-3.5 w-3.5" aria-hidden="true" />
            Indigo &amp; Violet Design System Active
          </Badge>
          <h1 className="text-foreground max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">
            Event discovery, reservation, ticketing, and check-in — engineered for reliability.
          </h1>
          <p className="text-muted-foreground max-w-2xl text-base sm:text-lg">
            EventFlow&apos;s M0 foundation is live with Next.js App Router, Tailwind CSS v4,
            source-owned shadcn/ui primitives, Neon PostgreSQL via Drizzle ORM, native RabbitMQ, and
            Jenkins CI.
          </p>
        </section>

        <HealthCheckPanel initialHealth={initialHealth} />

        <section aria-label="Foundation components" className="grid gap-4 sm:grid-cols-2">
          {foundationCards.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title}>
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
                  <div className="bg-accent text-accent-foreground flex h-10 w-10 items-center justify-center rounded-lg">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <Badge variant="success">{item.status}</Badge>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <Separator />

        <Alert variant="info">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>M0 Scope Boundary</AlertTitle>
          <AlertDescription>
            Authentication (M1), organizations (M2), events (M3), ticketing (M4–M5), reservations
            (M6), QR check-in (M7), and asynchronous RabbitMQ workers (M8) are intentionally not
            started yet.
          </AlertDescription>
        </Alert>
      </main>

      <footer className="border-border mt-12 border-t py-6">
        <div className="text-muted-foreground mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 text-xs sm:flex-row sm:items-center sm:px-6">
          <span>EventFlow &middot; M0 Foundation</span>
          <span>Local development: Windows native (no Docker required)</span>
        </div>
      </footer>
    </div>
  );
}
