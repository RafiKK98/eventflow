"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2, LogOut, ShieldCheck } from "lucide-react";
import {
  updateProfileSchema,
  type AuthenticatedUser,
  type UpdateProfileInput,
} from "@/schemas/auth";
import { authClient } from "@/lib/auth-client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export function ProfilePanel({ initialUser }: { initialUser: AuthenticatedUser }) {
  const router = useRouter();
  const [user, setUser] = React.useState<AuthenticatedUser>(initialUser);
  const [saveSuccess, setSaveSuccess] = React.useState<string | null>(null);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: initialUser.name },
  });

  const onSubmit = async (values: UpdateProfileInput) => {
    setSaveSuccess(null);
    setSaveError(null);

    const response = await fetch("/api/v1/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: values.name }),
    });

    if (response.status === 401) {
      router.push("/login");
      return;
    }

    const data = (await response.json()) as {
      user?: AuthenticatedUser;
      error?: { message?: string };
    };

    if (!response.ok || !data.user) {
      setSaveError(data.error?.message ?? "Unable to update your profile. Please try again.");
      return;
    }

    setUser(data.user);
    reset({ name: data.user.name });
    setSaveSuccess("Your profile has been updated.");
    router.refresh();
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-2xl">{user.name}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{user.role}</Badge>
            <Badge variant={user.emailVerified ? "success" : "warning"}>
              {user.emailVerified ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Verified
                </>
              ) : (
                "Unverified"
              )}
            </Badge>
          </div>
        </CardHeader>

        <Separator />

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <CardContent className="space-y-4 pt-6">
            {saveSuccess && (
              <Alert variant="success">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <AlertDescription>{saveSuccess}</AlertDescription>
              </Alert>
            )}
            {saveError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <AlertDescription>{saveError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="profile-name">Display name</Label>
              <Input
                id="profile-name"
                type="text"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-destructive text-xs" role="alert">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-email">Email address</Label>
              <Input id="profile-email" type="email" value={user.email} disabled readOnly />
              <p className="text-muted-foreground text-xs">
                Email changes are intentionally deferred until post-M1 verification workflows.
              </p>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <Button type="submit" disabled={isSubmitting || !isDirty}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
            <Button type="button" variant="outline" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              {loggingOut ? "Signing out..." : "Sign out"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Alert variant="info">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        <AlertDescription>
          Account role (<strong>{user.role}</strong>) and verification status are managed strictly
          server-side and cannot be changed from this form.
        </AlertDescription>
      </Alert>
    </div>
  );
}
