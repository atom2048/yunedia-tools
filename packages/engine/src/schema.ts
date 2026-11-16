/**
 * JSON Schema inference (draft-07 shape) from a parsed JSON value.
 *
 * Written new for the engine (the audit found no schema generation
 * anywhere in the repo — the dev app's schema tool only validates).
 *
 * Rules:
 * - Objects: every observed key becomes a property; for a single
 *   object, all keys are `required`.
 * - Arrays: the item schema is the merge of all element schemas.
 *   Merging two object schemas unions their properties and intersects
 *   their `required` lists (a key required by only some elements is
 *   not required overall).
 * - Numbers: integers infer as "integer"; merging "integer" with
 *   "number" yields "number" (integer is a subset).
 * - Mixed element types merge into a `type` array; facets that only
 *   apply to one type (properties, items) are dropped in that case —
 *   a union schema stays honest rather than pretending every element
 *   has every facet.
 * - Non-JSON values (undefined, functions, symbols) infer as the
 *   empty schema `{}`, which accepts anything.
 */

export interface JsonSchema {
  type?: string | string[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  [key: string]: unknown;
}

function valueType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  switch (typeof value) {
    case "boolean":
      return "boolean";
    case "number":
      return Number.isInteger(value) ? "integer" : "number";
    case "string":
      return "string";
    case "object":
      return "object";
    default:
      return "unknown";
  }
}

export function inferSchema(value: unknown): JsonSchema {
  const type = valueType(value);
  switch (type) {
    case "null":
      return { type: "null" };
    case "boolean":
      return { type: "boolean" };
    case "integer":
      return { type: "integer" };
    case "number":
      return { type: "number" };
    case "string":
      return { type: "string" };
    case "array": {
      const items = value as unknown[];
      if (items.length === 0) return { type: "array" };
      let merged = inferSchema(items[0]);
      for (let i = 1; i < items.length; i += 1) {
        merged = mergeSchemas(merged, inferSchema(items[i]));
      }
      return { type: "array", items: merged };
    }
    case "object": {
      const record = value as Record<string, unknown>;
      const properties: Record<string, JsonSchema> = {};
      const required: string[] = [];
      for (const key of Object.keys(record)) {
        properties[key] = inferSchema(record[key]);
        required.push(key);
      }
      return { type: "object", properties, required };
    }
    default:
      return {};
  }
}

function typeList(schema: JsonSchema): string[] {
  if (schema.type === undefined) return [];
  return Array.isArray(schema.type) ? [...schema.type] : [schema.type];
}

function requiredOf(schema: JsonSchema): string[] {
  if (schema.required !== undefined) return schema.required;
  return Object.keys(schema.properties ?? {});
}

export function mergeSchemas(a: JsonSchema, b: JsonSchema): JsonSchema {
  const typesA = typeList(a);
  const typesB = typeList(b);
  // An empty schema ({}) accepts anything; merging with it keeps the other side.
  if (typesA.length === 0) return b;
  if (typesB.length === 0) return a;

  if (typesA.length === 1 && typesB.length === 1 && typesA[0] === typesB[0]) {
    const type = typesA[0] as string;
    if (type === "object") {
      const properties: Record<string, JsonSchema> = {};
      const propsA = a.properties ?? {};
      const propsB = b.properties ?? {};
      for (const key of Object.keys(propsA)) {
        const inB = propsB[key];
        properties[key] = inB !== undefined ? mergeSchemas(propsA[key] as JsonSchema, inB) : (propsA[key] as JsonSchema);
      }
      for (const key of Object.keys(propsB)) {
        if (!(key in properties)) {
          properties[key] = propsB[key] as JsonSchema;
        }
      }
      const requiredB = new Set(requiredOf(b));
      const required = requiredOf(a).filter((key) => requiredB.has(key));
      return { type: "object", properties, required };
    }
    if (type === "array") {
      if (a.items !== undefined && b.items !== undefined) {
        return { type: "array", items: mergeSchemas(a.items, b.items) };
      }
      if (a.items !== undefined) return { type: "array", items: a.items };
      if (b.items !== undefined) return { type: "array", items: b.items };
      return { type: "array" };
    }
    return { type };
  }

  // Differing types: union them, with "integer" absorbed by "number".
  const union = [...new Set([...typesA, ...typesB])];
  const filtered = union.includes("number") ? union.filter((t) => t !== "integer") : union;
  if (filtered.length === 1) return { type: filtered[0] as string };
  return { type: filtered };
}
