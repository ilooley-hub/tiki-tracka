import { useState, useEffect, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { Share2, RotateCcw, Trophy, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import type { FifaSong } from "@/data/songs";
import { getFifaLabel } from "@/data/songs";
import type { Difficulty, GameMode, RoundResult, PreviewData } from "@/lib/types";
import { DIFFICULTY_LABELS } from "@/lib/types";
import { saveEntry, getPlayerName, setPlayerName } from "@/lib/leaderboard";
import { checkAndUnlockBadges, getUnlockedBadges, BADGES } from "@/lib/achievements";
import { getTodayStr, getDailyStreak, generateDailyShareText, getDailyResult } from "@/lib/daily";
import { SHARE_PROMPT, COMEBACK_TOMORROW } from "@/lib/copy";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface Props {
  score: number;
  correct: number;
  totalRounds: number;
  onRestart: () => void;
  gameMode: GameMode;
  roundResults: RoundResult[];
  roundSongs: FifaSong[];
  difficulty: Difficulty;
  previews: PreviewData[];
}

function useCountUp(target: number, duration = 1500): number {
  const [value, setValue] = useState(0);
  const startRef = useRef(0);
  const rafRef = useRef(0);

  useEffect(() => {
    startRef.current = performance.now();
    function tick(now: number) {
      const elapsed = now - startRef.current;
      const t = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(eased * target));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return value;
}

function getGrade(correct: number, total: number): { label: string; color: string } {
  const pct = total > 0 ? (correct / total) * 100 : 0;
  if (pct >= 80) return { label: "WORLD CLASS", color: "text-neon-pink" };
  if (pct >= 50) return { label: "PREMIER LEAGUE", color: "text-neon-blue" };
  return { label: "LEAGUE TWO", color: "text-destructive" };
}

export default function ResultScreen({
  score, correct, totalRounds, onRestart, gameMode, roundResults, roundSongs, difficulty, previews
}: Props) {
  const [name, setName] = useState(getPlayerName());
  const [saved, setSaved] = useState(false);
  const [showRounds, setShowRounds] = useState(false);
  const grade = getGrade(correct, totalRounds);
  const streak = getDailyStreak();

  const animatedScore = useCountUp(score);
  const animatedCorrect = useCountUp(correct, 1000);

  const [newBadges] = useState(() => checkAndUnlockBadges(roundResults, gameMode, difficulty));

  const handleSave = async () => {
    if (!name.trim()) return;
    setPlayerName(name.trim());
    try {
      await saveEntry({
        name: name.trim(), score, correct, totalRounds,
        date: getTodayStr(), mode: gameMode.type, difficulty,
      });
      setSaved(true);
      toast.success("Score submitted to Ballon'd'Tune!");
    } catch {
      toast.error("Failed to save score. Try again.");
    }
  };

  const handleShare = () => {
    let text: string;
    if (gameMode.type === "daily") {
      const dailyResult = getDailyResult(getTodayStr());
      text = dailyResult
        ? generateDailyShareText(dailyResult)
        : `\u26BD\uD83C\uDFB5 Tiki-Tracka\n${correct}/${totalRounds} \u2014 ${score}pts\n${DIFFICULTY_LABELS[difficulty]}\n\nPlay: tiki-tracka.com`;
    } else {
      text = `\u26BD\uD83C\uDFB5 Tiki-Tracka Practice\n${correct}/${totalRounds} correct \u2014 ${score}pts\n${DIFFICULTY_LABELS[difficulty]}\n\nPlay: tiki-tracka.com`;
    }
    navigator.clipboard.writeText(text).then(() => {
      toast.success("Copied to clipboard! " + SHARE_PROMPT);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen flex flex-col items-center py-8 px-4 bg-background"
    >
      {/* Scoreboard */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        className="w-full max-w-md bg-card border border-soft rounded-xl p-6 text-center mb-5"
      >
        <h2 className="font-display text-xs text-muted-foreground uppercase tracking-[0.3em] mb-5">
          Full Time
        </h2>

        <div className="flex items-center justify-center gap-8 mb-4">
          <div className="text-center">
            <div className="font-display text-5xl text-neon-pink neon-text-pink leading-none tabular-nums">
              {animatedScore}
            </div>
            <div className="text-xs text-muted-foreground font-display uppercase tracking-wider mt-1">Points</div>
          </div>
          <div className="w-px h-14 bg-soft" />
          <div className="text-center">
            <div className="font-display text-5xl text-foreground leading-none tabular-nums">
              {animatedCorrect}/{totalRounds}
            </div>
            <div className="text-xs text-muted-foreground font-display uppercase tracking-wider mt-1">Correct</div>
          </div>
        </div>

        <div className={cn("font-display text-lg uppercase tracking-widest", grade.color)}>
          {grade.label}
        </div>

        {streak > 0 && gameMode.type === "daily" && (
          <div className="mt-2 text-sm text-neon-pink font-display uppercase tracking-wider">
            \uD83D\uDD25 {streak}-day streak
          </div>
        )}
      </motion.div>

      {/* Progress pips summary */}
      <div className="flex gap-1.5 mb-5">
        {roundResults.map((r, i) => (
          <div
            key={i}
            className={cn(
              "w-3 h-3 rounded-full",
              r.correct ? "bg-green-400" : "bg-destructive"
            )}
          />
        ))}
      </div>

      {/* New badges */}
      {newBadges.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full max-w-md mb-4"
        >
          <h3 className="font-display text-xs uppercase tracking-wider text-neon-pink mb-2">Badge Unlocked!</h3>
          {newBadges.map((id) => {
            const badge = BADGES.find((b) => b.id === id);
            if (!badge) return null;
            return (
              <div key={id} className="bg-neon-pink/10 border border-neon-pink/30 rounded-lg p-3 flex items-center gap-3 mb-2">
                <span className="text-2xl">{badge.icon}</span>
                <div>
                  <div className="font-display text-sm text-neon-pink">{badge.name}</div>
                  <div className="text-xs text-muted-foreground">{badge.description}</div>
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* Round breakdown */}
      <div className="w-full max-w-md mb-4">
        <button
          onClick={() => setShowRounds(!showRounds)}
          className="w-full flex items-center justify-between p-3 bg-card border border-soft rounded-lg text-sm hover:bg-card/80 transition-colors"
        >
          <span className="font-display uppercase text-xs tracking-wider text-muted-foreground">Round Breakdown</span>
          {showRounds ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        {showRounds && (
          <div className="mt-2 space-y-1.5">
            {roundResults.map((r, i) => (
              <div key={i} className="flex items-center gap-3 p-2.5 bg-card border border-soft/50 rounded-lg">
                {previews[i]?.artworkUrl && (
                  <img src={previews[i].artworkUrl!} alt="" className="w-9 h-9 rounded object-cover flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-body truncate text-foreground">{roundSongs[i]?.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{roundSongs[i]?.artist}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className={cn("text-sm font-display", r.correct ? "text-green-400" : "text-destructive")}>
                    {r.correct ? `+${r.points}` : r.answered ? "MISS" : "TIMEOUT"}
                  </div>
                  {r.speedBonus > 0 && <div className="text-[10px] text-neon-blue font-display">+{r.speedBonus} speed</div>}
                  <div className="text-xs text-muted-foreground">{roundSongs[i]?.fifaEdition}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Save score */}
      {!saved && (
        <div className="w-full max-w-md mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name (for Ballon'd'Tune)"
              maxLength={20}
              className="flex-1 px-4 py-3 bg-card border border-soft rounded-lg text-foreground font-body placeholder:text-muted-foreground/40 focus:outline-none focus:border-neon-pink transition-colors"
            />
            <button
              onClick={handleSave}
              disabled={!name.trim()}
              className="px-4 py-3 bg-neon-pink hover:opacity-90 text-white font-display uppercase text-xs rounded-lg transition-opacity disabled:opacity-30"
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="w-full max-w-md flex gap-3">
        <button
          onClick={handleShare}
          className="flex-1 py-3 flex items-center justify-center gap-2 bg-card border border-soft hover:border-grey/40 rounded-lg transition-colors"
        >
          <Share2 className="w-4 h-4 text-muted-foreground" />
          <span className="font-display text-xs uppercase tracking-wider text-foreground">Share</span>
        </button>
        {gameMode.type === "daily" ? (
          <Link
            to="/leaderboard"
            className="flex-1 py-3 flex items-center justify-center gap-2 bg-neon-pink/10 border border-neon-pink/40 hover:bg-neon-pink/20 rounded-lg transition-colors text-neon-pink"
          >
            <Trophy className="w-4 h-4" />
            <span className="font-display text-xs uppercase tracking-wider">Ballon'd'Tune</span>
          </Link>
        ) : (
          <button
            onClick={onRestart}
            className="flex-1 py-3 flex items-center justify-center gap-2 bg-neon-blue/10 border border-neon-blue/40 hover:bg-neon-blue/20 rounded-lg transition-colors text-neon-blue"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="font-display text-xs uppercase tracking-wider">Again</span>
          </button>
        )}
      </div>

      {gameMode.type === "daily" && (
        <p className="mt-5 text-sm text-muted-foreground font-body italic text-center">{COMEBACK_TOMORROW}</p>
      )}
    </motion.div>
  );
}
