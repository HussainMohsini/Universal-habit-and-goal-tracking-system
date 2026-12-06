import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { RefreshProvider } from "@/hooks/useRefresh";
import { CalendarPage } from "@/pages/CalendarPage";
import { HomePage } from "@/pages/HomePage";
import { PlanDetailPage } from "@/pages/PlanDetailPage";
import { EditPlanPage, NewPlanPage } from "@/pages/PlanFormPage";
import { TodayPage } from "@/pages/TodayPage";

export function App() {
  return (
    <RefreshProvider>
      <HashRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/today" element={<TodayPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/plans/new" element={<NewPlanPage />} />
            <Route path="/plans/:id" element={<PlanDetailPage />} />
            <Route path="/plans/:id/edit" element={<EditPlanPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </HashRouter>
    </RefreshProvider>
  );
}
