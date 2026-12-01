"use client";

import { usePathname, useRouter } from "next/navigation";
import type { Answer } from "./intent";
import { setCity } from "./use-city";

/** Takes the visitor where an answer points: a dictionary entry, a profile, a city's events. */
export function useAnswerNavigation() {
  const router = useRouter();
  const pathname = usePathname();

  return (answer: Answer) => {
    if (answer.city) setCity(answer.city);
    if (!answer.href) return;
    if (answer.termSlug && pathname === "/dictionary") {
      // Same page: change the hash so the dictionary clears filters and scrolls to the word.
      window.location.hash = answer.termSlug;
      return;
    }
    if (answer.href === pathname) return;
    router.push(answer.href);
  };
}
