import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { VerifyPendingClient } from "@/features/auth/components/verify-pending-client";

export const metadata: Metadata = {
  title: "Verification pending",
};

export default function VerifyPendingPage() {
  return (
    <Suspense fallback={<Skeleton className="h-72 w-full rounded-xl" />}>
      <VerifyPendingClient />
    </Suspense>
  );
}
