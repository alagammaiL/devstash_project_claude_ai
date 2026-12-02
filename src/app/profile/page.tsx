import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/sign-in");
  }

  return (
    <main className="mx-auto w-full max-w-xl px-6 py-12">
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-4">
          <Avatar
            className="size-16"
            image={session.user.image}
            name={session.user.name}
          />
          <div>
            <h1 className="text-2xl font-semibold">
              {session.user.name ?? "DevStash User"}
            </h1>
            <p className="text-sm text-muted-foreground">{session.user.email}</p>
          </div>
        </div>
        <Button className="mt-6" render={<Link href="/dashboard" />}>
          Back to dashboard
        </Button>
      </section>
    </main>
  );
}
