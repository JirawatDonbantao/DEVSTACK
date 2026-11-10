"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const KEY = "devstack:last-explore";

/** Placed on Explore: remembers the current filtered list so detail pages can link back to it. */
export function RememberListUrl() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(() => {
    const search = searchParams.toString();
    try {
      window.sessionStorage.setItem(KEY, search ? `${pathname}?${search}` : pathname);
    } catch {
      // storage blocked: detail pages fall back to plain Explore
    }
  }, [pathname, searchParams]);
  return null;
}

function readLastList() {
  try {
    const value = window.sessionStorage.getItem(KEY);
    // Only accept our own list URL, never an arbitrary address.
    return value && value.startsWith("/technologies") && !value.startsWith("/technologies/") ? value : null;
  } catch {
    return null;
  }
}

/** "Back to results" when we know where the visitor came from, otherwise "Explore tools". */
export function BackToResults({ className }) {
  const last = useSyncExternalStore(() => () => {}, readLastList, () => null);
  return <Link href={last ?? "/technologies"} className={className}>{last ? "← Back to results" : "← Explore tools"}</Link>;
}
