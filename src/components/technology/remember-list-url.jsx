"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const LIST_KEY = "devstack:last-explore";
const FROM_KEY = "devstack:opened-from-explore";

function save(key, value) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch {
    // storage blocked: detail pages fall back to plain "Explore tools"
  }
}

function load(key) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Placed on Explore. Remembers the current filtered list, and which tool the visitor opened from it,
 * so the detail page knows whether "Back to results" is true.
 */
export function RememberListUrl() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const search = searchParams.toString();
    save(LIST_KEY, search ? `${pathname}?${search}` : pathname);
    save(FROM_KEY, null);
  }, [pathname, searchParams]);

  useEffect(() => {
    function onClick(event) {
      const link = event.target instanceof Element ? event.target.closest("a[href^='/technologies/']") : null;
      if (link) save(FROM_KEY, link.getAttribute("href").slice("/technologies/".length));
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}

function readOrigin() {
  const list = load(LIST_KEY);
  // Only accept our own list URL, never an arbitrary address.
  const validList = list && list.startsWith("/technologies") && !list.startsWith("/technologies/") ? list : null;
  return `${validList ?? ""}|${load(FROM_KEY) ?? ""}`;
}

/**
 * "Back to results" only when this page was opened from an Explore list; it goes back in history so the
 * list keeps its scroll position. Otherwise a plain "Explore tools" link.
 */
export function BackToResults({ slug, className }) {
  const router = useRouter();
  const origin = useSyncExternalStore(() => () => {}, readOrigin, () => "|");
  const [list, from] = origin.split("|");
  const cameFromList = Boolean(list) && from === slug;

  if (!cameFromList) return <Link href="/technologies" className={className}>← Explore tools</Link>;
  return (
    <Link href={list} className={className} onClick={(event) => {
      if (window.history.length > 1) {
        event.preventDefault();
        save(FROM_KEY, null);
        router.back();
      }
    }}>
      ← Back to results
    </Link>
  );
}
