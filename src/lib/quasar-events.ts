/** Lets any button open the AMD Quasar chat, optionally with a question already asked. */
export const QUASAR_OPEN = "quasar:open";

export function openQuasar(question?: string) {
  window.dispatchEvent(new CustomEvent(QUASAR_OPEN, { detail: question }));
}
