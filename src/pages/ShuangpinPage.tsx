import { useMemo, useState, type ReactNode } from "react";
import { TopicPageLayout } from "../components/TopicPageLayout";
import {
  KEYBOARD_ROWS,
  SHUANGPIN_SCHEMES,
  SAMPLE_WORDS,
  ZERO_INITIAL_SYLLABLES,
  encodeSampleWord,
  getBoundKeys,
  getKeyBindings,
  getShuangpinScheme,
  zeroInitialCode,
  type ShuangpinSchemeInfo,
  type ShuangpinSlug,
} from "../data/shuangpinSchemes";

const APP_BASE = "https://app.keytrace.me/";

interface PageCopy {
  /** Small kicker above the H1. */
  kicker: string;
  h1: string;
  subtitle: string;
  /** Breadcrumb after 首页 / 双拼练习 */
  crumb: string;
}

/* ------------------------------------------------------------------ *
 * Small presentational atoms
 * ------------------------------------------------------------------ */

function Panel({
  children,
  className = "",
  elevated = false,
}: {
  children: ReactNode;
  className?: string;
  elevated?: boolean;
}) {
  return (
    <div
      className={`border rounded-[2px] ${className}`}
      style={{
        backgroundColor: elevated ? "var(--bg-elevated)" : "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      {children}
    </div>
  );
}

function SectionHeading({
  title,
  sub,
  id,
}: {
  title: string;
  sub?: string;
  id?: string;
}) {
  return (
    <div id={id} className="mb-4 sm:mb-6 scroll-mt-24">
      <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.2]">
        {title}
      </h2>
      {sub ? (
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] max-w-3xl">
          {sub}
        </p>
      ) : null}
    </div>
  );
}

