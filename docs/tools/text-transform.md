# Text Transform Tools (text-transform)

- URL: https://text.yunedia.com/transform (ja: /ja/transform)
- App: apps/qr-text, island `TextTransform.tsx`
- Registry: subdomain `text`, path `/transform`, ads allowed

## Purpose

Apply common clean-up and conversion operations to a text in one place:
replace, whitespace removal, line clean-up, sorting and case/width
conversion.

## Processing

- All operations come from `@yunedia/core-text`: `replaceLiteral`,
  `replaceRegex`, `removeWhitespace` (all / trim-lines / collapse),
  `dedupeLines`, `removeEmptyLines`, `sortLines`, `convertCase`
  (upper / lower / title / sentence) and `convertWidth` (half / full).
- The operation select reveals only the parameter fields that operation
  needs (find/replace, pattern/flags/replace, mode selects).
- Apply runs the operation into a read-only output area and reports feedback
  where the core function provides it: replacement counts and removed-line
  counts.
- Regex errors and the core length guard are caught and shown as errors
  instead of failing silently.
- Output can be copied, fed back as input for chaining, or cleared together
  with the input. Sorting uses the page locale for collation.

## Privacy

- Fully client-side. Input text is never uploaded or stored.

## Flow

```mermaid
flowchart TD
  A[Input text] --> B[Select operation]
  B --> C[Show that operation's parameters]
  C --> D[Press Apply]
  D --> E{core-text call}
  E -- error --> F[Show error message]
  E -- ok --> G[Output + feedback counts]
  G --> H[Copy / use as input / clear]
```
