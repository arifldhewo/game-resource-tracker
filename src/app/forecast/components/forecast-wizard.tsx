"use client";

import { Fragment, useEffect, useId, useMemo, useState } from "react";
import { ARCHETYPES, ARCHETYPE_KEYS, PRODUCTS, TIERS } from "@/lib/data";
import { computeState } from "@/lib/engine/forecast";
import { dmyToISO, fmt, fmt1, isoToDMY, pct, signed, signedUsd } from "@/lib/engine/format";
import { productPulls } from "@/lib/engine/basket";
import { groupOpPacks, leviExtras, mergeBreakdownLines } from "@/lib/engine/breakdown";
import { useForecast } from "@/lib/store/forecast-store";
import { useSettings } from "@/lib/store/settings-store";
import { useT } from "@/lib/i18n/use-t";
import { NumberField } from "@/components/ui/number-field";
import { InfoButton, InfoProvider } from "./info";
import { Field, Label, Segmented, Select } from "./form-fields";
import { MiniCard, PaneHead } from "./section";
import { MetaChip, Meter, StatTile } from "./display";
import { StatusBadge } from "./status-badge";
import { cn } from "@/lib/utils/cn";
import type { ForecastState, ForecastView, TierResult } from "@/types/forecast";

const STEP_NAMES = [
  { key: "step.target", fallback: "TARGET" },
  { key: "step.resources", fallback: "RESOURCES" },
  { key: "step.matrix", fallback: "MATRIX" },
  { key: "step.outlook", fallback: "OUTLOOK" },
] as const;

export function ForecastWizard() {
  const { t } = useT();
  const store = useForecast();
  const products = useSettings((s) => s.products);
  const [endText, setEndText] = useState("");
  const [dateHint, setDateHint] = useState("");

  useEffect(() => {
    if (store.endDate) setEndText(isoToDMY(store.endDate));
  }, [store.endDate]);

  const isEnabled = useMemo(() => {
    return (id: string) => {
      if (typeof products[id] === "boolean") return products[id];
      return PRODUCTS.find((p) => p.id === id)?.defaultEnabled ?? false;
    };
  }, [products]);

  const step = Math.max(1, Math.min(4, store.step || 1));

  const view = useMemo<ForecastView | null>(() => {
    if (!store.hydrated || !store.endDate || step < 3) return null;
    try {
      return computeState({
        state: store,
        products: PRODUCTS,
        archetypes: ARCHETYPES,
        tiers: TIERS,
        isEnabled,
      });
    } catch {
      return null;
    }
  }, [store, isEnabled, step]);

  if (!store.hydrated || (step >= 3 && !view)) {
    return (
      <main id="main" className="mx-auto max-w-295 px-3.5 py-10">
        <div className="h-40 animate-pulse rounded-prts border border-line bg-card" />
      </main>
    );
  }

  return (
    <InfoProvider>
      <main
        id="main"
        className={cn(
          "mx-auto px-3.5 pb-4 pt-4 min-[760px]:px-5.5",
          step <= 2 ? "max-w-230" : "max-w-295",
        )}
      >
        <h1 className="sr-only">PRTS Forecast</h1>

        <nav
          aria-label="Forecast steps"
          className="mb-4 grid grid-cols-2 gap-1 min-[360px]:grid-cols-4"
        >
          {STEP_NAMES.map(({ key, fallback }, i) => {
            const n = i + 1;
            const name = t(key, fallback);
            const active = n === step;
            const done = n < step;
            return (
              <button
                key={key}
                type="button"
                onClick={() => store.update({ step: n })}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "min-w-0 border px-1.5 py-2 text-left transition-colors min-[420px]:px-2",
                  active
                    ? "border-accent/60 bg-accent/5"
                    : "border-line bg-card hover:border-line-strong",
                )}
              >
                <span className="flex items-start justify-between gap-1">
                  <span
                    className={cn(
                      "font-mono text-2xs tracking-label",
                      active ? "text-accent" : done ? "text-success" : "text-muted-2",
                    )}
                  >
                    0{n}
                  </span>
                  {done && (
                    <span
                      aria-hidden="true"
                      className="font-mono text-2xs leading-none text-success"
                    >
                      ✓
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "font-display text-sm font-semibold tracking-normal min-[420px]:tracking-widest",
                    active ? "text-fg" : "text-muted",
                  )}
                >
                  {name}
                </span>
                {done && (
                  <span className="sr-only"> {t("step.completed", "completed")}</span>
                )}
              </button>
            );
          })}
        </nav>

        {step === 1 && (
          <StepTarget
            state={store}
            endText={endText}
            dateHint={dateHint}
            setEndText={setEndText}
            setDateHint={setDateHint}
          />
        )}
        {step === 2 && <StepResources state={store} />}
        {step === 3 && view && <StepMatrix state={store} view={view} />}
        {step === 4 && view && <StepOutlook state={store} view={view} />}

        <div className="sticky bottom-3 z-20 mt-6 flex items-center justify-between gap-2 rounded-prts border border-line bg-card/95 px-2.5 py-2.5 shadow-toolbar backdrop-blur min-[760px]:gap-3 min-[760px]:px-3">
          <button
            type="button"
            onClick={() => store.update({ step: step - 1 })}
            className={cn(
              "min-h-8 rounded-prts border border-line px-2.5 py-1.5 font-display text-sm tracking-widest text-fg transition hover:border-line-strong max-[760px]:min-h-11 min-[760px]:px-3",
              step === 1 && "invisible",
            )}
          >
            ← BACK
          </button>
          <span className="whitespace-nowrap font-mono text-2xs tracking-label text-muted-2">
            {t("head.step", "STEP")} 0{step} / 04
          </span>
          <button
            type="button"
            onClick={() => store.update({ step: step + 1 })}
            className={cn(
              "min-h-8 rounded-prts border border-accent bg-accent px-2.5 py-1.5 font-display text-sm font-semibold tracking-widest text-bg transition hover:brightness-110 max-[760px]:min-h-11 min-[760px]:px-3.5",
              step === 4 && "hidden",
            )}
          >
            {step === 3 ? "OPEN OUTLOOK" : "CONTINUE"}
          </button>
        </div>
      </main>
    </InfoProvider>
  );
}

