
export interface LeaderboardEntry {
  rank: number;
  alliance: string;
  name: string;
  power: string;
  warzone: string;
  isFilled: boolean;
}

export interface ExtractedData {
  rank: number;
  alliance: string;
  name: string;
  power: string;
}

export interface ProcessingStatus {
  total: number;
  processed: number;
  isProcessing: boolean;
}

export type ViewState = 'login' | 'instructions' | 'app';
