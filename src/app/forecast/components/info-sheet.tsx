"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useT } from "@/lib/i18n/use-t";
import { usePrefs } from "@/lib/store/prefs-store";
import { cn } from "@/lib/utils/cn";

interface InfoSheetProps {
  infoKey: string | null;
  onClose: () => void;
}

export function InfoSheet({ infoKey, onClose }: InfoSheetProps) {
  const { tExplain } = useT();
  const explainLang = usePrefs((s) => s.explainLang);
  const setExplainLang = usePrefs((s) => s.setExplainLang);

  const open = infoKey != null;
  const title = infoKey ? tExplain(`info.${infoKey}.title`, "") : "";

  return (
    <Dialog.Root open={open && !!title} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/70 data-[state=open]:opacity-100" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "fixed z-41 flex max-h-[calc(100vh-48px)] w-115 max-w-[calc(100%-32px)] -translate-x-1/2 flex-col border border-line bg-card shadow-sheet outline-none",
            "left-1/2 top-6 lg:max-h-[calc(100%-48px)]",
            "max-[760px]:left-0 max-[760px]:top-auto max-[760px]:bottom-0 max-[760px]:w-full max-[760px]:max-w-none max-[760px]:max-h-[70dvh] max-[760px]:translate-x-0 max-[760px]:rounded-t-[14px] max-[760px]:pb-[env(safe-area-inset-bottom)]",
          )}
        >
          <div className="mx-auto mt-2 mb-0 hidden h-0.75 w-10 rounded-full bg-line-strong max-[760px]:block" />
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-4.5 py-4">
            <div className="min-w-0">
              <div className="mb-1.5 font-mono text-2xs tracking-kicker text-muted-2">
                {infoKey ? tExplain(`info.${infoKey}.kicker`, "") : ""}
              </div>
              <Dialog.Title className="m-0 font-display text-xl font-semibold uppercase tracking-[0.06em]">
                {title}
              </Dialog.Title>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <div
                role="group"
                aria-label="Explanation language"
                className="flex border border-line text-2xs tracking-widest"
              >
                {(["en", "id"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setExplainLang(lang)}
                    aria-pressed={explainLang === lang}
                    className={cn(
                      "min-h-8 min-w-8 px-2.5 py-1.5 font-display uppercase max-[760px]:min-h-11 max-[760px]:min-w-11",
                      explainLang === lang
                        ? "bg-accent/10 text-accent"
                        : "text-muted hover:text-fg",
                    )}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close"
                  className="grid size-6.5 shrink-0 place-items-center border border-line text-muted hover:border-line-strong hover:text-fg max-[760px]:size-11"
                >
                  <svg width="11" height="11" viewBox="0 0 11 11" aria-hidden="true">
                    <path d="M1 1l9 9M10 1l-9 9" stroke="currentColor" />
                  </svg>
                </button>
              </Dialog.Close>
            </div>
          </div>

          {infoKey && (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4.5 py-4.5 [&_b]:text-fg [&_b]:font-medium [&_p]:mb-2.5 [&_p:last-child]:mb-0">
              <Section label={tExplain("info.section.analogy", "ANALOGY")}>
                <div className="rounded-prts border border-line bg-inset px-3 py-2.5 text-base leading-[1.6] text-fg">
                  <span
                    dangerouslySetInnerHTML={{
                      __html: tExplain(`info.${infoKey}.analogy`, ""),
                    }}
                  />
                </div>
              </Section>
              <Section label={tExplain("info.section.how", "HOW IT WORKS")}>
                <div
                  className="text-base leading-[1.65] text-muted"
                  dangerouslySetInnerHTML={{
                    __html: tExplain(`info.${infoKey}.body`, ""),
                  }}
                />
              </Section>
              <Section label={tExplain("info.section.example", "NUMBER EXAMPLE")}>
                <div
                  className="whitespace-pre-wrap wrap-break-word rounded-prts border border-line bg-inset px-3 py-2.5 font-mono text-sm leading-[1.8] text-fg"
                  dangerouslySetInnerHTML={{
                    __html: tExplain(`info.${infoKey}.example`, ""),
                  }}
                />
                <div className="mt-1.5 font-mono text-xs tracking-wider text-muted-2">
                  {tExplain(
                    "info.note.example",
                    "Example numbers come from the snapshot, not your calculation.",
                  )}
                </div>
              </Section>
              <Section label={tExplain("info.section.impact", "IMPACT ON")} last>
                <div
                  className="text-base leading-[1.65] text-muted"
                  dangerouslySetInnerHTML={{
                    __html: tExplain(`info.${infoKey}.impact`, ""),
                  }}
                />
              </Section>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Section({
  label,
  children,
  last,
}: {
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div className={last ? "" : "mb-4"}>
      <div className="mb-2 font-mono text-xs tracking-kicker text-muted-2">
        {label}
      </div>
      {children}
    </div>
  );
}
