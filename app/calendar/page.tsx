"use client";

import { CalendarMonth } from "@/components/CalendarMonth";
import { PageMotion } from "@/components/motion";
import { useI18n } from "@/lib/i18n";

export default function CalendarPage() {
  const { t } = useI18n();
  return (
    <PageMotion className="space-y-4">
      <p className="max-w-xl text-sm text-muted">{t("calendar.hint")}</p>
      <CalendarMonth />
    </PageMotion>
  );
}
