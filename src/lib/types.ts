export interface CanuckleAnswer {
  puzzleNumber: number;
  date: string;
  word: string;
  avgGuesses: number;
  funFact: string;
  twitterLink?: string;
}

export interface TodayAnswerResponse {
  success: boolean;
  data?: CanuckleAnswer;
  error?: string;
  source?: string;
  verified?: boolean;
}

export interface ArchiveResponse {
  success: boolean;
  data?: CanuckleAnswer[];
  error?: string;
}
