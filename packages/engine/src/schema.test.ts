import { describe, expect, it } from "vitest";
import { inferSchema, mergeSchemas } from "./schema.js";

describe("inferSchema: primitives", () => {
  it("infers scalar types, distinguishing integer from number", () => {
    expect(inferSchema(null)).toEqual({ type: "null" });
    expect(inferSchema(true)).toEqual({ type: "boolean" });
    expect(inferSchema("x")).toEqual({ type: "string" });
    expect(inferSchema(42)).toEqual({ type: "integer" });
    expect(inferSchema(4.25)).toEqual({ type: "number" });
  });

  it("infers an empty array without items", () => {
    expect(inferSchema([])).toEqual({ type: "array" });
  });

  it("infers homogeneous primitive arrays", () => {
    expect(inferSchema([1, 2, 3])).toEqual({ type: "array", items: { type: "integer" } });
    expect(inferSchema(["a", "b"])).toEqual({ type: "array", items: { type: "string" } });
  });

  it("merges integer and float elements into number", () => {
    expect(inferSchema([1, 2.5])).toEqual({ type: "array", items: { type: "number" } });
  });

  it("unions mixed element types", () => {
    expect(inferSchema([1, "a"])).toEqual({
      type: "array",
      items: { type: ["integer", "string"] },
    });
    expect(inferSchema([null, true])).toEqual({
      type: "array",
      items: { type: ["null", "boolean"] },
    });
  });
});

describe("inferSchema: objects", () => {
  it("requires every key of a single object and infers nested objects", () => {
    const schema = inferSchema({
      name: "Ada",
      age: 36,
      address: { city: "Tokyo", zip: "100-0001" },
    });
    expect(schema).toEqual({
      type: "object",
      properties: {
        name: { type: "string" },
        age: { type: "integer" },
        address: {
          type: "object",
          properties: {
            city: { type: "string" },
            zip: { type: "string" },
          },
          required: ["city", "zip"],
        },
      },
      required: ["name", "age", "address"],
    });
  });

  it("unions properties and intersects required across array elements with differing keys", () => {
    const schema = inferSchema([
      { a: 1, b: 2 },
      { b: 3, c: 4 },
    ]);
    expect(schema).toEqual({
      type: "array",
      items: {
        type: "object",
        properties: {
          a: { type: "integer" },
          b: { type: "integer" },
          c: { type: "integer" },
        },
        required: ["b"],
      },
    });
  });

  it("merges shared nested keys recursively", () => {
    const schema = inferSchema([
      { user: { id: 1, name: "a" } },
      { user: { id: 2, email: "a@example.com" } },
    ]);
    expect(schema).toEqual({
      type: "array",
      items: {
        type: "object",
        properties: {
          user: {
            type: "object",
            properties: {
              id: { type: "integer" },
              name: { type: "string" },
              email: { type: "string" },
            },
            required: ["id"],
          },
        },
        required: ["user"],
      },
    });
  });

  it("merges arrays of arrays", () => {
    expect(inferSchema([[1, 2], [3]])).toEqual({
      type: "array",
      items: { type: "array", items: { type: "integer" } },
    });
  });

  it("infers an empty object", () => {
    expect(inferSchema({})).toEqual({ type: "object", properties: {}, required: [] });
  });
});

describe("mergeSchemas", () => {
  it("absorbs integer into number", () => {
    expect(mergeSchemas({ type: "integer" }, { type: "number" })).toEqual({ type: "number" });
    expect(mergeSchemas({ type: "number" }, { type: "integer" })).toEqual({ type: "number" });
  });

  it("keeps the other side when one schema is empty", () => {
    expect(mergeSchemas({}, { type: "string" })).toEqual({ type: "string" });
    expect(mergeSchemas({ type: "string" }, {})).toEqual({ type: "string" });
  });
});
