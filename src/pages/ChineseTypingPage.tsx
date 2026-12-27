import {
  ArrowRight,
  Check,
  ChevronRight,
  CircleHelp,
  Gauge,
  Keyboard,
  Layers,
  MapPin,
  Minus,
  Play,
  ShieldCheck,
  Sparkles,
  Table2,
  TriangleAlert,
  Waves,
  Zap,
} from "lucide-react";
import { TopicPageLayout } from "../components/TopicPageLayout";

const QUANPIN_URL = "https://app.keytrace.me/?mode=quanpin";
const SHUANGPIN_URL = "https://app.keytrace.me/?mode=shuangpin";

const ACCENT = {
  emerald: {
    bg: "var(--accent-emerald-soft)",
    border: "var(--accent-emerald-border)",
    color: "var(--accent-emerald)",
  },
  amber: {
    bg: "var(--accent-amber-soft)",
    border: "var(--accent-amber-border)",
    color: "var(--accent-amber)",
  },
  blue: {
    bg: "var(--accent-blue-soft)",
    border: "var(--accent-blue-border)",
    color: "var(--accent-blue)",
  },
  neutral: {
    bg: "var(--bg-elevated)",
    border: "var(--border-strong)",
    color: "var(--text-secondary)",
  },
} as const;

type AccentKey = keyof typeof ACCENT;

const WHY_CARDS: Array<{
  tag: string;
  title: string;
  desc: string;
  accent: AccentKey;
}> = [
  {
    tag: "键位分布",
    title: "音节与键位分布完全不同",
    desc: "英文的高频字母集中在 ETAOIN，中文拼音却把压力压在声母与韵母组合上：zh、ch、sh 这样的双字母声母，ang、eng、ing、uang 这样的长韵母，都会让手指频繁跨越键盘中区。只按英文字母频率出题，练出来的手感在中文输入里几乎用不上。",
    accent: "emerald",
  },
  {
    tag: "组合肌肉记忆",
    title: "全拼 / 双拼要练的是声韵组合，而不是孤立的 26 个键",
    desc: "中文输入真正的技能单元是「一个声母 + 一个韵母」的组合，而不是单个字母。KeyTrace 把中文练习拆成音节级的组合训练：先把少数高频声韵组合练顺，再逐步引入新键，避免把 26 个字母一次性铺满键盘、手忙脚乱。",
    accent: "amber",
  },
  {
    tag: "模糊音与选字",
    title: "模糊音混淆与选字干扰需要单独处理",
    desc: "平翘舌（z/zh、c/ch、s/sh）、鼻边音（n/l）、前后鼻音（in/ing、en/eng）是中文打字最常见的固定失误。KeyTrace 会自动识别你反复混淆的那一对并把它合并成对比对练；练习文本以音节编码为核心，不受输入法候选框与选字过程干扰。",
    accent: "blue",
  },
];

const MECHANISMS: Array<{
  num: string;
  title: string;
  desc: string;
  accent: AccentKey;
  icon: typeof Layers;
}> = [
  {
    num: "01",
    title: "声母 / 韵母渐进解锁与粘性聚焦",
    desc: "从少数高频声韵组合起步，练熟一个才解锁下一个，不会一上来就把 26 个键全部摊开。系统会把当前拖后腿的键位锁定在练习文本里反复出现，形成「哪颗慢就多出哪颗」的粘性聚焦，练顺之后再自然回落。",
    accent: "emerald",
    icon: Layers,
  },
  {
    num: "02",
    title: "新键前 5 轮冷启动加速",
    desc: "新键刚加入时样本量很少，若直接按长期统计判断，很容易因为几局偶然失误就被长期判为弱键。KeyTrace 在新键进入的前 5 轮采用冷启动加速策略，用更密集的采样更快校准出你的真实水平，再交给常规权重模型。",
    accent: "amber",
    icon: Gauge,
  },
  {
    num: "03",
    title: "模糊音自动识别与合并对练",
    desc: "系统会观察你的实际错键，自动判断是否属于模糊音混淆，并把这一对键在键盘上合并成一个对比训练单元：z / zh、c / ch、s / sh、n / l、in / ing、en / eng 都能单独开或关，按你的方言口音定制练习重点。",
    accent: "blue",
    icon: Waves,
  },
  {
    num: "04",
    title: "8 套主流双拼预设 + 交互式自定义键位",
    desc: "内置小鹤、微软、自然码、搜狗等主流双拼方案，也可以直接点键盘交互式改键，生成属于你自己的双拼键位。练习进度与设置都保存在浏览器本地，无需注册账号，并支持含设置的完整 JSON 备份与导入，换设备或换浏览器一键迁移。",
    accent: "emerald",
    icon: Keyboard,
  },
];

