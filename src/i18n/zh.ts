/** Feedback categories accepted by POST /api/feedback. */
export type FeedbackCategory = "bug" | "feature" | "ime" | "other";

/** Board / section a feedback entry points at, accepted by POST /api/feedback. */
export type FeedbackArea =
  | "practice"
  | "zh-ime"
  | "desktop-monitor"
  | "profile"
  | "website"
  | "other";

export type PracticeModeId = "quanpin" | "shuangpin" | "english" | "code" | "numbers";

export interface SiteCopy {
  nav: {
    attribution: string;
    practice: string;
    privacy: string;
    showcase: string;
    download: string;
    faq: string;
    feedback: string;
    star: string;
    starTitle: string;
    themeToLight: string;
    themeToDark: string;
    langSwitch: string;
  };
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    practiceOnlineCta: string;
    videoCta: string;
    primaryCta: string;
    secondaryCta: string;
    videoOverlayTitle: string;
    videoOverlaySub: string;
    videoStageCaption: string;
    videoBilibiliAlt: string;
    pillars: Array<{
      title: string;
      desc: string;
    }>;
  };
  hud: {
    title: string;
    idleHint: string;
    iki: string;
    sessionKeys: string;
    minimize: string;
    restore: string;
  };
  attribution: {
    title: string;
    subtitle: string;
    diagram: {
      targetKey: string;
      leftTag: string;
      leftMetric: string;
      leftTitle: string;
      leftCaption: string;
      algoLabel: string;
      algoBoost: string;
      algoSampleNote: string;
      rightTag: string;
      rightBadge: string;
      drillWords: string[];
      rightTitle: string;
      rightCaption: string;
    };
  };
  practice: {
    title: string;
    subtitle: string;
    modesTitle: string;
    tryModeCta: string;
    modes: Array<{
      id: PracticeModeId;
      label: string;
      title: string;
      scopeBadge: string;
      scopeTone: "emerald" | "amber" | "neutral";
      desc: string;
      image: string;
      width: number;
      height: number;
    }>;
    advantagesTitle: string;
    whitepaperLead: string;
    whitepaperCta: string;
    items: Array<{
      title: string;
      tag: string;
      desc: string;
    }>;
  };
  privacy: {
    title: string;
    subtitle: string;
    items: Array<{
      title: string;
      desc: string;
    }>;
    avNote: string;
    avFaqLink: string;
  };
  showcase: {
    title: string;
    wheelHint: string;
    videoLocaleNote: string;
    prevBtn: string;
    nextBtn: string;
    tabs: Array<{
      id: "monitor" | "profile" | "desktop";
      label: string;
      anchors: Array<{
        id: string;
        num: string;
        label: string;
      }>;
    }>;
  };
  download: {
    title: string;
    subtitle: string;
    copyCmd: string;
    copiedCmd: string;
    downloadExe: string;
    downloadZip: string;
    openReleases: string;
    sourceCode: string;
    online: {
      title: string;
      badge: string;
      platforms: string;
      points: string[];
      cta: string;
    };
    windows: {
      title: string;
      badge: string;
      platforms: string;
      points: string[];
      cmdLabel: string;
    };
    docker: {
      title: string;
      badge: string;
      platforms: string;
      points: string[];
      cmdLabel: string;
      guideCta: string;
    };
  };
  faq: {
    title: string;
    items: Array<{
      question: string;
      answer: string;
    }>;
  };
  feedbackModal: {
    title: string;
    subtitle: string;
    categoryLabel: string;
    categoryOptions: Array<{ value: FeedbackCategory; label: string }>;
    areaLabel: string;
    areaOptions: Array<{ value: FeedbackArea; label: string }>;
    bodyLabel: string;
    bodyPlaceholder: string;
    bodyPrivacyNotice: string;
    contactLabel: string;
    contactPlaceholder: string;
    contactPrivacyHint: string;
    envNote: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successDesc: string;
    successContactSaved: string;
    viewIssue: string;
    close: string;
    fallbackGithub: string;
    errors: {
      invalid_body: string;
      rate_limited: string;
      server_not_configured: string;
      generic: string;
    };
  };
  footer: {
    tagline: string;
    copyright: string;
    whitepaper: string;
    feedback: string;
    releases: string;
    star: string;
  };
}

