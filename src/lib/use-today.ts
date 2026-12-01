"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Today's date (YYYY-MM-DD) in the visitor's timezone; null while the page is prerendered. */
export function useToday(): string | null {
  return useSyncExternalStore(noop, today, () => null);
}

/** Picks the same item for everyone on a given day. */
export function pickForDay<T>(list: readonly T[], day: string | null, salt = 0): T {
  const n = day ? Math.floor(Date.parse(day) / 86_400_000) : 0;
  return list[(n + salt) % list.length];
}
