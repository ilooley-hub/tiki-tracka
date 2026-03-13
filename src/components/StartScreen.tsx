import { useState } from "react";
import { Trophy, Calendar, Dumbbell } from "lucide-react";
import { Link } from "react-router-dom";
import type { Difficulty } from "@/lib/types";
import { DIFFICULTY_LABELS } from "@/lib/types";
import { DIFFICULTY_FLAVOUR } from "@/lib/copy";
import { getDailyStreak } from "@/lib/daily";
import { cn } from "@/lib/utils";

interface Props {
  onStart: (rounds: number, difficulty: Difficulty) => void;
  onStartDaily: (difficulty: Difficulty) => void;
  dailyPlayed: boolean;
}

const DIFFICULTIES: Difficulty[] = ["sunday-league", "championship", "champions-league", "el-clasico"];
const DIFFICULTY_ICONS: Record<Difficulty, string> = {
  "sunday-league": "⭐",
  "championship": "⭐⭐",
  "champions-league": "⭐⭐⭐",
  "el-clasico": "💀",
};

const ROUND_OPTIONS = [5, 10, 15];

export default function StartScreen({ onStart, onStartDaily, dailyPlayed }: Props) {
  const [difficulty, setDifficulty] = useState<Difficulty>("sunday-league");
  const [rounds, setRounds] = useState(5);
  const streak = getDailyStreak();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8 stadium-glow">
      {/* Logo */}
      <div className="mb-8 text-center">
        <img src="/logo-1.jpeg" alt="Tiki-Tracka" className="h-16 md:h-20 mx-auto mb-2" />
        <p className="text-muted-foreground text-sm font-body italic">
          You knew every word. Now prove you knew which year.
        </p>
      </div>

      {/* Streak */}
      {streak > 0 && (
        <div className="mb-6 px-4 py-2 bg-card/80 border border-border rounded-lg text-center">
          <span className="text-gold font-display text-lg">🔥 {streak}-day streak</span>
        </div>
      )}

      {/* Difficulty Selector */}
      <div className="w-full max-w-md mb-6">
        <h2 className="font-display text-lg text-gold mb-3 uppercase tracking-wider">Pick Your Level</h2>
        <div className="grid grid-cols-2 gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={cn(
                "p-3 rounded-lg border text-left transition-all",
                difficulty === d
                  ? "border-gold bg-gold/10 shadow-[0_0_10px_rgba(232,200,74,0.2)]"
                  : "border-border bg-card/50 hover:border-muted-foreground"
              )}
            >
              <div className="text-sm font-display uppercase">
                {DIFFICULTY_ICONS[d]} {DIFFICULTY_LABELS[d]}
              </div>
              <p className="text-xs text-muted-foreground mt-1 font-body leading-snug">
                {DIFFICULTY_FLAVOUR[d]}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Game Modes */}
      <div className="w-full max-w-md space-y-3">
        {/* Daily Challenge */}
        <button
          onClick={() => onStartDaily(difficulty)}
          className={cn(
            "w-full p-4 rounded-lg border transition-all flex items-center gap-3",
            dailyPlayed
              ? "border-muted bg-muted/30 text-muted-foreground"
              : "border-gold bg-gold/5 hover:bg-gold/10 text-gold neon-border"
          )}
        >
          <Calendar className="w-5 h-5 flex-shrink-0" />
          <div className="text-left">
            <div className="font-display uppercase text-sm">
              {dailyPlayed ? "Today's Result" : "Daily Challenge"}
            </div>
            <p className="text-xs opacity-70 font-body">
              {dailyPlayed ? "Already played today. View your result." : "One song. One chance. Don't bottle it."}
            </p>
          </div>
        </button>

        {/* Practice Mode */}
        <div className="p-4 rounded-lg border border-border bg-card/50">
          <div className="flex items-center gap-3 mb-3">
            <Dumbbell className="w-5 h-5 text-neon-cyan" />
            <div className="font-display uppercase text-sm text-neon-cyan">Practice Mode</div>
          </div>
          <div className="flex gap-2 mb-3">
            {ROUND_OPTIONS.map((r) => (
              <button
                key={r}
                onClick={() => setRounds(r)}
                className={cn(
                  "flex-1 py-2 rounded text-sm font-display transition-all",
                  rounds === r
                    ? "bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50"
                    : "bg-muted/30 text-muted-foreground border border-transparent hover:border-muted"
                )}
              >
                {r} ROUNDS
              </button>
            ))}
          </div>
          <button
            onClick={() => onStart(rounds, difficulty)}
            className="w-full py-3 bg-neon-cyan/10 hover:bg-neon-cyan/20 border border-neon-cyan/50 text-neon-cyan rounded-lg font-display uppercase text-sm tracking-wider transition-all"
          >
            KICK OFF
          </button>
        </div>

        {/* Leaderboard Link */}
        <Link
          to="/leaderboard"
          className="w-full p-3 rounded-lg border border-border bg-card/30 hover:bg-card/50 flex items-center gap-3 transition-all"
        >
          <Trophy className="w-5 h-5 text-gold" />
          <div>
            <div className="font-display uppercase text-sm text-gold">Ballon'd'Tune</div>
            <p className="text-xs text-muted-foreground font-body">The leaderboard of legends</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
