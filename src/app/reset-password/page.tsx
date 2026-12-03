"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { passwordResetSchema } from "@/lib/auth-validation";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [error, setError] = useState(() =>
    token ? "" : "This reset link is invalid or expired.",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReset, setIsReset] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const parsed = passwordResetSchema.safeParse({
      token,
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form and try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = (await response.json()) as {
        success: boolean;
        error?: string;
      };

      if (!response.ok || !result.success) {
        setError(result.error ?? "Unable to reset your password.");
        return;
      }

      setIsReset(true);
    } catch {
      setError("Unable to reach the server. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <section className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-xl">
        <div className="mb-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-sm font-bold text-white">
            DS
          </span>
          <h1 className="mt-4 text-2xl font-semibold">
            {isReset ? "Password updated" : "Reset your password"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isReset
              ? "Your password has been changed. You can now sign in."
              : "Choose a new password for your DevStash account."}
          </p>
        </div>

        {isReset ? (
          <Link
            className={buttonVariants({ className: "h-10 w-full" })}
            href="/sign-in"
          >
            Continue to sign in
          </Link>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="password">
                New password
              </label>
              <Input
                autoComplete="new-password"
                id="password"
                name="password"
                required
                type="password"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="confirmPassword">
                Confirm new password
              </label>
              <Input
                autoComplete="new-password"
                id="confirmPassword"
                name="confirmPassword"
                required
                type="password"
              />
            </div>

            {error && (
              <p
                aria-live="polite"
                className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                role="alert"
              >
                {error}
              </p>
            )}

            <Button
              className="h-10 w-full"
              disabled={isSubmitting || !token}
              type="submit"
            >
              {isSubmitting ? "Updating password..." : "Update password"}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
