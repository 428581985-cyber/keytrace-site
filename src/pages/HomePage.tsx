import { useEffect } from "react";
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

  useEffect(() => {
    trackSiteEvent("site_visit");
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main className="flex-1">
        <HeroSection theme={theme} />
        <AttributionSection />
        <PracticeAdvantageSection />
        <ShowcaseSection theme={theme} />
        <PrivacySection />
        <DownloadSection />
        <FaqSection />
      </main>
      <Footer />
      <LiveKeyHud />
    </div>
  );
}
