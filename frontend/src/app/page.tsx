import Link from "next/link";

import { SectionCard } from "@/components/ui/section-card";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <header className="py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 sm:px-12 lg:px-16">
          <div className="glass rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-elevated)] p-10 shadow-[0_28px_60px_-40px_rgba(27,27,24,0.4)]">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex-1 space-y-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-muted)] px-4 py-2 text-sm font-medium text-[var(--ink-muted)]">
                  Built for mindful business growth
                </span>
                <h1 className="text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
                  Design, sell, and run your studio with one intuitive engine.
                </h1>
                <p className="max-w-2xl text-lg leading-relaxed text-[var(--ink-muted)]">
                  Launch a fully branded yoga or pilates studio in minutes. Drag-and-drop layouts, AI-assisted editing, bookings, payments, video, and community—all powered by secure Supabase infrastructure.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-base font-semibold text-white shadow-[0_10px_30px_-12px_rgba(229,110,29,0.75)] transition hover:bg-[var(--accent-dark)]"
                    href="/studio-builder"
                  >
                    Start Building
                  </Link>
                  <Link
                    className="inline-flex items-center justify-center rounded-full border border-transparent bg-[var(--surface-muted)] px-6 py-3 text-base font-semibold text-[var(--ink)] transition hover:border-[var(--ink)]/10 hover:bg-[var(--surface-elevated)]"
                    href="/dashboard"
                  >
                    Explore Dashboard
                  </Link>
                </div>
              </div>
              <div className="relative flex w-full max-w-md flex-col gap-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-lg md:w-96">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
                    Studio Snapshot
                  </span>
                  <span className="text-xs font-medium text-[var(--accent-dark)]">
                    Real-time
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <SectionCard label="Active Members" value="318" trend="▲ 12%" trendTone="positive" />
                  <SectionCard label="Monthly Revenue" value="$9.4k" trend="▲ 8%" trendTone="positive" />
                  <SectionCard label="Upcoming Classes" value="22" trend="● Stable" />
                  <SectionCard label="Material Downloads" value="1.2k" trend="▲ 4%" trendTone="positive" />
                </div>
                <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />
                <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                  Empower your students with beautiful on-demand libraries, live schedules, and community spaces. This dashboard is ready to connect to Supabase in seconds.
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-6 pb-24 sm:px-12 lg:px-16">
        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="glass flex flex-col gap-6 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-elevated)] p-8 shadow-[0_8px_40px_-32px_rgba(27,27,24,0.45)]">
            <h2 className="text-2xl font-semibold text-[var(--ink)]">
              Visual builder meets AI commands
            </h2>
            <p className="text-base leading-relaxed text-[var(--ink-muted)]">
              Drag, drop, and layer blocks for your unique flow. Prefer to stay in the flow? Type plain-language commands—our OpenAI-powered assistant updates your studio instantly with full undo history.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <FeaturePoint
                title="Live block editor"
                description="Craft sections for bio, schedule, video, pricing, testimonials, community, and more."
              />
              <FeaturePoint
                title="Prompt-powered"
                description='"Make the hero background gradient" or "Add a Pilates pricing section" — done.'
              />
              <FeaturePoint
                title="Reusable templates"
                description="Save layouts, duplicate studios, and roll out seasonal releases in a click."
              />
              <FeaturePoint
                title="Supabase-backed"
                description="Every configuration versioned, secure, and ready to publish across devices."
              />
            </div>
          </div>
          <div className="space-y-6">
            <SectionCard
              label="Integrated payments"
              value="Stripe + PayPal"
              description="Accept one-off, recurring, and first-class-free bookings with refunds and status sync built-in."
            />
            <SectionCard
              label="Video + Materials"
              value="Daily.co + Supabase Storage"
              description="Run HD livestreams, manage on-demand libraries, and gate PDFs, audio, and sequences."
            />
            <SectionCard
              label="Community & Growth"
              value="Chat, referrals, analytics"
              description="Host conversations, reward streaks, and monitor engagement all in one dashboard."
            />
          </div>
        </section>

        <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-elevated)] p-10 shadow-[0_12px_48px_-36px_rgba(27,27,24,0.4)]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-4">
              <h3 className="text-2xl font-semibold text-[var(--ink)]">
                Ready for launch, scalable for growth
              </h3>
              <p className="max-w-2xl text-base leading-relaxed text-[var(--ink-muted)]">
                We combine best-in-class open source tools with battle-tested SaaS integrations. Supabase powers auth, storage, and data; Daily handles live video; Stripe and PayPal capture revenue across currencies.
              </p>
            </div>
            <div className="inline-flex shrink-0 flex-col items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] px-6 py-5">
              <span className="text-sm font-semibold text-[var(--ink-muted)]">
                Instructor launch checklist
              </span>
              <ul className="space-y-2 text-sm text-[var(--ink)]">
                <ChecklistItem label="Guided onboarding with profile, branding, and catalog setup" />
                <ChecklistItem label="Drag-and-drop studio builder with template library" />
                <ChecklistItem label="AI prompt box for quick edits and automations" />
                <ChecklistItem label="Bookings, payments, and notifications ready to wire" />
              </ul>
            </div>
        </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface-muted)] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-[var(--ink-muted)] sm:flex-row sm:px-12 lg:px-16">
          <span>© {new Date().getFullYear()} Instructor Studio Engine</span>
          <div className="flex items-center gap-6">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/support">Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeaturePoint({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_1px_0_rgba(27,27,24,0.04)]">
      <h3 className="text-base font-semibold text-[var(--ink)]">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
        {description}
      </p>
    </div>
  );
}

function ChecklistItem({ label }: { label: string }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-1 inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--accent)]" />
      <span>{label}</span>
    </li>
  );
}
