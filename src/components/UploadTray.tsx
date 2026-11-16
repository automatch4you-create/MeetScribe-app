"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isActive, useUploads } from "@/lib/upload-store";
import { UploadRows } from "./UploadRows";

/**
 * חלונית צפה שמציגה העלאות פעילות בכל עמוד שאינו עמוד הבית
 * (בעמוד הבית הן מוצגות בתוך אזור ההעלאה). יושבת ב-layout ולכן
 * נשארת גם כשנכנסים לתמלול קיים.
 */
export function UploadTray() {
  const pathname = usePathname();
  const items = useUploads();
  const active = items.filter(isActive).length;

  // אזהרה לפני סגירה/רענון של הלשונית באמצע העלאה (זה כן יקטע אותה)
  useEffect(() => {
    if (active === 0) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [active]);

  if (items.length === 0 || pathname === "/" || pathname === "/login") {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 max-h-[60vh] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
      <div className="mb-3 text-sm font-semibold text-slate-800">
        {active > 0 ? `מעלה ${active} קבצים...` : "העלאות"}
      </div>
      <UploadRows items={items} />
    </div>
  );
}