/* ---------------- step 1 ---------------- */

function StepTarget({
  state,
  endText,
  dateHint,
  setEndText,
  setDateHint,
}: {
  state: ForecastState & { update: (p: Partial<ForecastState>) => void };
  endText: string;
  dateHint: string;
  setEndText: (v: string) => void;
  setDateHint: (v: string) => void;
}) {
  const { t } = useT();
  const arch = ARCHETYPES[state.arch];

  return (
    <section>
      <PaneHead
        kicker={t("step1.mission", "01 · TARGET MISSION")}
        title={t("step1.title", "What are you saving for?")}
        right={<MetaChip>{arch.name}</MetaChip>}
      />

      <MiniCard title={t("step1.bannerGoal", "Banner & goal")}>
        <div className="flex flex-col gap-3.5">
          <Field>
            <Label
              htmlFor="fArch"
              info="archetype"
              infoLabel={t("info.label.archetype", "Explain banner archetype")}
            >
              {t("step1.arch", "BANNER ARCHETYPE")}
            </Label>
            <Select
              id="fArch"
              value={state.arch}
              onChange={(v) => {
                const next = v as typeof state.arch;
                const nextArch = ARCHETYPES[next];
                state.update({
                  arch: next,
                  ...(nextArch.spark ? { targetPulls: nextArch.spark } : {}),
                });
              }}
            >
              {ARCHETYPE_KEYS.map((key) => (
                <option key={key} value={key}>
                  {key} · {t("arch.desc." + key, ARCHETYPES[key].desc)}
                </option>
              ))}
            </Select>
          </Field>

          <Field>
            <Label htmlFor="fEnd">{t("step1.endDate", "TARGET END DATE")}</Label>
            <div className="flex items-center rounded-prts border border-line bg-inset focus-within:border-accent/60">
              <input
                id="fEnd"
                inputMode="numeric"
                maxLength={10}
                placeholder="DD/MM/YYYY"
                autoComplete="off"
                value={endText}
                aria-invalid={dateHint ? true : undefined}
                aria-describedby={dateHint ? "fEndError" : undefined}
                onChange={(e) => {
                  const text = e.target.value;
                  setEndText(text);
                  const iso = dmyToISO(text);
                  if (iso) {
                    setDateHint("");
                    state.update({ endDate: iso });
                  } else {
                    setDateHint(
                      t(
                        "step1.endDateError",
                        "Use DD/MM/YYYY · example 31/12/2026",
                      ),
                    );
                  }
                }}
                onBlur={() => {
                  if (dateHint && state.endDate) {
                    setEndText(isoToDMY(state.endDate));
                    setDateHint("");
                  }
                }}
                className="w-full bg-transparent px-2.5 py-2 text-field text-fg sm:text-md"
              />
              <span className="pr-2.5 font-mono text-2xs tracking-widest text-muted-2">
                END
              </span>
            </div>
            {dateHint && (
              <div
                id="fEndError"
                role="status"
                aria-live="polite"
                className="text-2xs text-danger"
              >
                {dateHint}
              </div>
            )}
          </Field>

          <Field>
            <Label
              info="mode"
              infoLabel={t("info.label.mode", "Explain target mode")}
            >
              {t("step1.mode", "TARGET MODE")}
            </Label>
            <Segmented
              label={t("step1.mode", "TARGET MODE")}
              columns={2}
              value={state.mode}
              onChange={(mode) => state.update({ mode })}
              options={[
                { value: "pulls", label: t("step1.modePulls", "TARGET PULLS") },
                {
                  value: "potential",
                  label: t("step1.modePotential", "TARGET POTENTIAL"),
                },
              ]}
            />
          </Field>

          {state.mode === "pulls" ? (
            <Field>
              <Label htmlFor="fPulls">
                {t("step1.pulls", "TARGET PULLS")}
                <i className="not-italic text-2xs text-muted-2">
                  {arch.spark
                    ? t("sync.sparkLabel.spark", "SPARK {n}", { n: arch.spark })
                    : t("sync.sparkLabel.manual", "MANUAL")}
                </i>
              </Label>
              <NumberField
                id="fPulls"
                value={state.targetPulls}
                min={1}
                max={2000}
                unit="PULL"
                onChange={(v) => state.update({ targetPulls: v })}
              />
            </Field>
          ) : (
            <div className="flex flex-col gap-3.5">
              <div className="grid grid-cols-1 gap-3 min-[600px]:grid-cols-2">
                <Field>
                  <Label
                    htmlFor="fCurPot"
                    info="current-potential"
                    infoLabel={t(
                      "info.label.currentPotential",
                      "Explain current potential",
                    )}
                  >
                    {t("step1.currentPot", "CURRENT POTENTIAL")}
                  </Label>
                  <Select
                    id="fCurPot"
                    value={String(state.curPot)}
                    onChange={(v) => state.update({ curPot: +v })}
                  >
                    {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {t(
                          "step1.pot" + n,
                          n === 0
                            ? "POTENTIAL 0 · NOT OWNED"
                            : "POTENTIAL " + n,
                        )}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field>
                  <Label
                    htmlFor="fPot"
                    info="potential"
                    infoLabel={t("info.label.potential", "Explain target potential")}
                  >
                    {t("step1.potential", "TARGET POTENTIAL")}
                  </Label>
                  <Select
                    id="fPot"
                    value={String(state.pot)}
                    onChange={(v) => state.update({ pot: +v })}
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {t("step1.pot" + n, "POTENTIAL " + n)}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field>
                <Label
                  htmlFor="fAvail"
                  info="availability"
                  infoLabel={t("info.label.availability", "Explain target availability")}
                >
                  {t("step1.availability", "TARGET AVAILABILITY")}
                </Label>
                <Select
                  id="fAvail"
                  value={state.avail}
                  onChange={(v) =>
                    state.update({ avail: v as ForecastState["avail"] })
                  }
                >
                  <option value="FEATURED">
                    {t("step1.avail.featured", "FEATURED · rate-up slot")}
                  </option>
                  <option value="OFF_BANNER">
                    {t("step1.avail.offbanner", "OFF-BANNER · 6★ pool only")}
                  </option>
                  <option value="ABSENT">
                    {t("step1.avail.absent", "ABSENT · not on banner")}
                  </option>
                </Select>
              </Field>

              <Field>
                <Label
                  htmlFor="fProb"
                  info="target-prob"
                  infoLabel={t("info.label.targetProb", "Explain target probability")}
                >
                  {t("step1.prob", "P(TARGET | 6★)")}
                </Label>
                <NumberField
                  id="fProb"
                  value={
                    state.avail === "ABSENT" ? 0 : Math.round(state.prob * 100)
                  }
                  min={0}
                  max={100}
                  unit="%"
                  disabled={state.avail === "ABSENT"}
                  onChange={(v) => state.update({ prob: v / 100 })}
                />
              </Field>

              <Field>
                <Label
                  info="confidence"
                  infoLabel={t("info.label.confidence", "Explain confidence target")}
                >
                  {t("step1.confidence", "CONFIDENCE TARGET")}
                </Label>
                <Segmented
                  label={t("step1.confidence", "CONFIDENCE TARGET")}
                  columns={4}
                  variant="mono"
                  value={state.confidence}
                  onChange={(confidence) => state.update({ confidence })}
                  options={[0.5, 0.8, 0.9, 0.95].map((conf) => ({
                    value: conf,
                    label: Math.round(conf * 100) + "%",
                  }))}
                />
              </Field>
            </div>
          )}
        </div>
      </MiniCard>
    </section>
  );
}

/* ---------------- step 2 ---------------- */

function StepResources({
  state,
}: {
  state: ForecastState & { update: (p: Partial<ForecastState>) => void };
}) {
  const { t } = useT();
  const arch = ARCHETYPES[state.arch];

  return (
    <section>
      <PaneHead
        kicker={t("step2.mission", "02 · RESOURCES")}
        title={t("step2.title", "What do you already hold?")}
        right={<MetaChip>{t("step2.asOfToday", "AS OF TODAY")}</MetaChip>}
      />

      <div className="flex flex-col gap-3">
        <MiniCard
          title={t("step2.inventory", "Inventory snapshot")}
          right={<InfoButton k="income" label="Income assumptions" />}
        >
          <div className="grid grid-cols-1 gap-3 min-[600px]:grid-cols-2">
            <Field>
              <Label htmlFor="fOrundum">
                {t("step2.orundum", "ORUNDUM")}
              </Label>
              <NumberField
                id="fOrundum"
                value={state.orundum}
                min={0}
                step={100}
                unit="ORU"
                onChange={(v) => state.update({ orundum: v })}
              />
            </Field>
            <Field>
              <Label htmlFor="fOP">
                {t("step2.op", "ORIGINITE PRIME")}
              </Label>
              <NumberField
                id="fOP"
                value={state.op}
                min={0}
                unit="OP"
                onChange={(v) => state.update({ op: v })}
              />
            </Field>
            <Field>
              <Label htmlFor="fHH1">
                {t("step2.hh1", "HH TICKET 1×")}
              </Label>
              <NumberField
                id="fHH1"
                value={state.hh1}
                min={0}
                unit="TIX"
                onChange={(v) => state.update({ hh1: v })}
              />
            </Field>
            <Field>
              <Label htmlFor="fHH10">
                {t("step2.hh10", "HH TICKET 10×")}
              </Label>
              <NumberField
                id="fHH10"
                value={state.hh10}
                min={0}
                unit="TIX"
                onChange={(v) => state.update({ hh10: v })}
              />
            </Field>
            <Field>
              <Label
                htmlFor="fCerts"
                info="certs"
                infoLabel={t("info.label.certs", "Explain yellow certs")}
              >
                {t("step2.certs", "YELLOW CERTS")}
              </Label>
              <NumberField
                id="fCerts"
                value={state.certs}
                min={0}
                unit="CERT"
                onChange={(v) => state.update({ certs: v })}
              />
            </Field>
            <Field>
              <Label
                htmlFor="fShop"
                info="certs"
                infoLabel={t(
                  "info.label.shop",
                  "Explain shop headhunt phase",
                )}
              >
                {t("step2.shop", "SHOP HEADHUNT PHASE")}{" "}
                <i className="not-italic text-2xs text-muted-2">
                  {t("step2.shopSub", "(YELLOW CERTS)")}
                </i>
              </Label>
              <Select
                id="fShop"
                value={String(state.shop)}
                onChange={(v) => state.update({ shop: +v })}
              >
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {t("step2.shopTier" + n, "PHASE " + n)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          {!arch.isolated && (
            <div className="mt-3">
              <Field>
                <Label
                  htmlFor="fPity"
                  info="pity"
                  infoLabel={t("info.label.pity", "Explain current pity")}
                >
                  {t("step2.pity", "CURRENT PITY")}{" "}
                  <i className="not-italic text-2xs text-muted-2">
                    {t("step2.sharedPity", "SHARED PITY")}
                  </i>
                </Label>
                <NumberField
                  id="fPity"
                  value={state.pity}
                  min={0}
                  max={98}
                  unit="PULL"
                  onChange={(v) => state.update({ pity: v })}
                />
              </Field>
            </div>
          )}
          {arch.isolated && (
            <div className="mt-3 font-mono text-2xs tracking-meta text-muted-2">
              ISOLATED PITY · INHERITED COUNTER IGNORED
            </div>
          )}
        </MiniCard>

        <MiniCard
          title={t("step2.opConversion", "OP conversion")}
          right={
            <span className="font-mono text-2xs tracking-meta text-muted-2">
              {state.opPct}% OP
            </span>
          }
        >
          <Field>
            <Label
              htmlFor="fOPPct"
              info="op-pct"
              infoLabel={t("info.label.opPct", "Explain OP conversion")}
            >
              {t("step2.opConversionLabel", "OP CONVERSION")}
            </Label>
            <div className="flex items-center gap-3">
              <input
                id="fOPPct"
                type="range"
                min={0}
                max={100}
                step={5}
                value={state.opPct}
                onChange={(e) =>
                  state.update({ opPct: +e.target.value })
                }
                className="h-11 w-full accent-accent"
              />
              <span className="w-12 shrink-0 text-right font-display text-base">
                {state.opPct}%
              </span>
            </div>
          </Field>
        </MiniCard>
      </div>
    </section>
  );
}

/* ---------------- step 3 ---------------- */

function StepMatrix({
  state,
  view,
}: {
  state: ForecastState & { update: (p: Partial<ForecastState>) => void };
  view: ForecastView;
}) {
  const { t } = useT();
  const clearCount = view.clearTiers.length;

  return (
    <section>
      <PaneHead
        kicker={t("step3.mission", "03 · PRE-FLIGHT MATRIX")}
        title={t("step3.title", "Which tier fits the target?")}
        right={
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-prts border border-line px-2 py-1 font-mono text-2xs tracking-meta text-muted-2">
              {state.mode === "pulls"
                ? "PULLS · " + fmt(state.targetPulls)
                : "POTENTIAL · " + Math.round(state.confidence * 100) + "%"}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xs border px-1.5 py-0.5 font-mono text-2xs tracking-meta",
                clearCount
                  ? "border-success/25 bg-success/10 text-success"
                  : "border-danger/25 bg-danger/10 text-danger",
              )}
            >
              <span className="size-1 rounded-full bg-current" />
              {clearCount} OF 6{" "}
              {state.mode === "pulls" ? "REACH TARGET" : "MEET CONFIDENCE"}
            </span>
            <InfoButton k="badge" label="Detail status tier" />
          </div>
        }
      />

      <div className="mb-2.5 font-mono text-xs tracking-meta text-muted-2">
        {state.mode === "pulls"
          ? "MONTHLY BASKET PROFILES · F2P → LEVIATHAN · TARGET " +
            fmt(state.targetPulls) +
            " PULLS"
          : "MONTHLY BASKET PROFILES · F2P → LEVIATHAN · CONFIDENCE " +
            Math.round(state.confidence * 100) +
            "%"}
      </div>

      <div className="grid grid-cols-1 gap-2.5 min-[600px]:grid-cols-2 min-[980px]:grid-cols-3">
        {view.tiers.map((row) => (
          <TierCard
            key={row.tier.key}
            row={row}
            view={view}
            mode={state.mode}
            selected={state.selected === row.tier.key}
            onSelect={() => state.update({ selected: row.tier.key })}
          />
        ))}
      </div>

      <div className="mt-3 font-mono text-2xs leading-[1.6] tracking-[0.04em] text-muted-2">
        {t(
          "step3.tapHint",
          "Tap a tier to inspect where its pulls come from in Outlook.",
        )}
      </div>
    </section>
  );
}

