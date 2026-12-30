"use client";

import * as React from "react";
import { Activity, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HealthResponse {
  status: "ok" | "degraded";
  service: string;
  timestamp: string;
  checks: {
    database: "up" | "down";
  };
}

export function HealthCheckPanel({ initialHealth }: { initialHealth?: HealthResponse | null }) {
  const [health, setHealth] = React.useState<HealthResponse | null>(initialHealth ?? null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const runCheck = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/health", { cache: "no-store" });
      const data = (await response.json()) as HealthResponse;
      setHealth(data);
    } catch {
      setError("Could not reach /api/v1/health.");
    } finally {
      setLoading(false);
    }
  }, []);

  const isHealthy = health?.status === "ok" && health?.checks.database === "up";

  return (
    <div className="border-border bg-muted/40 flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <Activity className="text-primary h-4 w-4" aria-hidden="true" />
        <span className="text-sm font-medium">API & Database Health</span>
        {error ? (
          <Badge variant="destructive">
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Unreachable
          </Badge>
        ) : health ? (
          <Badge variant={isHealthy ? "success" : "destructive"}>
            {isHealthy ? (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isHealthy ? "Healthy (DB connected)" : "Degraded"}
          </Badge>
        ) : (
          <Badge variant="secondary">Not checked</Badge>
        )}
        {health && (
          <span className="text-muted-foreground text-xs">
            Last checked: {new Date(health.timestamp).toLocaleTimeString()}
          </span>
        )}
      </div>
      <Button variant="outline" size="sm" onClick={runCheck} disabled={loading}>
        {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
        {loading ? "Checking..." : "Re-check /api/v1/health"}
      </Button>
    </div>
  );
}
