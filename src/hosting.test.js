import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import config from "../vite.config.js";

// Browsers hash inline scripts with LF line endings, whatever the checkout has
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const inlineScripts = [...read("index.html").matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const reloadScript = inlineScripts.find((s) => s.includes("vite:preloadError"));

function load({ onLine = true, storage = new Map(), now = 1_000_000 } = {}) {
  const handlers = {};
  const root = { innerHTML: "" };
  let reloads = 0;
  new Function("window", "navigator", "sessionStorage", "location", "document", "Date", reloadScript)(
    { addEventListener: (type, fn) => { handlers[type] = fn; } },
    { onLine },
    storage && { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
    { origin: "https://example.test", reload: () => { reloads++; } },
    { getElementById: () => root },
    { now: () => now },
  );
  return { handlers, root, storage, reloads: () => reloads };
}
const scriptError = (src) => ({ target: { tagName: "SCRIPT", src } });
const ENTRY = "https://example.test/assets/v2/index-abc.js";

describe("missing assets", () => {
  it("have their own 404 page, with no site-wide one to disable the SPA fallback", () => {
    expect(existsSync(new URL("../public/assets/404.html", import.meta.url))).toBe(true);
    expect(existsSync(new URL("../public/404.html", import.meta.url))).toBe(false);
    expect(config.build.assetsDir).toMatch(/^assets\//);
  });
});

describe("inline scripts", () => {
  it("are all allowed by the CSP hashes in _headers", () => {
    const headers = read("public/_headers");
    expect(inlineScripts.length).toBe(2);
    for (const s of inlineScripts) {
      expect(headers).toContain(`'sha256-${createHash("sha256").update(s).digest("base64")}'`);
    }
  });
});

describe("reload on a failed script", () => {
  it("reloads once for a failed page chunk, then stops until 5 minutes pass", () => {
    const first = load();
    first.handlers["vite:preloadError"]();
    expect(first.reloads()).toBe(1);

    const again = load({ storage: first.storage, now: 1_010_000 });
    again.handlers["vite:preloadError"]();
    expect(again.reloads()).toBe(0);

    const later = load({ storage: first.storage, now: 1_300_001 });
    later.handlers["vite:preloadError"]();
    expect(later.reloads()).toBe(1);
  });

  it("reloads once for a failed entry script, then shows a message", () => {
    const first = load();
    first.handlers.error(scriptError(ENTRY));
    expect(first.reloads()).toBe(1);
    expect(first.root.innerHTML).toBe("");

    const again = load({ storage: first.storage, now: 1_010_000 });
    again.handlers.error(scriptError(ENTRY));
    expect(again.reloads()).toBe(0);
    expect(again.root.innerHTML).toContain("did not load");
  });

  it("never reloads when offline or when it cannot remember having done so", () => {
    for (const opts of [{ onLine: false }, { storage: null }]) {
      const page = load(opts);
      page.handlers["vite:preloadError"]();
      expect(page.reloads()).toBe(0);
    }
  });

  it("ignores third-party scripts and ordinary errors", () => {
    const page = load();
    page.handlers.error(scriptError("https://static.cloudflareinsights.com/beacon.min.js"));
    page.handlers.error({ target: {} });
    expect(page.reloads()).toBe(0);
    expect(page.root.innerHTML).toBe("");
  });
});
