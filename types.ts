export interface Comment {
  id: string;
  content: string;
  createdAt: number;
}

export interface ManualEntry {
  id: string;
  content: string;
  usageCount: number;
  createdAt: number;
  comments?: Comment[];
}

export interface AnalysisResult {
  summary: string;
  personalityKeywords: string[];
  advice: string;
}