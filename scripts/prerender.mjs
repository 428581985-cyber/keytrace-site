import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(SCRIPT_DIR, "..");
const DIST_DIR = join(ROOT_DIR, "dist");
const SSR_DIR = join(ROOT_DIR, "dist-ssr");

function escapeHtmlAttr(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
}

const ROUTES = [
  {
    routePath: "/",
    outFile: "index.html",
    locale: "zh",
    lang: "zh-CN",
    keepAlternates: true,
    canonical: "https://keytrace.me/",
    title: "KeyTrace - 免费在线打字练习，支持中文、英文、双拼与错键训练",
    description:
      "KeyTrace 是一个免费、开源、无广告的在线打字练习网站，支持中文全拼、双拼、英文盲打、代码符号和数字键练习。根据你的练习表现自动调整题目，还可结合 Windows 日常打字统计，针对常按错或输入较慢的键进行练习。",
  },
  {
    routePath: "/en/",
    outFile: "en/index.html",
    locale: "en",
    lang: "en",
    keepAlternates: true,
    canonical: "https://keytrace.me/en/",
    title: "KeyTrace - Free Adaptive Online Typing Practice & Weak-Key Analysis",
    description:
      "KeyTrace is a free, open-source, ad-free adaptive online typing trainer supporting Chinese Pinyin & Shuangpin, English touch typing, 13 code languages, and numbers — plus optional Windows desktop weak-key analysis.",
  },
  {
    routePath: "/weak-keys/",
    outFile: "weak-keys/index.html",
    locale: "zh",
    lang: "zh-CN",
    keepAlternates: false,
    canonical: "https://keytrace.me/weak-keys/",
    title: "日常打字错键分析与薄弱键位练习 - KeyTrace",
    description:
      "为什么传统打字测试练不出真实效率？了解 KeyTrace 科学错键归因、Inputlog 停顿门槛、零明文隐私架构，把日常办公和编程中常按错、犹豫最久的键自动送入针对性训练。",
  },
  {
    routePath: "/chinese-typing/",
    outFile: "chinese-typing/index.html",
    locale: "zh",
    lang: "zh-CN",
    keepAlternates: false,
    canonical: "https://keytrace.me/chinese-typing/",
    title: "免费在线中文打字与拼音盲打练习（全拼 / 双拼）- KeyTrace",
    description:
      "专为中文输入打造的自适应盲打练习网站（keybr 中文思路重构）：免登录支持全拼与 8 套双拼声韵解耦解锁、模糊音合并对练与进度热力图，开箱即练。",
  },
  {
    routePath: "/shuangpin/",
    outFile: "shuangpin/index.html",
    locale: "zh",
    lang: "zh-CN",
    keepAlternates: false,
    canonical: "https://keytrace.me/shuangpin/",
    title: "双拼在线练习与 8 套方案交互式键位图（小鹤 / 自然码 / 微软 / 首道）- KeyTrace",
    description:
      "在线交互式双拼键位图与声韵母对照表，完整覆盖小鹤、自然码、微软、搜狗、拼音加加、智能 ABC、紫光与首道 8 套双拼方案及零声母规则，支持一键直达声韵解耦练习与自定义键位。",
  },
  {
    routePath: "/shuangpin/xiaohe/",
    outFile: "shuangpin/xiaohe/index.html",
    locale: "zh",
    lang: "zh-CN",
    keepAlternates: false,
    canonical: "https://keytrace.me/shuangpin/xiaohe/",
    title: "小鹤双拼键位图、零声母规则与免费在线练习 - KeyTrace",
    description:
      "完整小鹤双拼交互式键位图、声母韵母对照表、12 组零声母规则与常用词编码演示，支持一键进入 KeyTrace 声韵解耦自适应在线小鹤双拼练习。",
  },
  {
    routePath: "/shuangpin/ziranma/",
    outFile: "shuangpin/ziranma/index.html",
    locale: "zh",
    lang: "zh-CN",
    keepAlternates: false,
    canonical: "https://keytrace.me/shuangpin/ziranma/",
    title: "自然码双拼键位图、声韵对照表与免费在线练习 - KeyTrace",
    description:
      "完整自然码双拼交互式键位图、声母韵母对照表、12 组零声母规则与常见词双拼编码示例，支持一键进入 KeyTrace 在线自然码双拼自适应训练。",
  },
  {
    routePath: "/shuangpin/shoudao/",
    outFile: "shuangpin/shoudao/index.html",
    locale: "zh",
    lang: "zh-CN",
    keepAlternates: false,
    canonical: "https://keytrace.me/shuangpin/shoudao/",
    title: "首道双拼键位图、官网最新映射表与免费在线练习 - KeyTrace",
    description:
      "对照首道双拼官网最新规范的交互式键位图（sh→e、ue→l、ve→b 及 12 组独立零声母编码），含实时词组编码演示与一键在线首道双拼自适应练习入口。",
  },
];

function renderPageHtml(template, route, renderedBody) {
  let html = template.replace("<!--ssr-outlet-->", renderedBody);
  html = html.replace(/<html\s+lang="[^"]*"/, `<html lang="${route.lang}"`);
  html = html.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${route.title}</title>`,
  );
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="${escapeHtmlAttr(route.description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:title" content="${escapeHtmlAttr(route.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:description" content="${escapeHtmlAttr(route.description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${route.canonical}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${route.canonical}" />`,
  );
  if (!route.keepAlternates) {
    html = html.replace(
      /\s*<link\s+rel="alternate"\s+hreflang="[^"]*"\s+href="[^"]*"\s*\/>/g,
      "",
    );
  } else {
    html = html.replace(
      "</head>",
      '    <link rel="preload" as="image" href="/media/keytrace-official-poster.webp" fetchpriority="high" />\n  </head>',
    );
  }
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

  for (const route of ROUTES) {
    const renderedBody = render(route.routePath, route.locale);
    const html = renderPageHtml(template, route, renderedBody);
    const outPath = join(DIST_DIR, route.outFile);
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, html, "utf8");
    summarizeRendered(`dist/${route.outFile}`, html);
  }

  await writeFile(join(DIST_DIR, "404.html"), buildNotFoundHtml(), "utf8");
  console.log("[prerender] wrote dist/404.html");

  await rm(SSR_DIR, { recursive: true, force: true });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
