import { upload } from "@vercel/blob/client";
import { useSyncExternalStore } from "react";

/**
 * תור העלאות גלובלי (ברמת המודול, מחוץ לעץ ה-React).
 * מכיוון שהוא לא שייך לאף קומפוננטה, ההעלאות ממשיכות לרוץ גם כשעוברים
 * בין עמודים באפליקציה (ניווט צד-לקוח), וכל קומפוננטה יכולה להציג את מצבן.
 */

export type UploadStatus =
  | "pending"
  | "uploading"
  | "starting"
  | "done"
  | "error";

export type UploadItem = {
  id: string;
  name: string;
  status: UploadStatus;
  progress: number;
  error?: string;
};

const MAX_PARALLEL = 2;
const DONE_LINGER_MS = 5000;
const EMPTY: UploadItem[] = [];

let items: UploadItem[] = EMPTY;
let running = 0;
let nextId = 1;
const files = new Map<string, File>();
const listeners = new Set<() => void>();
const completedListeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function patch(id: string, changes: Partial<UploadItem>) {
  items = items.map((i) => (i.id === id ? { ...i, ...changes } : i));
  emit();
}

async function run(id: string, file: File) {
  try {
    patch(id, { status: "uploading", progress: 0, error: undefined });

    // העלאה ישירה מהדפדפן ל-Vercel Blob
    const blob = await upload(file.name, file, {
      access: "public",
      handleUploadUrl: "/api/blob/upload",
      contentType: file.type || undefined,
      onUploadProgress: (e) =>
        patch(id, { progress: Math.round(e.percentage) }),
    });

    // ההעלאה הסתיימה — יוצרים רשומה ומתחילים תמלול
    patch(id, { status: "starting", progress: 100 });
    const res = await fetch("/api/transcriptions/from-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: blob.url, fileName: file.name }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? "התחלת התמלול נכשלה");
    }

    files.delete(id);
    patch(id, { status: "done" });
    for (const l of completedListeners) l();
    setTimeout(() => dismissUpload(id), DONE_LINGER_MS);
  } catch (err) {
    // הקובץ נשמר ב-files כדי לאפשר "נסה שוב"
    patch(id, {
      status: "error",
      error: err instanceof Error ? err.message : "ההעלאה נכשלה",
    });
  }
}

function pump() {
  while (running < MAX_PARALLEL) {
    const next = items.find((i) => i.status === "pending");
    if (!next) return;
    const file = files.get(next.id);
    if (!file) {
      patch(next.id, { status: "error", error: "הקובץ אינו זמין עוד" });
      continue;
    }
    running++;
    // run מעדכן סטטוס סינכרונית ל-uploading, כך שהלולאה לא תבחר בו שוב
    run(next.id, file).finally(() => {
      running--;
      pump();
    });
  }
}

export function addUploads(list: Iterable<File>) {
  const added: UploadItem[] = [];
  for (const file of list) {
    const id = `u${nextId++}`;
    files.set(id, file);
    added.push({ id, name: file.name, status: "pending", progress: 0 });
  }
  if (added.length === 0) return;
  items = [...items, ...added];
  emit();
  pump();
}

export function retryUpload(id: string) {
  if (!files.has(id)) return;
  patch(id, { status: "pending", progress: 0, error: undefined });
  pump();
}

/** מסיר פריט מהרשימה. פריט שנמצא באמצע העלאה לא מוסר. */
export function dismissUpload(id: string) {
  const item = items.find((i) => i.id === id);
  if (!item || item.status === "uploading" || item.status === "starting") {
    return;
  }
  files.delete(id);
  items = items.filter((i) => i.id !== id);
  emit();
}

export function isActive(item: UploadItem): boolean {
  return (
    item.status === "pending" ||
    item.status === "uploading" ||
    item.status === "starting"
  );
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useUploads(): UploadItem[] {
  return useSyncExternalStore(
    subscribe,
    () => items,
    () => EMPTY,
  );
}

/**
 * נרשם לקבלת קריאה בכל פעם שהעלאה הסתיימה בהצלחה (לרענון רשימת התמלולים).
 * מחזיר פונקציית ביטול.
 */
export function onUploadCompleted(callback: () => void): () => void {
  completedListeners.add(callback);
  return () => {
    completedListeners.delete(callback);
  };
}
