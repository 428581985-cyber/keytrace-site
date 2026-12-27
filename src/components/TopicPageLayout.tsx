import { ArrowDownToLine, ChevronRight, ExternalLink, Moon, Play, Star, Sun } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTheme } from "../hooks/useTheme";
import { FeedbackModal } from "./FeedbackModal";
import { Footer } from "./Footer";

export type TopicId = "weak-keys" | "chinese-typing" | "shuangpin";

export interface TopicPageLayoutProps {
  activeTopic: TopicId;
  breadcrumbLabel: string;
  parentBreadcrumb?: { label: string; href: string };
  children: ReactNode;
}

const APP_URL = "https://app.keytrace.me/";
const REPO_URL = "https://github.com/428581985-cyber/keytrace-web";
const DOWNLOAD_URL = "https://github.com/428581985-cyber/keytrace/releases/latest";

const TOPIC_LINKS: Array<{ id: TopicId; href: string; label: string }> = [
  { id: "weak-keys", href: "/weak-keys/", label: "日常错键分析" },
  { id: "chinese-typing", href: "/chinese-typing/", label: "中文打字练习" },
  { id: "shuangpin", href: "/shuangpin/", label: "双拼键位与练习" },
];

/**
 * Shared chrome for the standalone SEO topic pages (`/weak-keys/`, `/chinese-typing/`,
 * `/shuangpin/`). Mirrors the landing Navbar geometry (h-16, glass blur, 1280px gutter)
 * so navigating between the homepage and a topic page never shifts the layout.
 *
 * SSR-safe: `useTheme()` only touches `document` inside effects/callbacks, and the
 * feedback modal renders `null` while closed — so `renderToString` is deterministic.
 */
export function TopicPageLayout({
  activeTopic,
  breadcrumbLabel,
  parentBreadcrumb,
  children,
}: TopicPageLayoutProps) {
  const { theme, toggleTheme } = useTheme();
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const themeLabel = theme === "dark" ? "切换浅色主题" : "切换深色主题";

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: "var(--bg-glass)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6">
          <a href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
            <img
              src="/keytrace.svg"
              alt="KeyTrace"
              className="h-6 w-6 sm:h-7 sm:w-7 rounded-[2px] transition-transform duration-150 group-hover:scale-105"
            />
            <span className="font-semibold tracking-tight text-sm sm:text-base text-[var(--text-primary)]">
              KeyTrace
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-1" aria-label="主题导航">
            <a
              href="/"
              className="whitespace-nowrap rounded-[2px] px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              首页
            </a>
            {TOPIC_LINKS.map((link) => {
              const isActive = link.id === activeTopic;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className="whitespace-nowrap rounded-[2px] border px-3.5 py-2 text-sm font-medium transition-colors"
                  style={
                    isActive
                      ? {
                          backgroundColor: "var(--accent-emerald-soft)",
                          borderColor: "var(--accent-emerald-border)",
                          color: "var(--accent-emerald)",
                        }
                      : {
                          borderColor: "transparent",
                          color: "var(--text-secondary)",
                        }
                  }
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="keycap-btn inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-[2px] border text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
              title={themeLabel}
              aria-label={themeLabel}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="keycap-btn group inline-flex h-8 w-8 sm:w-auto sm:h-9 items-center justify-center gap-1.5 rounded-[2px] border sm:px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
              title="在 GitHub 上给 KeyTrace 点个 Star"
              aria-label="在 GitHub 上给 KeyTrace 点个 Star"
            >
              <Star className="h-3.5 w-3.5 shrink-0 text-amber-400/80 transition-colors group-hover:fill-amber-400 group-hover:text-amber-400" />
              <span className="hidden sm:inline">Star</span>
            </a>

            <a
              href={APP_URL}
              target="_blank"
              rel="noopener"
              className="cta-primary inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-[2px] px-3 sm:px-4 text-xs sm:text-sm font-semibold whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5 shrink-0" />
              <span>开始练习</span>
            </a>
          </div>
        </div>
      </header>

      <nav
        aria-label="面包屑导航"
        className="border-b"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <ol className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-1.5 gap-y-1 px-4 sm:px-6 py-3 text-sm">
          <li className="flex items-center gap-1.5">
            <a
              href="/"
              className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              首页
            </a>
          </li>
          {parentBreadcrumb && (
            <li className="flex items-center gap-1.5">
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <a
                href={parentBreadcrumb.href}
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                {parentBreadcrumb.label}
              </a>
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <ChevronRight
              className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <span className="font-medium text-[var(--text-primary)]" aria-current="page">
              {breadcrumbLabel}
            </span>
          </li>
        </ol>
      </nav>

      <main className="flex-1">{children}</main>

      <section
        aria-label="其他主题"
        className="border-t"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 sm:py-12">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            继续了解
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {TOPIC_LINKS.map((link) => {
              const isActive = link.id === activeTopic;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className="keycap-btn flex items-center justify-between gap-3 rounded-[2px] border px-4 py-3.5 text-sm font-medium transition-colors"
                  style={
                    isActive
                      ? {
                          backgroundColor: "var(--accent-emerald-soft)",
                          borderColor: "var(--accent-emerald-border)",
                          color: "var(--accent-emerald)",
                        }
                      : {
                          backgroundColor: "var(--bg-base)",
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-primary)",
                        }
                  }
                >
                  <span className="min-w-0">{link.label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <a
              href={APP_URL}
              target="_blank"
              rel="noopener"
              className="keycap-btn inline-flex items-center justify-center gap-2 rounded-[2px] border px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
              }}
            >
              <span>打开在线练习</span>
              <ExternalLink className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
            </a>
            <a
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              <ArrowDownToLine className="h-4 w-4 text-[var(--accent-emerald)]" aria-hidden="true" />
              <span>下载 Windows 桌面端</span>
            </a>
          </div>
        </div>
      </section>

      <Footer onOpenFeedback={() => setFeedbackOpen(true)} />
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </div>
  );
}