const COMPARISON_ROWS: Array<{
  label: string;
  quanpin: string;
  shuangpin: string;
}> = [
  {
    label: "每字击键数",
    quanpin: "1–6 键（如 zhuang 需要 6 键），平均约 3 键上下",
    shuangpin: "固定 2 键一字，加空格上屏共 3 键，长度稳定",
  },
  {
    label: "学习门槛",
    quanpin: "零门槛，会拼音就能直接开始练",
    shuangpin: "需要额外记忆一套韵母键位表，通常 1–2 周可形成初步记忆",
  },
  {
    label: "熟练速度上限",
    quanpin: "受长音节拖累，提速空间有限但足够日常使用",
    shuangpin: "击键数更少、节奏更整齐，长期上限更高",
  },
  {
    label: "支持方案",
    quanpin: "标准全拼，内置模糊音对比训练",
    shuangpin: "内置 8 套主流预设，并支持交互式自定义键位",
  },
  {
    label: "适合人群",
    quanpin: "刚学打字、只想把现有全拼打顺、不想额外记表的人",
    shuangpin: "已能盲打、每天输入量大、愿意花两周换长期效率的人",
  },
];

const FAQS: Array<{ question: string; answer: string }> = [
  {
    question: "KeyTrace 和 keybr 有什么区别？",
    answer:
      "KeyTrace 的自适应选题引擎受开源项目 keybr.com 启发并做了深度扩展：在原有逐键解锁、弱键加权的基础上，原生支持中文全拼与双拼的声韵解耦统计，内置模糊音合并对练、8 套双拼预设与交互式自定义键位，还可以通过可选的 Windows 桌面端把日常打字的弱键直接带入下一轮练习。原版 keybr 主要面向英文，中文练习需要额外配置且没有针对声韵组合建模。",
  },
  {
    question: "需要注册账号吗？",
    answer:
      "不需要。打开网页就能直接开始练习，没有任何注册、登录或云账号流程，也没有广告和弹窗。练习进度与设置保存在你自己的浏览器本地，并支持导出含设置的完整 JSON 备份随时迁移。",
  },
  {
    question: "支持手机或 Mac 吗？",
    answer:
      "网页版 app.keytrace.me 在 macOS、Linux、Windows 上都能直接使用，手机与平板浏览器同样可以打开练习，首次访问后还支持 PWA 离线继续练。需要注意的是，中文盲打练习依赖实体键盘，手机触屏更适合体验流程而不适合练手速；另外可选的日常打字后台统计桌面端目前只提供 Windows 版本。",
  },
  {
    question: "全拼练多久可以提速？",
    answer:
      "取决于起点和练习密度。如果你已经能盲打英文字母，每天专注练 10 分钟、按系统给出的弱键聚焦练，通常 2–4 周能感到明显提速，1–2 个月后常见键位的停顿会大幅减少。关键不在于练得久，而在于练得准：系统要求速度、准确率与练习量同时达标才算掌握，久不练的键还会自动回炉巩固。",
  },
  {
    question: "需要安装桌面端吗？",
    answer:
      "不需要。只练打字的话，浏览器打开 app.keytrace.me 就已经完整可用，包含全拼、双拼、英文、代码符号与数字五种模式。Windows 桌面端是可选的增强项，作用是把日常聊天、写文档时暴露出的真实弱键统计进来，让下一轮练习更有针对性；如果你只想在网页里专注练习，完全可以不装任何东西。",
  },
];

function SectionHeading({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="max-w-3xl">
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-emerald)]">
        {eyebrow}
      </span>
      <h2 className="mt-3 text-2xl font-bold leading-[1.16] tracking-tight text-[var(--text-primary)] sm:text-4xl">
        {title}
      </h2>
      {lead ? (
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)] sm:mt-4 sm:text-lg">
          {lead}
        </p>
      ) : null}
    </div>
  );
}