function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "emerald" | "amber" | "blue" | "coral";
}) {
  const map = {
    neutral: {
      bg: "var(--bg-elevated)",
      border: "var(--border-strong)",
      color: "var(--text-secondary)",
    },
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
    coral: {
      bg: "var(--accent-coral-soft)",
      border: "var(--accent-coral-border)",
      color: "var(--accent-coral)",
    },
  } as const;
  const s = map[tone];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[11px] font-semibold leading-none"
      style={{ backgroundColor: s.bg, borderColor: s.border, color: s.color }}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * Keycap
 * ------------------------------------------------------------------ */

function Keycap({
  keyId,
  scheme,
  selected,
  onSelect,
}: {
  keyId: string;
  scheme: ShuangpinSchemeInfo;
  selected: boolean;
  onSelect: (key: string) => void;
}) {
  const { initial, finals } = getKeyBindings(scheme, keyId);
  const isBlank = initial === null && finals.length === 0;
  const shownFinals = finals.slice(0, 4);
  const overflow = finals.length - shownFinals.length;

  return (
    <button
      type="button"
      onClick={() => onSelect(keyId)}
      aria-pressed={selected}
      aria-label={`${keyId.toUpperCase()} 键：${
        initial ? `声母 ${initial}` : ""
      }${initial && finals.length ? "，" : ""}${
        finals.length ? `韵母 ${finals.join("、")}` : ""
      }${isBlank ? "未绑定" : ""}`}
      data-scheme-key={keyId}
      className={`keycap-btn relative flex h-16 sm:h-20 w-full flex-col items-center justify-between rounded-[2px] border px-1 pb-1.5 pt-1.5 text-left ${
        isBlank ? "opacity-40" : ""
      }`}
      style={{
        backgroundColor: selected
          ? "var(--accent-emerald-soft)"
          : "var(--bg-surface)",
        borderColor: selected
          ? "var(--accent-emerald-border)"
          : "var(--border-strong)",
        boxShadow: selected ? "0 0 0 1px var(--accent-emerald-border)" : undefined,
      }}
    >
      {/* key letter + digraph initial */}
      <span className="flex w-full items-center justify-between leading-none">
        <span
          className="font-mono text-[13px] sm:text-sm font-bold uppercase"
          style={{
            color: selected ? "var(--accent-emerald)" : "var(--text-primary)",
          }}
        >
          {keyId}
        </span>
        {initial ? (
          <span
            className="rounded-[2px] px-1 py-[1px] font-mono text-[10px] sm:text-[11px] font-bold uppercase leading-none"
            style={{
              backgroundColor: "var(--accent-amber-soft)",
              color: "var(--accent-amber)",
            }}
          >
            {initial}
          </span>
        ) : null}
      </span>

      {/* mapped finals */}
      <span className="flex w-full flex-wrap items-end gap-x-1 gap-y-[2px]">
        {shownFinals.map((f) => (
          <span
            key={f}
            className="font-mono text-[9px] sm:text-[11px] font-medium leading-none"
            style={{ color: "var(--text-secondary)" }}
          >
            {f}
          </span>
        ))}
        {overflow > 0 ? (
          <span
            className="font-mono text-[9px] leading-none"
            style={{ color: "var(--text-muted)" }}
          >
            +{overflow}
          </span>
        ) : null}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ *
 * Keyboard
 * ------------------------------------------------------------------ */

function ShuangpinKeyboard({
  scheme,
  selectedKey,
  onSelect,
}: {
  scheme: ShuangpinSchemeInfo;
  selectedKey: string | null;
  onSelect: (key: string) => void;
}) {
  const rows = useMemo(() => {
    const r = KEYBOARD_ROWS.map((row) => [...row]);
    if (scheme.usesSemicolon) {
      r[1] = [...r[1], ";"];
    }
    return r;
  }, [scheme]);

  return (
    <div className="flex flex-col gap-1.5 sm:gap-2">
      {rows.map((row, idx) => (
        <div
          key={idx}
          className="flex gap-1.5 sm:gap-2"
          style={{ paddingLeft: `${idx * 14}px` }}
        >
          {row.map((k) => (
            <div key={k} className="flex-1 min-w-0">
              <Keycap
                keyId={k}
                scheme={scheme}
                selected={selectedKey === k}
                onSelect={onSelect}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Key detail strip
 * ------------------------------------------------------------------ */

function KeyDetailStrip({
  scheme,
  selectedKey,
}: {
  scheme: ShuangpinSchemeInfo;
  selectedKey: string | null;
}) {
  const key = selectedKey;
  const bindings = key ? getKeyBindings(scheme, key) : null;
  const encodedWords = useMemo(
    () => SAMPLE_WORDS.map((w) => encodeSampleWord(w, scheme)),
    [scheme],
  );
  const wordsUsingKey = key
    ? encodedWords.filter((w) => w.code.includes(key))
    : [];

  if (!key || !bindings) {
    return (
      <div
        className="rounded-[2px] border px-4 py-3 text-sm"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "var(--border-subtle)",
          color: "var(--text-muted)",
        }}
      >
        点击上方任意键位，查看它在
        <span className="font-semibold text-[var(--text-primary)]">
          {" "}
          {scheme.name}{" "}
        </span>
        里的声母 / 韵母绑定与示例编码。
      </div>
    );
  }

  const nothing = bindings.initial === null && bindings.finals.length === 0;

  return (
    <div
      className="rounded-[2px] border p-4"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-strong)",
      }}
      data-keydetail={key}
    >
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-[2px] border font-mono text-base font-bold uppercase"
          style={{
            backgroundColor: "var(--accent-emerald-soft)",
            borderColor: "var(--accent-emerald-border)",
            color: "var(--accent-emerald)",
          }}
        >
          {key}
        </span>

        {nothing ? (
          <span className="text-sm text-[var(--text-muted)]">
            该键在 {scheme.name} 中没有绑定声母或韵母。
          </span>
        ) : (
          <>
            {bindings.initial ? (
              <Badge tone="amber">声母 {bindings.initial}</Badge>
            ) : null}
            {bindings.finals.map((f) => (
              <Badge key={f} tone="emerald">
                韵母 {f}
              </Badge>
            ))}
          </>
        )}
      </div>

      {wordsUsingKey.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[var(--text-muted)]">
            用到这个键的词
          </span>
          {wordsUsingKey.slice(0, 6).map((w) => (
            <span
              key={w.word}
              className="inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-1"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                {w.word}
              </span>
              <span
                className="font-mono text-[11px] font-semibold"
                style={{ color: "var(--accent-emerald)" }}
              >
                {w.code}
              </span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Live example words bar
 * ------------------------------------------------------------------ */

function ExampleWordsBar({ scheme }: { scheme: ShuangpinSchemeInfo }) {
  const encoded = useMemo(
    () => SAMPLE_WORDS.map((w) => encodeSampleWord(w, scheme)),
    [scheme],
  );

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {encoded.map((w) => (
        <div
          key={w.word}
          className="rounded-[2px] border px-3 py-2.5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[15px] font-semibold text-[var(--text-primary)]">
              {w.word}
            </span>
            <span
              className="font-mono text-[13px] font-bold tracking-wide"
              style={{ color: "var(--accent-emerald)" }}
            >
              {w.code}
            </span>
          </div>
          <div className="mt-1 font-mono text-[11px] leading-none text-[var(--text-muted)]">
            {w.syllables
              .map((s, i) => `${s} → ${w.pairs[i]}`)
              .join("  ")}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Mapping reference
 * ------------------------------------------------------------------ */

function InitialsTable({ scheme }: { scheme: ShuangpinSchemeInfo }) {
  return (
    <Panel className="p-4">
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
        翘舌声母（各占一键）
      </h3>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {(
          [
            ["zh", scheme.initials.zh],
            ["ch", scheme.initials.ch],
            ["sh", scheme.initials.sh],
          ] as const
        ).map(([initial, key]) => (
          <div
            key={initial}
            className="rounded-[2px] border px-3 py-2 text-center"
            style={{
              backgroundColor: "var(--accent-amber-soft)",
              borderColor: "var(--accent-amber-border)",
            }}
          >
            <div
              className="font-mono text-base font-bold"
              style={{ color: "var(--accent-amber)" }}
            >
              {initial}
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
              {initial} →{" "}
              <span className="font-mono font-bold uppercase">{key}</span>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
        其余声母（b p m f d t n l g k h j q x r z c s y w）保持原键不变，双拼只压缩
        <span
          className="font-mono"
          style={{ color: "var(--accent-amber)" }}
        >
          {" "}
          zh / ch / sh{" "}
        </span>
        三个翘舌声母。
      </p>
    </Panel>
  );
}

function ZeroInitialTable({ scheme }: { scheme: ShuangpinSchemeInfo }) {
  return (
    <Panel className="p-4">
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
        12 组零声母编码
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
        {scheme.zeroInitialRuleText}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {ZERO_INITIAL_SYLLABLES.map((s) => (
          <div
            key={s}
            className="flex items-center justify-between rounded-[2px] border px-2.5 py-1.5"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <span className="font-mono text-[13px] font-semibold text-[var(--text-primary)]">
              {s}
            </span>
            <span
              className="font-mono text-[13px] font-bold"
              style={{ color: "var(--accent-blue)" }}
            >
              {zeroInitialCode(s, scheme)}
            </span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function FinalsReferenceTable({
  scheme,
}: {
  scheme: ShuangpinSchemeInfo;
}) {
  const boundKeys = getBoundKeys(scheme);
  return (
    <Panel className="p-4">
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
        按分组的韵母键位表
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
        每一行是一个按键，列出该键承载的韵母；共 {boundKeys.length} 个键参与编码
        {scheme.usesSemicolon ? "（含分号键）" : "，全部为字母键"}。
      </p>
      <div className="mt-3 overflow-hidden rounded-[2px] border"
        style={{ borderColor: "var(--border-subtle)" }}>
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
          style={{ gap: "1px", backgroundColor: "var(--border-subtle)" }}
        >
          {boundKeys.map((key) => {
            const { initial, finals } = getKeyBindings(scheme, key);
            return (
              <div
                key={key}
                className="flex items-start gap-2 px-3 py-2"
                style={{ backgroundColor: "var(--bg-surface)" }}
              >
                <span
                  className="mt-[1px] flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border font-mono text-[12px] font-bold uppercase"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                >
                  {key}
                </span>
                <span className="flex flex-wrap gap-x-1.5 gap-y-0.5">
                  {initial ? (
                    <span
                      className="font-mono text-[12px] font-bold"
                      style={{ color: "var(--accent-amber)" }}
                    >
                      {initial}
                    </span>
                  ) : null}
                  {finals.map((f) => (
                    <span
                      key={f}
                      className="font-mono text-[12px]"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {f}
                    </span>
                  ))}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ *
 * Comparison matrix
 * ------------------------------------------------------------------ */

const COMPARE_COLUMNS = [
  "零声母规则",
  "翘舌声母",
  "分号键",
  "生态兼容",
];

function zeroInitialLabel(scheme: ShuangpinSchemeInfo): string {
  switch (scheme.zeroInitialMode) {
    case "self":
      return scheme.zeroInitialOverrides ? "逐音节定制" : "自成两键";
    case "o":
      return "补 O 起手";
    case "a":
      return "补 A 起手";
    case "e":
      return "补 E 起手";
  }
}

function ComparisonMatrix({
  activeSlug,
  onShow,
}: {
  activeSlug: ShuangpinSlug;
  onShow: (slug: ShuangpinSlug) => void;
}) {
  const rows: Array<Array<ReactNode>> = SHUANGPIN_SCHEMES.map((s) => [
    <button
      key={s.slug}
      type="button"
      onClick={() => onShow(s.slug)}
      className="text-left font-semibold underline decoration-dotted underline-offset-4"
      style={{
        color:
          s.slug === activeSlug
            ? "var(--accent-emerald)"
            : "var(--text-primary)",
      }}
    >
      {s.name}
    </button>,
    <span className="font-mono text-[12px]">
      {s.initials.zh} / {s.initials.ch} / {s.initials.sh}
    </span>,
    <span>{zeroInitialLabel(s)}</span>,
    <span>{s.usesSemicolon ? "需要「;」" : "不需要"}</span>,
    <span className="text-[var(--text-secondary)]">
      {s.slug === "microsoft"
        ? "Windows 自带"
        : s.slug === "sogou"
          ? "搜狗 / 微信输入法"
          : s.slug === "ziranma"
            ? "几乎所有输入法"
            : s.slug === "xiaohe"
              ? "全平台第三方可选"
              : s.slug === "abc"
                ? "老 Windows 输入法"
                : s.slug === "ziguang"
                  ? "华宇拼音 / Rime"
                  : s.slug === "shoudao"
                    ? "需自定义导入"
                    : "拼音加加 / Rime"}
    </span>,
  ]);

  return (
    <div
      className="overflow-x-auto rounded-[2px] border"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr style={{ backgroundColor: "var(--bg-elevated)" }}>
            <th
              className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide"
              style={{ color: "var(--text-muted)" }}
            >
              方案
            </th>
            <th
              className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide"
              style={{ color: "var(--text-muted)" }}
            >
              zh / ch / sh
            </th>
            {COMPARE_COLUMNS.map((c) => (
              <th
                key={c}
                className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide"
                style={{ color: "var(--text-muted)" }}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => {
            const scheme = SHUANGPIN_SCHEMES[i];
            const active = scheme.slug === activeSlug;
            return (
              <tr
                key={scheme.slug}
                style={{
                  backgroundColor: active
                    ? "var(--accent-emerald-soft)"
                    : "var(--bg-surface)",
                  borderTop: "1px solid var(--border-subtle)",
                }}
              >
                {cells.map((cell, j) => (
                  <td key={j} className="px-3 py-2.5 align-middle">
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * FAQ
 * ------------------------------------------------------------------ */

interface FaqItem {
  q: string;
  a: ReactNode;
}

function buildFaq(scheme: ShuangpinSchemeInfo): FaqItem[] {
  return [
    {
      q: "小鹤、自然码、微软、搜狗、首道，我到底该选哪一套？",
      a: (
        <>
          选「用得最久的那一套」通常比选「理论最优的那一套」更划算。如果你在
          Windows
          系统输入法里打字，微软双拼开箱即用；如果在搜狗或微信输入法里打，直接选搜狗双拼（与微软同源）；想要生态最大、教程最多，选自然码；想长期把双拼当主力并兼顾形码，选小鹤；如果你已经熟悉双拼、想换一套重码更少的键位，可以试首道。
        </>
      ),
    },
    {
      q: "零声母音节（a / an / ang / ou）需要打两键吗？",
      a: (
        <>
          需要。当前方案（{scheme.name}）的规则是：{scheme.zeroInitialRuleText}
          你可以直接在上方键位图里点开对应的键，或者看「12
          组零声母编码」表，逐条核对两键编码。
        </>
      ),
    },
    {
      q: "双拼和全拼相比，提速主要来自哪里？",
      a: (
        <>
          全拼里「双拼」要打 6 个字母，双拼只要 2
          键；「装」从 4 键变成 2 键。双拼把每一个音节统一压缩成两键，按键数稳定、节奏可预测，长期收益主要是减少手指移动和提升连打节奏，而不是记忆量更小。
        </>
      ),
    },
    {
      q: "KeyTrace 的双拼练习和普通打字网站有什么不同？",
      a: (
        <>
          KeyTrace 把双拼的
          <strong className="font-semibold text-[var(--text-primary)]">
            声母位
          </strong>
          和
          <strong className="font-semibold text-[var(--text-primary)]">
            韵母位
          </strong>
          分开统计、独立评分，并按照「同位置中位数」分别加权抽词。也就是说，你的
          <span className="font-mono">sh</span> 打得好但
          <span className="font-mono">uang</span> 打得慢，练习会自动多抽含
          uang 的词，而不是笼统地提高整个键位的难度。
        </>
      ),
    },
    {
      q: "换方案会不会把练习记录丢掉？",
      a: (
        <>
          不会。KeyTrace
          把「方案」当作键位的解释层，你的逐键耗时与错误率是按实际按键记录的，切换到另一套双拼方案后，同一批按键数据会被重新还原成新方案的声母 /
          韵母角色，历史记录仍然有效。
        </>
      ),
    },
    {
      q: "除了这 8 套，我可以自己定义一套双拼吗？",
      a: (
        <>
          可以。KeyTrace 内置
          <strong className="font-semibold text-[var(--text-primary)]">
            自定义双拼编辑器
          </strong>
          ，你可以逐个键位修改声母与韵母的绑定，立即在练习中生效。入口：
          <a
            href={`${APP_BASE}?mode=shuangpin`}
            className="underline decoration-dotted underline-offset-4"
            style={{ color: "var(--accent-emerald)" }}
          >
            app.keytrace.me/?mode=shuangpin
          </a>
          。
        </>
      ),
    },
  ];
}

function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((item, i) => (
        <details
          key={i}
          className="group rounded-[2px] border px-4 py-3"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <summary
            className="cursor-pointer list-none text-sm sm:text-base font-semibold text-[var(--text-primary)] marker:hidden"
            style={{ listStyle: "none" }}
          >
            <span className="flex items-start gap-2">
              <span
                className="mt-[2px] shrink-0 font-mono text-[12px]"
                style={{ color: "var(--accent-emerald)" }}
              >
                Q
              </span>
              <span>{item.q}</span>
            </span>
          </summary>
          <div
            className="mt-2.5 border-l pl-3 text-sm leading-relaxed"
            style={{
              borderColor: "var(--accent-emerald-border)",
              color: "var(--text-secondary)",
            }}
          >
            {item.a}
          </div>
        </details>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * CTA
 * ------------------------------------------------------------------ */

function PracticeCta({ scheme }: { scheme: ShuangpinSchemeInfo }) {
  return (
    <div
      className="rounded-[2px] border p-5 sm:p-6"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-strong)",
      }}
    >
      <h3 className="text-lg sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
        用 {scheme.name} 开始练习
      </h3>
      <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
        KeyTrace 会按你的真实按键耗时与错误率，独立加权声母位与韵母位，优先抽你打得最慢的那部分音节。支持 8
        套内置方案，也可以自己定义键位。
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a
          href={`${APP_BASE}?mode=shuangpin&scheme=${scheme.slug}`}
          className="cta-primary inline-flex items-center justify-center rounded-[2px] px-4 py-2.5 text-sm sm:text-base font-semibold"
        >
          立即用{scheme.name}在线练习 →
        </a>
        <a
          href={`${APP_BASE}?mode=shuangpin`}
          className="keycap-btn inline-flex items-center justify-center rounded-[2px] border px-4 py-2.5 text-sm sm:text-base font-semibold"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
            color: "var(--text-secondary)",
          }}
        >
          自定义双拼编辑器
        </a>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Related topics
 * ------------------------------------------------------------------ */

function RelatedTopics() {
  const links = [
    {
      href: "/chinese-typing/",
      label: "中文打字练习",
      desc: "全拼与双拼的中文输入训练方法",
    },
    {
      href: "/weak-keys/",
      label: "错键与弱键分析",
      desc: "找出拖慢你的那几个键",
    },
  ];
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          className="keycap-btn flex items-center justify-between gap-3 rounded-[2px] border px-4 py-3"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <span className="flex flex-col">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              {l.label}
            </span>
            <span className="mt-0.5 text-xs text-[var(--text-muted)]">
              {l.desc}
            </span>
          </span>
          <span
            className="font-mono text-sm"
            style={{ color: "var(--accent-emerald)" }}
          >
            →
          </span>
        </a>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

const DEDICATED_COPY: Record<
  string,
  {
    h1: string;
    subtitle: string;
    intro: string;
    comparisonNote: string;
  }
> = {
  xiaohe: {
    h1: "小鹤双拼在线练习：键位图 + 零声母规则",
    subtitle:
      "小鹤双拼是最流行的第三方双拼方案：零声母音节自成两键、不占用分号键，并可以无缝升级到小鹤音形。下面这张键位图会实时反映小鹤方案的声母与韵母分布。",
    intro:
      "小鹤双拼把 zh / ch / sh 分别放在 V / I / U 三键，其余韵母按「高频韵母给强指」的思路分布。它的零声母音节用「韵母键重复两次」表示，因此 an → oj、ang → oh、ou → oz，不需要像自然码那样额外补 O，整张表少记一条规则。",
    comparisonNote:
      "与自然码相比，小鹤把 ai / ei / ao / ou 分别放在 D / W / C / Z，韵母键位更分散，连击碰撞更少；与首道相比，小鹤的 sh 在 U 而首道在 E，且小鹤的零声母规则统一、学习曲线更平缓。",
  },
  ziranma: {
    h1: "自然码双拼在线练习：键位图 + 零声母规则",
    subtitle:
      "自然码双拼是双拼领域事实上的参考标准：Windows、macOS、搜狗、微信输入法、Rime 几乎都内置。它的最大优势是兼容性。",
    intro:
      "自然码双拼把 zh / ch / sh 放在 V / I / U，ai / ei / ao / ou 分别落在 L / Z / K / B。零声母音节统一补 O 起手，所以安 an → oj、昂 ang → oh、欧 ou → oz，只有 a / e / o 三个音节自成两键。",
    comparisonNote:
      "与微软双拼 / 搜狗双拼相比，自然码不用分号键（ing 在 Y 而不是「;」）；与小鹤相比，自然码的 ai / ei / ao / ou 键位更靠外侧，手频率分布不同，但生态兼容性最好。",
  },
  shoudao: {
    h1: "首道双拼在线练习：键位图 + 12 组零声母编码",
    subtitle:
      "首道双拼是一套独立设计的双拼方案：sh 落在 E 键（zh 在 V、ch 在 I），ue → L、ve → B，并为 12 个零声母音节分别指定了引导键。",
    intro:
      "首道双拼的显著特征是「零声母逐个定制」：e → ue、ei → ui、eng → uf、ang → ay，而不是统一补 O 或 E。这样每个零声母音节的编码都能避开高频冲突，重码更少，代价是入门时需要记住 12 条独立规则。",
    comparisonNote:
      "与自然码 / 微软双拼相比，首道把 sh 从 U 移到 E，并重新分配了合口韵（ue → L、ve → B、ua → Q）；与小鹤相比，首道的零声母不是「自成两键」，需要按表记忆，但键位碰撞更少、也不需要分号键。",
  },
};

export function ShuangpinPage({
  initialScheme,
}: {
  initialScheme?: ShuangpinSlug;
}) {
  const [activeSlug, setActiveSlug] = useState<ShuangpinSlug>(
    initialScheme ?? "xiaohe",
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const activeScheme = useMemo(
    () => getShuangpinScheme(activeSlug),
    [activeSlug],
  );

  const dedicated = initialScheme ? DEDICATED_COPY[initialScheme] : undefined;

  const copy: PageCopy = useMemo(() => {
    if (initialScheme && dedicated) {
      return {
        kicker: `双拼方案 · ${getShuangpinScheme(initialScheme).name}`,
        h1: dedicated.h1,
        subtitle: dedicated.subtitle,
        crumb: getShuangpinScheme(initialScheme).name,
      };
    }
    return {
      kicker: "双拼 / Shuangpin",
      h1: "双拼在线练习与 8 套方案交互式键位图",
      subtitle:
        "把一个音节压成两键：双拼用「声母键 + 韵母键」替代整串全拼。下面这份键位图覆盖小鹤、自然码、微软、搜狗、拼音加加、智能 ABC、紫光、首道 8 套主流方案，切换方案即可看到声母、韵母与示例词的实时变化。",
      crumb: "",
    };
  }, [initialScheme, dedicated]);

  const faq = useMemo(() => buildFaq(activeScheme), [activeScheme]);

  const handleSchemeChange = (slug: ShuangpinSlug) => {
    setActiveSlug(slug);
    setSelectedKey(null);
  };

  return (
    <TopicPageLayout
      activeTopic="shuangpin"
      breadcrumbLabel={dedicated ? copy.crumb : "双拼键位与练习"}
      parentBreadcrumb={
        dedicated ? { label: "双拼键位与练习", href: "/shuangpin/" } : undefined
      }
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-14">
        {/* Hero */}
        <header>
          <span
            className="text-xs font-semibold uppercase tracking-[0.12em]"
            style={{ color: "var(--accent-emerald)" }}
          >
            {copy.kicker}
          </span>
          <h1 className="mt-2 text-3xl sm:text-5xl font-bold tracking-tight leading-[1.14] text-[var(--text-primary)]">
            {copy.h1}
          </h1>
          <p className="mt-3 sm:mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
            {copy.subtitle}
          </p>
        </header>

        {/* Dedicated-scheme comparison note */}
        {dedicated ? (
          <div
            className="mt-6 rounded-[2px] border-l-2 px-4 py-3.5"
            style={{
              backgroundColor: "var(--accent-emerald-soft)",
              borderLeftColor: "var(--accent-emerald)",
            }}
          >
            <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {dedicated.intro}
            </p>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {dedicated.comparisonNote}
            </p>
          </div>
        ) : null}

        {/* Scheme switcher */}
        <section className="mt-8 sm:mt-12" aria-labelledby="scheme-switcher">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="scheme-switcher"
              className="text-sm font-semibold uppercase tracking-wide"
              style={{ color: "var(--text-muted)" }}
            >
              选择双拼方案
            </h2>
            <div className="flex flex-wrap gap-2">
              {SHUANGPIN_SCHEMES.filter((s) => s.dedicatedPath).map((s) => (
                <a
                  key={s.slug}
                  href={s.dedicatedPath}
                  className="text-xs sm:text-[13px] underline decoration-dotted underline-offset-4"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {s.shortName}专题页
                </a>
              ))}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="双拼方案"
            className="mt-3 flex flex-wrap gap-2"
          >
            {SHUANGPIN_SCHEMES.map((s) => {
              const selected = s.slug === activeSlug;
              return (
                <button
                  key={s.slug}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSchemeChange(s.slug)}
                  className="keycap-btn rounded-[2px] border px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold"
                  style={{
                    backgroundColor: selected
                      ? "var(--accent-emerald-soft)"
                      : "var(--bg-surface)",
                    borderColor: selected
                      ? "var(--accent-emerald-border)"
                      : "var(--border-strong)",
                    color: selected
                      ? "var(--accent-emerald)"
                      : "var(--text-secondary)",
                  }}
                >
                  {s.name}
                </button>
              );
            })}
          </div>

          {/* Active scheme summary */}
          <div className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-[15px] font-semibold text-[var(--text-primary)]">
              {activeScheme.name}
            </span>
            <span className="text-sm text-[var(--text-secondary)]">
              {activeScheme.tagline}
            </span>
            <Badge tone="amber">
              声母 {activeScheme.initials.zh}/{activeScheme.initials.ch}/
              {activeScheme.initials.sh}
            </Badge>
            <Badge tone="emerald">{zeroInitialLabel(activeScheme)}</Badge>
            <Badge tone={activeScheme.usesSemicolon ? "coral" : "blue"}>
              {activeScheme.usesSemicolon ? "使用分号键" : "不含分号键"}
            </Badge>
          </div>
        </section>

        {/* Interactive keyboard */}
        <section className="mt-6 sm:mt-8" aria-labelledby="keyboard-heading">
          <SectionHeading
            id="keyboard-heading"
            title={`${activeScheme.name} 交互式键位图`}
            sub="每个键帽上：左上角是该键字母，右上角琥珀色标签是它承载的翘舌声母，下方小字是它承载的韵母。点击任意键位查看完整绑定与示例词。"
          />
          <Panel className="p-3 sm:p-5">
            <ShuangpinKeyboard
              scheme={activeScheme}
              selectedKey={selectedKey}
              onSelect={(k) =>
                setSelectedKey((prev) => (prev === k ? null : k))
              }
            />
          </Panel>

          <div className="mt-3">
            <KeyDetailStrip scheme={activeScheme} selectedKey={selectedKey} />
          </div>

          {/* Highlights */}
          <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {activeScheme.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-2 text-sm leading-relaxed text-[var(--text-secondary)]"
              >
                <span
                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: "var(--accent-emerald)" }}
                />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Live example words */}
        <section className="mt-10 sm:mt-14" aria-labelledby="examples-heading">
          <SectionHeading
            id="examples-heading"
            title={`用 ${activeScheme.name} 实时编码的高频词`}
            sub="下面这些词会根据你当前选择的方案实时重算编码，每组两键对应一个音节，正好能感受双拼的连打节奏。"
          />
          <ExampleWordsBar scheme={activeScheme} />
        </section>

        {/* Mapping reference */}
        <section className="mt-10 sm:mt-14" aria-labelledby="reference-heading">
          <SectionHeading
            id="reference-heading"
            title="完整映射参考"
            sub="三张表拼出整套方案：翘舌声母压键、12 组零声母两键编码、以及每个按键承载的韵母。"
          />
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <InitialsTable scheme={activeScheme} />
            <ZeroInitialTable scheme={activeScheme} />
          </div>
          <div className="mt-3">
            <FinalsReferenceTable scheme={activeScheme} />
          </div>
        </section>

        {/* CTA */}
        <section className="mt-10 sm:mt-14">
          <PracticeCta scheme={activeScheme} />
        </section>

        {/* Comparison */}
        <section className="mt-10 sm:mt-14" aria-labelledby="compare-heading">
          <SectionHeading
            id="compare-heading"
            title="8 套双拼方案对比：怎么选"
            sub="点击表头里的方案名称，可以直接跳到上方对应键位图。选择方案时，生态兼容性往往比「理论最优键位」更重要。"
          />
          <ComparisonMatrix activeSlug={activeSlug} onShow={handleSchemeChange} />
        </section>

        {/* FAQ */}
        <section className="mt-10 sm:mt-14" aria-labelledby="faq-heading">
          <SectionHeading id="faq-heading" title="常见问题" />
          <FaqList items={faq} />
        </section>

        {/* Related */}
        <section className="mt-10 sm:mt-14" aria-labelledby="related-heading">
          <SectionHeading id="related-heading" title="相关练习" />
          <RelatedTopics />
        </section>
      </div>
    </TopicPageLayout>
  );
}

export default ShuangpinPage;
