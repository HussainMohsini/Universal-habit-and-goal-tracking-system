"use client";

import { Languages } from "lucide-react";
import { LOCALE_META, useI18n, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";

const ORDER: Locale[] = ["en", "fa"];

export function LanguageSwitcher() {
  const { t, locale, setLocale } = useI18n();

  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className="inline-flex items-center gap-0.5 rounded-full bg-white/80 p-1 ring-1 ring-line"
    >
      <Languages className="mx-1 h-3.5 w-3.5 text-muted" />
      {ORDER.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-bold transition",
            locale === l
              ? "bg-gradient-to-br from-teal-500 to-sky-500 text-white shadow-sm"
              : "text-muted hover:text-ink",
          )}
        >
          {LOCALE_META[l].label}
        </button>
      ))}
    </div>
  );
}
