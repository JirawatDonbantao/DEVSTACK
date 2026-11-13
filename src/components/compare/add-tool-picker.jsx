"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";

// Small search box that adds a tool to the comparison by changing the URL.
// `options` comes from the server as plain { slug, name, roles } objects.
export function AddToolPicker({ options, selected }) {
  const router = useRouter();
  const inputId = useId();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const needle = text.trim().toLowerCase();
  const matches = needle
    ? options.filter((option) => !selected.includes(option.slug) && (option.name.toLowerCase().includes(needle) || option.roles.toLowerCase().includes(needle))).slice(0, 6)
    : [];

  function add(slug) {
    setText("");
    router.push(`/compare?items=${[...selected, slug].join(",")}`, { scroll: false });
  }

  return (
    // Close the suggestions when focus leaves the picker (click elsewhere or Tab away).
    <div className="relative w-full max-w-md" onFocus={() => setOpen(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">Add a tool</label>
      <input
        id={inputId}
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setText("");
            return;
          }
          if (event.key === "Enter" && matches[0]) {
            event.preventDefault();
            add(matches[0].slug);
          }
        }}
        placeholder="Type a name, e.g. Vue"
        autoComplete="off"
        className="h-11 w-full rounded-[var(--radius)] border border-border bg-surface px-4 text-base outline-none placeholder:text-muted-foreground focus:border-primary"
      />
      {needle && open ? (
        <ul className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-[var(--radius)] border border-border bg-surface shadow-lg">
          {matches.length > 0 ? matches.map((option) => (
            <li key={option.slug}>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => add(option.slug)} className="flex min-h-11 w-full items-center justify-between gap-3 px-4 text-left text-sm hover:bg-surface-raised focus-visible:bg-surface-raised focus-visible:outline-none">
                <span className="font-medium">{option.name}</span>
                <span className="text-xs text-muted-foreground">{option.roles}</span>
              </button>
            </li>
          )) : <li className="px-4 py-3 text-sm text-muted-foreground">No matching tools.</li>}
        </ul>
      ) : null}
    </div>
  );
}
