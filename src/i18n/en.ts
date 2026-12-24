import type { SiteCopy } from "./zh";

export const enCopy: SiteCopy = {
  nav: {
    attribution: "Attribution",
    practice: "Web Trainer",
    privacy: "Privacy",
    showcase: "Screens",
    download: "Get Started",
    faq: "FAQ",
    feedback: "Feedback",
    star: "Star",
    starTitle: "Star KeyTrace on GitHub",
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
    langSwitch: "中文",
  },
  hero: {
    badge: "Web & Docker on macOS · Linux · Windows  |  Windows Daily Monitor",
    titleLine1: "Find the weak keys",
    titleLine2: "typing drills never see",
    subtitle:
      "Practice Pinyin, decoupled Shuangpin, English, and 13 coding languages right in your browser on any OS — and pair the local Windows collector to turn everyday slip-ups into targeted drills.",
    practiceOnlineCta: "Practice Online",
    primaryCta: "Download & Deploy",
    secondaryCta: "Why It Works",
    pillars: [
      { title: "Works on Every OS", desc: "Web & Docker on macOS, Linux, and Windows" },
      { title: "Real-World Attribution", desc: "Local Windows collector filters edits & pauses" },
      { title: "Every Mode Built In", desc: "Pinyin · Shuangpin · English · 13 Coding Languages" },
    ],
  },
  hud: {
    title: "Live Key Test",
    idleHint: "Type any key",
    iki: "Gap",
    sessionKeys: "Count",
    minimize: "Hide",
    restore: "Live Key",
  },
  attribution: {
    title: "Not every Backspace means you missed a key",
    subtitle:
      "Accuracy in practice tools often lies. KeyTrace separates four common kinds of Backspace so only genuine weak keys enter your drills.",
    rows: [
      {
        title: "Genuine finger slip",
        verdict: "✓ Counted",
        tone: "coral",
        detail:
          "Deleted and immediately replaced with a different character in place — boosted in your next practice drill.",
      },
      {
        title: "Changed your mind",
        verdict: "✕ Ignored",
        tone: "emerald",
        detail:
          "Deleting brackets while rewriting code or rephrasing a sentence never pollutes your weak-key rank.",
      },
      {
        title: "Stopped to think",
        verdict: "✕ No false pause",
        tone: "blue",
        detail:
          "Adapts to how fast you personally press each key, so thinking pauses don't look like clumsy fingers.",
      },
      {
        title: "Wrong IME candidate",
        verdict: "↔ Tracked separately",
        tone: "amber",
        detail:
          "Mistyped candidate numbers after spelling correctly are tracked on their own without hurting key accuracy.",
      },
    ],
  },
  practice: {
    title: "Built to fix what ordinary typing sites miss",
    subtitle: "No static word lists or blind repetition — every session targets your real bottlenecks.",
    whitepaperLead:
      "Built on P-burst segmentation, KSPC, 7-day decayed EMA, and Empirical-Bayes targeting",
    whitepaperCta: "Read Algorithm Whitepaper",
    items: [
      {
        title: "Daily slip-ups become tonight's lesson",
        tag: "Real-World Loop",
        desc: "Keys you stumble on while chatting or coding all day become top priority when you open the trainer.",
      },
      {
        title: "Chinese, Code, and Numbers built in",
        tag: "Every Mode",
        desc: "Goes beyond English: supports Full Pinyin & Shuangpin (with initials and finals trained separately), 13 coding languages, and realistic numbers.",
      },
      {
        title: "Unlock one key at a time",
        tag: "Step by Step",
        desc: "Master a handful of core keys first before adding new ones, so muscle memory locks in without overwhelm.",
      },
      {
        title: "More drills for slower keys",
        tag: "Adaptive",
        desc: "Spots the keys dragging down your rhythm and weaves them straight into natural phrases instead of static word lists.",
      },
      {
        title: "Speed, accuracy, and consistency all count",
        tag: "True Mastery",
        desc: "No green badge from a lucky streak — rusty keys automatically cycle back for a quick refresher.",
      },
      {
        title: "100% local, zero ads or clutter",
        tag: "Focused",
        desc: "No cloud accounts, no popups, no distractions — built strictly for focused 10-minute sessions.",
      },
    ],
  },
  privacy: {
    title: "Our Privacy Promise",
    items: [
      {
        title: "Zero plaintext on disk",
        desc: "Desktop attributes typos in memory and discards text immediately — %USERPROFILE%\\.keytrace\\ never stores your chats or documents.",
      },
      {
        title: "Zero plaintext in browser (DevTools verifiable)",
        desc: "app.keytrace.me reads only aggregated local key stats (hits, misses, IKI) over loopback — even DevTools network logs contain zero typed text.",
      },
      {
        title: "Skips passwords & excluded apps",
        desc: "Automatically pauses inside password managers, password fields, and any desktop apps you one-click exclude in Settings.",
      },
      {
        title: "Zero content upload & open source",
        desc: "Desktop & self-hosted builds are 100% offline with zero telemetry; the hosted web demo collects only anonymous visit/lesson counts (zero keystrokes or text). Inspect the full source on GitHub.",
      },
    ],
    avNote:
      "About antivirus alerts: because KeyTrace measures global keystrokes locally, some antivirus tools may flag it. The entire codebase is open source with zero network uploads — inspect or build it yourself anytime.",
    avFaqLink: "See SHA256 verification & build instructions in the FAQ below",
  },
  showcase: {
    title: "Real Product Tour",
    wheelHint: "Click right rail or buttons to switch",
    prevBtn: "Prev",
    nextBtn: "Next",
    tabs: [
      {
        id: "monitor",
        label: "Keyboard Monitor",
        anchors: [
          { id: "summary", num: "01", label: "Daily & Total" },
          { id: "weak", num: "02", label: "Top 12 Weak Keys" },
          { id: "apps", num: "03", label: "By Application" },
          { id: "corrections", num: "04", label: "Recent Corrections" },
        ],
      },
      {
        id: "profile",
        label: "Profile (CN / EN / Code)",
        anchors: [
          { id: "summary", num: "01", label: "All-Time & Today" },
          { id: "mastery", num: "02", label: "Key Mastery" },
          { id: "trends", num: "03", label: "Speed Trends" },
          { id: "calendar", num: "04", label: "Activity Calendar" },
          { id: "shuangpin-demo", num: "05", label: "Live Shuangpin Practice" },
        ],
      },
      {
        id: "desktop",
        label: "Desktop & Mini HUD",
        anchors: [
          { id: "hud-demo", num: "01", label: "Mini HUD Live Demo" },
          { id: "native", num: "02", label: "Desktop Main Window" },
        ],
      },
    ],
  },
  download: {
    title: "Choose Your Setup",
    subtitle:
      "Practice instantly on any OS in the browser; on Windows add the ~10–20 MB lightweight desktop monitor that auto-bridges to app.keytrace.me — or self-host offline via Docker.",
    copyCmd: "Copy",
    copiedCmd: "Copied",
    downloadExe: "Download Installer (.exe)",
    downloadZip: "Portable (.zip)",
    openReleases: "GitHub Releases",
    sourceCode: "Source Code",
    online: {
      title: "Online Web App",
      badge: "Every OS",
      platforms: "macOS · Linux · Windows",
      points: [
        "Start practicing immediately in any modern browser",
        "Full Pinyin, decoupled Shuangpin, English & 13 coding modes",
        "Progress stays in local browser storage, zero ads or sign-ups",
        "Works offline as an installed PWA after your first visit",
      ],
      cta: "Open app.keytrace.me",
    },
    windows: {
      title: "Windows Lightweight Desktop Monitor",
      badge: "Recommended · Daily Loop",
      platforms: "Windows 10 / 11 x64",
      points: [
        "Pure lightweight desktop app — installer is only ~10–20 MB",
        "Auto-bridges with app.keytrace.me and feeds your real weak keys",
        "Daytime coding & chat slips automatically shape tonight's drills",
        "100% local JSONL storage on disk, never uploaded",
      ],
      cmdLabel: "One-line PowerShell install:",
    },
    docker: {
      title: "Self-Hosted Docker",
      badge: "Offline on Any OS",
      platforms: "macOS · Linux · Windows",
      points: [
        "Spin up an air-gapped local or LAN trainer in one command",
        "SQLite persistence for all speed trends and key heatmaps",
        "Desktop collector disabled by default, zero background hooks",
      ],
      cmdLabel: "Run inside cloned keytrace-web:",
      guideCta: "Deployment Guide & Source",
    },
  },
  faq: {
    title: "FAQ",
    items: [
      {
        question: "Why does Windows SmartScreen or my antivirus warn me? How can I verify safety?",
        answer:
          "Because the desktop collector uses global input hooks for local keystroke telemetry and unsigned indie executables commonly trigger SmartScreen or heuristic flags. Every GitHub Release includes SHA256SUMS.txt so you can verify hashes with Get-FileHash .\\file.zip -Algorithm SHA256, and every line of source code is open on GitHub with zero telemetry uploads if you prefer to compile locally.",
      },
      {
        question: "How much CPU and RAM does the Windows collector use in the background?",
        answer:
          "The collector is written in native .NET 8 using event-driven Win32 Raw Input with no polling loops. Measured on host, resident memory sits around 40–50 MB, idle CPU usage is near 0%, and normal typing averages well under 1%. If you use app.keytrace.me or Docker only, there is zero background desktop process.",
      },
      {
        question: "Is it easy to uninstall cleanly without leaving background tasks or registry clutter?",
        answer:
          "Yes. The lightweight Windows installer and portable zip write no system-wide registry keys, and you can uninstall cleanly from Windows Settings or delete the portable folder at any time. All local configuration and telemetry live in %USERPROFILE%\\.keytrace\\ — remove that folder to erase all local data.",
      },
      {
        question: "Can I use KeyTrace on macOS or Linux?",
        answer:
          "Yes. Both app.keytrace.me and the Docker self-hosted edition run natively on macOS, Linux, and Windows with full support for Pinyin, decoupled Shuangpin, English, Numbers, and 13 coding languages. Only the automatic background keystroke collector is Windows-specific right now.",
      },
      {
        question: "I only type Full Pinyin or code in English — is this only for Shuangpin users?",
        answer:
          "Not at all. Shuangpin initial/final decoupling is just one dedicated feature. Full Pinyin (with fuzzy-pinyin contrast drills), adaptive English vocabulary, Benford-weighted Numbers, and grammar-synthesized snippets across 13 programming languages are built in as first-class modes.",
      },
      {
        question: "How does KeyTrace relate to upstream keybr.com and what licenses apply?",
        answer:
          "KeyTrace Web is a fork and derivative work of aradzie/keybr.com licensed under GNU AGPL-3.0, while the standalone Windows collector (keytrace) is independently authored under the MIT License. Both repositories and our full algorithm whitepaper are open on GitHub.",
      },
    ],
  },
  feedbackModal: {
    title: "Send Feedback",
    subtitle: "No sign-in required — drop an idea or issue directly.",
    categoryLabel: "Category",
    categoryOptions: [
      { value: "bug", label: "Bug" },
      { value: "feature", label: "Feature" },
      { value: "ime", label: "IME & Pinyin" },
      { value: "other", label: "Other" },
    ],
    areaLabel: "Area",
    areaOptions: [
      { value: "practice", label: "Practice" },
      { value: "zh-ime", label: "Chinese & IME" },
      { value: "desktop-monitor", label: "Desktop Monitor" },
      { value: "profile", label: "Stats" },
      { value: "website", label: "Website" },
      { value: "other", label: "Other" },
    ],
    bodyLabel: "Suggestion or issue *",
    bodyPlaceholder: "Tell us what you'd like to see or what went wrong...",
    bodyPrivacyNotice:
      "Issue descriptions are posted publicly on GitHub Issues — please avoid including personal details.",
    contactLabel: "Contact (optional · maintainer only)",
    contactPlaceholder: "Email / GitHub handle (optional)",
    contactPrivacyHint:
      "Never shown in the public GitHub Issue — stored privately for follow-up only.",
    envNote:
      "Non-personal environment info (page, OS/browser) is attached automatically — zero typing content.",
    submit: "Submit Feedback",
    submitting: "Submitting...",
    successTitle: "Feedback received",
    successDesc: "Thank you! Your feedback is now tracked on our public list.",
    successContactSaved:
      "Your contact details were stored privately in the maintainer-only repo — never shown in any public Issue.",
    viewIssue: "View Issue",
    close: "Close",
    fallbackGithub: "Open on GitHub",
    errors: {
      invalid_body: "Please write at least 4 characters.",
      rate_limited: "Too many submissions right now. Please try again in 10 minutes.",
      server_not_configured:
        "Feedback backend token is not active yet. Please open an issue on GitHub instead.",
      generic: "Submission failed. Please try again later.",
    },
  },
  footer: {
    tagline: "Cross-platform adaptive typing trainer & Windows local-first keystroke attribution.",
    copyright: "KeyTrace · 100% Local-First · Open Source (MIT & AGPL-3.0)",
    whitepaper: "Algorithm Whitepaper",
    feedback: "Feedback",
    releases: "Releases",
    star: "Star on GitHub",
  },
};
