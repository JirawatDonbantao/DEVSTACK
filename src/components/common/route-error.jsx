"use client";

import { ErrorState } from "@/components/common/states";
import { Button } from "@/components/ui/button";

export function RouteError({ retry }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <ErrorState
        headingLevel={1}
        title="Something interrupted this page"
        description="Your saved data is safe. Try loading this page again."
        action={<Button onClick={retry}>Try again</Button>}
      />
    </div>
  );
}
