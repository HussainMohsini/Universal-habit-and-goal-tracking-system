"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { createTask, deleteTask, updateTask } from "@/lib/services/taskService";
import type { Task } from "@/lib/types";
import { Button, Panel } from "./ui";

export function TaskList({ planId, tasks }: { planId: string; tasks: Task[] }) {
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      await createTask(planId, title);
      setTitle("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel accent="#65a30d">
      <h2 className="font-display text-xl text-ink">Tasks</h2>
      <p className="mt-1 text-sm text-muted">
        Activities generated from your schedule for each active task.
      </p>

      <ul className="mt-4 space-y-2">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/80 px-3 py-2 shadow-sm"
          >
            <input
              type="checkbox"
              checked={task.active}
              onChange={() => void updateTask(task.id, { active: !task.active })}
              title={task.active ? "Deactivate" : "Activate"}
              className="accent-brand"
            />
            <span
              className={`flex-1 text-sm ${task.active ? "text-ink" : "text-muted line-through"}`}
            >
              {task.title}
            </span>
            <button
              type="button"
              aria-label="Delete task"
              onClick={() => void deleteTask(task.id)}
              className="rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-danger"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
        {tasks.length === 0 ? (
          <li className="text-sm text-muted">No tasks yet — add one below.</li>
        ) : null}
      </ul>

      <form onSubmit={addTask} className="mt-4 flex gap-2">
        <input
          className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none ring-brand focus:ring-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task"
        />
        <Button type="submit" disabled={busy} className="!rounded-xl">
          Add
        </Button>
      </form>
    </Panel>
  );
}
