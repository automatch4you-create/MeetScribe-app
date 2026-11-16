"use client";

import {
  dismissUpload,
  retryUpload,
  type UploadItem,
} from "@/lib/upload-store";

function statusText(item: UploadItem): string {
  switch (item.status) {
    case "pending":
      return "ממתין בתור...";
    case "uploading":
      return `מעלה... ${item.progress}%`;
    case "starting":
      return "ההעלאה הושלמה — מתחיל תמלול...";
    case "done":
      return "הועלה — התמלול התחיל ✓";
    case "error":
      return item.error ?? "ההעלאה נכשלה";
  }
}

function barClass(item: UploadItem): string {
  switch (item.status) {
    case "starting":
      return "animate-pulse bg-amber-400";
    case "done":
      return "bg-emerald-500";
    case "error":
      return "bg-red-400";
    default:
      return "bg-brand";
  }
}

/** רשימת העלאות עם בר התקדמות לכל קובץ. */
export function UploadRows({ items }: { items: UploadItem[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => {
        const width =
          item.status === "pending"
            ? 0
            : item.status === "uploading"
              ? item.progress
              : 100;
        const dismissible =
          item.status === "pending" ||
          item.status === "done" ||
          item.status === "error";

        return (
          <li key={item.id}>
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="min-w-0 truncate text-sm font-medium text-slate-700">
                {item.name}
              </span>
              <span className="flex shrink-0 items-center gap-2 text-xs">
                {item.status === "error" && (
                  <button
                    onClick={() => retryUpload(item.id)}
                    className="font-medium text-brand hover:text-brand-dark"
                  >
                    נסה שוב
                  </button>
                )}
                {dismissible && (
                  <button
                    onClick={() => dismissUpload(item.id)}
                    title={item.status === "pending" ? "ביטול" : "הסרה"}
                    aria-label={item.status === "pending" ? "ביטול" : "הסרה"}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    ✕
                  </button>
                )}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-200 ${barClass(item)}`}
                style={{ width: `${width}%` }}
              />
            </div>
            <div
              className={`mt-1 text-xs ${
                item.status === "error" ? "text-red-600" : "text-slate-500"
              }`}
            >
              {statusText(item)}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
