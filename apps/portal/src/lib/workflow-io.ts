/**
 * Saved-workflow template sharing: export format and strict import
 * validation (Phase N4 hardening).
 *
 * A workflow template is a step list plus per-step settings — never
 * inputs, results, files, or credentials (the studio never persists
 * those in the first place; see studio-engine's SavedWorkflow). The
 * export is a versioned JSON envelope:
 *
 *   { "format": "yunedia-workflows", "version": 1, "workflows": [...] }
 *
 * Imports written by older studio versions were a bare JSON array of
 * workflows; those are still accepted (treated as version 0) and go
 * through exactly the same validation.
 *
 * Validation contract:
 * - The FILE as a whole is rejected (nothing imported, nothing
 *   written) when it is not JSON of the expected shape, or carries
 *   an unsupported version.
 * - Each WORKFLOW is then validated on its own: a bad one is skipped
 *   with a recorded reason and never blocks the valid ones. Caps:
 *   at most MAX_IMPORT_WORKFLOWS workflows per file, at most
 *   MAX_IMPORT_STEPS steps per workflow, names at most
 *   MAX_WORKFLOW_NAME_LENGTH characters.
 * - Every stepId must exist in the step registry (looked up through
 *   the injected function, so the validator is testable without the
 *   engine).
 * - Config values are type-checked against the step's declared
 *   StepDef config fields: a wrong type (or a select value outside
 *   the declared options) rejects that workflow. Keys the step does
 *   not declare are DROPPED and counted — forward compatibility for
 *   files written by newer studio versions — and the count is
 *   reported to the user, never silent.
 *
 * Importing NEVER runs a workflow and NEVER touches the network:
 * this module is pure parsing/validation, and the caller writes the
 * validated list to localStorage exactly once.
 */

import type { StepDef } from "@yunedia/engine";
import type { SavedWorkflow } from "./studio-engine";

export const WORKFLOW_FILE_FORMAT = "yunedia-workflows";
export const WORKFLOW_FILE_VERSION = 1;
export const MAX_IMPORT_WORKFLOWS = 50;
export const MAX_IMPORT_STEPS = 50;
export const MAX_WORKFLOW_NAME_LENGTH = 100;

export interface SkippedWorkflow {
  /** The workflow's name when one could be read, else null. */
  name: string | null;
  reason: string;
}

export interface WorkflowImportResult {
  /** Validated workflows, in file order, duplicates by name resolved last-wins. */
  workflows: SavedWorkflow[];
  importedNames: string[];
  skipped: SkippedWorkflow[];
  /** Config keys dropped because the step does not declare them. */
  droppedConfigKeys: number;
}

export type WorkflowImportOutcome =
  | { ok: true; result: WorkflowImportResult }
  | { ok: false; error: string };

/** Serialize saved workflows into the versioned export envelope. */
export function serializeWorkflowExport(workflows: readonly SavedWorkflow[]): string {
  return JSON.stringify(
    {
      format: WORKFLOW_FILE_FORMAT,
      version: WORKFLOW_FILE_VERSION,
      workflows: workflows.map((workflow) => ({
        name: workflow.name,
        steps: workflow.steps.map((step) => ({ stepId: step.stepId, config: step.config })),
      })),
    },
    null,
    2,
  );
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validate one step's config against its StepDef. Returns the cleaned
 * config (unknown keys dropped and counted) or an error string.
 */
function validateConfig(
  step: StepDef,
  rawConfig: unknown,
  counters: { droppedConfigKeys: number },
): { config: Record<string, unknown> } | { error: string } {
  if (rawConfig === undefined) return { config: {} };
  if (!isPlainObject(rawConfig)) {
    return { error: `step "${step.id}": config is not an object` };
  }
  const config: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(rawConfig)) {
    const field = step.config?.find((candidate) => candidate.key === key);
    if (field === undefined) {
      counters.droppedConfigKeys += 1;
      continue;
    }
    switch (field.type) {
      case "number":
        if (typeof value !== "number" || !Number.isFinite(value)) {
          return { error: `step "${step.id}": setting "${key}" must be a number` };
        }
        break;
      case "boolean":
        if (typeof value !== "boolean") {
          return { error: `step "${step.id}": setting "${key}" must be true or false` };
        }
        break;
      case "text":
        if (typeof value !== "string") {
          return { error: `step "${step.id}": setting "${key}" must be text` };
        }
        break;
      case "select":
        if (!(field.options ?? []).some((option) => option === value)) {
          return {
            error: `step "${step.id}": setting "${key}" is not one of the allowed values`,
          };
        }
        break;
    }
    config[key] = value;
  }
  return { config };
}

