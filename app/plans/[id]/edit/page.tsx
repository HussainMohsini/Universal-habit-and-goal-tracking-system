"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { useParams } from "next/navigation";
import { PlanForm } from "@/components/PlanForm";
import { db } from "@/lib/db";

export default function EditPlanPage() {
  const params = useParams<{ id: string }>();
  const plan = useLiveQuery(() => db.plans.get(params.id), [params.id]);

  if (plan === undefined) {
    return <p className="text-sm text-muted">Loading…</p>;
  }

  if (!plan) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="font-display text-xl text-ink">Plan not found</p>
        <Link href="/" className="mt-3 inline-block text-sm text-brand-deep">
          Back to plans
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl text-ink">Edit plan</h2>
        <p className="mt-1 text-sm text-muted">{plan.title}</p>
      </div>
      <PlanForm plan={plan} />
    </div>
  );
}
