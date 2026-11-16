import type { Artifact, StepDef } from "@yunedia/engine";
import { describe, expect, it } from "vitest";
import type { SavedWorkflow } from "./studio-engine";
import {
  MAX_IMPORT_STEPS,
  MAX_IMPORT_WORKFLOWS,
  MAX_WORKFLOW_NAME_LENGTH,
  serializeWorkflowExport,
  validateWorkflowImport,
} from "./workflow-io";

const noop = async (input: Artifact): Promise<Artifact> => input;

const fakeSteps: Record<string, StepDef> = {
  "t.text": {
    id: "t.text",
    title: "Text step",
    input: "text",
    output: "text",
    privacy: "local",
    config: [{ key: "revised", label: "Revised", type: "text", default: "" }],
    run: noop,
  },
  "t.num": {
    id: "t.num",
    title: "Numeric step",
    input: "text",
    output: "text",
    privacy: "local",
    config: [
      { key: "count", label: "Count", type: "number", default: 3 },
      { key: "flag", label: "Flag", type: "boolean", default: false },
      {
        key: "mode",
        label: "Mode",
        type: "select",
        options: ["a", "b"],
        default: "a",
      },
    ],
    run: noop,
  },
  "t.plain": {
    id: "t.plain",
    title: "No-config step",
    input: "text",
    output: "text",
    privacy: "local",
    run: noop,
  },
};

const lookup = (stepId: string): StepDef | undefined => fakeSteps[stepId];

function expectOk(outcome: ReturnType<typeof validateWorkflowImport>) {
  if (!outcome.ok) throw new Error(`expected ok, got error: ${outcome.error}`);
  return outcome.result;
}

describe("serializeWorkflowExport / validateWorkflowImport round-trip", () => {
  it("exports a versioned envelope and validates it back to the same workflows", () => {
    const saved: SavedWorkflow[] = [
      {
        name: "My flow",
        steps: [
          { stepId: "t.text", config: { revised: "hello" } },
          { stepId: "t.num", config: { count: 5, flag: true, mode: "b" } },
        ],
      },
      { name: "Plain", steps: [{ stepId: "t.plain", config: {} }] },
    ];
    const parsed = JSON.parse(serializeWorkflowExport(saved)) as unknown;
    expect(parsed).toMatchObject({ format: "yunedia-workflows", version: 1 });
    const result = expectOk(validateWorkflowImport(parsed, lookup));
    expect(result.workflows).toEqual(saved);
    expect(result.importedNames).toEqual(["My flow", "Plain"]);
    expect(result.skipped).toEqual([]);
    expect(result.droppedConfigKeys).toBe(0);
  });

  it("accepts the legacy bare-array format through the same validation", () => {
    const legacy = [{ name: "Old", steps: [{ stepId: "t.plain", config: {} }] }];
    const result = expectOk(validateWorkflowImport(legacy, lookup));
    expect(result.importedNames).toEqual(["Old"]);
  });
});

