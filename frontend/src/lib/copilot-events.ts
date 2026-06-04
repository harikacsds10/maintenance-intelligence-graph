export const COPILOT_ASK_EVENT = "copilot:ask";

export function dispatchCopilotAsk(query: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(COPILOT_ASK_EVENT, { detail: { query } }));
}
