import { useI18n } from "../i18n";

export function PrivacySection() {
  const { copy } = useI18n();
  const p = copy.privacy;

  return (
    <section
      id="privacy"
      className="border-b py-12 sm:py-24"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="text-2xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.16]">
            {p.title}
          </h2>
          <p className="mt-3 sm:mt-4 text-base sm:text-xl leading-relaxed text-[var(--text-secondary)]">
            {p.subtitle}
          </p>
        </div>

        {/* Sharp architectural 2x2 grid — zero rounded boxes, zero CLI/jargon */}
        <div
          className="mt-7 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 border-y divide-y"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          {p.items.map((item, idx) => (
            <div
              key={item.title}
              className={`p-5 sm:p-10 ${idx % 2 === 1 ? "sm:border-l" : ""}`}
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <h3 className="text-xl sm:text-3xl font-bold leading-snug text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="mt-2.5 sm:mt-3.5 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-5 sm:mt-6 text-sm sm:text-base text-[var(--text-secondary)] max-w-4xl leading-relaxed">
          {p.avNote}{" "}
          <a
            href="#faq"
            className="underline underline-offset-4 text-[var(--accent-emerald)] hover:opacity-85"
          >
            {p.avFaqLink}
          </a>
        </p>
      </div>
    </section>
  );
}
