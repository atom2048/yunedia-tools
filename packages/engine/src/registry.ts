/**
 * The step registry: a flat id -> StepDef map plus the compatibility
 * query the workflow builder uses to suggest what can run next.
 */

import type { ArtifactKind, StepDef } from "./types.js";
import { stepAcceptsInput } from "./types.js";

const steps = new Map<string, StepDef>();

/**
 * Register a step. Throws on a duplicate id — two steps silently
 * shadowing each other would make saved workflows non-deterministic.
 */
export function registerStep(step: StepDef): StepDef {
  if (steps.has(step.id)) {
    throw new Error(`Step "${step.id}" is already registered`);
  }
  steps.set(step.id, step);
  return step;
}

/** Register each step that is not already registered (domain-module helper). */
export function registerSteps(defs: readonly StepDef[]): void {
  for (const def of defs) {
    if (!steps.has(def.id)) {
      steps.set(def.id, def);
    }
  }
}

export function getStep(id: string): StepDef | undefined {
  return steps.get(id);
}

export function listSteps(): StepDef[] {
  return [...steps.values()];
}

/** Remove every registered step. Exists for tests; app code never calls it. */
export function clearSteps(): void {
  steps.clear();
}

/**
 * Steps that can consume an artifact of the given kind — the builder's
 * "what can I do with this result?" suggestion list.
 */
export function compatibleNext(kind: ArtifactKind): StepDef[] {
  return listSteps().filter((step) => stepAcceptsInput(step, kind));
}
