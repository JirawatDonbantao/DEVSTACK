import Link from "next/link";
import { Button } from "@/components/ui/button";

// Shown for routes we know about but have not built yet, so saved links explain themselves.
export function Unavailable({ feature }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-20 text-center sm:px-8">
      <h1 className="text-3xl font-bold tracking-[-0.02em]">{feature} isn’t available yet.</h1>
      <p className="mt-3 text-muted-foreground">You can explore tools and read their details.</p>
      <Button asChild size="lg" className="mt-8"><Link href="/technologies">Explore tools</Link></Button>
    </div>
  );
}
