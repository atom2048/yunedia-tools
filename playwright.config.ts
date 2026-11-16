import { defineConfig, devices } from "@playwright/test";

// In sandboxed development environments outbound traffic must go through
// the proxy named by the standard env vars; CI runners have none set and
// connect directly. Values are read from the environment at runtime and
// never stored in the repository. Chromium ignores credentials embedded
// in a proxy URL, so they are passed as separate fields.
function envProxy() {
  const raw = process.env.HTTPS_PROXY || process.env.https_proxy;
  if (!raw) return undefined;
  try {
    const u = new URL(raw);
    return {
      server: `${u.protocol}//${u.host}`,
      ...(u.username ? { username: decodeURIComponent(u.username) } : {}),
      ...(u.password ? { password: decodeURIComponent(u.password) } : {}),
    };
  } catch {
    return { server: raw };
  }
}
const proxy = envProxy();

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  retries: 1,
  reporter: "list",
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  use: {
    // Tests navigate to absolute production URLs; no baseURL is used.
    trace: "retain-on-failure",
    ...(proxy ? { proxy } : {}),
  },
});
