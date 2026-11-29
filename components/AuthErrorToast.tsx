"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

/**
 * Isolated sub-component so `useSearchParams` stays behind a Suspense boundary
 * during static generation (a Next.js App Router requirement).
 */
export function AuthErrorToast() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const error = searchParams.get("error");
    if (error === "auth") {
      toast.error(
        "We couldn\u2019t verify your login link. It may have expired. Try logging in again.",
      );
    } else if (error === "email_taken") {
      toast.error("That email is already registered. Try logging in instead.");
    }
  }, [searchParams]);

  return null;
}
