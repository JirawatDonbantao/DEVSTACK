"use client";

import { useSyncExternalStore } from "react";

// Saved tools and stacks live in this browser's localStorage: no account, nothing sent to a server.
// The value is versioned so a future format change can be detected instead of misread.
const KEY = "devstack:saved:v1";
const EMPTY = Object.freeze({ tools: [], stacks: [] });
const listeners = new Set();
let cachedRaw;
let cachedValue = EMPTY;

function clean(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list.filter((item) => {
    const ok = item && typeof item.slug === "string" && typeof item.name === "string" && !seen.has(item.slug);
    if (ok) seen.add(item.slug);
    return ok;
  }).slice(0, 200);
}

export function parseSaved(raw) {
  if (!raw) return EMPTY;
  try {
    const parsed = JSON.parse(raw);
    return { tools: clean(parsed?.tools), stacks: clean(parsed?.stacks) };
  } catch {
    return EMPTY; // corrupted value: start again rather than crash
  }
}

function read() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cachedValue; // storage blocked: keep what is in memory
  }
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  cachedValue = parseSaved(raw);
  return cachedValue;
}

function write(value) {
  cachedValue = value;
  cachedRaw = JSON.stringify(value);
  try {
    window.localStorage.setItem(KEY, cachedRaw);
  } catch {
    // storage blocked: still works until the page is closed
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  // Another tab saved something: re-read.
  const onStorage = (event) => { if (event.key === KEY) listener(); };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** kind is "tools" or "stacks". */
export function useSaved() {
  const saved = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    saved,
    count: saved.tools.length + saved.stacks.length,
    has: (kind, slug) => saved[kind].some((item) => item.slug === slug),
    toggle: (kind, item) => {
      const current = read();
      const list = current[kind];
      const next = list.some((existing) => existing.slug === item.slug)
        ? list.filter((existing) => existing.slug !== item.slug)
        : [...list, { slug: item.slug, name: item.name }];
      write({ ...current, [kind]: next });
    },
    remove: (kind, slug) => {
      const current = read();
      write({ ...current, [kind]: current[kind].filter((item) => item.slug !== slug) });
    },
  };
}
