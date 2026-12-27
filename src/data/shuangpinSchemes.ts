/**
 * Exact Shuangpin (双拼) scheme reference data for keytrace.me,
 * mirrored verbatim from `packages/keybr-keyboard/lib/zhPinyinSchemes.ts`.
 */

export type ShuangpinSlug =
  | "xiaohe"
  | "ziranma"
  | "microsoft"
  | "sogou"
  | "pinyinpp"
  | "abc"
  | "ziguang"
  | "shoudao";

export type ZeroInitialMode = "self" | "o" | "a" | "e";

export interface ShuangpinInitials {
  zh: string;
  ch: string;
  sh: string;
}

export interface ShuangpinSchemeInfo {
  slug: ShuangpinSlug;
  schemeId: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  highlights: string[];
  zeroInitialRuleText: string;
  dedicatedPath?: string;
  initials: ShuangpinInitials;
  finals: Record<string, string>;
  zeroInitialMode: ZeroInitialMode;
  zeroInitialOverrides?: Record<string, string>;
  usesSemicolon: boolean;
}

const BASE_FINALS_ZRM: Record<string, string> = {
  a: "a",
  o: "o",
  e: "e",
  i: "i",
  u: "u",
  v: "v",
  ai: "l",
  an: "j",
  ang: "h",
  ao: "k",
  ei: "z",
  en: "f",
  eng: "g",
  er: "r",
  ia: "w",
  ian: "m",
  iang: "d",
  iao: "c",
  ie: "x",
  in: "n",
  ing: "y",
  iong: "s",
  iu: "q",
  ong: "s",
  ou: "b",
  ua: "w",
  uai: "y",
  uan: "r",
  uang: "d",
  ue: "t",
  ui: "v",
  un: "p",
  uo: "o",
  ve: "t",
};

const XIAOHE: ShuangpinSchemeInfo = {
  slug: "xiaohe",
  schemeId: "zh-sp",
  name: "小鹤双拼",
  shortName: "小鹤",
  tagline: "国内最流行的双拼方案，零声母双字母原样、三字母首字母引导",
  description:
    "小鹤双拼是目前国内用户量最大的第三方双拼方案，韵母布局均衡且不使用分号键。零声母音节中单字母双击（a→aa）、双字母原样（an→an、ou→ou）、三字母取首字母加韵母键（ang→ah、eng→eg），上手顺滑。",
  highlights: [
    "全 26 字母键，不使用分号键",
    "零声母直观好记（a→aa、an→an、ang→ah、eng→eg）",
    "主流输入法（Rime / 搜狗 / 微信 / iOS / Android）广泛支持",
    "声母 zh→V、ch→I、sh→U，与自然码系一致",
  ],
  zeroInitialRuleText:
    "单字母双击（a→aa、e→ee、o→oo）；双字母原样（ai→ai、an→an、ao→ao、ei→ei、en→en、er→er、ou→ou）；三字母首字母 + 韵母键（ang→ah、eng→eg）。",
  dedicatedPath: "/shuangpin/xiaohe/",
  initials: { zh: "v", ch: "i", sh: "u" },
  finals: {
    a: "a",
    o: "o",
    e: "e",
    i: "i",
    u: "u",
    v: "v",
    ai: "d",
    an: "j",
    ang: "h",
    ao: "c",
    ei: "w",
    en: "f",
    eng: "g",
    er: "r",
    ia: "x",
    ian: "m",
    iang: "l",
    iao: "n",
    ie: "p",
    in: "b",
    ing: "k",
    iong: "s",
    iu: "q",
    ong: "s",
    ou: "z",
    ua: "x",
    uai: "k",
    uan: "r",
    uang: "l",
    ue: "t",
    ui: "v",
    un: "y",
    uo: "o",
    ve: "t",
  },
  zeroInitialMode: "self",
  usesSemicolon: false,
};