const TIER_SHORT: Record<string, string> = {
  monthly_card: "CARD",
  hh_pack: "HH PACK",
  op130: "OP130",
  op66: "OP66",
  op40: "OP40",
  op20: "OP20",
  op6: "OP6",
  op1: "OP1",
  starter_pack: "STARTER",
  starter_monthly: "STARTER MO",
  starter_sync: "STARTER SYNC",
  starter_hh: "STARTER HH",
};

function TierCard({
  row,
  view,
  mode,
  selected,
  onSelect,
}: {
  row: TierResult;
  view: ForecastView;
  mode: ForecastState["mode"];
  selected: boolean;
  onSelect: () => void;
}) {
  const scale = Math.max(view.maxTotal, view.benchmark) * 1.06;
  const fill = Math.min(100, (row.total / scale) * 100);
  const tick = Math.min(100, (view.benchmark / scale) * 100);
  const isStart = view.minTier?.tier.key === row.tier.key;
  const basketLabel = row.basket.items.length
    ? row.basket.items
        .map((x) => (TIER_SHORT[x.prod.id] || x.prod.id) + "×" + x.qty)
        .join(" · ")
    : "NATURAL ONLY";

  return (
    <button
      type="button"
      data-tier={row.tier.key}
      data-total={row.total}
      data-status={row.status}
      aria-pressed={selected}
      onClick={onSelect}
      style={{ borderColor: selected ? row.tier.color : undefined }}
      className={cn(
        "flex flex-col gap-2 rounded-prts border bg-card p-3 text-left transition-colors hover:border-line-strong",
        selected ? "bg-accent/3" : "border-line",
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-display text-lg font-semibold tracking-wider">
          {row.tier.key}
          {selected && (
            <span
              aria-hidden="true"
              className="font-mono text-xs text-accent"
            >
              ✓
            </span>
          )}
          {isStart && (
            <span className="rounded-xs bg-accent px-1 py-0.5 font-mono text-2xs tracking-wider text-bg">
              START
            </span>
          )}
        </span>
        <StatusBadge status={row.status} />
      </span>
      <span className="font-mono text-2xs tracking-wider text-muted-2">
        {row.tier.rule}
      </span>
      <span className="font-mono text-xs text-muted">
        <b className="font-medium text-fg">
          ${row.monthlySpend.toFixed(2)}/mo
        </b>{" "}
        · {fmt1(row.monthlyPulls)} pulls/mo
      </span>
      <Meter value={fill} color={row.tier.color} tick={tick} />
      <span className="truncate font-mono text-2xs text-muted-2">
        {basketLabel}
      </span>
      <span className="flex items-end justify-between gap-2 border-t border-line-soft pt-2">
        <span className="font-mono text-lg font-medium leading-none">
          {fmt(row.total)}
          <i className="ml-1 not-italic font-mono text-2xs tracking-meta text-muted-2">
            PULLS · {view.cal.days}D
          </i>
        </span>
        {mode === "potential" ? (
          <span className="text-right font-mono text-lg font-medium leading-none">
            {pct(row.prob)}
            <i className="ml-1 not-italic font-mono text-2xs text-muted-2">
              P(TARGET)
            </i>
          </span>
        ) : (
          <span className="text-right font-mono text-lg font-medium leading-none">
            {row.delta >= 0 ? "+" : "−"}
            {fmt(Math.abs(row.delta))}
            <i className="ml-1 not-italic font-mono text-2xs text-muted-2">
              {row.delta >= 0 ? "surplus" : "short"}
            </i>
          </span>
        )}
      </span>
    </button>
  );
}

/* ---------------- step 4 ---------------- */

function StepOutlook({
  state,
  view,
}: {
  state: ForecastState & { update: (p: Partial<ForecastState>) => void };
  view: ForecastView;
}) {
  const { t } = useT();
  const active = view.activeTier;
  const minTier = view.minTier;

  return (
    <section>
      <PaneHead
        kicker={t("step4.mission", "04 · OUTLOOK")}
        title={t("step4.title", "Projection & advice")}
        right={<MetaChip>{active.tier.key}</MetaChip>}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-prts border border-accent/40 bg-accent/5 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-2xs tracking-label text-accent">
            ACTIVE TIER
          </span>
          <span
            className="font-display text-2xl font-semibold tracking-wider"
            style={{ color: active.tier.color }}
          >
            {active.tier.key}
          </span>
          <StatusBadge status={active.status} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-2">
          <span>
            <b className="text-fg">{fmt(active.total)}</b> pulls
          </span>
          <span>
            <b className="text-fg">
              {active.delta >= 0 ? "+" : "−"}
              {fmt(Math.abs(active.delta))}
            </b>{" "}
            vs benchmark
          </span>
          <span>
            <b className="text-fg">{pct(active.prob)}</b> P(target)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 min-[760px]:grid-cols-3">
        <StatTile
          label="DAYS LEFT"
          dataStat="days"
          value={fmt(view.cal.days)}
          sub={<>{fmt(view.cal.weeks)} weekly resets</>}
        />
        <StatTile
          label={
            <>
              BENCHMARK <InfoButton k="benchmark" label="Detail benchmark" />
            </>
          }
          dataStat="benchmark"
          value={fmt(view.benchmark)}
          sub={state.mode === "pulls" ? "target pulls" : "pulls @ confidence"}
        />
        <StatTile
          className="col-span-2 min-[760px]:col-span-1"
          label="MIN VIABLE TIER"
          dataStat="mintier"
          tone="text-accent"
          value={minTier ? minTier.tier.key : "NONE"}
          sub={
            minTier
              ? state.mode === "pulls"
                ? fmt(minTier.total) + " pulls"
                : pct(minTier.prob) +
                  " at " +
                  Math.round(state.confidence * 100) +
                  "% conf"
              : "no tier clears"
          }
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="font-mono text-2xs tracking-widest text-muted-2">
          {t("step4.inspectTier", "INSPECT TIER")}
        </span>
        {view.tiers.map((row) => (
          <button
            key={row.tier.key}
            type="button"
            aria-pressed={state.selected === row.tier.key}
            onClick={() => state.update({ selected: row.tier.key })}
            style={
              state.selected === row.tier.key
                ? { borderColor: row.tier.color, color: row.tier.color }
                : undefined
            }
            className={cn(
              "inline-flex min-h-8 items-center gap-1.5 rounded-prts border px-2 py-1 font-mono text-xs tracking-wider max-[760px]:min-h-11",
              state.selected === row.tier.key
                ? "bg-card"
                : "border-line text-muted hover:text-fg",
            )}
          >
            <span
              className="size-1.5 rounded-full"
              style={{ background: row.tier.color }}
            />
            {row.tier.key}
            {state.selected === row.tier.key && (
              <span aria-hidden="true" className="text-accent">
                ✓
              </span>
            )}
          </button>
        ))}
      </div>

      <BreakdownPanel state={state} view={view} />

      <PityPanel state={state} view={view} />
    </section>
  );
}

function BreakdownPanel({
  state,
  view,
}: {
  state: ForecastState & { update: (p: Partial<ForecastState>) => void };
  view: ForecastView;
}) {
  const { t } = useT();
  const [opPacksOpen, setOpPacksOpen] = useState(false);
  const opPacksId = useId();
  const tier = view.activeTier;
  const idx = view.tiers.findIndex((x) => x.tier.key === tier.tier.key);
  const prev = idx > 0 ? view.tiers[idx - 1] : null;
  const prevByKey = new Map((prev?.lines ?? []).map((l) => [l.key, l]));

  const merged = mergeBreakdownLines(tier, prev);

  const opPacks = groupOpPacks(tier.basket.items);

  const months = view.cal.days > 0 ? Math.max(1, Math.ceil(view.cal.days / 30)) : 1;
  const extras = leviExtras(state.levi, PRODUCTS, state.opPct);
  const extraSpend = extras.spend;
  const extraPulls = extras.pulls;
  const qty = extras.qty;

  return (
    <section
      className="mt-4 rounded-prts border border-line bg-card"
      style={{ borderColor: undefined }}
    >
      <div className="flex flex-col gap-2 border-b border-line px-4 py-3 min-[600px]:flex-row min-[600px]:items-start min-[600px]:justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="m-0 font-display text-xl uppercase tracking-[0.06em]">
              {t("step4.resourceAccum", "Resource accumulation")}
            </h2>
            <InfoButton k="monthly-total" label="Detail pulls per month vs total" />
          </div>
          <div className="mt-1 font-mono text-xs tracking-wider text-muted-2">
            ${tier.monthlySpend.toFixed(2)}/MO · {fmt1(tier.monthlyPulls)} PULLS/MO ·{" "}
            {state.mode === "pulls"
              ? "BENCHMARK " + fmt(state.targetPulls)
              : "REQ @ " +
                Math.round(state.confidence * 100) +
                "% " +
                (view.reqPulls != null ? fmt(view.reqPulls) : "—")}
          </div>
        </div>
        <span
          className="inline-flex items-center gap-1.5 self-start rounded-prts border px-2 py-1 font-display text-base"
          style={{ borderColor: tier.tier.color, color: tier.tier.color }}
        >
          <span
            className="size-1.5 rounded-full"
            style={{ background: tier.tier.color }}
          />
          {tier.tier.key}
        </span>
      </div>

      <div className="p-4">
        {prev ? (
          <div className="mb-3 grid grid-cols-2 gap-2 rounded-prts border border-line bg-inset px-3 py-2.5 font-mono text-xs text-muted-2 min-[600px]:grid-cols-4">
            <span className="col-span-2 font-mono text-2xs tracking-widest min-[600px]:col-span-1">
              Δ VS {prev.tier.key}
            </span>
            <span>
              <b className="text-fg">{signed(tier.total - prev.total)}</b> total pulls
            </span>
            <span>
              <b className="text-fg">{signed(tier.monthlyPulls - prev.monthlyPulls)}</b>{" "}
              pulls/mo
            </span>
            <span>
              <b className="text-fg">
                {signedUsd(tier.monthlySpend - prev.monthlySpend)}
              </b>
              /mo
            </span>
          </div>
        ) : (
          <div className="mb-3 rounded-prts border border-line bg-inset px-3 py-2.5 font-mono text-xs text-muted-2">
            <span className="mr-2 text-2xs tracking-widest">BASE TIER</span>
            No previous tier to compare.
          </div>
        )}

        <div className="flex flex-col">
          {merged.map((line) => {
            const w = tier.total > 0 ? Math.min(100, (line.value / tier.total) * 100) : 0;
            const prevValue = prevByKey.get(line.key)?.value ?? 0;
            const delta = line.value - prevValue;
            const changed = !!prev && Math.abs(delta) >= 0.05;
            const meta =
              line.meta + (line.removed ? " · removed vs previous tier" : "");
            return (
              <Fragment key={line.key}>
                <div
                  data-bd-row={line.key}
                  className={cn(
                    "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-line-soft py-2 last:border-b-0 min-[600px]:grid-cols-[minmax(0,1fr)_120px_60px]",
                    changed && "bg-accent/3",
                    line.removed && "opacity-50",
                  )}
                >
                  <span className="min-w-0">
                    <b className="block font-mono text-sm font-medium tracking-[0.03em] text-fg">
                      {line.label}
                      {changed && (
                        <i className="ml-1.5 rounded-xs border border-accent/30 bg-accent/10 px-1 py-0.5 font-mono text-2xs not-italic text-accent">
                          {signed(delta)}
                        </i>
                      )}
                    </b>
                    <span className="block truncate font-mono text-xs text-muted-2">
                      {meta}
                    </span>
                  </span>
                  <Meter
                    value={w}
                    color={tier.tier.color}
                    className="hidden min-[600px]:block"
                  />
                  <span className="text-right font-mono text-base text-fg">
                    {fmt1(line.value)}
                  </span>
                </div>
                {line.key === "op" && opPacks.length > 0 && (
                  <div
                    data-op-breakdown
                    className="mb-2 ml-2 flex flex-col gap-1 border-l border-line pl-3"
                  >
                    <button
                      type="button"
                      aria-expanded={opPacksOpen}
                      aria-controls={opPacksId}
                      onClick={() => setOpPacksOpen((open) => !open)}
                      className="inline-flex min-h-6 items-center gap-1.5 self-start font-mono text-2xs tracking-widest text-muted-2 transition hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-[760px]:min-h-11"
                    >
                      <svg
                        width="8"
                        height="8"
                        viewBox="0 0 8 8"
                        fill="none"
                        aria-hidden="true"
                        className={cn(
                          "size-2 shrink-0 transition-transform",
                          opPacksOpen && "rotate-90",
                        )}
                      >
                        <path
                          d="M2.5 1.5 5 4 2.5 6.5"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      OP PACKS · PER MONTH
                    </button>
                    <div
                      id={opPacksId}
                      className={opPacksOpen ? "flex flex-col gap-1" : "hidden"}
                    >
                      {opPacks.map(({ prod, qty }) => (
                        <div
                          key={prod.id}
                          data-op-pack={prod.id}
                          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 font-mono text-xs leading-normal text-muted-2"
                        >
                          <span className="text-fg">
                            {prod.id.replace("op", "OP ")}
                            <b className="ml-1.5 font-medium text-accent">
                              × {qty}/mo
                            </b>
                          </span>
                          <span>
                            ${(prod.price * qty).toFixed(2)}/mo ·{" "}
                            {fmt1(qty * productPulls(prod, state.opPct))} pulls/mo
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>

        {state.selected === "LEVIATHAN" && (
          <div data-levi-panel className="mt-4 border-t border-line pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs tracking-[0.06em]">
              <b className="font-display text-sm tracking-wider text-accent">
                {t("step4.leviathan", "LEVIATHAN · CUSTOM OP PACKS")}
              </b>
              <span className="flex items-center gap-1.5 text-muted-2">
                {extraSpend > 0 ? "+$" + extraSpend.toFixed(2) + "/mo" : "NO ADD-ON"}
                <InfoButton k="leviathan" label="Detail Leviathan packs" />
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-3 min-[600px]:grid-cols-4">
              {(["op130", "op66", "op40", "op20"] as const).map((id) => (
                <Field key={id}>
                  <Label htmlFor={"fLevi" + id}>
                    {id.replace("op", "OP ")}
                  </Label>
                  <NumberField
                    id={"fLevi" + id}
                    value={state.levi[id]}
                    min={0}
                    max={99}
                    unit="PACK"
                    onChange={(v) =>
                      state.update({
                        levi: { ...state.levi, [id]: Math.round(v) },
                      })
                    }
                  />
                </Field>
              ))}
            </div>
            <div className="mt-2.5 font-mono text-xs leading-[1.7] text-muted-2">
              <b className="text-fg">MONTHLY</b> · +${extraSpend.toFixed(2)}/mo · +
              {fmt1(extraPulls)} pulls/mo from {qty} custom pack(s)
              <br />
              <b className="text-fg">LEVIATHAN ROW</b> · $
              {tier.bundle.recurringSpend.toFixed(2)}/mo ·{" "}
              {fmt1(
                (tier.bundle.totalPulls - tier.bundle.oneTimePulls) /
                  tier.bundle.months,
              )}{" "}
              pulls/mo
              <br />
              <b className="text-fg">{months} CYCLE(S)</b> ·{" "}
              {fmt1(tier.bundle.totalPulls)} pulls projected
              {state.levi.op130 > 0 && state.levi.op20 === 0 && (
                <>
                  <br />
                  <span className="text-amber">
                    OP130 is 0.390 pulls/$ · OP20 is 0.400; OP130 saves taps,
                    not money.
                  </span>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function PityPanel({
  state,
  view,
}: {
  state: ForecastState & { update: (p: Partial<ForecastState>) => void };
  view: ForecastView;
}) {
  const { t } = useT();
  const tier = view.activeTier;
  const p = Math.min(tier.pullsInt, view.horizon);
  const any = view.anySixCurve[p] ?? 0;
  const conf = tier.prob;
  const req = view.reqPulls;

  const notes: string[] = [];
  if (!view.arch.isolated && view.startPity > 0) {
    notes.push(
      t(
        "note.inheritedPity",
        "Inherited pity {n} carried into the curve (shared group).",
        { n: view.startPity },
      ),
    );
  }
  if (view.arch.isolated) {
    notes.push(
      t(
        "note.isolatedPity",
        "Isolated pity: inherited counter ignored, curve starts at 0.",
      ),
    );
  }
  if (view.spark) {
    notes.push(
      t(
        "note.spark",
        "Spark: {n} pulls → 1 deterministic copy (Spark shop limit: 1).",
        { n: view.spark.pullsPerRedemption },
      ),
    );
  }
  if (view.arch.guaranteeAt) {
    notes.push(
      t(
        "note.guarantee",
        "Guarantee rule: after pull {n}, the next 6★ is the target.",
        { n: view.arch.guaranteeAt },
      ),
    );
  }
  if (state.avail === "ABSENT") {
    notes.push(
      t(
        "note.absent",
        "Target marked ABSENT: probability and spark redemption are zero.",
      ),
    );
  }
  if (!notes.length) {
    notes.push(
      t(
        "note.none",
        "No hard pity or spark on this archetype; probability only.",
      ),
    );
  }
  if (view.requiredCopies > 0) {
    notes.push(
      t(
        "note.expected",
        "Expected copies @{p} pulls: {e} of {r} required. Supporting info, not the badge source.",
        {
          p: fmt(p),
          e: fmt1(tier.expected),
          r: view.requiredCopies,
        },
      ),
    );
  }

  return (
    <section className="mt-4 rounded-prts border border-line bg-card">
      <div className="flex flex-col gap-2 border-b border-line px-4 py-3 min-[600px]:flex-row min-[600px]:items-start min-[600px]:justify-between">
        <div>
          <h2 className="m-0 font-display text-xl uppercase tracking-[0.06em]">
            {t("step4.pity", "Pity estimation")}
          </h2>
          <div className="mt-1 font-mono text-xs tracking-wider text-muted-2">
            {t("step4.pitySub", "DP · EXACT DISTRIBUTION · NO BINOMIAL")}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-prts border border-line px-2 py-1 font-mono text-xs tracking-wider text-muted-2">
            EVALUATED @ {tier.tier.key}·{fmt(tier.total)} PULLS
          </span>
          <InfoButton k="pity-grid" label="Detail pity estimation" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px bg-line min-[760px]:grid-cols-4">
        {[
          {
            label: "CHANCE ANY 6★",
            value: pct(any),
            sub: "within " + fmt(p) + " pulls",
            tone: "",
          },
          {
            label: "CHANCE TARGET COPY",
            value: pct(tier.chanceTarget),
            sub:
              "≥1 copy · " +
              (state.mode === "potential"
                ? pct(view.probTarget) + " of 6★"
                : "archetype rate-up"),
            tone: "",
          },
          {
            label: "P(REACH " + Math.round(state.confidence * 100) + "%)",
            value: pct(conf),
            sub:
              view.requiredCopies === 0
                ? t("pity.cell.owned", "target already owned")
                : t("pity.cell.needed", "{n} cop{y} needed", {
                    n: view.requiredCopies,
                    y: view.requiredCopies > 1 ? "ies" : "y",
                  }),
            tone: conf >= state.confidence ? "text-success" : "text-fg",
          },
          {
            label: "PULLS @ CONF",
            value: req != null ? fmt(req) : "—",
            sub:
              req != null
                ? "minimum for " + Math.round(state.confidence * 100) + "%"
                : "beyond " + view.horizon + " pulls",
            tone: "",
          },
        ].map((cell) => (
          <div
            key={cell.label}
            data-pity-cell={cell.label}
            className="bg-card px-3 py-3"
          >
            <div className="font-mono text-2xs tracking-meta text-muted-2">
              {cell.label}
            </div>
            <div
              className={cn(
                "mt-1 font-display text-3xl font-semibold leading-none",
                cell.tone,
              )}
            >
              {cell.value}
            </div>
            <div className="mt-1 font-mono text-2xs leading-[1.4] text-muted-2">
              {cell.sub}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-2 border-t border-line px-4 py-3 font-mono text-xs leading-[1.6] text-muted-2">
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
          className="mt-0.5 shrink-0"
        >
          <circle cx="6" cy="6" r="5" stroke="currentColor" />
          <path d="M6 5v4M6 3v.6" stroke="currentColor" strokeLinecap="round" />
        </svg>
        <span>{notes.join(" ")}</span>
      </div>
    </section>
  );
}
