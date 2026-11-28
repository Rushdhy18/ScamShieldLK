export const RECOVERY_IDS = Object.freeze(["message", "link", "password", "banking", "money", "application"]);
const urgent = new Set(["password", "banking", "money", "application"]);

export function generateRecoveryPlan(selected, recovery) {
  const seen = new Set();
  return [...selected].flatMap((id) => (recovery.actions[id] ?? []).map((text) => ({ text, priority: urgent.has(id) ? "urgent" : "important" })))
    .filter(({ text }) => text && !seen.has(text) && seen.add(text))
    .sort((a, b) => (a.priority === b.priority ? 0 : a.priority === "urgent" ? -1 : 1));
}
