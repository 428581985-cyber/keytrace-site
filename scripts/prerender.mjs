import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(SCRIPT_DIR, "..");
const DIST_DIR = join(ROOT_DIR, "dist");
const SSR_DIR = join(ROOT_DIR, "dist-ssr");

const EN_TITLE = "KeyTrace - Free Adaptive Online Typing Practice & Weak-Key Analysis";
const EN_DESCRIPTION =
  "KeyTrace is a free, open-source, ad-free adaptive online typing trainer supporting Chinese Pinyin & Shuangpin, English touch typing, 13 code languages, and numbers — plus optional Windows desktop weak-key analysis.";

function escapeHtmlAttr(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
}

function buildEnglishHtml(template, renderedBody) {
  let html = template.replace("<!--ssr-outlet-->", renderedBody);
  html = html.replace('<html lang="zh-CN"', '<html lang="en"');
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${EN_TITLE}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="${escapeHtmlAttr(EN_DESCRIPTION)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:title" content="${escapeHtmlAttr(EN_TITLE)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:description" content="${escapeHtmlAttr(EN_DESCRIPTION)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="https:\/\/keytrace\.me\/"\s*\/>/,
    '<meta property="og:url" content="https://keytrace.me/en/" />',
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="https:\/\/keytrace\.me\/"\s*\/>/,
    '<link rel="canonical" href="https://keytrace.me/en/" />',
  );
  return html;
}

function buildNotFoundHtml() {
  return `<!doctype html>
<html lang="zh-CN" data-theme="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>页面不存在 (404) - KeyTrace</title>
    <meta name="robots" content="noindex, nofollow" />
    <link rel="icon" type="image/svg+xml" href="/keytrace.svg" />
    <style>
      :root { color-scheme: dark; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
        background: #0b0e11;
        color: #f1f5f9;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      main {
        max-width: 500px;
        width: 100%;
        padding: 32px;
        border: 1px solid #1e293b;
        border-radius: 10px;
        background: #11161c;
      }
      .code {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 13px;
        color: #10b981;
        letter-spacing: 0.08em;
      }
      h1 { margin: 10px 0 12px; font-size: 22px; }
      p { margin: 0 0 22px; color: #94a3b8; line-height: 1.65; font-size: 14px; }
      .actions { display: flex; flex-wrap: wrap; gap: 12px; }
      a {
        display: inline-block;
        padding: 9px 16px;
        border-radius: 6px;
        text-decoration: none;
        font-size: 14px;
        font-weight: 600;
      }
      .primary { background: #10b981; color: #052e1f; }
      .secondary { border: 1px solid #334155; color: #e2e8f0; }
    </style>
  </head>
  <body>
    <main>
      <div class="code">HTTP 404</div>
      <h1>页面不存在 / Page Not Found</h1>
      <p>你访问的页面地址无效或已移动。请返回 KeyTrace 官网首页，或直接前往在线打字练习站。</p>
      <div class="actions">
        <a class="primary" href="/">返回官网首页</a>
        <a class="secondary" href="/en/">English Home</a>
        <a class="secondary" href="https://app.keytrace.me/">在线练习</a>
      </div>
    </main>
  </body>
</html>
`;
}

function summarizeRendered(label, html) {
  const h1Count = (html.match(/<h1\b/gi) ?? []).length;
  const h2Count = (html.match(/<h2\b/gi) ?? []).length;
  const linkCount = (html.match(/<a\b/gi) ?? []).length;
  const textOnly = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  console.log(
    `[prerender] ${label}: ${textOnly.length} visible chars, ${h1Count} H1, ${h2Count} H2, ${linkCount} links`,
  );
}

async function main() {
  const templatePath = join(DIST_DIR, "index.html");
  const template = await readFile(templatePath, "utf8");
  if (!template.includes("<!--ssr-outlet-->")) {
    throw new Error("dist/index.html is missing <!--ssr-outlet--> marker.");
  }

  const ssrEntryUrl = pathToFileURL(join(SSR_DIR, "entry-server.js")).href;
  const { render } = await import(ssrEntryUrl);

  const zhBody = render("zh");
  const zhHtml = template.replace("<!--ssr-outlet-->", zhBody);
  await writeFile(templatePath, zhHtml, "utf8");
  summarizeRendered("dist/index.html (zh)", zhHtml);

  const enBody = render("en");
  const enHtml = buildEnglishHtml(template, enBody);
  await mkdir(join(DIST_DIR, "en"), { recursive: true });
  await writeFile(join(DIST_DIR, "en", "index.html"), enHtml, "utf8");
  summarizeRendered("dist/en/index.html (en)", enHtml);

  await writeFile(join(DIST_DIR, "404.html"), buildNotFoundHtml(), "utf8");
  console.log("[prerender] wrote dist/404.html");

  await rm(SSR_DIR, { recursive: true, force: true });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
