"use client";

import { useRef, useState } from "react";
import { addUploads, useUploads } from "@/lib/upload-store";
import { UploadRows } from "./UploadRows";

export function UploadZone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const uploads = useUploads();

  function handleFiles(files: FileList | null) {
    if (files && files.length > 0) addUploads(Array.from(files));
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center transition ${
          dragging
            ? "border-brand bg-brand-light"
            : "border-slate-300 bg-white hover:border-brand-border hover:bg-slate-50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,video/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        <div className="text-4xl">🎙️</div>
        <div className="text-lg font-semibold text-slate-800">
          גררו קבצי הקלטה לכאן
        </div>
        <div className="text-sm text-slate-500">
          או לחצו לבחירת קובץ אחד או יותר — אודיו / וידאו (עד 500MB לקובץ)
        </div>
      </div>

      {uploads.length > 0 && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <UploadRows items={uploads} />
          <p className="mt-3 text-xs text-slate-400">
            אפשר להמשיך לעבוד ולהיכנס לתמלולים קיימים — ההעלאה תמשיך ברקע.
          </p>
        </div>
      )}
    </div>
  );
}
