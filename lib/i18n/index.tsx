"use client";

import { format } from "date-fns";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { parseDateKey } from "../dates";
import { formatDuration } from "../sessions";
import { en, fa, type MessageKey } from "./messages";

export type { MessageKey } from "./messages";
export {
  ACTIVITY_STATUS_KEY,
  PLAN_STATUS_KEY,
  PLAN_TYPE_PRESET_KEY,
  SCHEDULE_KIND_KEY,
} from "./messages";

export type Locale = "en" | "fa";
export type Dir = "ltr" | "rtl";

export const LOCALE_META: Record<Locale, { label: string; dir: Dir }> = {
  en: { label: "English", dir: "ltr" },
  fa: { label: "فارسی", dir: "rtl" },
};

export const LOCALE_STORAGE_KEY = "ut-locale";

const DICTS: Record<Locale, Record<MessageKey, string>> = { en, fa };

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Render a number/string with the locale's digits (۰-۹ for Persian). */
export function localizeDigits(value: string | number, locale: Locale): string {
  const s = String(value);
  if (locale !== "fa") return s;
  return s.replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

export function readStoredLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === "fa" || saved === "en") return saved;
  } catch {
    // storage unavailable
  }
  return "en";
}

export interface I18n {
  locale: Locale;
  dir: Dir;
  /** Saturday-start weeks for Persian, Sunday-start for English. */
  weekStartsOn: 0 | 6;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  /** Number with localized digits. */
  fmtNum: (n: number) => string;
  /** Percent with localized digits + % sign. */
  fmtPercent: (n: number) => string;
  /** Any ASCII digits in the string localized. */
  localize: (text: string | number) => string;
  /** A `yyyy-MM-dd` date key as a localized readable date. */
  fmtDate: (dateKey: string) => string;
  /** Month + year label for a Date anchor. */
  fmtMonth: (date: Date) => string;
  /** Duration like "1 h 5 min" / «۱ ساعت ۵ دقیقه». */
  fmtDuration: (totalSeconds: number) => string;
  /** Weekday name for 0=Sun … 6=Sat. */
  weekdayName: (day: 0 | 1 | 2 | 3 | 4 | 5 | 6) => string;
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    setLocaleState(readStoredLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = LOCALE_META[locale].dir;
  }, [locale]);

  const value = useMemo<I18n>(() => {
    const dict = DICTS[locale];
    const isFa = locale === "fa";

    const t: I18n["t"] = (key, vars) => {
      let text = dict[key] ?? en[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replaceAll(`{${k}}`, String(v));
        }
      }
      return text;
    };

    return {
      locale,
      dir: LOCALE_META[locale].dir,
      weekStartsOn: isFa ? 6 : 0,
      setLocale: (next) => {
        setLocaleState(next);
        try {
          window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
        } catch {
          // storage unavailable
        }
      },
      t,
      fmtNum: (n) => localizeDigits(n, locale),
      fmtPercent: (n) => `${localizeDigits(n, locale)}${isFa ? "٪" : "%"}`,
      localize: (text) => localizeDigits(text, locale),
      fmtDate: (dateKey) => {
        const d = parseDateKey(dateKey);
        if (Number.isNaN(d.getTime())) return dateKey;
        return isFa
          ? d.toLocaleDateString("fa-IR-u-ca-gregory", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })
          : d.toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            });
      },
      fmtMonth: (date) =>
        isFa
          ? date.toLocaleDateString("fa-IR-u-ca-gregory", {
              month: "long",
              year: "numeric",
            })
          : format(date, "MMMM yyyy"),
      fmtDuration: (seconds) =>
        localizeDigits(
          formatDuration(seconds, {
            hour: t("unit.hour"),
            minute: t("unit.minute"),
            underMinute: t("unit.underMinute"),
          }),
          locale,
        ),
      weekdayName: (day) => t(`day.${day}` as MessageKey),
    };
  }, [locale]);

  return (
    <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
  );
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
