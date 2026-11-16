// ESLint flat config — minimal, honest lint setup (Phase F).
//
// Scope (initial): packages/*/src/**/*.{ts,tsx} and tests/**/*.ts only.
// App sources under apps/ (Astro components and .tsx islands) are NOT
// covered yet: they need the Astro parser/plugin and a browser-globals
// pass, which is a deliberate later expansion — do not read a green run
// here as "the apps are linted".
//
// Rules: @eslint/js recommended + typescript-eslint recommended
// (non-type-checked, so the run stays fast and dependency-light;
// type-aware rules such as no-floating-promises are intentionally not
// enabled). Real problems (parse errors, unsafe comparisons, unused
// vars flagged by the TS rules, …) stay errors. Rules the current
// codebase violates in bulk are downgraded to "warn" in the block
// below, each with its reason, instead of churning dozens of source
// files to make the first run green.
import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "**/.astro/**",
      "**/.turbo/**",
      // Generated files — never hand-edited (see AGENTS.md table):
      "packages/ui/src/recents-map.ts", // scripts/gen-recents-map.mjs
      "apps/portal/public/search-index.json", // scripts/gen-search-index.mjs (JSON, out of scope anyway)
      "playwright-report/**",
      "test-results/**",
    ],
  },
  {
    files: ["packages/*/src/**/*.{ts,tsx}", "tests/**/*.ts"],
    extends: [eslint.configs.recommended, ...tseslint.configs.recommended],
    rules: {
      // Intentional-underscore bindings stay an error for every other
      // name: `for (const _ of segmenter.segment(text))` counting loops
      // in @yunedia/core-text bind a value that is deliberately unused.
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          varsIgnorePattern: "^_",
          argsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      // Downgraded to "warn": packages/core-dev minifyHtml intentionally
      // matches \u0000 stash sentinels it inserted itself (a single,
      // deliberate occurrence). Kept visible as a warning so any new
      // control-regex use is still surfaced, without blocking the run.
      "no-control-regex": "warn",
      // Kept as an error, but string/template/regex literals are
      // exempt: packages/core-text convertWidth intentionally works
      // with a literal U+3000 ideographic space (matching it in a
      // regex, emitting it from a string) — it is the conversion
      // target. Irregular whitespace in code positions (indentation,
      // between tokens) remains an error.
      "no-irregular-whitespace": [
        "error",
        { skipStrings: true, skipTemplates: true, skipRegExps: true },
      ],
    },
  },
);