export function ChineseTypingPage() {
  return (
    <TopicPageLayout activeTopic="chinese-typing" breadcrumbLabel="中文打字练习">
      {/* ---------------- Hero ---------------- */}
      <section
        className="border-b py-12 sm:py-20"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="max-w-3xl">
            <span
              className="inline-flex items-center gap-2 rounded-[2px] border px-2.5 py-1 text-xs font-semibold"
              style={{
                backgroundColor: ACCENT.emerald.bg,
                borderColor: ACCENT.emerald.border,
                color: ACCENT.emerald.color,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              免费 · 开源 · 免安装 · 免注册
            </span>

            <h1 className="mt-4 text-3xl font-bold leading-[1.14] tracking-tight text-[var(--text-primary)] sm:text-5xl">
              免费在线中文打字与拼音盲打练习
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] sm:text-xl">
              把 keybr 式的自适应弱键解锁机制，原汁原味地搬到中文输入上。KeyTrace
              针对中文全拼与双拼分别建模：从高频声母、韵母组合起步逐键解锁，哪颗键慢就在下一轮多出哪颗，浏览器打开即练，不用安装任何东西，也不用注册账号。
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={QUANPIN_URL}
                target="_blank"
                rel="noopener"
                className="cta-primary keycap-btn inline-flex items-center justify-center gap-2 rounded-[2px] px-5 py-3 text-sm font-bold sm:text-base"
              >
                <Play className="h-4 w-4" />
                <span>开始全拼练习</span>
              </a>

              <a
                href={SHUANGPIN_URL}
                target="_blank"
                rel="noopener"
                className="keycap-btn inline-flex items-center justify-center gap-2 rounded-[2px] border px-5 py-3 text-sm font-bold text-[var(--text-primary)] sm:text-base"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <Keyboard className="h-4 w-4 text-[var(--accent-emerald)]" />
                <span>开始双拼练习</span>
              </a>
            </div>

            <div className="mt-5">
              <a
                href="/shuangpin/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-emerald)] transition-opacity hover:opacity-80"
              >
                查看 8 套双拼键位图 →
              </a>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--text-muted)]">
              <li className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[var(--accent-emerald)]" />
                浏览器直接练，无需安装
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[var(--accent-emerald)]" />
                全拼 / 双拼独立建模
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[var(--accent-emerald)]" />
                进度存本机，支持 JSON 备份
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------- Section 1 ---------------- */}
      <section
        className="border-b py-12 sm:py-20"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <SectionHeading
            eyebrow="Why Not English Trainers"
            title="为什么普通英文打字网站不适合练中文？"
            lead="英文打字站点的选题逻辑建立在英文字母频率之上，直接搬到中文输入场景会系统性地练偏。下面三点是中文练习必须单独处理的核心差异。"
          />

          <div
            className="mt-8 grid grid-cols-1 gap-px border sm:mt-10 md:grid-cols-3"
            style={{
              backgroundColor: "var(--border-subtle)",
              borderColor: "var(--border-strong)",
            }}
          >
            {WHY_CARDS.map((card) => {
              const tone = ACCENT[card.accent];
              return (
                <article
                  key={card.title}
                  className="flex flex-col p-5 sm:p-8"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                >
                  <span
                    className="inline-block w-fit rounded-[2px] border px-2 py-0.5 text-xs font-semibold"
                    style={{
                      backgroundColor: tone.bg,
                      borderColor: tone.border,
                      color: tone.color,
                    }}
                  >
                    {card.tag}
                  </span>
                  <h3 className="mt-3 text-lg font-bold leading-snug text-[var(--text-primary)] sm:text-xl">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {card.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- Section 2 ---------------- */}
      <section
        className="border-b py-12 sm:py-20"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <SectionHeading
            eyebrow="Quanpin vs Shuangpin"
            title="全拼 vs 双拼：该怎么选？"
            lead="双拼不是必选项，全拼也完全够用。下面的对比只陈述客观差异，帮助你按自己的输入量和意愿做决定，而不是催你换方案。"
          />

          {/* Desktop table */}
          <div
            className="mt-8 hidden overflow-hidden border sm:mt-10 md:block"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">全拼与双拼在击键数、学习门槛、速度上限、支持方案与适合人群上的对比</caption>
              <thead>
                <tr style={{ backgroundColor: "var(--bg-elevated)" }}>
                  <th
                    scope="col"
                    className="w-[18%] border-b px-5 py-4 text-sm font-bold text-[var(--text-primary)]"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    对比项
                  </th>
                  <th
                    scope="col"
                    className="w-[41%] border-b border-l px-5 py-4 text-sm font-bold text-[var(--text-primary)]"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    中文全拼
                  </th>
                  <th
                    scope="col"
                    className="w-[41%] border-b border-l px-5 py-4 text-sm font-bold text-[var(--text-primary)]"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    中文双拼
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row, idx) => (
                  <tr
                    key={row.label}
                    style={{
                      backgroundColor:
                        idx % 2 === 0 ? "var(--bg-surface)" : "var(--bg-base)",
                    }}
                  >
                    <th
                      scope="row"
                      className="border-b px-5 py-4 align-top text-sm font-semibold text-[var(--text-primary)]"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      {row.label}
                    </th>
                    <td
                      className="border-b border-l px-5 py-4 align-top text-sm leading-relaxed text-[var(--text-secondary)]"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      {row.quanpin}
                    </td>
                    <td
                      className="border-b border-l px-5 py-4 align-top text-sm leading-relaxed text-[var(--text-secondary)]"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      {row.shuangpin}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked cards */}
          <div className="mt-8 space-y-3 md:hidden">
            {COMPARISON_ROWS.map((row) => (
              <div
                key={row.label}
                className="border p-4"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  {row.label}
                </h3>
                <dl className="mt-3 space-y-2.5">
                  <div>
                    <dt className="text-xs font-semibold text-[var(--accent-emerald)]">
                      中文全拼
                    </dt>
                    <dd className="mt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {row.quanpin}
                    </dd>
                  </div>
                  <div
                    className="border-t pt-2.5"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <dt className="text-xs font-semibold text-[var(--accent-blue)]">
                      中文双拼
                    </dt>
                    <dd className="mt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {row.shuangpin}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          {/* Balanced verdict strip */}
          <div
            className="mt-6 flex flex-col gap-3 border px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <Table2 className="hidden h-4 w-4 shrink-0 text-[var(--accent-emerald)] sm:block" />
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              <span className="font-semibold text-[var(--text-primary)]">结论：</span>
              如果你只想把现在用的全拼打顺，直接练全拼就好，不必为了「更专业」去学双拼；如果你每天输入量大、已经能盲打英文字母、并且愿意花一两周记键位表，双拼的击键数优势才真正兑现。
            </p>
          </div>
        </div>
      </section>

      {/* ---------------- Section 3 ---------------- */}
      <section
        className="border-b py-12 sm:py-20"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <SectionHeading
            eyebrow="Adaptive Engine"
            title="KeyTrace 中文自适应练习的 4 个核心机制"
            lead="不是把英文词表换成拼音就完事——中文模式从解锁节奏、样本冷启动、模糊音识别到方案管理都做了单独设计。"
          />

          <div
            className="mt-8 grid grid-cols-1 gap-px border sm:mt-10 lg:grid-cols-2"
            style={{
              backgroundColor: "var(--border-subtle)",
              borderColor: "var(--border-strong)",
            }}
          >
            {MECHANISMS.map((item) => {
              const tone = ACCENT[item.accent];
              const Icon = item.icon;
              return (
                <article
                  key={item.num}
                  className="flex flex-col p-5 sm:p-8"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border"
                      style={{
                        backgroundColor: tone.bg,
                        borderColor: tone.border,
                      }}
                    >
                      <Icon className="h-4 w-4" style={{ color: tone.color }} />
                    </span>
                    <span
                      className="font-mono text-xs font-bold tracking-widest"
                      style={{ color: tone.color }}
                    >
                      {item.num}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold leading-snug text-[var(--text-primary)] sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {item.desc}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Fuzzy pairs quick reference */}
          <div
            className="mt-6 border px-4 py-5 sm:px-6"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            <div className="flex items-center gap-2">
              <Waves className="h-4 w-4 shrink-0 text-[var(--accent-emerald)]" />
              <h3 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                可单独开关的模糊音对练组合
              </h3>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {[
                "z / zh",
                "c / ch",
                "s / sh",
                "n / l",
                "in / ing",
                "en / eng",
                "f / h",
                "r / l",
                "an / ang",
                "ian / iang",
                "uan / uang",
              ].map((pair) => (
                <li
                  key={pair}
                  className="rounded-[2px] border px-2.5 py-1 font-mono text-xs font-semibold text-[var(--text-primary)]"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  {pair}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
              打开你确实会混淆的那几对即可；系统也会在你连续出现同一类错键时主动提示，并允许你关闭不相关的组合。
            </p>
          </div>
        </div>
      </section>

      {/* ---------------- Section 4: FAQ ---------------- */}
      <section
        className="border-b py-12 sm:py-20"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <SectionHeading
            eyebrow="FAQ"
            title="常见问题"
            lead="关于中文打字练习最常被问到的几件事。"
          />

          <div
            className="mt-8 divide-y border sm:mt-10"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
              borderTopColor: "var(--border-strong)",
            }}
          >
            {FAQS.map((faq) => (
              <details key={faq.question} className="group">
                <summary
                  className="flex cursor-pointer list-none items-start justify-between gap-4 p-4 transition-colors hover:bg-[var(--bg-elevated)] sm:p-6"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <span className="flex items-start gap-3">
                    <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-emerald)]" />
                    <span className="text-base font-bold leading-snug text-[var(--text-primary)] sm:text-lg">
                      {faq.question}
                    </span>
                  </span>
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-open:rotate-90" />
                </summary>
                <div
                  className="px-4 pb-5 sm:px-6 sm:pb-6"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <p className="pl-7 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {faq.answer}
                  </p>
                </div>
              </details>
            ))}
          </div>

          {/* Trust row */}
          <div
            className="mt-6 flex flex-col gap-3 border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)] sm:text-base">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent-emerald)]" />
              <span>不收集按键与文字内容 · 无需账号 · 源码公开可自查</span>
            </div>
            <a
              href={QUANPIN_URL}
              target="_blank"
              rel="noopener"
              className="keycap-btn inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-[2px] border px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] sm:self-auto"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
              }}
            >
              <Zap className="h-4 w-4 text-[var(--accent-emerald)]" />
              <span>立即开始练习</span>
            </a>
          </div>
        </div>
      </section>

      {/* ---------------- Related topics ---------------- */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            继续了解
          </h2>

          <div
            className="mt-5 grid grid-cols-1 gap-px border sm:grid-cols-2"
            style={{
              backgroundColor: "var(--border-subtle)",
              borderColor: "var(--border-strong)",
            }}
          >
            <a
              href="/shuangpin/"
              className="group flex items-start justify-between gap-4 p-5 transition-colors hover:bg-[var(--bg-elevated)] sm:p-6"
              style={{ backgroundColor: "var(--bg-surface)" }}
            >
              <span className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-emerald)]" />
                <span>
                  <span className="block text-base font-bold text-[var(--text-primary)] sm:text-lg">
                    8 套双拼键位图
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-[var(--text-secondary)]">
                    小鹤、微软、自然码、搜狗等主流方案的完整声韵键位对照，选方案前先看一眼。
                  </span>
                </span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
            </a>

            <a
              href="/weak-keys/"
              className="group flex items-start justify-between gap-4 p-5 transition-colors hover:bg-[var(--bg-elevated)] sm:p-6"
              style={{ backgroundColor: "var(--bg-surface)" }}
            >
              <span className="flex items-start gap-3">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
                <span>
                  <span className="block text-base font-bold text-[var(--text-primary)] sm:text-lg">
                    弱键分析是怎么工作的
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-[var(--text-secondary)]">
                    从 P-burst 分段到 7 天衰减 EMA，看哪些键慢、怎么变成下一轮的练习题。
                  </span>
                </span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Minus className="h-3.5 w-3.5" />
              免费开源，无广告无弹窗
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Minus className="h-3.5 w-3.5" />
              全平台浏览器可用
            </span>
          </div>
        </div>
      </section>
    </TopicPageLayout>
  );
}
