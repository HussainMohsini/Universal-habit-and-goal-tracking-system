"use client";

import { PlanForm } from "@/components/PlanForm";

export default function NewPlanPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl text-ink">Create a plan</h2>
        <p className="mt-1 text-sm text-muted">
          Any type, any length, any schedule. End date is optional.
        </p>
      </div>
      <PlanForm />
    </div>
  );
}
