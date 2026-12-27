import { useEffect, useState } from "react";
import { FeedbackModal } from "../components/FeedbackModal";
import { Footer } from "../components/Footer";
import { LiveKeyHud } from "../components/LiveKeyHud";
import { Navbar } from "../components/Navbar";
import { useTheme } from "../hooks/useTheme";
import { AttributionSection } from "../sections/AttributionSection";
import { DownloadSection } from "../sections/DownloadSection";
import { FaqSection } from "../sections/FaqSection";
import { HeroSection } from "../sections/HeroSection";
import { PracticeAdvantageSection } from "../sections/PracticeAdvantageSection";
import { PrivacySection } from "../sections/PrivacySection";
import { ShowcaseSection } from "../sections/ShowcaseSection";
import { trackSiteEvent } from "../utils/telemetry";

export function HomePage() {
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
