import { useState } from "react";
import { Trophy, Calendar, Dumbbell, Flame } from "lucide-react";
import { Link } from "react-router-dom";
import type { Difficulty } from "@/lib/types";
import { DIFFICULTY_LABELS, DIFFICULTY_ICONS } from "@/lib/types";
import { DIFFICULTY_FLAVOUR } from "@/lib/copy";
import { getDailyStreak } from "@/lib/daily";
import { cn } from "@/lib/utils";

interface Props {
  onStart: (rounds: number, difficulty: Difficulty) => void;
  onStartDaily: (difficulty: Difficulty) => void;
  dailyPlayed: boolean;
}

const DIFFICULTIES: Difficulty[] = ["sunday-league", "champions-league", "el-clasico"];
const ROUND_OPTIONS = [5, 10, 15];

export default function StartScreen({ onStart, onStartDaily, dailyPlayed }: Props) {
  const [difficulty, setDifficulty] = useState<Difficulty>("sunday-league");
  const [rounds, setRounds] = useState(5);
  const streak = getDailyStreak();

  return (
    <div className="flex flex-col items-center min-h-screen px-4 py-8 bg-background relative overflow-hidden">
      {/* === Football pitch decorations === */}
      {/* Stadium spotlight glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-neon-blue/[0.03] blur-3xl pointer-events-none" />
      {/* Center circle */}
      <div className="pitch-circle top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-40" />
      <div className="pitch-circle top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 !w-[500px] !h-[500px]" />
      {/* Corner arcs */}
      <div className="corner-arc -top-5 -left-5" />
      <div className="corner-arc -top-5 -right-5" />
      <div className="corner-arc -bottom-5 -left-5" />
      <div className="corner-arc -bottom-5 -right-5" />
      {/* Halfway line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-neon-blue/10 to-transparent pointer-events-none" />

      {/* === Logo: SVG icon + styled text === */}
      <div className="relative z-10 flex items-center gap-3 mb-1">
        <span className="font-display font-bold text-4xl md:text-5xl tracking-wider text-foreground uppercase">
          Tiki
        </span>
        <img
          src="/play-icon.svg"
          alt=""
          className="w-9 h-9 md:w-11 md:h-11"
        />
        <span className="font-display font-bold text-4xl md:text-5xl tracking-wider text-foreground uppercase">
          Tracka
        </span>
      </div>
      <p className="relative z-10 text-muted-foreground text-xs font-body italic tracking-wide mb-6">
        You skipped the tutorial but memorised every banger. Prove it.
      </p>

      {/* Streak badge */}
      {streak > 0 && (
        <div className="relative z-10 mb-4 px-4 py-1.5 bg-neon-pink/10 border border-neon-pink/30 rounded-full flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-neon-pink" />
          <span className="font-display text-neon-pink text-sm uppercase tracking-wider">
            {streak} Day Streak
          </span>
        </div>
      )}

      {/* === Game modes === */}
      <div className="relative z-10 w-full max-w-md space-y-3 mb-6">

        {/* Daily Challenge */}
        <button
          onClick={() => onStartDaily(difficulty)}
          className={cn(
            "w-full p-4 rounded-lg border transition-all flex items-center gap-3",
            dailyPlayed
              ? "border-soft bg-soft/10 text-muted-foreground"
              : "border-neon-pink/50 bg-neon-pink/5 hover:bg-neon-pink/10 text-foreground"
          )}
        >
          <Calendar className={cn("w-5 h-5 flex-shrink-0", dailyPlayed ? "text-muted-foreground" : "text-neon-pink")} />
          <div className="text-left flex-1">
            <div className="font-display uppercase text-sm tracking-wide">
              {dailyPlayed ? "Today's Result" : "Daily Challenge"}
            </div>
            <p className="text-xs opacity-60 font-body mt-0.5">
              {dailyPlayed ? "Already played. View your result." : "5 songs. One chance. Don't bottle it."}
            </p>
          </div>
        </button>

        {/* Practice Mode */}
        <div className="p-4 rounded-lg border border-soft bg-card">
          <div className="flex items-center gap-2 mb-3">
            <Dumbbell className="w-4 h-4 text-neon-blue" />
            <span className="font-display uppercase text-sm text-neon-blue tracking-wider">Practice</span>
            <div className="flex gap-1.5 ml-auto">
              {ROUND_OPTIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setRounds(r)}
                  className={cn(
                    "px-3 py-1 rounded text-xs font-display transition-all",
                    rounds === r
                      ? "bg-neon-blue/15 text-neon-blue border border-neon-blue/40"
                      : "text-muted-foreground border border-transparent hover:border-soft"
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => onStart(rounds, difficulty)}
            className="w-full py-3 bg-neon-pink hover:opacity-90 text-white rounded-lg font-display uppercase tracking-[0.2em] text-sm transition-opacity"
          >
            Kick Off
          </button>
        </div>
      </div>

      {/* === Pitch line divider === */}
      <div className="relative z-10 w-full max-w-md pitch-line mb-4" />

      {/* === Difficulty selector === */}
      <div className="relative z-10 w-full max-w-md mb-6">
        <div className="text-xs text-muted-foreground font-display uppercase tracking-[0.2em] mb-2">
          Difficulty
        </div>
        <div className="flex gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={cn(
                "flex-1 py-2 px-2 rounded-lg border text-center transition-all",
                difficulty === d
                  ? "border-neon-pink bg-neon-pink/10 text-neon-pink"
                  : "border-soft bg-card text-muted-foreground hover:border-grey/30"
              )}
            >
              <div className="font-display text-[10px] sm:text-xs uppercase leading-tight tracking-wide whitespace-nowrap">
                <span className="hidden sm:inline">{DIFFICULTY_ICONS[d]} </span>{DIFFICULTY_LABELS[d]}
              </div>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground/60 font-body mt-1.5 italic">
          {DIFFICULTY_FLAVOUR[difficulty]}
        </p>
      </div>

      {/* Leaderboard */}
      <Link
        to="/leaderboard"
        className="relative z-10 w-full max-w-md p-3 rounded-lg border border-soft bg-card/40 hover:bg-card transition-all flex items-center gap-3"
      >
        <Trophy className="w-4 h-4 text-neon-pink flex-shrink-0" />
        <div>
          <span className="font-display uppercase text-xs text-foreground tracking-wide">Ballon'd'Tune</span>
          <span className="text-xs text-muted-foreground font-body ml-2">The leaderboard of legends</span>
        </div>
      </Link>
    </div>
  );
}
