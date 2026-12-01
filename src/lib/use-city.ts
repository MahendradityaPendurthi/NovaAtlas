"use client";

import { useSyncExternalStore } from "react";
import { cityNames, type CityName } from "./cities";

const KEY = "fin-edumate:city";
const listeners = new Set<() => void>();
let memory: CityName | null = null;

function read(): CityName | null {
  try {
    const v = localStorage.getItem(KEY);
    return cityNames.includes(v as CityName) ? (v as CityName) : null;
  } catch {
    return memory;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

/** Saves the visitor's city (also used by Quasar for "events in Pune"). */
export function setCity(next: CityName | null) {
  memory = next;
  try {
    if (next) localStorage.setItem(KEY, next);
    else localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the in-memory value still works for this visit.
  }
  listeners.forEach((l) => l());
}

/** The visitor's chosen city, remembered in this browser. null means every city. */
export function useCity(): [CityName | null, (city: CityName | null) => void] {
  return [useSyncExternalStore(subscribe, read, () => null), setCity];
}
