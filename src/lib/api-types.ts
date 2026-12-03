import type { SpeakerSegment, TranscriptionStatus } from "./schema";

/** פריט ברשימת התמלולים — שדות קלים בלבד. */
export type TranscriptionListItemDTO = {
  id: string;
  source: "upload" | "drive";
  fileName: string;
  status: TranscriptionStatus;
  createdAt: string;
};

/**
 * צורת רשומת תמלול כפי שהיא מגיעה ל-client דרך JSON
 * (תאריכים כמחרוזות ISO).
 */
export type TranscriptionDTO = {
  id: string;
  source: "upload" | "drive";
  fileName: string;
  sourceUrl: string | null;
  audioUrl: string | null;
  assemblyaiId: string | null;
  status: TranscriptionStatus;
  language: string;
  text: string | null;
  summary: string | null;
  speakers: SpeakerSegment[] | null;
  error: string | null;
  createdAt: string;
  completedAt: string | null;
};
