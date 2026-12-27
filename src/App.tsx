import { useEffect, useState } from "react";
import { FeedbackModal } from "./components/FeedbackModal";
import { Footer } from "./components/Footer";
import { LiveKeyHud } from "./components/LiveKeyHud";
import { Navbar } from "./components/Navbar";
import { useTheme } from "./hooks/useTheme";
import { I18nProvider, type Locale } from "./i18n";
import { ChineseTypingPage } from "./pages/ChineseTypingPage";
import { ShuangpinPage } from "./pages/ShuangpinPage";
import { WeakKeysPage } from "./pages/WeakKeysPage";
import { AttributionSection } from "./sections/AttributionSection";
import { DownloadSection } from "./sections/DownloadSection";
import { FaqSection } from "./sections/FaqSection";
import { HeroSection } from "./sections/HeroSection";
import { PracticeAdvantageSection } from "./sections/PracticeAdvantageSection";
import { PrivacySection } from "./sections/PrivacySection";
import { ShowcaseSection } from "./sections/ShowcaseSection";
import { trackSiteEvent } from "./utils/telemetry";

function PageShell() {
  const { theme, toggleTheme } = useTheme();
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    trackSiteEvent("site_visit");
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenFeedback={() => setFeedbackOpen(true)}
      />
      <main className="flex-1">
        <HeroSection theme={theme} />
        <AttributionSection />
        <PracticeAdvantageSection />
        <ShowcaseSection theme={theme} />
        <PrivacySection />
        <DownloadSection />
        <FaqSection />
      </main>
      <Footer onOpenFeedback={() => setFeedbackOpen(true)} />
      <LiveKeyHud />
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </div>
  );
}

function normalizePath(rawPath?: string): string {
  const path =
    rawPath ?? (typeof window !== "undefined" ? window.location.pathname : "/");
  const trimmed = path.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed.toLowerCase();
}

export default function App({
  initialLocale,
  initialPath,
}: {
  initialLocale?: Locale;
  initialPath?: string;
} = {}) {
  const path = normalizePath(initialPath);

  if (path === "/weak-keys") {
    return (
      <I18nProvider initialLocale="zh">
        <WeakKeysPage />
      </I18nProvider>
    );
  }
  if (path === "/chinese-typing") {
    return (
      <I18nProvider initialLocale="zh">
        <ChineseTypingPage />
      </I18nProvider>
    );
  }
  if (path === "/shuangpin") {
    return (
      <I18nProvider initialLocale="zh">
        <ShuangpinPage />
      </I18nProvider>
    );
  }
  if (path === "/shuangpin/xiaohe") {
    return (
      <I18nProvider initialLocale="zh">
        <ShuangpinPage initialScheme="xiaohe" />
      </I18nProvider>
    );
  }
  if (path === "/shuangpin/ziranma") {
    return (
      <I18nProvider initialLocale="zh">
        <ShuangpinPage initialScheme="ziranma" />
      </I18nProvider>
    );
  }
  if (path === "/shuangpin/shoudao") {
    return (
      <I18nProvider initialLocale="zh">
        <ShuangpinPage initialScheme="shoudao" />
      </I18nProvider>
    );
  }

  return (
    <I18nProvider initialLocale={initialLocale}>
      <PageShell />
    </I18nProvider>
  );
}
