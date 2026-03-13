import type { RoundResult, GameMode } from "@/lib/types";
import { getDailyStreak } from "@/lib/daily";

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export const BADGES: Badge[] = [
  { id: "one-cap-wonder", name: "One-Cap Wonder", description: "First correct guess. Everyone starts somewhere, even Spurs.", icon: "\uD83C\uDFDF\uFE0F" },
  { id: "absolute-unit", name: "Absolute Unit", description: "Got El Clasico right. You're built different, son.", icon: "\uD83D\uDC80" },
  { id: "park-the-bus", name: "Park the Bus", description: "5/5 in practice mode. Mourinho would be proud.", icon: "\uD83D\uDE8C" },
  { id: "gaffa-tape", name: "Gaffa Tape", description: "7-day streak. Holding it all together like Big Sam.", icon: "\uD83D\uDD25" },
  { id: "var-review", name: "VAR Review", description: "Played all three difficulty tiers. Checked all the angles.", icon: "\uD83D\uDCFA" },
  { id: "treble-winner", name: "Treble Winner", description: "3-day streak. You're on a proper run.", icon: "\u26BD" },
  { id: "golden-boot", name: "Golden Boot", description: "10 games played. Prolific, that.", icon: "\uD83D\uDC5F" },
  { id: "ballon-dor", name: "Ballon d'Or", description: "50 games played. You need to touch grass. Actual grass.", icon: "\uD83C\uDFC6" },
];

const ACHIEVEMENTS_KEY = "tiki-tracka-achievements";
const STATS_KEY = "tiki-tracka-stats";

interface AchievementStore { [badgeId: string]: { unlockedAt: string } }
interface StatsStore { gamesPlayed: number; difficultiesPlayed: string[] }

function loadAchievements(): AchievementStore {
  try { return JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY) || "{}"); } catch { return {}; }
}
function saveAchievements(store: AchievementStore) {
  localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(store));
}
function loadStats(): StatsStore {
  try { return JSON.parse(localStorage.getItem(STATS_KEY) || '{"gamesPlayed":0,"difficultiesPlayed":[]}'); } catch { return { gamesPlayed: 0, difficultiesPlayed: [] }; }
}
function saveStats(stats: StatsStore) {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function getUnlockedBadges(): Set<string> {
  return new Set(Object.keys(loadAchievements()));
}

export function checkAndUnlockBadges(
  roundResults: RoundResult[],
  gameMode: GameMode,
  difficulty: string
): string[] {
  const store = loadAchievements();
  const stats = loadStats();
  stats.gamesPlayed++;
  if (!stats.difficultiesPlayed.includes(difficulty)) {
    stats.difficultiesPlayed.push(difficulty);
  }
  saveStats(stats);

  const newlyUnlocked: string[] = [];
  function unlock(id: string) {
    if (!store[id]) {
      store[id] = { unlockedAt: new Date().toISOString() };
      newlyUnlocked.push(id);
    }
  }

  // One-Cap Wonder - first correct guess
  if (roundResults.some(r => r.correct)) unlock("one-cap-wonder");

  // Absolute Unit - El Clasico correct
  if (difficulty === "el-clasico" && roundResults.some(r => r.correct)) unlock("absolute-unit");

  // Park the Bus - 5/5 practice
  if (gameMode.type === "practice" && roundResults.length >= 5 && roundResults.every(r => r.correct)) {
    unlock("park-the-bus");
  }

  // Streaks (daily only)
  if (gameMode.type === "daily") {
    const streak = getDailyStreak();
    if (streak >= 3) unlock("treble-winner");
    if (streak >= 7) unlock("gaffa-tape");
  }

  // VAR Review - all 3 difficulties
  if (stats.difficultiesPlayed.length >= 3) unlock("var-review");

  // Games played
  if (stats.gamesPlayed >= 10) unlock("golden-boot");
  if (stats.gamesPlayed >= 50) unlock("ballon-dor");

  saveAchievements(store);
  return newlyUnlocked;
}
