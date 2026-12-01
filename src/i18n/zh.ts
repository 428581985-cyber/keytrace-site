export interface SiteCopy {
  nav: {
    attribution: string;
    practice: string;
    privacy: string;
    showcase: string;
    download: string;
    feedback: string;
    themeToLight: string;
    themeToDark: string;
    langSwitch: string;
  };
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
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
    hoverHint: string;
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
    hoverHint: string;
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
    copyCmd: string;
    copiedCmd: string;
    downloadZip: string;
    openReleases: string;
    sourceCode: string;
  };
  feedbackModal: {
    title: string;
    subtitle: string;
    categoryLabel: string;
    categories: {
      bug: string;
      feature: string;
      ime: string;
      other: string;
    };
    titleLabel: string;
    titlePlaceholder: string;
    imeLabel: string;
    imePlaceholder: string;
    bodyLabel: string;
    bodyPlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successDesc: string;
    viewIssue: string;
    close: string;
    fallbackGithub: string;
    errors: {
      invalid_title: string;
      invalid_body: string;
      rate_limited: string;
      server_not_configured: string;
      generic: string;
    };
  };
  footer: {
    tagline: string;
    copyright: string;
    feedback: string;
    releases: string;
  };
}

export const zhCopy: SiteCopy = {
  nav: {
    attribution: "退格归因",
    practice: "网页练习",
    privacy: "隐私承诺",
    showcase: "实机界面",
    download: "快速开始",
    feedback: "意见反馈",
    themeToLight: "切换浅色主题",
    themeToDark: "切换深色主题",
    langSwitch: "EN",
  },
  hero: {
    badge: "全拼 · 双拼 · 英文 · 代码  |  Windows 本地运行",
    titleLine1: "找出日常打字里",
    titleLine2: "练习软件看不见的真短板",
    subtitle: "记录日常打字，避开改字与思考停顿，只把你真正容易按错的键同步进针对性练习。",
    primaryCta: "快速开始",
    secondaryCta: "看看练习优势",
    pillars: [
      { title: "100% 本地离线", desc: "数据只存本机，永不上传" },
      { title: "退格精准分流", desc: "区分手滑误触与临时改字" },
      { title: "全场景适用", desc: "全拼 · 双拼 · 英文 · 代码" },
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
    hoverHint: "悬停或点击每一行查看说明",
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
    hoverHint: "悬停或点击每一项查看详情",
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
        title: "完全离线，绝不上传",
        desc: "所有记录只保存在你自己的电脑硬盘里，不需要注册账号，断网也能完整使用。",
      },
      {
        title: "密码与敏感窗口自动避开",
        desc: "遇到密码管理器、密码输入框或敏感软件时自动停止记录。",
      },
      {
        title: "支持只记键位、不记文字",
        desc: "在设置里可一键关闭文字记录，只保留按键位置与节奏统计。",
      },
      {
        title: "随时一键暂停，源码公开",
        desc: "默认不开机自启，按快捷键即可立即暂停；全部源码开源，随时可自查。",
      },
    ],
    avNote: "关于杀软误报：因涉及全局按键统计，部分杀毒软件可能出现误报拦截；项目源码完全公开透明，无任何联网上传逻辑，可随时审查或自行编译。",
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
        ],
      },
      {
        id: "desktop",
        label: "桌面主窗 & 悬浮条",
        anchors: [
          { id: "native", num: "01", label: "桌面主窗 & 悬浮条" },
        ],
      },
    ],
  },
  download: {
    title: "快速开始",
    copyCmd: "复制命令",
    copiedCmd: "已复制",
    downloadZip: "下载 Windows 便携版",
    openReleases: "前往 GitHub Releases",
    sourceCode: "GitHub 源码",
  },
  feedbackModal: {
    title: "意见反馈",
    subtitle: "无需登录账号，直接写下建议或问题，提交后将自动同步至开发清单。",
    categoryLabel: "反馈类型",
    categories: {
      bug: "问题反馈",
      feature: "功能建议",
      ime: "输入法适配",
      other: "其他交流",
    },
    titleLabel: "一句话标题 *",
    titlePlaceholder: "例如：希望支持某款全拼输入法的选字识别",
    imeLabel: "你的输入法 / 常用场景（选填）",
    imePlaceholder: "例如：微软全拼 + VS Code",
    bodyLabel: "详细说明 *",
    bodyPlaceholder: "请描述你遇到的情况或期待的功能（请勿包含个人隐私信息）...",
    contactLabel: "联系方式（选填）",
    contactPlaceholder: "邮箱 / 微信号 / GitHub（可留空）",
    submit: "提交反馈",
    submitting: "正在提交...",
    successTitle: "已收到你的反馈",
    successDesc: "感谢反馈，这条建议已经进入开发清单。",
    viewIssue: "查看详情",
    close: "完成关闭",
    fallbackGithub: "去 GitHub 提交",
    errors: {
      invalid_title: "请填写 3–120 字的标题。",
      invalid_body: "请填写至少 8 个字的详细说明。",
      rate_limited: "提交太频繁啦，请 10 分钟后再试。",
      server_not_configured: "当前本地预览暂未连接后端 Token，部署上线后即可直接提交。",
      generic: "提交失败，请稍后重试。",
    },
  },
  footer: {
    tagline: "Windows 本地优先打字归因与自适应练习工具。",
    copyright: "KeyTrace · 100% 本地优先 · 开源项目（MIT & AGPL-3.0）",
    feedback: "意见反馈",
    releases: "下载与版本",
  },
};