const ZIRANMA: ShuangpinSchemeInfo = {
  slug: "ziranma",
  schemeId: "zh-sp-zrm",
  name: "自然码双拼",
  shortName: "自然码",
  tagline: "历史最久、生态最广的双拼方案，几乎所有系统输入法都内置",
  description:
    "自然码双拼源自 1980 年代的自然码输入法，是双拼领域事实上的通用基准。它最大的优势是全平台开箱兼容：macOS、iOS、搜狗、微信输入法、Rime 均原生内置，换设备零迁移成本。",
  highlights: [
    "macOS / iOS / 主流输入法全平台原生内置",
    "全 26 字母键，不使用分号键",
    "零声母规则与小鹤一致（a→aa、an→an、ang→ah）",
    "微软与搜狗双拼均由自然码演化而来，互转极易",
  ],
  zeroInitialRuleText:
    "单字母双击（a→aa、e→ee、o→oo）；双字母原样（ai→ai、an→an、ou→ou 等）；三字母首字母 + 韵母键（ang→ah、eng→eg）。",
  dedicatedPath: "/shuangpin/ziranma/",
  initials: { zh: "v", ch: "i", sh: "u" },
  finals: { ...BASE_FINALS_ZRM },
  zeroInitialMode: "self",
  usesSemicolon: false,
};

const MICROSOFT: ShuangpinSchemeInfo = {
  slug: "microsoft",
  schemeId: "zh-sp-ms",
  name: "微软双拼",
  shortName: "微软",
  tagline: "Windows 微软拼音自带方案，零声母统一 O 引导",
  description:
    "微软双拼是 Windows 微软拼音原生内置的双拼方案，在自然码基础上将韵母 ing 放到分号键「;」、ve 放到 V 键，并将全部零声母音节统一为 O 键引导。",
  highlights: [
    "Windows 10/11 微软拼音开箱自带，无需装第三方输入法",
    "零声母统一以 O 引导（a→oa、an→oj、ang→oh）",
    "韵母 ing 落在分号键「;」，ve 落在 V 键",
    "声母与主体韵母与自然码高度一致",
  ],
  zeroInitialRuleText:
    "全部 12 个零声母音节统一用 O 作为首键引导（如 a→oa、an→oj、ang→oh、e→oe、eng→og、ou→ob）。",
  initials: { zh: "v", ch: "i", sh: "u" },
  finals: {
    ...BASE_FINALS_ZRM,
    ing: ";",
    v: "y",
    ve: "v",
  },
  zeroInitialMode: "o",
  usesSemicolon: true,
};

const SOGOU: ShuangpinSchemeInfo = {
  slug: "sogou",
  schemeId: "zh-sp-sg",
  name: "搜狗双拼",
  shortName: "搜狗",
  tagline: "与微软双拼高度同源，搜狗 / QQ 输入法常用默认",
  description:
    "搜狗双拼与微软双拼几乎完全一致（同样使用分号键打 ing、零声母统一补 O），唯一细微差异在于 ve 仍保留在 T 键与 ue 合并，便于老自然码/搜狗用户无缝使用。",
  highlights: [
    "搜狗 / QQ / 微信输入法直接可选",
    "与微软双拼高度同源，仅 ve 落在 T 键",
    "韵母 ing 落在分号键「;」",
    "零声母统一以 O 引导（an→oj、ang→oh）",
  ],
  zeroInitialRuleText:
    "全部 12 个零声母音节统一用 O 作为首键引导（如 a→oa、an→oj、ang→oh、e→oe、ou→ob）。",
  initials: { zh: "v", ch: "i", sh: "u" },
  finals: {
    ...BASE_FINALS_ZRM,
    ing: ";",
    v: "y",
    ve: "t",
  },
  zeroInitialMode: "o",
  usesSemicolon: true,
};

