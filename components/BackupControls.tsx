"use client";

import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import {
  downloadBackupJson,
  exportBackup,
  importBackup,
} from "@/lib/services/backupService";
import type { BackupPayload } from "@/lib/types";
import { Button, Panel } from "./ui";

export function BackupControls() {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onExport() {
    setError(null);
    const payload = await exportBackup();
    downloadBackupJson(payload);
    setMessage(t("backup.downloaded"));
  }

  async function onImport(file: File) {
    setError(null);
    setMessage(null);
    try {
      const text = await file.text();
      const payload = JSON.parse(text) as BackupPayload;
      await importBackup(payload);
      setMessage(t("backup.imported"));
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("backup.failed"));
    }
  }

  return (
    <Panel accent="#0284c7" className="border-dashed">
      <h2 className="font-display text-lg text-ink">{t("backup.title")}</h2>
      <p className="mt-1 text-sm text-muted">{t("backup.subtitle")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={() => void onExport()}>{t("backup.export")}</Button>
        <Button variant="secondary" onClick={() => inputRef.current?.click()}>
          {t("backup.import")}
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
