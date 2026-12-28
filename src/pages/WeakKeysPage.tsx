import {
  ArrowRight,
  Check,
  Download,
  ExternalLink,
  Fingerprint,
  Gauge,
  Play,
  ShieldCheck,
  Target,
  Timer,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { TopicPageLayout } from "../components/TopicPageLayout";

const APP_URL = "https://app.keytrace.me/";
const DOWNLOAD_URL = "https://github.com/428581985-cyber/keytrace/releases/latest";
const REPO_URL = "https://github.com/428581985-cyber/keytrace-web";
const WHITEPAPER_URL =
  "https://github.com/428581985-cyber/keytrace-web/blob/main/docs/ALGORITHMS.md";

interface CompareRow {
  dimension: string;
  conventional: string;
  keytrace: string;
}

const COMPARE_ROWS: CompareRow[] = [
  {
    dimension: "语料来源",
    conventional: "合成题库：随机字母串与固定文章，键位分布均匀得不像人话",
    keytrace: "真实工作输入：IDE、聊天、文档里长出来的词频与键位分布",
  },
  {
    dimension: "失误判定",
    conventional: "机械退格统计：按下 Backspace 就记一次错，改措辞也被算进去",
    keytrace: "科学错键归因：先过确认纠错闸门，只保留真手滑与长停顿",
  },
  {
    dimension: "选题依据",
    conventional: "平均速度：只报一个 WPM / 准确率，看不出是哪颗键拖后腿",
    keytrace: "长尾迟滞键位：逐键对比 IKI，锁定那几颗 3 秒才想起来的键",
  },
];

interface PipelineStep {
  num: string;
  icon: ReactNode;
  title: string;
  desc: string;
  detail: ReactNode;
}

const PIPELINE_STEPS: PipelineStep[] = [
  {
    num: "01",
    icon: <Timer className="h-4 w-4" aria-hidden="true" />,
    title: "Inputlog 个体化停顿阈值",
    desc: "不用写死的固定毫秒数判断「卡住了」，而是为每颗键单独算一个门槛：",
    detail: (
      <div
        className="mt-3 border px-3 py-2.5 font-mono text-xs sm:text-sm tabular-nums overflow-x-auto showcase-scroll"
        style={{
          backgroundColor: "var(--bg-base)",
          borderColor: "var(--border-strong)",
          color: "var(--text-primary)",
        }}
      >
        <span className="text-[var(--accent-emerald)]">min</span>
        {"( 单键 IKI 中位数 × 3 , 全局 p50 × 2 )"}
      </div>
    ),
  },
  {
    num: "02",
    icon: <Fingerprint className="h-4 w-4" aria-hidden="true" />,
    title: "确认纠错闸门：区分手滑与改措辞",
    desc: "退格不等于打错。输入停顿后连删三四个字再换词，是「想改说法」，不是错键。闸门只把确认纠错记进 typos（真手滑），改措辞的连删单独归入 typosUnreplaced 隔离，不污染弱键榜。",
    detail: null,
  },
  {
    num: "03",
    icon: <Target className="h-4 w-4" aria-hidden="true" />,
    title: "中文拼音层与选字层分离",
    desc: "中文打字慢，一半慢在拼写、一半慢在选字。KeyTrace 把拼音层（声母 / 韵母敲击）与选字层（候选框翻页、数字选字）拆开统计，不会把「犹豫选第 3 个候选词」记到某个韵母头上。",
    detail: null,
  },
  {
    num: "04",
    icon: <ShieldCheck className="h-4 w-4" aria-hidden="true" />,
    title: "非打字场景自动过滤",
    desc: "密码框（IsPassword）整段丢弃；Ctrl / Alt 组合快捷键、全屏游戏与视频窗口直接跳过；输入法候选词翻页（PgUp / PgDn / 方向键）不算弱键。统计只保留「你确实在打字」的那些击键。",
    detail: null,
  },
];

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "桌面端支持哪些 Windows 版本？macOS 或 Linux 能用吗？",
    answer:
      "日常错键采集目前只提供 Windows 10 / 11 x64 桌面端（.NET 8 事件驱动的 Raw Input，常驻内存约 40–50 MB）。macOS 和 Linux 用户仍可完整使用 app.keytrace.me 网页版或 Docker 自部署版：练习内的自适应选题、全拼 / 双拼、英文、代码符号与数字模式都不依赖桌面端，只是「把日常输入里的弱键带进来」这一步需要 Windows 采集器。",
  },
  {
    question: "会不会上传我的聊天记录或文档内容？",
    answer:
      "不会。击键原文只在内存中完成错键归因，归因结束后立即丢弃；硬盘 %USERPROFILE%\\.keytrace\\ 目录里只有脱敏后的键位汇总（命中 / 失误 / 耗时这类数字），没有原文。网页端通过本机回环 127.0.0.1:18321–18325 读取这些汇总数字，打开浏览器开发者工具即可核验：请求里只有计数，没有任何你打过的字。",
  },
  {
    question: "只开网页版、不装桌面端，能不能做错键分析？",
    answer:
      "能，但范围不同。网页版会在练习过程中实时记录你每颗键的准确率与击键间隔，练习结束就能看到弱键榜并立即定向加练——这是完全独立可用的闭环。桌面端只多做一件事：把你白天在 IDE、聊天窗口、文档里暴露的真实弱键也带进下一轮练习。两者互不依赖，装了是增强，不装也能练。",
  },
  {
    question: "杀毒软件或 SmartScreen 提示拦截，怎么确认是安全的？",
    answer:
      "因为采集器需要监听本机键盘输入，且独立程序没有购买商业代码签名证书，Windows SmartScreen 和部分杀软的启发式告警会误报。每次 Release 都附带 SHA256SUMS.txt，可用 PowerShell 运行 Get-FileHash .\\文件名 -Algorithm SHA256 核对；采集器无任何外部数据上报，两套仓库源码全部公开，可随时审查或自行 dotnet build / npm run build 编译。",
  },
  {
    question: "装好之后要每天手动开吗？会不会拖慢电脑？",
    answer:
      "装完即可常驻托盘，默认不开机自启，也不会弹出任何窗口打扰你——你正常办公就行。采集器是事件驱动而非轮询，空闲时 CPU 接近 0%，正常打字平均低于 1%。想暂停就按快捷键，或卸载时删除 %USERPROFILE%\\.keytrace\\ 目录即可彻底清空。",
  },
];