const PINYINPP: ShuangpinSchemeInfo = {
  slug: "pinyinpp",
  schemeId: "zh-sp-jj",
  name: "拼音加加双拼",
  shortName: "拼音加加",
  tagline: "经典拼音加加方案，零声母首字母 + 韵母键、不使用分号",
  description:
    "拼音加加双拼来自经典的拼音加加输入法（对照 Rime 官方 schema）：声母 zh→V、ch→U、sh→I，全 26 字母无分号键，零声母采用「首字母 + 韵母键」对称规则。",
  highlights: [
    "声母 zh→V、ch→U、sh→I，韵母分布独立",
    "全 26 字母键，不使用分号键",
    "零声母 12 组采用首字母 + 韵母键（如 an→af、ang→ag、ou→op）",
    "Rime / 主流输入法内置支持",
  ],
  zeroInitialRuleText:
    "零声母采用首字母 + 韵母键编码：a→aa、ai→as、an→af、ang→ag、ao→ad、e→ee、ei→ew、en→er、eng→et、er→eq、o→oo、ou→op。",
  initials: { zh: "v", ch: "u", sh: "i" },
  finals: {
    a: "a",
    o: "o",
    e: "e",
    i: "i",
    u: "u",
    v: "v",
    ai: "s",
    an: "f",
    ang: "g",
    ao: "d",
    ei: "w",
    en: "r",
    eng: "t",
    er: "q",
    ia: "b",
    ian: "j",
    iang: "h",
    iao: "k",
    ie: "m",
    in: "l",
    ing: "q",
    iong: "y",
    iu: "n",
    ong: "y",
    ou: "p",
    ua: "b",
    uai: "x",
    uan: "c",
    uang: "h",
    ue: "x",
    ui: "v",
    un: "z",
    uo: "o",
    ve: "x",
  },
  zeroInitialMode: "self",
  zeroInitialOverrides: {
    a: "aa",
    ai: "as",
    an: "af",
    ang: "ag",
    ao: "ad",
    e: "ee",
    ei: "ew",
    en: "er",
    eng: "et",
    er: "eq",
    o: "oo",
    ou: "op",
  },
  usesSemicolon: false,
};

const ABC: ShuangpinSchemeInfo = {
  slug: "abc",
  schemeId: "zh-sp-abc",
  name: "智能 ABC 双拼",
  shortName: "智能ABC",
  tagline: "经典智能 ABC 双拼（zh→A、ch→E、sh→V），零声母 O 引导",
  description:
    "智能 ABC 双拼源自 Windows 经典智能 ABC 输入法（对照 Rime 官方 schema），将翘舌声母放在 A/E/V（zh→A、ch→E、sh→V），零声母统一由 O 键引导，不使用分号键。",
  highlights: [
    "声母 zh→A、ch→E、sh→V，老牌经典布局",
    "零声母统一以 O 引导（a→oa、an→oj、ang→oh）",
    "全 26 字母键，不使用分号键",
    "老 Windows 用户零迁移成本",
  ],
  zeroInitialRuleText:
    "全部 12 个零声母音节统一用 O 作为首键引导（如 a→oa、an→oj、ang→oh、ei→oq、ou→ob）。",
  initials: { zh: "a", ch: "e", sh: "v" },
  finals: {
    a: "a",
    o: "o",
    e: "e",
    i: "i",
    u: "u",
    v: "v",
    ai: "l",
    an: "j",
    ang: "h",
    ao: "k",
    ei: "q",
    en: "f",
    eng: "g",
    er: "r",
    ia: "d",
    ian: "w",
    iang: "t",
    iao: "z",
    ie: "x",
    in: "c",
    ing: "y",
    iong: "s",
    iu: "r",
    ong: "s",
    ou: "b",
    ua: "d",
    uai: "c",
    uan: "p",
    uang: "t",
    ue: "m",
    ui: "m",
    un: "n",
    uo: "o",
    ve: "m",
  },
  zeroInitialMode: "o",
  usesSemicolon: false,
};

const ZIGUANG: ShuangpinSchemeInfo = {
  slug: "ziguang",
  schemeId: "zh-sp-zg",
  name: "紫光双拼",
  shortName: "紫光",
  tagline: "紫光华宇拼音方案（zh→U、ch→A、sh→I），ing 落在分号键",
  description:
    "紫光双拼来自紫光华宇拼音输入法，翘舌声母分布在 U/A/I（zh→U、ch→A、sh→I），韵母 ing 落在分号键「;」，零声母统一由 O 键引导。",
  highlights: [
    "声母 zh→U、ch→A、sh→I，键位排布独立",
    "韵母 ing 落在分号键「;」",
    "零声母统一以 O 引导（a→oa、an→or、ang→os）",
    "适合紫光 / 华宇拼音长期用户",
  ],
  zeroInitialRuleText:
    "全部 12 个零声母音节统一用 O 作为首键引导（如 a→oa、an→or、ang→os、en→ow、eng→ot）。",
  initials: { zh: "u", ch: "a", sh: "i" },
  finals: {
    a: "a",
    o: "o",
    e: "e",
    i: "i",
    u: "u",
    v: "v",
    ai: "p",
    an: "r",
    ang: "s",
    ao: "q",
    ei: "k",
    en: "w",
    eng: "t",
    er: "j",
    ia: "x",
    ian: "f",
    iang: "g",
    iao: "b",
    ie: "d",
    in: "y",
    ing: ";",
    iong: "h",
    iu: "j",
    ong: "h",
    ou: "z",
    ua: "x",
    uai: "y",
    uan: "l",
    uang: "g",
    ue: "n",
    ui: "n",
    un: "m",
    uo: "o",
    ve: "n",
  },
  zeroInitialMode: "o",
  usesSemicolon: true,
};

