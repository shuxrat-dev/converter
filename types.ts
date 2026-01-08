export interface ConversionResult {
  fileName: string;
  blob: Blob;
  originalTextSample: string;
  convertedTextSample: string;
}

export interface AiSummary {
  summary: string;
  keywords: string[];
  sentiment: string;
}

export enum AppState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
