export interface HumanizeSettings {
  intensity: "low" | "medium" | "extreme";
  writingStyle: "standard" | "literary" | "colloquial" | "commentary" | "academic_friendly";
  customGuideline: string;
}

export interface HumanizeResponse {
  humanizedText: string;
  clichesRemoved: string[];
  adjustmentsReason: string;
  estimatedHumanScore: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  originalText: string;
  humanizedText: string;
  clichesRemoved: string[];
  adjustmentsReason: string;
  estimatedHumanScore: number;
  writingStyle: string;
  intensity: string;
}
