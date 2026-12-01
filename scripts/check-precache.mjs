// Fails the build when a file of the app is missing from the service worker's precache.
// Workbox leaves out, with only a warning, any file bigger than `maximumFileSizeToCacheInBytes`
// (vite.config.ts); a missing main bundle means the app does not open offline. Run after `vite build`.
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.argv[2] ?? "dist/app";
// The same extensions as `globPatterns` in vite.config.ts.
const EXTENSIONS = /\.(js|css|html|svg|json|woff2|woff)$/;
// The service worker and its runtime load themselves; they are not in the manifest.
const SELF = /^(sw\.js|workbox-[\w-]+\.js)$/;
// Left out on purpose (`globIgnores` in vite.config.ts): downloaded when wanted, then cached.
const ON_DEMAND = /^pdf-fonts\//;

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

const sw = readFileSync(join(root, "sw.js"), "utf8");
const precached = new Set([...sw.matchAll(/url:"([^"]+)"/g)].map((match) => match[1]));

const missing = walk(root)
  .map((path) => relative(root, path).replaceAll("\\", "/"))
  .filter(
    (path) =>
      EXTENSIONS.test(path) && !SELF.test(path) && !ON_DEMAND.test(path) && !precached.has(path),
  );

if (missing.length > 0) {
  console.error(
    `check-precache: ${missing.length} file(s) not precached, the app would break offline`,
  );
  console.error("(too big for maximumFileSizeToCacheInBytes in vite.config.ts?):");
  for (const path of missing) console.error(`  ${path}`);
  process.exit(1);
}
console.log(`check-precache: all ${precached.size} files precached`);
