"use client";

import { useState } from "react";
import type { TranscriptionDTO } from "@/lib/api-types";

/**
 * שדה עריכת שם לתמלול. Enter שומר, Escape מבטל.
 * שומר דרך PATCH ומחזיר את הרשומה המעודכנת ב-onSaved.
 */
export function RenameInput({
  id,
  initial,
  onSaved,
  onCancel,
  className = "",
}: {
  id: string;
  initial: string;
  onSaved: (record: TranscriptionDTO) => void;
  onCancel: () => void;
  className?: string;
}) {
  const [value, setValue] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const name = value.trim();
    if (!name || name === initial) {
      onCancel();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/transcriptions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "שינוי השם נכשל");
      onSaved(data.record as TranscriptionDTO);
    } catch (err) {
      setError(err instanceof Error ? err.message : "שינוי השם נכשל");
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="min-w-0 flex-1"
    >
      <div className="flex items-center gap-2">
        <input
          autoFocus
          value={value}
          maxLength={200}
          disabled={saving}
          onChange={(e) => setValue(e.target.value)}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => {
            if (e.key === "Escape") onCancel();
          }}
          aria-label="שם ההקלטה"
          className={`min-w-0 flex-1 rounded-lg border border-brand-border bg-white px-3 py-1.5 outline-none focus:border-brand ${className}`}
        />
        <button
          type="submit"
          disabled={saving}
          className="shrink-0 rounded-lg bg-brand px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {saving ? "שומר..." : "שמור"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="shrink-0 rounded-lg px-2 py-1.5 text-sm text-slate-500 hover:text-slate-800"
        >
          ביטול
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </form>
  );
}
