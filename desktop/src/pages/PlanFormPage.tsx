import { useParams } from "react-router-dom";
import { PlanForm } from "@/components/PlanForm";
import { PageMotion } from "@/components/motion";
import { useAsyncData } from "@/hooks/useAsyncData";
import { api } from "@/lib/api";

export function NewPlanPage() {
  return (
    <PageMotion className="space-y-4">
      <h2 className="font-display text-2xl text-ink">Create a plan</h2>
      <PlanForm />
    </PageMotion>
  );
}

export function EditPlanPage() {
  const { id = "" } = useParams();
  const { data: plan, loading } = useAsyncData(() => api().getPlan(id), [id]);
  if (loading) return <p className="text-sm text-muted">Loading…</p>;
  if (!plan) return <p className="text-sm text-danger">Plan not found</p>;
  return (
    <PageMotion className="space-y-4">
      <h2 className="font-display text-2xl text-ink">Edit plan</h2>
      <PlanForm plan={plan} />
    </PageMotion>
  );
}
