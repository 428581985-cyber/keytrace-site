import type { SiteCopy } from "./zh";

export const enCopy: SiteCopy = {
  nav: {
    attribution: "How It Adapts",
    practice: "Modes",
    showcase: "Screens",
    privacy: "Privacy",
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
    badge: "Free · Open Source · Ad-Free  |  Standalone Web on Every OS · Optional Windows Desktop",
    titleLine1: "Let everyday typing",
    titleLine2: "shape your next drill",
    subtitle:
      "The web trainer adapts to your practice rhythm. Pair the optional Windows desktop app to bring keys you frequently mistype or hesitate on straight into your next session.",
    practiceOnlineCta: "Practice Online",
    videoCta: "Watch on Bilibili",
    primaryCta: "Download & Deploy",
    secondaryCta: "See How It Works",
    videoOverlayTitle: "Play Official Product Film",
    videoOverlaySub: "See in 88 seconds how everyday typing changes your next lesson",
    videoStageCaption: "KeyTrace Official Film · 1080p",
    videoBilibiliAlt: "Watch on Bilibili",
    pillars: [
      { title: "Web Works Standalone", desc: "Free, open source, ad-free on macOS, Linux & Windows" },
      { title: "Optional Daily Loop", desc: "Windows desktop app brings real-world slips into drills" },
      { title: "Five Typing Modes", desc: "Pinyin · Decoupled Shuangpin · English · Code · Numbers" },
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
    title: "Weak keys go straight into your next drill",
    subtitle:
      "Whether from web practice or everyday typing, whichever key slows you down automatically gets extra reps next round.",
    diagram: {
      targetKey: "L",
      leftTag: "Daily Typing / Web Practice",
      leftMetric: "382 ms · 1 typo",
      leftTitle: "L key drags behind",
      leftCaption: "Slow latency and a confirmed miss across 14 hits",
      algoLabel: "Adaptive Engine",
      algoBoost: "1.8× weight",
      algoSampleNote: "sample",
      rightTag: "Next Drill",
      rightBadge: "Boosted L reps",
      drillWords: ["fellow", "partially", "politely"],
      rightTitle: "Prompt leans into L",
      rightCaption: "Natural words reinforce the weak key, then relax once mastered",
    },
  },
  practice: {
    title: "Five modes built for everyday typing",
    subtitle:
      "Chinese Pinyin, Shuangpin, English, Code symbols, and Numbers each have dedicated models — with clear boundaries on which modes read daily desktop stats.",
    modesTitle: "Switch modes to inspect real screens",
    tryModeCta: "Try in Web Trainer",
    modes: [
      {
        id: "quanpin",
        label: "Full Pinyin",
        title: "Full Pinyin & fuzzy-pinyin drills",
        scopeBadge: "Daily loop supported",
        scopeTone: "emerald",
        desc: "Built for everyday Full Pinyin typists too: natural high-frequency Chinese phrases, fuzzy-pinyin contrast drills, and weak-key targeting.",
        image: "/media/mode-quanpin.webp",
        width: 1400,
        height: 1136,
      },
      {
        id: "shuangpin",
        label: "Shuangpin",
        title: "Initials and finals trained separately",
        scopeBadge: "Daily loop supported",
        scopeTone: "emerald",
        desc: "Supports Xiaohe, Microsoft, Ziranma, and Sogou layouts. Shuangpin is one example where KeyTrace splits initials and finals on the same key into separate mastery tracks.",
        image: "/media/mode-shuangpin.webp",
        width: 1400,
        height: 1323,
      },
      {
        id: "english",
        label: "English",
        title: "Progressive unlock & natural vocabulary",
        scopeBadge: "Daily loop supported",
        scopeTone: "emerald",
        desc: "Starts with high-frequency core keys and unlocks progressively while bypassing IME interference — combining in-app and optional daily English stats.",
        image: "/media/mode-english.webp",
        width: 1400,
        height: 936,
      },
      {
        id: "code",
        label: "Code Symbols",
        title: "13 languages & symbol-weighted snippets",
        scopeBadge: "Partial daily symbol feedback",
        scopeTone: "amber",
        desc: "Grammar-synthesized snippets across 13 programming languages (Python, TypeScript, Go, Rust, etc.) targeting brackets, arrows, and operators — with selected common symbols linked to daily desktop feedback.",
        image: "/media/mode-code.webp",
        width: 1400,
        height: 999,
      },
      {
        id: "numbers",
        label: "Numbers",
        title: "Realistic numeric sequences",
        scopeBadge: "Web-only adaptation",
        scopeTone: "neutral",
        desc: "Benford-weighted 3–6 digit sequences. Kept strictly isolated from noisy daily typing — adapts solely to your in-browser practice performance.",
        image: "/media/mode-numbers.webp",
        width: 1400,
        height: 898,
      },
    ],
    advantagesTitle: "Why practice sticks",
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
        title: "Initials & finals never blurred together",
        tag: "Role Decoupling",
        desc: "Tracks initial and final roles on the same Shuangpin keycap separately so a fast initial never hides a sluggish final.",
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
        title: "Clean, ad-free, no sign-up",
        tag: "Focused",
        desc: "No cloud accounts, no popups, no distractions — built strictly for focused 10-minute sessions.",
      },
    ],
  },
  privacy: {
    title: "Data Boundaries & Privacy",
    subtitle:
      "We clearly separate local typing statistics, anonymous web visit counts, and public feedback — with full source open for audit.",
    items: [
      {
        title: "Zero plaintext saved in keystroke logs",
        desc: "The desktop app attributes typos in memory and discards typed text immediately — %USERPROFILE%\\.keytrace\\ stores only aggregated key stats, never your chats or documents.",
      },
      {
        title: "Web trainer reads local summaries only",
        desc: "app.keytrace.me reads only aggregated hits, misses, and latency over localhost loopback — verifiable anytime in browser DevTools.",
      },
      {
        title: "App exclusions & one-key pause",
        desc: "Automatically skips password managers and password fields, lets you exclude any app in Settings, and pauses instantly with a shortcut.",
      },
      {
        title: "Clear online & feedback boundaries",
        desc: "The hosted web app tracks only anonymous visit/lesson counts (zero keystrokes or text). Guest feedback needs no GitHub login — issue descriptions are public while optional contact details are stored privately.",
      },
    ],
    avNote:
      "About antivirus alerts: because the unsigned Windows desktop app hooks local keystrokes for statistics, some scanners may show heuristic warnings. The desktop collector sends zero data externally, and all source code is open to audit or build yourself.",
    avFaqLink: "See SHA256 verification & build instructions in the FAQ below",
  },
  showcase: {
    title: "Real Product Tour",
    wheelHint: "Click right rail or buttons to switch",
    videoLocaleNote: "Note: screen recording shows Chinese UI; full English UI is built in.",
    prevBtn: "Prev",
    nextBtn: "Next",
    tabs: [
      {
        id: "desktop",
        label: "Desktop & Mini HUD",
        anchors: [
          { id: "hud-demo", num: "01", label: "Mini HUD Live Demo" },
          { id: "native", num: "02", label: "Desktop Main Window" },
        ],
      },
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
    ],
  },
  download: {
    title: "Choose Your Setup",
    subtitle:
      "Start right in the browser on any OS; optionally add the lightweight Windows desktop app for daily stats, or self-host offline via Docker.",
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
        "Start practicing immediately — free, open source, ad-free",
        "Full Pinyin, decoupled Shuangpin, English, 13 coding modes & Numbers",
        "Progress stays in local browser storage with no sign-up required",
        "Works offline as an installed PWA after your first visit",
      ],
      cta: "Open app.keytrace.me",
    },
    windows: {
      title: "Windows Lightweight Desktop",
      badge: "Optional · Daily Stats",
      platforms: "Windows 10 / 11 x64",
      points: [
        "Lightweight desktop app — installer is only ~10–20 MB",
        "Auto-bridges over localhost to app.keytrace.me with your weak keys",
        "Separates real slips from edits/pauses and supports app exclusions",
        "Zero plaintext saved or uploaded — only aggregated local stats",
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
          "Because the desktop app uses global input hooks for local keystroke telemetry and unsigned indie executables commonly trigger SmartScreen or heuristic flags. Every GitHub Release includes SHA256SUMS.txt so you can verify hashes with Get-FileHash .\\file -Algorithm SHA256, and every line of source code is open on GitHub with zero external uploads from the desktop collector if you prefer to compile locally.",
      },
      {
        question: "How much CPU and RAM does the Windows collector use in the background?",
        answer:
          "The collector is written in native .NET 8 using event-driven Win32 Raw Input with no polling loops. Measured on host, resident memory sits around 40–50 MB, idle CPU usage is near 0%, and normal typing averages well under 1%. If you use app.keytrace.me or Docker only, there is zero background desktop process.",
      },
      {
        question: "Is it easy to uninstall cleanly without leaving background tasks or clutter?",
        answer:
          "Yes. Both the lightweight Windows installer (.exe) and portable zip (.zip) disable auto-start by default — uninstall via Windows Settings or delete the portable folder anytime. All local config and aggregated stats live in %USERPROFILE%\\.keytrace\\; remove that folder to erase all local data.",
      },
      {
        question: "Can I use KeyTrace on macOS or Linux?",
        answer:
          "Yes. Both app.keytrace.me and the Docker self-hosted edition run natively on macOS, Linux, and Windows with full support for Pinyin, decoupled Shuangpin, English, Numbers, and 13 coding languages. Only the optional background desktop collector is Windows-specific right now.",
      },
      {
        question: "I only type Full Pinyin or code in English — is this only for Shuangpin users?",
        answer:
          "Not at all. Shuangpin initial/final decoupling is just one dedicated example. Full Pinyin (with fuzzy-pinyin contrast drills), adaptive English vocabulary, 13 coding languages (selected common symbols connect to daily feedback), and web-adapted Numbers are built in as first-class modes.",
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
    tagline: "Let everyday typing shape your next drill · Cross-platform adaptive trainer & optional Windows attribution.",
    copyright: "KeyTrace · Open Source (MIT & AGPL-3.0)",
    whitepaper: "Algorithm Whitepaper",
    feedback: "Feedback",
    releases: "Releases",
    star: "Star on GitHub",
  },
};