export const zhCopy: SiteCopy = {
  nav: {
    attribution: "选题机制",
    practice: "练习模式",
    showcase: "实机界面",
    privacy: "数据边界",
    download: "使用方式",
    faq: "常见问题",
    feedback: "意见反馈",
    star: "Star",
    starTitle: "在 GitHub 上给 KeyTrace 点个 Star",
    themeToLight: "切换浅色主题",
    themeToDark: "切换深色主题",
    langSwitch: "EN",
  },
  hero: {
    badge: "免费 · 开源 · 无广告  |  网页全平台独立可用 · Windows 可选日常统计",
    titleLine1: "让日常打字，",
    titleLine2: "决定下一次练什么",
    subtitle:
      "网页根据练习表现实时选题；搭配可选的 Windows 桌面端，平时常按错、容易停顿的键也能加入下一轮练习。",
    practiceOnlineCta: "在线直接练习",
    videoCta: "在 B 站看原片",
    primaryCta: "下载与部署",
    secondaryCta: "了解选题机制",
    videoOverlayTitle: "播放官方产品介绍片",
    videoOverlaySub: "88 秒看懂日常输入如何改变下一轮练习",
    videoStageCaption: "KeyTrace 官方产品片 · 1080p",
    videoBilibiliAlt: "去 B 站观看",
    pillars: [
      { title: "网页独立可用", desc: "macOS / Linux / Windows 打开即练，免费开源无广告" },
      { title: "日常弱键闭环", desc: "可选 Windows 桌面端，把平时手滑与卡顿送进练习" },
      { title: "五种练习模式", desc: "中文全拼 · 双拼声韵解耦 · 英文 · 代码符号 · 数字" },
    ],
  },
  hud: {
    title: "实时试敲",
    idleHint: "敲任意键试试",
    iki: "间隔",
    sessionKeys: "本次",
    minimize: "收起",
    restore: "实时按键",
  },
  attribution: {
    title: "弱键，直接变成下一轮的练习题",
    subtitle: "不管是在网页练习还是日常打字，哪颗键慢、哪颗键常错，算法就会在下一轮自动加练。",
    diagram: {
      targetKey: "L",
      leftTag: "日常打字 / 网页练习",
      leftMetric: "382 ms · 纠错 1 次",
      leftTitle: "L 键表现偏弱",
      leftCaption: "样本 14 次输入中速度偏慢并出现失误",
      algoLabel: "自适应算法",
      algoBoost: "权重 1.8×",
      algoSampleNote: "示例倍率",
      rightTag: "下一轮练习",
      rightBadge: "定向加练 L",
      drillWords: ["fellow", "partially", "politely"],
      rightTitle: "词库自动偏向 L 键",
      rightCaption: "高密度自然词串巩固手感，练顺即回落",
    },
  },
  practice: {
    title: "五种练习模式，覆盖日常输入全场景",
    subtitle: "中文全拼、双拼、英文、代码符号与数字独立建模；各模式的数据来源边界清晰，不混淆统计。",
    modesTitle: "切换查看各模式实机画面",
    tryModeCta: "去网页版直接体验",
    modes: [
      {
        id: "quanpin",
        label: "中文全拼",
        title: "中文全拼与模糊音对比",
        scopeBadge: "支持日常统计闭环",
        scopeTone: "emerald",
        desc: "不只面向双拼用户：全拼模式支持自然高频词串、前后鼻音与平翘舌模糊音对比训练，按真实弱键动态出题。",
        image: "/media/mode-quanpin.webp",
        width: 1400,
        height: 1136,
      },
      {
        id: "shuangpin",
        label: "中文双拼",
        title: "声母与韵母拆开独立练",
        scopeBadge: "支持日常统计闭环",
        scopeTone: "emerald",
        desc: "内置小鹤、微软、自然码、搜狗等方案；以小鹤为例，同一物理键上的声母与韵母拆成两行独立统计与解锁，哪个韵母慢一眼看穿。",
        image: "/media/mode-shuangpin.webp",
        width: 1400,
        height: 1323,
      },
      {
        id: "english",
        label: "英文盲打",
        title: "高频自然词与逐键解锁",
        scopeBadge: "支持日常统计闭环",
        scopeTone: "emerald",
        desc: "从高频核心键起步逐步解锁全键盘，屏蔽中文输入法干扰，同时融合练内表现与可选日常英文弱键。",
        image: "/media/mode-english.webp",
        width: 1400,
        height: 936,
      },
      {
        id: "code",
        label: "代码符号",
        title: "13 门编程语言与符号弱点加权",
        scopeBadge: "部分符号参与日常反馈",
        scopeTone: "amber",
        desc: "基于语法生成 Python、TypeScript、Go、Rust 等 13 门语言真实片段，针对括号、箭头、分号等高频编程符号重点训练；其中部分常用符号会接入桌面端日常反馈。",
        image: "/media/mode-code.webp",
        width: 1400,
        height: 999,
      },
      {
        id: "numbers",
        label: "实用数字",
        title: "贴近真实分布的数字序列",
        scopeBadge: "仅按网页内表现选题",
        scopeTone: "neutral",
        desc: "参照本福特定律生成 3–6 位实用数字组合。为避免日常杂乱数字干扰，数字模式独立按网页内练习表现选题，不读取桌面日常记录。",
        image: "/media/mode-numbers.webp",
        width: 1400,
        height: 898,
      },
    ],
    advantagesTitle: "为什么练起来更有针对性",
    whitepaperLead: "底层基于 P-burst 分段、KSPC、7 天衰减 EMA 与经验贝叶斯模型",
    whitepaperCta: "查看科学原理与算法白皮书",
    items: [
      {
        title: "日常真弱键，直接进题库",
        tag: "实战闭环",
        desc: "白天聊天、写代码暴露出的短板，晚上打开网页就能优先练到，不再练习归练习、实战归实战。",
      },
      {
        title: "双拼声母韵母不再混算",
        tag: "角色解耦",
        desc: "把同一个键帽上的声母与韵母拆成独立槽位分别追踪，避免一边飞快、一边卡壳互相掩盖。",
      },
      {
        title: "逐键解锁，不贪多",
        tag: "循序进阶",
        desc: "先把几个高频键练熟再加入新键，不一开始就铺满整张键盘，新手也能很快形成肌肉记忆。",
      },
      {
        title: "哪键慢，就多出哪键",
        tag: "实时针对",
        desc: "不背死板固定词表，系统实时锁定拖后腿的键位，在下一段自然词串里高频出现强化手感。",
      },
      {
        title: "练得准、够次数，才算真掌握",
        tag: "杜绝假绿",
        desc: "速度、准确率与练习量同时达标才过关，久不练的键会自动回炉巩固，不靠蒙对一局就变绿。",
      },
      {
        title: "纯净聚焦，免注册无广告",
        tag: "轻量专注",
        desc: "不用注册云账号、没有弹窗和广告，专注把每一次 10 分钟练习落到实处。",
      },
    ],
  },
  privacy: {
    title: "数据边界与隐私承诺",
    subtitle: "清楚区分本机输入统计、在线访问统计与用户主动提交的反馈，全部实现开源可自查。",
    items: [
      {
        title: "击键日志不保存输入原文",
        desc: "桌面端仅在内存中实时完成错键归因并即刻丢弃原文，硬盘 %USERPROFILE%\\.keytrace\\ 目录只保存脱敏键位汇总，不保存聊天记录或文档内容。",
      },
      {
        title: "练习页仅读本机汇总结果",
        desc: "app.keytrace.me 通过本机回环接口读取脱敏后的键位统计数字（命中 / 失误 / 耗时），打开浏览器开发者工具即可核验零原文传输。",
      },
      {
        title: "支持排除应用与随时暂停",
        desc: "自动避开密码管理器与密码输入框；也可在设置里勾选排除任意应用，或按快捷键一键暂停录制。",
      },
      {
        title: "在线统计与反馈边界透明",
        desc: "公网在线版仅做匿名访问与练习局数统计，绝不收集按键或文字内容；意见反馈免 GitHub 账号提交，问题正文会公开至 GitHub Issues，选填联系方式单独私密保存。",
      },
    ],
    avNote:
      "关于杀软误报：因桌面端涉及全局按键统计且未购商业签名证书，部分杀软可能出现启发式告警；桌面采集器本身无外部数据上报，全部源码公开，可随时审查或自行编译。",
    avFaqLink: "查看下方 FAQ 中的 SHA256 校验与自编译说明",
  },
  showcase: {
    title: "实机界面一览",
    wheelHint: "点击右侧或按钮切换页面",
    videoLocaleNote: "注：录屏画面为中文界面，软件内支持完整中英文切换。",
    prevBtn: "上一项",
    nextBtn: "下一项",
    tabs: [
      {
        id: "desktop",
        label: "桌面主窗 & 悬浮条",
        anchors: [
          { id: "hud-demo", num: "01", label: "悬浮条实时归因演示" },
          { id: "native", num: "02", label: "桌面主窗总览" },
        ],
      },
      {
        id: "monitor",
        label: "键盘监控面板",
        anchors: [
          { id: "summary", num: "01", label: "今日与累计" },
          { id: "weak", num: "02", label: "弱键 Top 12" },
          { id: "apps", num: "03", label: "分应用分布" },
          { id: "corrections", num: "04", label: "最近纠错还原" },
        ],
      },
      {
        id: "profile",
        label: "个人统计（中 / 英 / 代码）",
        anchors: [
          { id: "summary", num: "01", label: "四模式总览" },
          { id: "mastery", num: "02", label: "键位掌握度" },
          { id: "trends", num: "03", label: "速度趋势图" },
          { id: "calendar", num: "04", label: "点位与日历" },
          { id: "shuangpin-demo", num: "05", label: "网页双拼实机演示" },
        ],
      },
    ],
  },
  download: {
    title: "选择适合你的使用方式",
    subtitle:
      "全平台打开浏览器就能先练起来；Windows 可选加装轻量桌面端打通日常统计，也支持 Docker 在任意系统离线自部署。",
    copyCmd: "复制命令",
    copiedCmd: "已复制",
    downloadExe: "下载 Windows 安装包 (.exe)",
    downloadZip: "便携版 (.zip)",
    openReleases: "GitHub Releases",
    sourceCode: "GitHub 源码",
    online: {
      title: "在线免安装版",
      badge: "全平台通用",
      platforms: "macOS · Linux · Windows",
      points: [
        "打开浏览器直接练习，免费、开源、无广告",
        "完整支持全拼、双拼声韵解耦、英文、13 门代码与数字",
        "练习进度存在本机浏览器，无需注册账号",
        "首次访问后支持 PWA 离线继续练习",
      ],
      cta: "打开 app.keytrace.me",
    },
    windows: {
      title: "Windows 轻量桌面端",
      badge: "可选增强 · 日常统计",
      platforms: "Windows 10 / 11 x64",
      points: [
        "轻量桌面采集器，安装包约 10–20 MB",
        "自动通过本机回环桥接 app.keytrace.me，带入日常弱键",
        "区分真实手滑与改字/思考停顿，支持排除指定应用",
        "击键原文不落盘、不上传，仅在本地汇总脱敏统计",
      ],
      cmdLabel: "PowerShell 一键安装：",
    },
    docker: {
      title: "自部署 Docker",
      badge: "全平台离线",
      platforms: "macOS · Linux · Windows",
      points: [
        "一条命令启动本地或内网训练服务，断网可用",
        "SQLite 持久化保存全部练习记录与掌握度热力图",
        "默认关闭桌面采集依赖，纯训练器零后台常驻",
      ],
      cmdLabel: "克隆 keytrace-web 后运行：",
      guideCta: "查看部署说明 & 源码",
    },
  },
  faq: {
    title: "常见疑问",
    items: [
      {
        question: "Windows SmartScreen 或杀毒软件提示拦截怎么看？能验证安全性吗？",
        answer:
          "因为桌面端需要监听本机底层键盘输入来统计热力图与退格纠错，未购买商业代码签名证书的独立 EXE 容易触发 SmartScreen 或杀软启发式告警。每次 GitHub Release 都随包附带 SHA256SUMS.txt，可用 PowerShell 运行 Get-FileHash .\\文件名 -Algorithm SHA256 核对校验值；两套仓库源码全部公开且桌面端无外部数据上报，随时可自行 dotnet build / npm run build 编译。",
      },
      {
        question: "Windows 桌面端常驻后台占用多少内存与 CPU？",
        answer:
          "采集器基于原生 .NET 8 事件驱动的 Win32 Raw Input，不轮询。本机实测常驻内存约 40–50 MB，空闲时 CPU 接近 0%，正常打字平均低于 1%。如果你只使用网页版 app.keytrace.me 或 Docker 自部署版，则没有任何桌面后台进程。",
      },
      {
        question: "不想用了卸载干净吗？会不会残留自启或文件？",
        answer:
          "Windows 提供标准轻量安装包（.exe）与便携压缩包（.zip）两种形式：安装包可通过 Windows「设置 → 应用」直接卸载，便携版停止运行后删除文件夹即可。默认不开机自启；所有本地配置与脱敏统计均集中在 %USERPROFILE%\\.keytrace\\ 目录中，删除该目录即可彻底清空。",
      },
      {
        question: "macOS 或 Linux 用户能不能用？功能有什么区别？",
        answer:
          "完全可以用。打开 app.keytrace.me 或使用 Docker Compose 自部署即可在 macOS、Linux、Windows 上完整体验自适应训练引擎、全拼 / 双拼声韵解耦、英文、13 门编程语言符号与数字训练；两者的区别仅在于可选的日常打字后台统计桌面端目前仅提供 Windows 版本。",
      },
      {
        question: "我只用全拼打字，或者只想练写代码，不学双拼适合吗？",
        answer:
          "非常适合，双拼只是中文模式中的一个示例方案。产品同时内置中文全拼（支持模糊音对比）、纯英文高频词、13 门编程语言符号片段（部分常用符号支持桌面日常反馈）与实用数字模式（独立按网页内表现选题）。",
      },
      {
        question: "这个项目和原版 keybr.com 是什么关系？采用什么开源协议？",
        answer:
          "KeyTrace Web 基于开源项目 aradzie/keybr.com 进行深度扩展与重构，遵循 GNU AGPL-3.0 开源协议发布；Windows 桌面端 keytrace 为独立编写的配套程序，采用 MIT 协议开源。两套仓库源码与算法白皮书都在 GitHub 上完全公开。",
      },
    ],
  },
  feedbackModal: {
    title: "意见反馈",
    subtitle: "无需登录账号，直接写下想法或遇到的问题。",
    categoryLabel: "反馈类型",
    categoryOptions: [
      { value: "bug", label: "Bug 反馈" },
      { value: "feature", label: "功能建议" },
      { value: "ime", label: "输入法与双拼" },
      { value: "other", label: "其他" },
    ],
    areaLabel: "涉及板块",
    areaOptions: [
      { value: "practice", label: "网页练习" },
      { value: "zh-ime", label: "中文与双拼" },
      { value: "desktop-monitor", label: "桌面监控端" },
      { value: "profile", label: "统计图表" },
      { value: "website", label: "官网与下载" },
      { value: "other", label: "其他" },
    ],
    bodyLabel: "你的建议 / 遇到的问题 *",
    bodyPlaceholder: "随便说几句就行：想要什么功能、哪里不好用、什么输入法有问题...",
    bodyPrivacyNotice: "问题内容将公开至 GitHub Issues，请勿在描述中填写个人隐私。",
    contactLabel: "联系方式（选填 · 仅开发者私密可见）",
    contactPlaceholder: "邮箱 / 微信号 / QQ / GitHub（可留空）",
    contactPrivacyHint: "绝不会公开在 GitHub Issue 中，仅用于开发者联系回复你。",
    envNote: "提交时将自动附带非隐私环境信息（页面路径、系统与浏览器），不含任何打字内容。",
    submit: "提交反馈",
    submitting: "正在提交...",
    successTitle: "已收到你的反馈",
    successDesc: "感谢反馈，这条建议已经进入开发清单。",
    successContactSaved: "你的联系方式已加密保存至开发者私有仓库，仅开发者本人可见，不会公开在任何 Issue 中。",
    viewIssue: "查看详情",
    close: "完成关闭",
    fallbackGithub: "去 GitHub 提交",
    errors: {
      invalid_body: "请至少写 4 个字再提交。",
      rate_limited: "提交太频繁啦，请 10 分钟后再试。",
      server_not_configured: "后端暂未生效 GITHUB_TOKEN，请先点左下角去 GitHub 提交。",
      generic: "提交失败，请稍后重试。",
    },
  },
  footer: {
    tagline: "让日常打字决定下一次练什么 · 全平台自适应打字训练与 Windows 可选弱键归因。",
    copyright: "KeyTrace · 开源项目（MIT & AGPL-3.0）",
    whitepaper: "算法白皮书",
    feedback: "意见反馈",
    releases: "下载与版本",
    star: "点个 Star",
  },
};
