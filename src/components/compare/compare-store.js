"use client";

import { useSyncExternalStore } from "react";

// The "+ Compare" picks live in sessionStorage so they survive moving between Explore and detail pages
// in the same tab, without an account or database. useSyncExternalStore keeps every button and the
// tray in sync when one of them changes the list.
export const MAX_COMPARE = 3;
const KEY = "devstack:compare";
const EMPTY = [];
const listeners = new Set();
let cachedRaw = null;
let cachedItems = EMPTY;

function read() {
  let raw = null;
  try {
    raw = window.sessionStorage.getItem(KEY);
  } catch {
    return cachedItems; // storage blocked: keep whatever is in memory
  }
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  try {
    const parsed = JSON.parse(raw ?? "[]");
    cachedItems = Array.isArray(parsed)
      ? parsed.filter((item) => item && typeof item.slug === "string" && typeof item.name === "string").slice(0, MAX_COMPARE)
      : EMPTY;
  } catch {
    cachedItems = EMPTY; // corrupted value: start again rather than crash
  }
  return cachedItems;
}

function write(items) {
  cachedItems = items;
  cachedRaw = JSON.stringify(items);
  try {
    window.sessionStorage.setItem(KEY, cachedRaw);
  } catch {
    // storage blocked: selection still works for this page view
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useCompareSelection() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    items,
    isFull: items.length >= MAX_COMPARE,
    has: (slug) => items.some((item) => item.slug === slug),
    toggle: (item) => {
      const current = read();
      if (current.some((existing) => existing.slug === item.slug)) write(current.filter((existing) => existing.slug !== item.slug));
      else if (current.length < MAX_COMPARE) write([...current, { slug: item.slug, name: item.name }]);
    },
    remove: (slug) => write(read().filter((item) => item.slug !== slug)),
    clear: () => write(EMPTY),
  };
}

export function compareHref(slugs) {
  return `/compare?items=${slugs.join(",")}`;
}