const SHOUDAO: ShuangpinSchemeInfo = {
  slug: "shoudao",
  schemeId: "zh-sp-sd",
  name: "首道双拼",
  shortName: "首道",
  tagline: "对照首道官网最新规范：sh→E、ue→L、ve→B 与 12 组独立零声母",
  description:
    "首道双拼是一套针对现代汉语高频词组优化的新锐双拼方案（对照 shoudaoshuangpin.github.io 最新键位）：翘舌声母 sh 落在左手高频 E 键（zh→V、ch→I），ue→L、ve→B，并为 e/ei/eng/ang 等零声母音节设计了避开 E=sh 冲突的独立双键编码。",
  highlights: [
    "sh→E、zh→V、ch→I，优化高频声母左右手交替",
    "ue→L、ve→B，全 26 字母无分号键",
    "e→ue、ei→ui、eng→uf、ang→ay，避开 e=sh 声母冲突",
    "KeyTrace v1.7.0 正式原生内置，支持一键直达声韵解耦练习",
  ],
  zeroInitialRuleText:
    "12 组零声母采用官网独立双键编码：a→aa、ai→ai、an→an、ang→ay、ao→ao、e→ue、ei→ui、en→en、eng→uf、er→er、o→oo、ou→ou。",
  dedicatedPath: "/shuangpin/shoudao/",
  initials: { zh: "v", ch: "i", sh: "e" },
  finals: {
    a: "a",
    o: "o",
    e: "e",
    i: "i",
    u: "u",
    v: "v",
    ai: "l",
    an: "j",
    ang: "y",
    ao: "d",
    ei: "m",
    en: "k",
    eng: "f",
    er: "r",
    ia: "k",
    ian: "n",
    iang: "x",
    iao: "p",
    ie: "r",
    in: "c",
    ing: "g",
    iong: "h",
    iu: "q",
    ong: "h",
    ou: "s",
    ua: "w",
    uai: "g",
    uan: "t",
    uang: "x",
    ue: "l",
    ui: "v",
    un: "z",
    uo: "o",
    ve: "b",
  },
  zeroInitialMode: "self",
  zeroInitialOverrides: {
    a: "aa",
    ai: "ai",
    an: "an",
    ang: "ay",
    ao: "ao",
    e: "ue",
    ei: "ui",
    en: "en",
    eng: "uf",
    er: "er",
    o: "oo",
    ou: "ou",
  },
  usesSemicolon: false,
};

export const SHUANGPIN_SCHEMES: readonly ShuangpinSchemeInfo[] = [
  XIAOHE,
  ZIRANMA,
  MICROSOFT,
  SOGOU,
  PINYINPP,
  ABC,
  ZIGUANG,
  SHOUDAO,
];

export function getShuangpinScheme(slug: ShuangpinSlug): ShuangpinSchemeInfo {
  return SHUANGPIN_SCHEMES.find((s) => s.slug === slug) ?? SHUANGPIN_SCHEMES[0];
}

export const ZERO_INITIAL_SYLLABLES = [
  "a",
  "ai",
  "an",
  "ang",
  "ao",
  "e",
  "ei",
  "en",
  "eng",
  "er",
  "o",
  "ou",
] as const;