/** Validate one raw workflow entry; null (with a recorded skip) when invalid. */
function validateWorkflow(
  raw: unknown,
  index: number,
  lookupStep: (stepId: string) => StepDef | undefined,
  counters: { droppedConfigKeys: number },
  skipped: SkippedWorkflow[],
): SavedWorkflow | null {
  const skip = (name: string | null, reason: string): null => {
    skipped.push({ name, reason });
    return null;
  };
  if (!isPlainObject(raw)) {
    return skip(null, `entry ${index + 1} is not an object`);
  }
  const rawName = raw.name;
  if (typeof rawName !== "string" || rawName.trim() === "") {
    return skip(null, `entry ${index + 1} has no usable name`);
  }
  const name = rawName.trim();
  if (name.length > MAX_WORKFLOW_NAME_LENGTH) {
    return skip(name, `name is longer than ${MAX_WORKFLOW_NAME_LENGTH} characters`);
  }
  if (!Array.isArray(raw.steps)) {
    return skip(name, "steps is not a list");
  }
  if (raw.steps.length === 0) {
    return skip(name, "workflow has no steps");
  }
  if (raw.steps.length > MAX_IMPORT_STEPS) {
    return skip(name, `more than ${MAX_IMPORT_STEPS} steps`);
  }
  const steps: SavedWorkflow["steps"] = [];
  for (const rawStep of raw.steps) {
    if (!isPlainObject(rawStep) || typeof rawStep.stepId !== "string") {
      return skip(name, "a step entry is malformed");
    }
    const step = lookupStep(rawStep.stepId);
    if (step === undefined) {
      return skip(name, `unknown step "${rawStep.stepId}"`);
    }
    const validated = validateConfig(step, rawStep.config, counters);
    if ("error" in validated) {
      return skip(name, validated.error);
    }
    steps.push({ stepId: rawStep.stepId, config: validated.config });
  }
  return { name, steps };
}

/**
 * Validate a parsed import file (envelope or legacy bare array)
 * against the step registry. Pure: no I/O, no execution, no network.
 */
export function validateWorkflowImport(
  parsed: unknown,
  lookupStep: (stepId: string) => StepDef | undefined,
): WorkflowImportOutcome {
  let rawWorkflows: unknown[];
  if (Array.isArray(parsed)) {
    // Legacy format (pre-N4 exports): a bare array of workflows.
    rawWorkflows = parsed;
  } else if (isPlainObject(parsed)) {
    if (parsed.format !== undefined && parsed.format !== WORKFLOW_FILE_FORMAT) {
      return { ok: false, error: `not a ${WORKFLOW_FILE_FORMAT} file` };
    }
    if (parsed.version !== undefined && parsed.version !== WORKFLOW_FILE_VERSION) {
      return {
        ok: false,
        error: `unsupported workflow file version ${JSON.stringify(parsed.version)} (this studio reads version ${WORKFLOW_FILE_VERSION})`,
      };
    }
    if (!Array.isArray(parsed.workflows)) {
      return { ok: false, error: "the file has no workflows list" };
    }
    rawWorkflows = parsed.workflows;
  } else {
    return { ok: false, error: "the file is not a workflow export" };
  }

  const counters = { droppedConfigKeys: 0 };
  const skipped: SkippedWorkflow[] = [];
  const byName = new Map<string, SavedWorkflow>();
  rawWorkflows.forEach((raw, index) => {
    if (index >= MAX_IMPORT_WORKFLOWS) {
      const name =
        isPlainObject(raw) && typeof raw.name === "string" ? raw.name.trim() : null;
      skipped.push({
        name,
        reason: `beyond the ${MAX_IMPORT_WORKFLOWS}-workflow import limit`,
      });
      return;
    }
    const workflow = validateWorkflow(raw, index, lookupStep, counters, skipped);
    if (workflow !== null) byName.set(workflow.name, workflow);
  });

  const workflows = [...byName.values()];
  return {
    ok: true,
    result: {
      workflows,
      importedNames: workflows.map((workflow) => workflow.name),
      skipped,
      droppedConfigKeys: counters.droppedConfigKeys,
    },
  };
}