function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="max-w-3xl">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-emerald)]">
        {eyebrow}
      </div>
      <h2
        id={id}
        className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.18]"
      >
        {title}
      </h2>
      {lead && (
        <p className="mt-3 sm:mt-4 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
          {lead}
        </p>
      )}
    </div>
  );
}

export function WeakKeysPage() {
  const [allowLoopVideo, setAllowLoopVideo] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAllowLoopVideo(!mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  return (
    <TopicPageLayout activeTopic="weak-keys" breadcrumbLabel="日常错键分析">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden border-b bg-dot-matrix"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(720px circle at 50% 12%, var(--spotlight-color), transparent 62%)",
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 pt-10 pb-12 sm:pt-16 sm:pb-20">
          <div className="inline-flex items-start sm:items-center gap-2.5 text-xs sm:text-sm font-medium text-[var(--text-secondary)] mb-4 sm:mb-6 leading-snug">
            <span className="mt-1 sm:mt-0 h-2 w-2 shrink-0 bg-[var(--accent-emerald)]" />
            <span>打字错键分析 · 薄弱键位练习 · 键盘按键统计</span>
          </div>

          <h1
            className="max-w-4xl font-bold tracking-tight text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(2.1rem, 5vw, 4rem)",
              lineHeight: 1.12,
              letterSpacing: "-0.026em",
            }}
          >
            日常打字错键分析与
            <br />
            <span style={{ color: "var(--accent-emerald)" }}>薄弱键位练习</span>
          </h1>

          <p className="mt-4 sm:mt-6 max-w-[62ch] text-base sm:text-xl leading-relaxed text-[var(--text-secondary)]">
            合成练习题库里的 92% 准确率，回到真实工作里常常变成每 11 个字一次退格。瓶颈不在
            「练得不够多」，而在练的不是你真正会错的那几颗键。KeyTrace
            把白天 8 小时 IDE、聊天窗口与文档里的击键间隔，变成下一轮练习的选题依据——哪颗键慢、哪颗键常错，就直接加练哪颗键。
          </p>

          <div className="mt-6 sm:mt-9 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
            <a
              href={APP_URL}
              target="_blank"
              rel="noopener"
              className="cta-primary inline-flex items-center justify-center gap-2 rounded-[2px] px-6 py-3 text-base font-semibold"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>立即在线练习</span>
            </a>

            <a
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noreferrer"
              className="keycap-btn inline-flex items-center justify-center gap-2 rounded-[2px] border px-5 py-3 text-base font-medium text-[var(--text-primary)]"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
              }}
            >
              <Download className="h-4 w-4 text-[var(--accent-emerald)]" aria-hidden="true" />
              <span>下载 Windows 桌面端</span>
            </a>
          </div>

          <p className="mt-4 text-sm text-[var(--text-muted)]">
            网页版全平台免安装 · 桌面端仅 Windows 可选 · 免费开源、无广告、免注册
          </p>
        </div>
      </section>

      {/* ── Section 1: why conventional drills plateau ─────────────────── */}
      <section
        className="border-b py-12 sm:py-20"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <SectionHeading
            id="why-plateau"
            eyebrow="问题在哪"
            title="为什么只靠传统练习题容易遇到平台期？"
            lead="大多数打字训练器都卡在同一个地方：它们能统计你练了多久，却说不清你错在哪、为什么错。三个常见断点，恰好是日常弱键最容易被漏掉的地方。"
          />

          <div
            className="mt-7 sm:mt-10 border-y divide-y"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            {COMPARE_ROWS.map((row) => (
              <div
                key={row.dimension}
                className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr] items-stretch"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <div
                  className="flex items-center px-5 py-3 sm:px-6 sm:py-5 lg:border-r"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {row.dimension}
                  </span>
                </div>

                <div
                  className="px-5 py-4 sm:px-6 sm:py-5 lg:border-r"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    常见训练器
                  </div>
                  <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                    {row.conventional}
                  </p>
                </div>

                <div
                  className="px-5 py-4 sm:px-6 sm:py-5"
                  style={{ backgroundColor: "var(--accent-emerald-soft)" }}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-emerald)]">
                    KeyTrace
                  </div>
                  <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-[var(--text-primary)]">
                    {row.keytrace}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-[auto_1fr] items-start gap-4 sm:gap-8">
            <div
              className="flex items-baseline gap-2 sm:flex-col sm:gap-1 px-5 py-4 border rounded-[2px]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
              }}
            >
              <span className="font-mono text-2xl sm:text-4xl font-bold tabular-nums text-[var(--accent-coral)]">
                92%
              </span>
              <span className="text-xs text-[var(--text-secondary)]">合成练习准确率</span>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] self-center">
              对比现实中的
              <span className="font-mono font-bold tabular-nums text-[var(--accent-coral)]">
                {" "}
                约 9%
              </span>
              真实工作退格率：练习里「几乎全对」，一到写代码和发消息就频频回删。这不是手笨，而是合成题库的键位分布与真实输入差得太远，练出来的手感无法迁移到真正的痛点键上。
            </p>
          </div>
        </div>
      </section>

      {/* ── Section 1.5: concrete L-key worked example ─────────────────── */}
      <section
        className="border-b py-12 sm:py-20"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <SectionHeading
            id="loop-example"
            eyebrow="直观示例"
            title="日常打字如何影响下一轮练习？"
            lead="以 L 键为例：如果平时输入时这颗键经常按错或击键偏慢，经过过滤后它会在下一轮选题里获得更高抽样权重——含 L 的单词或汉字更容易被选中。"
          />

          <div className="mt-7 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <figure
              className="lg:col-span-7 overflow-hidden border"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
                boxShadow: "var(--shadow-stage)",
              }}
            >
              <div className="relative aspect-[3/2] w-full bg-[#0f1312]">
                {allowLoopVideo ? (
                  <video
                    src="/media/weak-key-loop.mp4"
                    poster="/media/weak-key-loop-poster.webp"
                    width={1440}
                    height={960}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    aria-label="示意图：日常打字里 L 键容易按错或偏慢，系统提高 L 键抽样权重后，下一轮练习更容易选中 fellow、partially、politely 等含 L 的单词。"
                    className="block h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src="/media/weak-key-loop-poster.webp"
                    width={1440}
                    height={960}
                    loading="eager"
                    decoding="async"
                    alt="示意图：日常打字里 L 键容易按错或偏慢，系统提高 L 键抽样权重后，下一轮练习更容易选中 fellow、partially、politely 等含 L 的单词。"
                    className="block h-full w-full object-cover"
                  />
                )}
              </div>
              <figcaption
                className="border-t px-4 py-3 text-xs sm:text-sm leading-relaxed text-[var(--text-muted)]"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                机制示意：图中 <span className="font-mono text-[var(--text-secondary)]">1.8×</span>{" "}
                与 <span className="font-mono text-[var(--text-secondary)]">fellow · partially · politely</span>{" "}
                用于演示权重变化，实际抽样会按你的按键统计动态调整，不会机械重复同一颗键。
              </figcaption>
            </figure>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <div
                className="border p-5"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-emerald)]">
                  方式一 · 单独用网页版
                </div>
                <h3 className="mt-2 text-lg font-bold text-[var(--text-primary)]">
                  不装桌面端也能自适应调整
                </h3>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                  macOS、Linux、Windows 打开浏览器就能练。网页版会按你当前练习里的击键速度与准确率，在下一轮选题时自动加重偏慢或常错键位，无需安装任何后台程序。
                </p>
              </div>

              <div
                className="border p-5"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
                  方式二 · 可选 Windows 桌面端
                </div>
                <h3 className="mt-2 text-lg font-bold text-[var(--text-primary)]">
                  把日常真实弱键带进练习
                </h3>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                  桌面端在后台过滤改措辞、思考停顿与非打字场景，只保留脱敏后的键位统计数字。下次打开{" "}
                  <span className="font-mono text-[13px] text-[var(--text-primary)]">
                    app.keytrace.me
                  </span>{" "}
                  时读取本机统计，在下一轮选题时生效，不含任何输入原文。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={APP_URL}
                  target="_blank"
                  rel="noopener"
                  className="cta-primary inline-flex items-center justify-center gap-2 rounded-[2px] px-5 py-2.5 text-sm font-semibold"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>立即在线练习</span>
                </a>
                <a
                  href={DOWNLOAD_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="keycap-btn inline-flex items-center justify-center gap-2 rounded-[2px] border px-4 py-2.5 text-sm font-medium text-[var(--text-primary)]"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  <Download className="h-4 w-4 text-[var(--accent-emerald)]" aria-hidden="true" />
                  <span>下载 Windows 桌面端</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 2: attribution pipeline ────────────────────────────── */}
      <section
        className="border-b py-12 sm:py-20"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <SectionHeading
            id="pipeline"
            eyebrow="它怎么算"
            title="KeyTrace 科学错键归因流水线"
            lead="不是「按了退格就算错」，而是四道工序依次把噪声滤掉，只留下真正值得练的弱键。"
          />

          <div
            className="mt-7 sm:mt-10 grid grid-cols-1 md:grid-cols-2 border-y"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            {PIPELINE_STEPS.map((step, idx) => (
              <div
                key={step.num}
                className="flex flex-col p-5 sm:p-7"
                style={{
                  borderColor: "var(--border-subtle)",
                  borderTopWidth: idx >= 2 ? "1px" : undefined,
                  borderLeftWidth: idx % 2 === 1 ? "1px" : undefined,
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {step.num}
                  </span>
                  <span
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border"
                    style={{
                      backgroundColor: "var(--accent-emerald-soft)",
                      borderColor: "var(--accent-emerald-border)",
                      color: "var(--accent-emerald)",
                    }}
                  >
                    {step.icon}
                  </span>
                </div>

                <h3 className="mt-4 text-lg sm:text-2xl font-bold leading-snug text-[var(--text-primary)]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                  {step.desc}
                </p>
                {step.detail}
              </div>
            ))}
          </div>

          <p className="mt-5 text-sm text-[var(--text-muted)]">
            底层还叠了 P-burst 分段、KSPC、7 天衰减 EMA 与经验贝叶斯模型。{" "}
            <a
              href={WHITEPAPER_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 underline underline-offset-4 text-[var(--accent-emerald)] hover:opacity-85"
            >
              <span>查看算法白皮书</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </p>
        </div>
      </section>

      {/* ── Section 3: privacy architecture + 3-step loop ───────────────── */}
      <section
        className="border-b py-12 sm:py-20"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <SectionHeading
            id="privacy"
            eyebrow="数据边界"
            title="零明文隐私架构 + 3 步闭环流程"
            lead="要让工具知道你哪颗键慢，就必须读你的击键——所以关键不在「读不读」，而在「读完留下什么」。"
          />

          <div
            className="mt-7 sm:mt-10 grid grid-cols-1 lg:grid-cols-3 border-y"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            <div
              className="p-5 sm:p-7 lg:border-r"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div
                className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border"
                style={{
                  backgroundColor: "var(--accent-emerald-soft)",
                  borderColor: "var(--accent-emerald-border)",
                  color: "var(--accent-emerald)",
                }}
              >
                <Fingerprint className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                仅在内存中归因，原文即刻丢弃
              </h3>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                击键事件在内存里完成停顿判定与错键归因后，原文立即被丢弃，不写日志、不落盘、不上传。
              </p>
            </div>

            <div
              className="p-5 sm:p-7 lg:border-r"
              style={{
                borderColor: "var(--border-subtle)",
                borderTopWidth: "1px",
              }}
            >
              <div
                className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border"
                style={{
                  backgroundColor: "var(--accent-blue-soft)",
                  borderColor: "var(--accent-blue-border)",
                  color: "var(--accent-blue)",
                }}
              >
                <Gauge className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                磁盘只存脱敏键位汇总
              </h3>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                <span className="font-mono text-[13px] text-[var(--text-primary)]">
                  %USERPROFILE%\.keytrace\
                </span>{" "}
                里只有「键位 / 命中 / 失误 / 耗时」这类数字统计，没有任何聊天记录或文档内容。
              </p>
            </div>

            <div
              className="p-5 sm:p-7"
              style={{ borderColor: "var(--border-subtle)", borderTopWidth: "1px" }}
            >
              <div
                className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border"
                style={{
                  backgroundColor: "var(--accent-amber-soft)",
                  borderColor: "var(--accent-amber-border)",
                  color: "var(--accent-amber)",
                }}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                本机回环桥接，零打字原文出网
              </h3>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                网页端只通过本机回环
                <span className="font-mono text-[13px] text-[var(--text-primary)]">
                  {" "}
                  127.0.0.1:18321–18325{" "}
                </span>
                读取这些汇总数字；抓包或开发者工具里看到的只有计数，没有任何原文。
              </p>
            </div>
          </div>

          <div
            className="mt-6 sm:mt-8 border px-5 py-6 sm:px-7 sm:py-7"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-strong)",
            }}
          >
            <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              三步闭环：把日常弱键变成练习题
            </h3>

            <ol className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
              {[
                {
                  n: "1",
                  title: "安装托盘端",
                  desc: "装好 Windows 桌面端后常驻系统托盘，默认不开机自启，不弹任何窗口。",
                },
                {
                  n: "2",
                  title: "正常办公打字",
                  desc: "照常在 IDE、聊天、文档里工作，采集器在后台完成停顿判定与弱键归因。",
                },
                {
                  n: "3",
                  title: "打开 app.keytrace.me 自动带入弱键开练",
                  desc: "练习页自动读入本机汇总，把最拖后腿的键排在下一轮题目最前面。",
                },
              ].map((step, idx) => (
                <li key={step.n} className="flex gap-3.5">
                  <span
                    className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border font-mono text-xs font-bold tabular-nums"
                    style={{
                      backgroundColor: "var(--accent-emerald-soft)",
                      borderColor: "var(--accent-emerald-border)",
                      color: "var(--accent-emerald)",
                    }}
                  >
                    {step.n}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-snug">
                      {step.title}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {step.desc}
                    </p>
                  </div>
                  {idx < 2 && <ArrowRight className="hidden" aria-hidden="true" />}
                </li>
              ))}
            </ol>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={APP_URL}
                target="_blank"
                rel="noopener"
                className="keycap-btn inline-flex items-center gap-2 rounded-[2px] border px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <span>打开在线练习</span>
                <ExternalLink className="h-3.5 w-3.5 text-[var(--accent-emerald)]" aria-hidden="true" />
              </a>
              <a
                href={DOWNLOAD_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <span>下载 Windows 桌面端</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 4: FAQ ─────────────────────────────────────────────── */}
      <section
        className="border-b py-12 sm:py-20"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <SectionHeading id="faq" eyebrow="常见问题" title="常见问题 FAQ" />

          <dl
            className="mt-7 sm:mt-10 border-y divide-y"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            {FAQ_ITEMS.map((item, idx) => (
              <div
                key={item.question}
                className="px-5 py-5 sm:px-7 sm:py-6"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <dt className="flex items-start gap-3 sm:gap-4">
                  <span className="mt-0.5 font-mono text-xs sm:text-sm tabular-nums text-[var(--text-muted)] shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="text-base sm:text-xl font-semibold leading-snug text-[var(--text-primary)]">
                    {item.question}
                  </span>
                </dt>
                <dd className="mt-2.5 sm:mt-3 sm:pl-9 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-5 text-sm text-[var(--text-secondary)]">
            还有别的问题？{" "}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 underline underline-offset-4 text-[var(--accent-emerald)] hover:opacity-85"
            >
              <span>在 GitHub 上查看源码与 Issue</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </p>
        </div>
      </section>

      {/* ── Bottom related-topics bar ──────────────────────────────────── */}
      <section
        className="border-b py-12 sm:py-16"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            相关主题
          </h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href="/chinese-typing/"
              className="keycap-btn group flex flex-col gap-2 rounded-[2px] border p-5 sm:p-6"
              style={{
                backgroundColor: "var(--bg-base)",
                borderColor: "var(--border-strong)",
              }}
            >
              <span className="flex items-center justify-between gap-3 text-lg font-bold text-[var(--text-primary)]">
                <span>中文打字练习</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[var(--accent-emerald)] transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
              <span className="text-sm leading-relaxed text-[var(--text-secondary)]">
                全拼与模糊音对比、候选词选字、真实高频词串——把中文输入的速度短板练顺。
              </span>
            </a>

            <a
              href="/shuangpin/"
              className="keycap-btn group flex flex-col gap-2 rounded-[2px] border p-5 sm:p-6"
              style={{
                backgroundColor: "var(--bg-base)",
                borderColor: "var(--border-strong)",
              }}
            >
              <span className="flex items-center justify-between gap-3 text-lg font-bold text-[var(--text-primary)]">
                <span>双拼键位与练习</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[var(--accent-emerald)] transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
              <span className="text-sm leading-relaxed text-[var(--text-secondary)]">
                小鹤 / 微软 / 自然码 / 搜狗方案键位对照，声母与韵母拆开独立统计、独立解锁。
              </span>
            </a>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--text-secondary)]">
            <li className="inline-flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0 text-[var(--accent-emerald)]" aria-hidden="true" />
              <span>免注册、无广告、免费开源</span>
            </li>
            <li className="inline-flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0 text-[var(--accent-emerald)]" aria-hidden="true" />
              <span>网页版全平台独立可用</span>
            </li>
            <li className="inline-flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0 text-[var(--accent-emerald)]" aria-hidden="true" />
              <span>击键原文不落盘、不上传</span>
            </li>
          </ul>
        </div>
      </section>
    </TopicPageLayout>
  );
}
