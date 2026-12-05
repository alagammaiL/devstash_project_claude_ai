"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent, Suspense } from "react";
import { signIn } from "next-auth/react";
import { signInWithGitHub } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { credentialsSchema } from "@/lib/auth-validation";

function SignInForm() {
  const searchParams = useSearchParams();
  const [error, setError] = useState(() => {
    const authError = searchParams.get("error");
    if (!authError) {
      return "";
    }

    if (authError === "RateLimitExceeded") {
      return "Too many sign-in attempts. Please try again later.";
    }

    return authError === "OAuthAccountNotLinked"
      ? "This GitHub account could not be connected. Try signing in with your email and password, or use another GitHub account."
      : "Unable to sign in with GitHub. Please try again.";
  });
  const [notice, setNotice] = useState(() => {
    if (searchParams.get("verified") === "1") {
      return "Your email is verified. You can now sign in.";
    }

    if (searchParams.get("bypassed") === "1") {
      return "Account created. You can sign in now.";
    }

    return searchParams.get("registered") === "1"
      ? "Account created. Check your email for a verification link before signing in."
      : "";
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const authError = searchParams.get("error");
    if (authError) {
      window.history.replaceState({}, "", "/sign-in");
      return;
    }

    if (
      searchParams.get("registered") !== "1" &&
      searchParams.get("verified") !== "1" &&
      searchParams.get("bypassed") !== "1"
    ) {
      return;
    }

    window.history.replaceState({}, "", "/sign-in");

    const timeout = window.setTimeout(() => {
      setNotice("");
    }, 5000);

    return () => window.clearTimeout(timeout);
  }, [searchParams]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const parsed = credentialsSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form and try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signIn("credentials", {
        email: parsed.data.email,
        password: parsed.data.password,
        redirect: false,
        callbackUrl: "/dashboard",
      });

      if (result?.status === 429) {
        setError("Too many sign-in attempts. Please try again later.");
        return;
      }

      if (result?.error) {
        setError("Check your email and password.");
        return;
      }

      window.location.assign(result?.url ?? "/dashboard");
    } catch (error) {
      console.error("Sign-in request failed:", error);
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      {notice && (
        <div
          aria-live="polite"
          className="fixed right-4 top-4 z-50 max-w-sm rounded-lg border border-emerald-500/30 bg-card px-4 py-3 text-sm shadow-xl"
          role="status"
        >
          <p className="text-foreground">{notice}</p>
        </div>
      )}
      <section className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-xl">
        <div className="mb-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-sm font-bold text-white">
            DS
          </span>
          <h1 className="mt-4 text-2xl font-semibold">Sign in to DevStash</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Access your developer knowledge hub.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="email">
              Email
            </label>
            <Input
              id="email"
              name="email"
              placeholder="you@example.com"
              required
              type="email"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium" htmlFor="password">
                Password
              </label>
              <Link
                className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                href="/forgot-password"
              >
                Forgot password?
              </Link>
            </div>
            <Input id="password" name="password" required type="password" />
          </div>

          {error && (
            <p
              aria-live="polite"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <Button className="h-10 w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <form action={signInWithGitHub}>
          <Button className="h-10 w-full" type="submit" variant="outline">
            Sign in with GitHub
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          Need an account?{" "}
          <Link className="text-foreground underline underline-offset-4" href="/register">
            Register
          </Link>
        </p>
      </section>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  );
}
