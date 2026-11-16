# JSON Schema Validator

- Tool ID: `json-schema`
- URL: https://dev.yunedia.com/json-schema (ja: /ja/json-schema)
- App: `apps/dev`, island: `src/components/JsonSchemaTool.tsx`

## Purpose

Validate JSON data against a JSON Schema, with every mismatch listed.

## Behavior

- Both editors are parsed as JSON first; parse errors say which side failed.
- The schema is checked with `ajv.validateSchema` (meta-schema), then
  compiled with Ajv configured with `allErrors: true`.
- Validation errors are listed with `instancePath` (or "(root)") and the
  message plus schema path.
- Two built-in examples (person, product) can be loaded with one click.
- Known limitation, stated on the page: `format` assertions are annotations
  in this Ajv build (ajv-formats is not bundled) and are not enforced.

## Privacy

- 100% client-side. Schema and data never leave the browser.

## Flow

```mermaid
flowchart TD
  A[Schema + data input] --> B[Parse both as JSON]
  B -- Parse error --> C[Show which side failed]
  B -- OK --> D[ajv.validateSchema]
  D -- Invalid schema --> E[List schema errors]
  D -- Valid --> F[Compile and validate data]
  F --> G{Valid?}
  G -- Yes --> H[Show success]
  G -- No --> I[List all errors with paths]
```
