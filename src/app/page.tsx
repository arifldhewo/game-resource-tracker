import type { Metadata } from "next";
import Link from "next/link";
import { ARCHETYPES, PRODUCTS, TIERS } from "@/lib/data";
import { computeState } from "@/lib/engine/forecast";
import { fmt, fmt1 } from "@/lib/engine/format";
import { cn } from "@/lib/utils/cn";
import type { ForecastState, Status } from "@/types/forecast";

export const metadata: Metadata = {
  title: "Landing",
  description:
    "Arknights gacha forecast: project per spending tier whether you reach your target potential before the banner deadline. No backend.",
};

const STATUS_STYLE: Record<Status, string> = {
  GUARANTEED: "border-success bg-success text-card",
  FEASIBLE: "border-success/25 bg-success/10 text-success",
  LIKELY: "border-amber/30 bg-amber/10 text-amber",
  DEFICIT: "border-danger/25 bg-danger/10 text-danger",
};

const LIVE = [
  {
    title: "Tier matrix",
    body: "Six spending tiers (F2P → LEVIATHAN) with FEASIBLE / GUARANTEED / LIKELY / DEFICIT badges, benchmarked against your target.",
  },
  {
    title: "Pity engine",
    body: "Exact DP over the 6★ pity curve, spark and guarantee rules, yellow/green cert shops, best-value OP basket.",
  },
] as const;

const ROADMAP = [
  {
    title: "Banner-aware input",
    body: "Derive availability, rate-up share and spark threshold from real limited-event banners instead of manual entry.",
    tag: "NEXT",
    tone: "border-success text-success",
  },
  {
    title: "Character upgrade",
    body: "Aggregate full upgrade cost (level, mastery) and feed it into the forecast so one number covers the whole operator.",
    tag: "PLANNED",
    tone: "border-line text-muted",
  },
] as const;

function isoDaysAhead(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function defaultEnabled(id: string) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return false;
  return product.category === "starter" ? false : product.defaultEnabled;
}

const PREVIEW_STATE: ForecastState = {
  arch: "LIMITED",
  endDate: isoDaysAhead(90),
  mode: "pulls",
  targetPulls: 300,
  pot: 1,
  curPot: 0,
  avail: "FEATURED",
  prob: 0.35,
  confidence: 0.9,
  orundum: 12500,
  op: 45,
  hh1: 10,
  hh10: 1,
  certs: 180,
  shop: 2,
  pity: 0,
  opPct: 100,
  selected: "WHALE",
  step: 4,
  levi: { op130: 1, op66: 0, op40: 0, op20: 0 },
};

