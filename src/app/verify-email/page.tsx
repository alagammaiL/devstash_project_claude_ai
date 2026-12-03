"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState(() =>
    token ? "" : "This verification link is invalid or expired.",
  );

  async function handleVerify() {
    if (!token) {
      setError("This verification link is invalid or expired.");
      return;
    }

    setError("");
    setIsVerifying(true);

    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const result = (await response.json()) as {
        success: boolean;
        error?: string;
      };

      if (!response.ok || !result.success) {
        setError(result.error ?? "Unable to verify this email address.");
        return;
      }

      setIsVerified(true);
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <section className="w-full max-w-sm rounded-xl border border-border bg-card p-6 text-center shadow-xl">
        <h1 className="text-2xl font-semibold">
          {isVerified ? "Email verified" : "Verify your email"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isVerified
            ? "Your DevStash account is ready. You can now sign in."
            : "Confirm your email address to finish setting up your account."}
        </p>

        {error && (
          <p
            aria-live="polite"
            className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            {error}
          </p>
        )}

        {isVerified ? (
          <Link
            className={buttonVariants({ className: "mt-6 h-10 w-full" })}
            href="/sign-in?verified=1"
          >
            Continue to sign in
          </Link>
        ) : (
          <Button
            className="mt-6 h-10 w-full"
            disabled={isVerifying || !token}
            onClick={handleVerify}
            type="button"
          >
            {isVerifying ? "Verifying..." : "Verify email address"}
          </Button>
        )}
      </section>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailForm />
    </Suspense>
  );
}
