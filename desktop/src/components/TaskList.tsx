import { Trash2 } from "lucide-react";
import { useState } from "react";
import type { Task } from "@universal-tracker/shared";
import { useRefresh } from "@/hooks/useRefresh";
import { api } from "@/lib/api";
import { Button, Panel } from "./ui";

export function TaskList({ planId, tasks }: { planId: string; tasks: Task[] }) {
  const { refresh } = useRefresh();
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      await api().createTask(planId, title);
      setTitle("");
      refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel accent="#65a30d">
      <h2 className="font-display text-xl text-ink">Tasks</h2>
      <ul className="mt-4 space-y-2">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/80 px-3 py-2"
          >
            <input
              type="checkbox"
              checked={task.active}
              onChange={() =>
                void api()
                  .updateTask(task.id, { active: !task.active })
                  .then(refresh)
              }
            />
            <span className={`flex-1 text-sm ${task.active ? "text-ink" : "text-muted line-through"}`}>
              {task.title}
            </span>
            <button
              type="button"
              onClick={() => void api().deleteTask(task.id).then(refresh)}
              className="rounded-lg p-1.5 text-muted hover:text-danger"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
        {tasks.length === 0 ? (
          <li className="text-sm text-muted">No tasks yet.</li>
        ) : null}
      </ul>
      <form onSubmit={addTask} className="mt-4 flex gap-2">
        <input
          className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task"
        />
        <Button type="submit" disabled={busy}>
          Add
        </Button>
      </form>
    </Panel>
  );
}
