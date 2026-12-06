"use client";

import { CalendarMonth } from "@/components/CalendarMonth";
import { PageMotion } from "@/components/motion";

export default function CalendarPage() {
  return (
    <PageMotion className="space-y-4">
      <p className="max-w-xl text-sm text-muted">
        Month view of scheduled activities. Dots mark completed, pending,
        skipped, and overdue items.
      </p>
      <CalendarMonth />
    </PageMotion>
  );
}