describe("per-workflow skips", () => {
  it("skips a workflow with an unknown step and imports the rest", () => {
    const result = expectOk(
      validateWorkflowImport(
        [
          { name: "Bad", steps: [{ stepId: "t.missing", config: {} }] },
          { name: "Good", steps: [{ stepId: "t.plain", config: {} }] },
        ],
        lookup,
      ),
    );
    expect(result.importedNames).toEqual(["Good"]);
    expect(result.skipped).toEqual([{ name: "Bad", reason: 'unknown step "t.missing"' }]);
  });

  it("rejects a workflow whose config value has the wrong type", () => {
    const result = expectOk(
      validateWorkflowImport(
        [
          { name: "BadNum", steps: [{ stepId: "t.num", config: { count: "five" } }] },
          { name: "BadFlag", steps: [{ stepId: "t.num", config: { flag: 1 } }] },
          { name: "BadText", steps: [{ stepId: "t.text", config: { revised: 42 } }] },
          { name: "BadSelect", steps: [{ stepId: "t.num", config: { mode: "zzz" } }] },
        ],
        lookup,
      ),
    );
    expect(result.importedNames).toEqual([]);
    expect(result.skipped.map((s) => s.name)).toEqual([
      "BadNum",
      "BadFlag",
      "BadText",
      "BadSelect",
    ]);
    expect(result.skipped[0]?.reason).toMatch(/must be a number/);
    expect(result.skipped[3]?.reason).toMatch(/not one of the allowed values/);
  });

  it("drops unknown config keys and counts them instead of rejecting", () => {
    const result = expectOk(
      validateWorkflowImport(
        [
          {
            name: "Future",
            steps: [
              { stepId: "t.num", config: { count: 2, shinyNewSetting: true } },
              { stepId: "t.plain", config: { anything: 1 } },
            ],
          },
        ],
        lookup,
      ),
    );
    expect(result.importedNames).toEqual(["Future"]);
    expect(result.droppedConfigKeys).toBe(2);
    expect(result.workflows[0]?.steps).toEqual([
      { stepId: "t.num", config: { count: 2 } },
      { stepId: "t.plain", config: {} },
    ]);
  });

  it("skips non-object entries and entries without a usable name", () => {
    const result = expectOk(
      validateWorkflowImport(
        [
          "just a string",
          42,
          null,
          { steps: [{ stepId: "t.plain", config: {} }] },
          { name: "   ", steps: [{ stepId: "t.plain", config: {} }] },
          { name: "Ok", steps: [{ stepId: "t.plain", config: {} }] },
        ],
        lookup,
      ),
    );
    expect(result.importedNames).toEqual(["Ok"]);
    expect(result.skipped.length).toBe(5);
    expect(result.skipped.every((s) => s.name === null)).toBe(true);
  });

  it("skips a workflow whose name exceeds the length cap", () => {
    const longName = "x".repeat(MAX_WORKFLOW_NAME_LENGTH + 1);
    const result = expectOk(
      validateWorkflowImport(
        [{ name: longName, steps: [{ stepId: "t.plain", config: {} }] }],
        lookup,
      ),
    );
    expect(result.importedNames).toEqual([]);
    expect(result.skipped[0]?.reason).toMatch(/longer than/);
  });

  it("lets a later duplicate name replace an earlier one", () => {
    const result = expectOk(
      validateWorkflowImport(
        [
          { name: "Dup", steps: [{ stepId: "t.plain", config: {} }] },
          { name: "Dup", steps: [{ stepId: "t.text", config: { revised: "v2" } }] },
        ],
        lookup,
      ),
    );
    expect(result.workflows).toEqual([
      { name: "Dup", steps: [{ stepId: "t.text", config: { revised: "v2" } }] },
    ]);
    expect(result.importedNames).toEqual(["Dup"]);
  });
});

describe("caps", () => {
  it("imports at most MAX_IMPORT_WORKFLOWS and reports the excess as skipped", () => {
    const many = Array.from({ length: MAX_IMPORT_WORKFLOWS + 3 }, (_, i) => ({
      name: `W${i}`,
      steps: [{ stepId: "t.plain", config: {} }],
    }));
    const result = expectOk(validateWorkflowImport(many, lookup));
    expect(result.workflows.length).toBe(MAX_IMPORT_WORKFLOWS);
    expect(result.skipped.length).toBe(3);
    expect(result.skipped[0]?.reason).toMatch(/import limit/);
  });

  it("skips a workflow with more than MAX_IMPORT_STEPS steps", () => {
    const steps = Array.from({ length: MAX_IMPORT_STEPS + 1 }, () => ({
      stepId: "t.plain",
      config: {},
    }));
    const result = expectOk(validateWorkflowImport([{ name: "Huge", steps }], lookup));
    expect(result.importedNames).toEqual([]);
    expect(result.skipped[0]?.reason).toMatch(/more than .* steps/);
  });
});

describe("whole-file rejection", () => {
  it("rejects an unsupported version and non-export shapes without importing anything", () => {
    const badVersion = validateWorkflowImport(
      { format: "yunedia-workflows", version: 99, workflows: [] },
      lookup,
    );
    expect(badVersion.ok).toBe(false);
    const badFormat = validateWorkflowImport({ format: "other", workflows: [] }, lookup);
    expect(badFormat.ok).toBe(false);
    const noList = validateWorkflowImport({ version: 1 }, lookup);
    expect(noList.ok).toBe(false);
    const scalar = validateWorkflowImport("nope", lookup);
    expect(scalar.ok).toBe(false);
  });
});
