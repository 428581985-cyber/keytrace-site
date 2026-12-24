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
    primaryCta: string;
    secondaryCta: string;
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
    rows: Array<{
      title: string;
      verdict: string;
      tone: "coral" | "emerald" | "blue" | "amber";
      detail: string;
    }>;
  };
  practice: {
    title: string;
    subtitle: string;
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
    attribution: "退格归因",
    practice: "网页练习",
    privacy: "隐私承诺",
    showcase: "实机界面",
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
    badge: "macOS · Linux · Windows 网页即用  |  Windows 额外解锁日常监控",
    titleLine1: "找出日常打字里",
    titleLine2: "练习软件看不见的真短板",
    subtitle:
      "浏览器打开即可自适应练习全拼、双拼声韵解耦与 13 门代码符号；搭配 Windows 本地采集器，更能把日常打字里的真短板自动送进练习。",
    practiceOnlineCta: "在线直接练习",
    primaryCta: "下载与部署",
    secondaryCta: "看看练习优势",
    pillars: [
      { title: "全平台即开即练", desc: "macOS / Linux / Windows 浏览器与 Docker 通用" },
      { title: "日常闭环归因", desc: "Windows 本地采集，避开改字与停顿，只抓真手滑" },
      { title: "全场景覆盖", desc: "全拼 · 双拼 · 英文 · 13 门代码符号" },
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
    title: "不是每一次退格，都是你按错了键",
    subtitle: "只看练习软件里的准确率往往会失真。KeyTrace 会仔细分辨 4 种常见的退格情况，只留真正的短板。",
    rows: [
      {
        title: "手滑按错",
        verdict: "✓ 计入弱键",
        tone: "coral",
        detail: "删掉后立刻换按了别的键，系统确认这是真实手滑，自动提高该键的练习权重。",
      },
      {
        title: "临时改主意",
        verdict: "✕ 自动排除",
        tone: "emerald",
        detail: "写代码删掉刚打的括号，或改写句子删掉整词，系统自动识别为改字，不污染弱键排名。",
      },
      {
        title: "停下来思考",
        verdict: "✕ 不判卡顿",
        tone: "blue",
        detail: "结合你每个键平时的打字节奏动态判断，不会把想逻辑时的停顿当成按不熟。",
      },
      {
        title: "选错候选字",
        verdict: "↔ 分开统计",
        tone: "amber",
        detail: "拼音本身没按错、只是选字框按错了序号，会单独统计，不影响键位准确率。",
      },
    ],
  },
  practice: {
    title: "比普通打字练习网站，更懂你哪里卡壳",
    subtitle: "告别固定词表和盲目刷题，让每一次练习都直接落在真实弱点上。",
    whitepaperLead: "底层基于 P-burst 分段、KSPC、7 天衰减 EMA 与经验贝叶斯模型",
    whitepaperCta: "查看科学原理与算法白皮书",
    items: [
      {
        title: "日常真弱键，直接进题库",
        tag: "实战闭环",
        desc: "白天聊天、写代码暴露出的短板，晚上打开网页就能优先练到，不再练习归练习、实战归实战。",
      },
      {
        title: "全拼、双拼、代码、数字全打通",
        tag: "全场景覆盖",
        desc: "普通网站大多只练英文；这里把中文全拼、双拼（声母韵母各自练透）、13 种编程语言符号与实用数字一次补齐。",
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
        desc: "速度、准确率与练习量同时达标才过关，久不练的键会自动回炉巩固，练出来的是真功夫。",
      },
      {
        title: "完全本地运行，零广告打扰",
        tag: "纯净专注",
        desc: "不用注册云账号、没有弹窗和广告，专注把每一次 10 分钟练习落到实处。",
      },
    ],
  },
  privacy: {
    title: "承诺保护您的隐私",
    items: [
      {
        title: "硬盘零明文，即算即焚",
        desc: "桌面端仅在内存中实时完成错键归因并即刻丢弃原文，硬盘 ~/.keytrace 绝不保存任何聊天记录或文档明文。",
      },
      {
        title: "网页零明文，F12 可验证",
        desc: "app.keytrace.me 只通过本机回环读取脱敏后的键位统计数字（命中/失误/耗时），打开 F12 也看不到任何一句原文。",
      },
      {
        title: "密码与敏感窗口自动避开",
        desc: "遇到密码管理器、密码输入框或你在设置中勾选排除的应用时自动跳过，连键位计数也不触发。",
      },
      {
        title: "零内容上传，源码公开",
        desc: "桌面采集器与本地版 100% 离线零联网；公网在线版仅做匿名访问与完成局数统计，绝不收集任何按键或文字内容，源码公开可审计。",
      },
    ],
    avNote:
      "关于杀软误报：因涉及全局按键统计，部分杀毒软件可能出现误报拦截；项目源码完全公开透明，无任何联网上传逻辑，可随时审查或自行编译。",
    avFaqLink: "查看下方 FAQ 中的 SHA256 校验与自编译说明",
  },
  showcase: {
    title: "实机界面一览",
    wheelHint: "点击右侧或按钮切换页面",
    prevBtn: "上一项",
    nextBtn: "下一项",
    tabs: [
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
      {
        id: "desktop",
        label: "桌面主窗 & 悬浮条",
        anchors: [
          { id: "hud-demo", num: "01", label: "悬浮条实时归因演示" },
          { id: "native", num: "02", label: "桌面主窗总览" },
        ],
      },
    ],
  },
  download: {
    title: "选择适合你的使用方式",
    subtitle:
      "全平台网页即开即练；Windows 加装约 10–20 MB 的轻量桌面监控，自动与 app.keytrace.me 打通日常闭环，亦支持 Docker 全平台离线自部署。",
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
        "打开浏览器即可开始练，零安装零配置",
        "完整支持全拼、双拼声韵解耦、英文与 13 门代码",
        "数据存在本机浏览器，免注册无广告",
        "首次访问后即可离线练习（PWA），断网也能继续",
      ],
      cta: "打开 app.keytrace.me",
    },
    windows: {
      title: "Windows 轻量桌面监控",
      badge: "推荐 · 日常闭环",
      platforms: "Windows 10 / 11 x64",
      points: [
        "纯轻量桌面程序，安装包仅约 10–20 MB",
        "自动桥接 app.keytrace.me，打开网页即带入你的真实弱键",
        "白天聊天写代码的真手滑自动注入今晚题库",
        "100% 本地 JSONL 离线存储，绝不上传云端",
      ],
      cmdLabel: "PowerShell 一键安装：",
    },
    docker: {
      title: "自部署 Docker",
      badge: "全平台离线",
      platforms: "macOS · Linux · Windows",
      points: [
        "一条命令启动本地或内网训练服务，彻底断网可用",
        "SQLite 持久化保存全部练习记录与掌握度热力图",
        "默认关闭桌面采集依赖，纯练习零后台常驻",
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
          "因为桌面采集器需要监听本机底层键盘输入来统计热力图与退格纠错，未购买昂贵代码签名证书的独立 EXE 容易触发 SmartScreen 或杀软启发式告警。每次 GitHub Release 都随包附带 SHA256SUMS.txt，可用 PowerShell 运行 Get-FileHash .\\文件名.zip -Algorithm SHA256 核对校验值；两套仓库源码也全部开源且无任何外部数据上报，随时可自行 dotnet build / npm run build 编译。",
      },
      {
        question: "Windows 桌面采集器常驻后台占用多少内存与 CPU？",
        answer:
          "采集器基于原生 .NET 8 事件驱动的 Win32 Raw Input，不轮询。本机实测常驻运行内存占用约 40–50 MB，平时不敲键时空闲 CPU 占用接近 0%，正常打字平均低于 1%。如果你只使用网页版 app.keytrace.me 或 Docker 自部署版，则完全零桌面后台进程。",
      },
      {
        question: "不想用了卸载干净吗？会不会残留开机自启或注册表垃圾？",
        answer:
          "绿色便携免安装架构，默认不开启开机自启，不写入无关系统目录。所有配置与日志均保存在用户目录下的 %USERPROFILE%\\.keytrace\\ 文件夹内；停止运行后直接删除程序文件夹和 .keytrace 目录即可彻底清空（若你曾手动运行过自启脚本，执行卸载批处理即可一并移除计划任务）。",
      },
      {
        question: "macOS 或 Linux 用户能不能用？功能有什么区别？",
        answer:
          "完全可以用。打开 app.keytrace.me 或使用 Docker Compose 自部署即可在 macOS、Linux、Windows 上完整体验自适应训练引擎、全拼/双拼声韵解耦、13 门编程语言符号与渐进解锁统计；两者的区别仅在于自动读取系统日常打字并回流的桌面采集器目前为 Windows 专属。",
      },
      {
        question: "我只用全拼打字，或者只想练写代码，不学双拼适合吗？",
        answer:
          "非常适合。双拼声韵解耦只是中文模式中的一个专项能力；产品同时内置了中文全拼（支持模糊音对比训练）、纯英文高频词以及 Python / TypeScript / Go / Rust 等 13 门编程语言的符号与语法片段模式，日常写代码或只用全拼都能直接靶向练弱键。",
      },
      {
        question: "这个项目和原版 keybr.com 是什么关系？采用什么开源协议？",
        answer:
          "KeyTrace Web 基于优秀的开源项目 aradzie/keybr.com 进行深度扩展与重构，遵循 GNU AGPL-3.0 开源协议发布；桌面端采集器 keytrace 为独立编写的配套程序，采用 MIT 协议开源。两者的全部源码和科学算法白皮书都在 GitHub 上完全公开。",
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
    tagline: "全平台自适应打字训练与 Windows 本地弱键归因工具。",
    copyright: "KeyTrace · 100% 本地优先 · 开源项目（MIT & AGPL-3.0）",
    whitepaper: "算法白皮书",
    feedback: "意见反馈",
    releases: "下载与版本",
    star: "点个 Star",
  },
};
