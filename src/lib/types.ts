export type Difficulty = "sunday-league" | "champions-league" | "el-clasico";

export interface RoundResult {
  songId: number;
  answered: boolean;
  correct: boolean;
  guessedYear: number | null;
  correctYear: number;
  points: number;
  speedBonus: number;
  timeMs: number;
}

export type GameMode =
  | { type: "daily"; date: string }
  | { type: "practice"; rounds: number; difficulty: Difficulty };

export interface PreviewData {
  previewUrl: string | null;
  artworkUrl: string | null;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  correct: number;
  totalRounds: number;
  date: string;
  mode: "daily" | "practice";
  difficulty: Difficulty;
}

export const POINTS_BY_DIFFICULTY: Record<Difficulty, number> = {
  "sunday-league": 100,
  "champions-league": 500,
  "el-clasico": 1000,
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  "sunday-league": "Sunday League",
  "champions-league": "Champions League",
  "el-clasico": "El Clasico",
};

export const DIFFICULTY_ICONS: Record<Difficulty, string> = {
  "sunday-league": "\u2B50",
  "champions-league": "\u2B50\u2B50\u2B50",
  "el-clasico": "\uD83D\uDC80",
};
