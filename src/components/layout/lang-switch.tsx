"use client";

import { usePrefs } from "@/lib/store/prefs-store";
import { cn } from "@/lib/utils/cn";

export function LangSwitch() {
  const uiLang = usePrefs((s) => s.uiLang);
  const setUiLang = usePrefs((s) => s.setUiLang);

  return (
    <div
      role="group"
      aria-label="Language"
      className="flex border border-line bg-card text-xs tracking-label"
    >
      {(["en", "id"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => setUiLang(lang)}
          aria-pressed={uiLang === lang}
          className={cn(
            "min-h-8 min-w-8 px-3 font-display uppercase transition-colors max-[760px]:min-h-11 max-[760px]:min-w-11",
            uiLang === lang
              ? "bg-accent/10 text-accent"
              : "text-muted hover:text-fg",
          )}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
