"use client";

import { PlanForm } from "@/components/PlanForm";
import { useI18n } from "@/lib/i18n";

export default function NewPlanPage() {
  const { t } = useI18n();
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl text-ink">
          {t("planForm.newTitle")}
        </h2>
        <p className="mt-1 text-sm text-muted">{t("planForm.newSubtitle")}</p>
      </div>
      <PlanForm />
    </div>
  );
}
