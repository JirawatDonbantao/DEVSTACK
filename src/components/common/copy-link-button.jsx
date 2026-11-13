"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CopyLinkButton() {
  const [status, setStatus] = useState("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }
  return (
    <span className="inline-flex items-center gap-3">
      <Button variant="secondary" onClick={copy}>
        {status === "copied" ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
        <span key={status}>{status === "copied" ? "Link copied" : "Copy link"}</span>
      </Button>
      <span role="status" className="text-sm text-muted-foreground">{status === "failed" ? <span key="failed">Couldn’t copy. Copy the address bar instead.</span> : null}</span>
    </span>
  );
}
