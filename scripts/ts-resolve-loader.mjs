// ESM resolve hook: map relative "./x.js" specifiers to "./x.ts" so the
// TypeScript package sources (which use NodeNext-style ".js" specifiers)
// can be imported directly by the generator scripts under plain Node.
export async function resolve(specifier, context, nextResolve) {
  if (
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    specifier.endsWith(".js")
  ) {
    try {
      return await nextResolve(specifier.slice(0, -3) + ".ts", context);
    } catch {
      // fall through to the original specifier
    }
  }
  return nextResolve(specifier, context);
}
