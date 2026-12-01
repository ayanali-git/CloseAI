export type PlanId = "free" | "plus" | "pro";

/**
 * Normalizes persisted plan identifiers to canonical Free / Plus / Pro IDs.
 * Legacy `"ultra"` maps to `"pro"`.
 */
export function normalizePlanId(plan?: string | null): PlanId {
  const value = (plan || "free").toLowerCase().trim();
  if (value === "plus") return "plus";
  if (value === "pro" || value === "ultra") return "pro";
  return "free";
}

export function formatPlanLabel(plan?: string | null): "Free" | "Plus" | "Pro" {
  const id = normalizePlanId(plan);
  if (id === "plus") return "Plus";
  if (id === "pro") return "Pro";
  return "Free";
}
