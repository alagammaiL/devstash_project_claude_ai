"use client";

import { useState, type FormEvent } from "react";
import { signIn, signOut } from "next-auth/react";
import { CalendarDays, Folder, KeyRound, Link, Trash2 } from "lucide-react";
import type { ProfileData } from "@/lib/db/profile";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ProfileContentProps {
  profile: ProfileData;
}

export default function ProfileContent({ profile }: ProfileContentProps) {
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [isLinkingGitHub, setIsLinkingGitHub] = useState(false);
  const [githubLinkError, setGitHubLinkError] = useState("");

  async function handleGitHubLink() {
    setIsLinkingGitHub(true);
    setGitHubLinkError("");
    try {
      await signIn("github", { callbackUrl: "/profile" });
    } catch {
      setIsLinkingGitHub(false);
      setGitHubLinkError("Unable to start GitHub sign-in. Please try again.");
    }
  }

  async function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    setIsChangingPassword(true);
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: formData.get("currentPassword"),
          password: formData.get("password"),
          confirmPassword: formData.get("confirmPassword"),
        }),
      });
      const result = (await response.json()) as {
        success: boolean;
        error?: string;
      };
      if (!response.ok || !result.success) {
        setPasswordError(result.error ?? "Unable to change password.");
        return;
      }

      form.reset();
      setPasswordSuccess("Password changed successfully.");
    } catch {
      setPasswordError("Unable to reach the server. Try again.");
    } finally {
      setIsChangingPassword(false);
    }
  }

  async function handleDeleteAccount() {
    setIsDeleting(true);
    setDeleteError("");
    try {
      const response = await fetch("/api/auth/delete-account", {
        method: "DELETE",
      });
      const result = (await response.json()) as {
        success: boolean;
        error?: string;
      };
      if (!response.ok || !result.success) {
        setDeleteError(result.error ?? "Unable to delete account.");
        return;
      }
      await signOut({ redirectTo: "/sign-in" });
    } catch {
      setDeleteError("Unable to reach the server. Try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  const joinedDate = new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(profile.createdAt);

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-6 py-8">
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar
            className="size-20"
            image={profile.image}
            name={profile.name}
          />
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold">
              {profile.name ?? "DevStash User"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{profile.email}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays aria-hidden="true" className="size-4" />
              Joined {joinedDate}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-blue-500/10 text-blue-400">
              <Folder aria-hidden="true" className="size-5" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{profile.totalItems}</p>
              <p className="text-sm text-muted-foreground">Total items</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <Folder aria-hidden="true" className="size-5" />
            </div>
            <div>
              <p className="text-2xl font-semibold">
                {profile.totalCollections}
              </p>
              <p className="text-sm text-muted-foreground">Collections</p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">Items by type</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {profile.itemTypes.map((itemType) => (
            <div
              className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
              key={itemType.id}
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: itemType.color }}
                />
                <span className="text-sm capitalize">
                  {itemType.name === "snippet"
                    ? "Snippets"
                    : itemType.name === "prompt"
                      ? "Prompts"
                      : itemType.name === "command"
                        ? "Commands"
                        : itemType.name === "note"
                          ? "Notes"
                          : itemType.name === "link"
                            ? "Links"
                            : itemType.name === "file"
                              ? "Files"
                              : "Images"}
                </span>
              </div>
              <span className="text-sm font-medium">{itemType.count}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">Account actions</h2>
        <div className="mt-4 border-b border-border pb-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium">GitHub account</p>
              <p className="text-sm text-muted-foreground">
                {profile.hasGitHubAccount
                  ? "GitHub is connected to your account."
                  : "Connect GitHub to sign in with it next time."}
              </p>
            </div>
            {!profile.hasGitHubAccount && (
              <Button
                disabled={isLinkingGitHub}
                onClick={handleGitHubLink}
                type="button"
                variant="outline"
              >
                <Link aria-hidden="true" />
                {isLinkingGitHub ? "Connecting..." : "Connect"}
              </Button>
            )}
          </div>
          {githubLinkError && (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {githubLinkError}
            </p>
          )}
        </div>
        {profile.hasPassword && (
          <div className="mt-4 border-b border-border pb-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium">Change password</p>
                <p className="text-sm text-muted-foreground">
                  Update the password used to sign in.
                </p>
              </div>
              <Button
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                type="button"
                variant="outline"
              >
                <KeyRound aria-hidden="true" />
                {showPasswordForm ? "Cancel" : "Change"}
              </Button>
            </div>
            {showPasswordForm && (
              <form
                className="mt-4 max-w-md space-y-3"
                onSubmit={handlePasswordChange}
              >
                <Input
                  aria-label="Current password"
                  autoComplete="current-password"
                  name="currentPassword"
                  placeholder="Current password"
                  required
                  type="password"
                />
                <Input
                  aria-label="New password"
                  autoComplete="new-password"
                  name="password"
                  placeholder="New password"
                  required
                  type="password"
                />
                <Input
                  aria-label="Confirm new password"
                  autoComplete="new-password"
                  name="confirmPassword"
                  placeholder="Confirm new password"
                  required
                  type="password"
                />
                {passwordError && (
                  <p className="text-sm text-destructive" role="alert">
                    {passwordError}
                  </p>
                )}
                {passwordSuccess && (
                  <p className="text-sm text-emerald-400" role="status">
                    {passwordSuccess}
                  </p>
                )}
                <Button disabled={isChangingPassword} type="submit">
                  {isChangingPassword ? "Saving..." : "Save password"}
                </Button>
              </form>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-destructive">Delete account</p>
            <p className="text-sm text-muted-foreground">
              Permanently remove your account and all DevStash data.
            </p>
          </div>
          <Button
            onClick={() => setShowDeleteConfirmation(true)}
            type="button"
            variant="destructive"
          >
            <Trash2 aria-hidden="true" />
            Delete
          </Button>
        </div>

        {showDeleteConfirmation && (
          <div
            aria-live="assertive"
            className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 p-4"
            role="alert"
          >
            <p className="text-sm font-medium">
              Permanently delete this account?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              This action cannot be undone.
            </p>
            {deleteError && (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {deleteError}
              </p>
            )}
            <div className="mt-4 flex gap-2">
              <Button
                disabled={isDeleting}
                onClick={handleDeleteAccount}
                type="button"
                variant="destructive"
              >
                {isDeleting ? "Deleting..." : "Yes, delete account"}
              </Button>
              <Button
                onClick={() => setShowDeleteConfirmation(false)}
                type="button"
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
