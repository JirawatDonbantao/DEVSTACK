import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-20 text-center sm:px-8">
      <h1 className="text-3xl font-bold tracking-[-0.02em]">Page not found.</h1>
      <p className="mt-3 text-muted-foreground">The address may have changed, or this tool isn’t in DEVSTACK yet.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg"><Link href="/technologies">Explore tools</Link></Button>
        <Button asChild size="lg" variant="secondary"><Link href="/">Return home</Link></Button>
      </div>
    </div>
  );
}
