import { useEffect, useRef, useState } from "react";
import type { BackupPayload } from "@universal-tracker/shared";
import { useRefresh } from "@/hooks/useRefresh";
import { api } from "@/lib/api";
import { Button, Panel } from "./ui";

export function BackupControls() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { refresh } = useRefresh();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dbPath, setDbPath] = useState<string | null>(null);

  useEffect(() => {
    void api()
      .getDbInfo()
      .then((info) => setDbPath(info.path))
      .catch(() => undefined);
  }, []);

  async function onExport() {
    setError(null);
    const payload = await api().exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `universal-tracker-backup-${payload.exportedAt.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Backup downloaded.");
  }

  async function onImport(file: File) {
    setError(null);
    try {
      const payload = JSON.parse(await file.text()) as BackupPayload;
      await api().importBackup(payload);
      setMessage("Backup imported.");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed.");
    }
  }

  return (
    <Panel accent="#0284c7" className="border-dashed">
      <h2 className="font-display text-lg text-ink">Backup</h2>
      <p className="mt-1 text-sm text-muted">
        JSON export/import. Database file lives in your app data directory
        {dbPath ? ` (${dbPath})` : ""}.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={() => void onExport()}>Export JSON</Button>
        <Button variant="secondary" onClick={() => inputRef.current?.click()}>
          Import JSON
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void onImport(file);
            e.target.value = "";
          }}
        />
      </div>
      {message ? <p className="mt-2 text-sm font-semibold text-ok">{message}</p> : null}
      {error ? <p className="mt-2 text-sm font-semibold text-danger">{error}</p> : null}
    </Panel>
  );
}
