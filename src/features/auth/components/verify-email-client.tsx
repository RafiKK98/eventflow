"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function VerifyEmailClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const urlError = searchParams.get("error");
  const [status, setStatus] = React.useState<"loading" | "success" | "error">(
    urlError ? "error" : token ? "loading" : "success"
  );

  React.useEffect(() => {
    if (!token || urlError) return;
    let active = true;
    authClient
      .verifyEmail({ query: { token } })
      .then(({ error }) => {
        if (!active) return;
        setStatus(error ? "error" : "success");
      })
      .catch(() => {
        if (!active) return;
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [token, urlError]);

  if (status === "loading") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Verifying your email...</CardTitle>
          <CardDescription>Please wait while we confirm your verification link.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-6">
          <Loader2 className="text-primary h-6 w-6 animate-spin" aria-hidden="true" />
        </CardContent>
      </Card>
    );
  }

  if (status === "error") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Verification failed</CardTitle>
          <CardDescription>
            This verification link is invalid, expired, or has already been used.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription>Request a new verification email to continue.</AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter>
          <Button asChild className="w-full">
            <Link href="/verify-pending">Resend verification email</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Email verified</CardTitle>
        <CardDescription>Your EventFlow email address has been confirmed.</CardDescription>
      </CardHeader>
      <CardContent>
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Account ready</AlertTitle>
          <AlertDescription>You can now sign in with your email and password.</AlertDescription>
        </Alert>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href="/login">Sign in</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
