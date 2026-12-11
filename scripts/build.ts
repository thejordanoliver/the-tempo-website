import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { mkdir, writeFile, rm, readdir } from "node:fs/promises";
import path from "node:path";
import { parseEnv } from "node:util";

import { build } from "esbuild";

const SITE_ROUTES = [
  "",
  "home",
  "explore",
  "user",
  "login",
  "profile",
  "support",
  "privacy",
  "game",
  "article",
  "post",
  "leagues",
  "league",
  "team",
  "player",
  "fighter",
];

export function getApiUrl({ env = process.env, envPath = ".env" } = {}) {
  let fileEnv: NodeJS.Dict<string> = {};
  try {
    fileEnv = parseEnv(readFileSync(envPath, "utf8"));
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT"))
      throw error;
  }
  const api = (env.TEMPO_API_URL ?? fileEnv.TEMPO_API_URL)?.trim();
  if (!api)
    throw new Error(
      "Set TEMPO_API_URL in .env or the build environment before building.",
    );
  let url;
  try {
    url = new URL(api);
  } catch {
    throw new Error("TEMPO_API_URL must be an absolute http(s) URL.");
  }
  if (!["http:", "https:"].includes(url.protocol))
    throw new Error("TEMPO_API_URL must use http(s)");
  return api.replace(/\/+$/, "");
}

export async function buildSite({
  outdir = process.cwd(),
  minify = true,
} = {}) {
  const api = getApiUrl();
  await mkdir(path.join(outdir, "web-assets"), { recursive: true });
  // Remove only previous generated bundles; user assets and app sources are preserved.
  const previousAssets = await readdir(path.join(outdir, "web-assets"));
  const result = await build({
    entryPoints: ["src/main.tsx"],
    outdir: path.join(outdir, "web-assets"),
    entryNames: "app-[hash]",
    assetNames: "[name]-[hash]",
    bundle: true,
    minify,
    format: "esm",
    jsx: "automatic",
    target: ["es2022"],
    loader: { ".ttf": "file", ".png": "file" },
    define: { __TEMPO_API_URL__: JSON.stringify(api) },
    metafile: true,
  });
  const outputs = Object.keys(result.metafile.outputs);
  const script = outputs.find((file) => file.endsWith(".js"));
  const stylesheet = outputs.find((file) => file.endsWith(".css"));
  if (!script || !stylesheet) throw new Error("The site bundle is incomplete.");
  const js = path.basename(script);
  const css = path.basename(stylesheet);
  for (const route of SITE_ROUTES) {
    const prefix = route ? "../" : "./";
    const title = route
      ? route[0].toUpperCase() + route.slice(1)
      : "Your game. Your Tempo.";
    await mkdir(path.join(outdir, route), { recursive: true });
    await writeFile(
      path.join(outdir, route, "index.html"),
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="tempo-base" content="${prefix}"><meta name="description" content="Tempo sports scores, news, and fan conversations."><title>${title} | Tempo Sports</title><link rel="stylesheet" href="${prefix}web-assets/${css}"><script type="module" src="${prefix}web-assets/${js}"></script></head><body><div id="root"></div><noscript>Enable JavaScript to use Tempo. Contact jordanoliver@thetemposports.com for help.</noscript></body></html>\n`,
    );
  }
  await writeFile(path.join(outdir, ".nojekyll"), "");
  // Old uploaded subfolder URLs redirect to canonical routes without duplicating the app.
  for (const route of SITE_ROUTES) {
    const prefix = route ? "../../" : "../";
    const destination = prefix + (route ? route + "/" : "");
    const folder = path.join(outdir, "tempo-website", route);
    await mkdir(folder, { recursive: true });
    await writeFile(
      path.join(folder, "index.html"),
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Tempo</title><script>location.replace(new URL(${JSON.stringify(destination)},location.href).href+location.search+location.hash)</script></head><body><a href="${destination}">Continue to Tempo</a></body></html>\n`,
    );
  }
  const retained = new Set(outputs.map((file) => path.basename(file)));
  for (const entry of previousAssets)
    if (!retained.has(entry) && /^(app|Oswald|BarlowCondensed)/.test(entry))
      await rm(path.join(outdir, "web-assets", entry));
  console.log(`React site built: ${js}, ${css}`);
  return result;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await buildSite();