export default function LandingPage() {
  const preview = computeState({
    state: PREVIEW_STATE,
    products: PRODUCTS,
    archetypes: ARCHETYPES,
    tiers: TIERS,
    isEnabled: defaultEnabled,
  });

  return (
    <main
      id="main"
      className="mx-auto max-w-230 px-3.5 pt-10 pb-12 min-[760px]:px-5.5 min-[760px]:pt-14 min-[760px]:pb-16"
    >
      <div className="mb-2.5 font-mono text-xs tracking-eyebrow text-muted-2">
        PRTS FORECAST · LANDING
      </div>
      <h1 className="my-5 text-4xl font-bold leading-[1.55] tracking-normal normal-case">
        Know your <em className="text-accent">pulls</em> before the banner ends.
      </h1>
      <p className="my-3.75 text-md leading-body text-muted">
        A 4-step calculator for Arknights gacha: project per spending tier
        whether you can reach your target potential and confidence before the
        deadline. Bilingual, state persisted locally, no backend.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Link
          href="/forecast"
          className="inline-flex min-h-11 items-center gap-2 rounded-prts border border-accent bg-accent px-4.5 py-2.75 font-display text-base font-semibold tracking-label text-bg transition hover:brightness-110"
        >
          OPEN FORECAST →
        </Link>
        <Link
          href="/roadmap"
          className="inline-flex min-h-11 items-center gap-2 rounded-prts border border-line px-4.5 py-2.75 font-display text-base font-semibold tracking-label text-fg transition hover:border-accent hover:text-accent"
        >
          VIEW ROADMAP
        </Link>
      </div>

      <section className="mt-16">
        <div className="flex flex-col gap-3 min-[760px]:flex-row min-[760px]:items-end min-[760px]:justify-between">
          <div>
            <div className="font-mono text-xs tracking-eyebrow text-accent">
              SAMPLE RUN · 90 DAYS · 300 PULLS
            </div>
            <h2 className="m-0 mt-1.5 font-display text-3xl font-bold uppercase tracking-kicker">
              Tier matrix preview
            </h2>
          </div>
          <Link
            href="/forecast"
            className="inline-flex min-h-11 items-center font-mono text-sm tracking-label text-accent hover:underline"
          >
            OPEN FULL FORECAST →
          </Link>
        </div>

        <div className="mt-5 overflow-hidden rounded-prts border border-line bg-card">
          <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_90px_110px] gap-3 border-b border-line px-4 py-2.5 font-mono text-2xs tracking-meta text-muted-2 min-[760px]:grid">
            <span>TIER</span>
            <span>MONTHLY</span>
            <span>PULLS</span>
            <span>STATUS</span>
          </div>
          {preview.tiers.map((row) => (
            <div
              key={row.tier.key}
              data-tier={row.tier.key}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 border-b border-line-soft px-4 py-3 last:border-b-0 min-[760px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_90px_110px] min-[760px]:items-center min-[760px]:gap-3"
            >
              <span className="col-span-2 flex min-w-0 items-center gap-2 min-[760px]:col-span-1">
                <span
                  className="size-1.5 shrink-0 rounded-full"
                  style={{ background: row.tier.color }}
                />
                <span className="min-w-0">
                  <b className="block font-display text-lg font-semibold tracking-wider">
                    {row.tier.key}
                  </b>
                  <span className="block truncate font-mono text-2xs tracking-meta text-muted-2">
                    {row.tier.rule}
                  </span>
                </span>
              </span>
              <span className="font-mono text-sm text-muted">
                ${row.monthlySpend.toFixed(2)}/mo ·{" "}
                {fmt1(row.monthlyPulls)} pulls/mo
              </span>
              <span className="text-right font-mono text-sm text-fg min-[760px]:text-left">
                {fmt(row.total)}
              </span>
              <span
                className={cn(
                  "col-span-2 inline-flex w-fit items-center gap-1.5 justify-self-start rounded-xs border px-1.5 py-0.5 font-mono text-2xs tracking-meta whitespace-nowrap min-[760px]:col-span-1",
                  STATUS_STYLE[row.status],
                )}
              >
                <span
                  className={cn(
                    "size-1 rounded-full",
                    row.status === "GUARANTEED" ? "bg-card" : "bg-current",
                  )}
                />
                {row.status}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-2.5 font-mono text-2xs tracking-meta text-muted-2">
          SAMPLE · {preview.cal.days} days · LIMITED · 300 pulls · default
          inventory and packs. Open the forecast to change every input.
        </p>
      </section>

      <section className="mt-14">
        <div className="flex flex-col gap-3 min-[760px]:flex-row min-[760px]:items-end min-[760px]:justify-between">
          <div>
            <div className="font-mono text-xs tracking-eyebrow text-muted-2">
              SHIPPING ORDER
            </div>
            <h2 className="m-0 mt-1.5 font-display text-3xl font-bold uppercase tracking-kicker">
              What ships next
            </h2>
          </div>
          <Link
            href="/roadmap"
            className="inline-flex min-h-11 items-center font-mono text-sm tracking-label text-muted hover:text-fg"
          >
            VIEW ROADMAP →
          </Link>
        </div>

        <div className="mt-5 grid gap-6 min-[760px]:grid-cols-2">
          <section className="border-t border-line pt-4">
            <div className="font-mono text-xs tracking-kicker text-success">
              LIVE NOW
            </div>
            <ul className="mt-3 space-y-3">
              {LIVE.map((item) => (
                <li key={item.title}>
                  <h3 className="m-0 mb-1 font-display text-lg font-bold uppercase tracking-wider">
                    {item.title}
                  </h3>
                  <p className="m-0 text-base leading-body text-muted">
                    {item.body}
                  </p>
                </li>
              ))}
            </ul>
          </section>
          <section className="border-t border-line pt-4">
            <div className="font-mono text-xs tracking-kicker text-muted-2">
              ON THE ROADMAP
            </div>
            <ol className="mt-3 space-y-3">
              {ROADMAP.map((item) => (
                <li
                  key={item.title}
                  className="flex items-start justify-between gap-3"
                >
                  <div>
                    <h3 className="m-0 mb-1 font-display text-lg font-bold uppercase tracking-wider">
                      {item.title}
                    </h3>
                    <p className="m-0 text-base leading-body text-muted">
                      {item.body}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "mt-0.5 shrink-0 rounded-xs border px-1.5 py-0.5 font-mono text-2xs tracking-label",
                      item.tone,
                    )}
                  >
                    {item.tag}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </section>
    </main>
  );
}
