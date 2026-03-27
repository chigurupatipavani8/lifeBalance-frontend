export type JournalMood =
  'HAPPY' | 'GRATEFUL' | 'NEUTRAL' | 'SAD' | 'ANXIOUS' | 'ANGRY';

export interface Journal {
  id: number;
  title?: string;
  content: string;
  mood?: JournalMood;
  entryDate: string;
  createdAt: string;
  updatedAt: string;
  detectedEmotion?: string;
  emotionScore?: number;
  aiRecommendation?: string;
}

export interface JournalRequest {
  content: string;
  title?: string;
  mood?: JournalMood;
  entryDate?: string;
}