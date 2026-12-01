import { useI18n } from "../i18n";

export function PrivacySection() {
  const { copy } = useI18n();
  const p = copy.privacy;

  return (
    <section
      id="privacy"
      className="border-b py-20 sm:py-28"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.14]">
          {p.title}
        </h2>

        {/* Sharp architectural 2x2 grid — zero rounded boxes, zero CLI/jargon */}
        <div
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 border-y divide-y"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          {p.items.map((item, idx) => (
            <div
              key={item.title}
              className={`p-7 sm:p-10 ${idx % 2 === 1 ? "sm:border-l" : ""}`}
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <h3 className="text-2xl sm:text-3xl font-bold leading-snug text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="mt-3.5 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-6 text-base text-[var(--text-secondary)] max-w-4xl leading-relaxed">
          {p.avNote}
        </p>
      </div>
    </section>
  );
}