export function zeroInitialCode(
  syllable: string,
  scheme: ShuangpinSchemeInfo,
): string {
  const s = syllable.trim().toLowerCase();
  const override = scheme.zeroInitialOverrides?.[s];
  if (override) {
    return override;
  }
  const finalKey = scheme.finals[s];
  if (!finalKey) {
    return s;
  }
  if (scheme.zeroInitialMode === "self") {
    if (s.length === 1) return s + s;
    if (s.length === 2) return s;
    return s[0] + finalKey;
  }
  return scheme.zeroInitialMode + finalKey;
}

export function encodePinyinSyllable(
  syllable: string,
  scheme: ShuangpinSchemeInfo,
): string {
  const s = syllable.trim().toLowerCase().replace(/ü/g, "v").replace(/u:/g, "v");
  if (s.length === 0) {
    return "";
  }
  if ((ZERO_INITIAL_SYLLABLES as readonly string[]).includes(s)) {
    return zeroInitialCode(s, scheme);
  }

  let initialKey = "";
  let final = s;

  if (s.startsWith("zh") || s.startsWith("ch") || s.startsWith("sh")) {
    const digraph = s.slice(0, 2) as keyof ShuangpinInitials;
    initialKey = scheme.initials[digraph] ?? "";
    final = s.slice(2);
  } else {
    const head = s[0];
    if ("bpmfdtnlgkhjqxrzcsyw".includes(head)) {
      initialKey = head;
      final = s.slice(1);
    }
  }

  if (final.length === 0) {
    return initialKey;
  }

  const finalKey = scheme.finals[final];
  if (!finalKey) {
    return initialKey + final;
  }
  return initialKey + finalKey;
}

export interface KeyBindings {
  initial: string | null;
  finals: string[];
}

export function getKeyBindings(
  scheme: ShuangpinSchemeInfo,
  rawKey: string,
): KeyBindings {
  const key = rawKey.toLowerCase();
  let matchedInitial: string | null = null;
  for (const digraph of ["zh", "ch", "sh"] as const) {
    if (scheme.initials[digraph] === key) {
      matchedInitial = digraph;
      break;
    }
  }
  const finals = Object.keys(scheme.finals).filter(
    (f) => scheme.finals[f] === key,
  );
  return { initial: matchedInitial, finals };
}

export interface SampleWord {
  word: string;
  syllables: string[];
  note?: string;
}

export const SAMPLE_WORDS: readonly SampleWord[] = [
  { word: "每天", syllables: ["mei", "tian"], note: "双音节高频词" },
  { word: "坚持", syllables: ["jian", "chi"], note: "含翘舌 ch" },
  { word: "提升", syllables: ["ti", "sheng"], note: "含翘舌 sh" },
  { word: "输入", syllables: ["shu", "ru"], note: "含翘舌 sh" },
  { word: "速度", syllables: ["su", "du"] },
  { word: "键盘", syllables: ["jian", "pan"] },
  { word: "高效", syllables: ["gao", "xiao"] },
  { word: "练习", syllables: ["lian", "xi"] },
  { word: "双拼", syllables: ["shuang", "pin"], note: "本页主角" },
  { word: "盲打", syllables: ["mang", "da"] },
];

export interface EncodedSampleWord extends SampleWord {
  code: string;
  pairs: string[];
}

export function encodeSampleWord(
  sample: SampleWord,
  scheme: ShuangpinSchemeInfo,
): EncodedSampleWord {
  const pairs = sample.syllables.map((s) => encodePinyinSyllable(s, scheme));
  return { ...sample, pairs, code: pairs.join("") };
}

export const KEYBOARD_ROWS: readonly (readonly string[])[] = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

export function getBoundKeys(scheme: ShuangpinSchemeInfo): string[] {
  const rows = KEYBOARD_ROWS.map((row) => [...row]);
  if (scheme.usesSemicolon) {
    rows[1] = [...rows[1], ";"];
  }
  return rows.flat().filter((key) => {
    const bindings = getKeyBindings(scheme, key);
    return bindings.initial !== null || bindings.finals.length > 0;
  });
}

export function getSampleWordsForKey(
  scheme: ShuangpinSchemeInfo,
  key: string,
): EncodedSampleWord[] {
  return SAMPLE_WORDS.map((w) => encodeSampleWord(w, scheme)).filter((w) =>
    w.code.includes(key.toLowerCase()),
  );
}
