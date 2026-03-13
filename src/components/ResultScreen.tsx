import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Share2, RotateCcw, Trophy, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import type { FifaSong } from "@/data/songs";
import { getFifaLabel } from "@/data/songs";
import type { Difficulty, GameMode, RoundResult, PreviewData } from "@/lib/types";
import { DIFFICULTY_LABELS, POINTS_BY_DIFFICULTY } from "@/lib/types";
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

function getGrade(correct: number, total: number): { label: string; color: string } {
  const pct = total > 0 ? (correct / total) * 100 : 0;
  if (pct >= 80) return { label: "WORLD CLASS", color: "text-gold" };
  if (pct >= 60) return { label: "PREMIER LEAGUE", color: "text-neon-cyan" };
  if (pct >= 40) return { label: "CHAMPIONSHIP", color: "text-orange-400" };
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

  // Check badges
  const [newBadges] = useState(() => checkAndUnlockBadges(roundResults, gameMode, difficulty));
  const allUnlocked = useMemo(() => getUnlockedBadges(), []);

  const handleSave = async () => {
    if (!name.trim()) return;
    setPlayerName(name.trim());
    try {
      await saveEntry({
        name: name.trim(),
        score,
        correct,
        totalRounds,
        date: getTodayStr(),
        mode: gameMode.type,
        difficulty,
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
      if (dailyResult) {
        text = generateDailyShareText(dailyResult);
      } else {
        text = `⚽🎵 Tiki-Tracka\nScore: ${score}pts\n${DIFFICULTY_LABELS[difficulty]}\n\nPlay: tiki-tracka.com`;
      }
    } else {
      text = `⚽🎵 Tiki-Tracka Practice\n${correct}/${totalRounds} correct — ${score}pts\n${DIFFICULTY_LABELS[difficulty]}\n\nPlay: tiki-tracka.com`;
    }
    navigator.clipboard.writeText(text).then(() => {
      toast.success("Copied to clipboard! " + SHARE_PROMPT);
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-8 px-4 stadium-glow">
      {/* Scoreboard */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
        className="w-full max-w-md bg-card border border-border rounded-xl p-6 text-center mb-6"
      >
        <h2 className="font-display text-xs text-muted-foreground uppercase tracking-[0.3em] mb-4">
          Full Time
        </h2>

        {/* Score Display */}
        <div className="flex items-center justify-center gap-6 mb-4">
          <div className="text-center">
            <div className="font-display text-4xl text-gold neon-text-gold">{score}</div>
            <div className="text-xs text-muted-foreground font-display uppercase">Points</div>
          </div>
          <div className="w-px h-12 bg-border" />
          <div className="text-center">
            <div className="font-display text-4xl text-foreground">{correct}/{totalRounds}</div>
            <div className="text-xs text-muted-foreground font-display uppercase">Correct</div>
          </div>
        </div>

        <div className={cn("font-display text-lg uppercase tracking-wider", grade.color)}>
          {grade.label}
        </div>

        {streak > 0 && gameMode.type === "daily" && (
          <div className="mt-2 text-sm text-gold">🔥 {streak}-day streak</div>
        )}
      </motion.div>

      {/* New Badges */}
      {newBadges.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full max-w-md mb-4"
        >
          <h3 className="font-display text-xs uppercase tracking-wider text-gold mb-2">Badge Unlocked!</h3>
          {newBadges.map((id) => {
            const badge = BADGES.find((b) => b.id === id);
            if (!badge) return null;
            return (
              <div key={id} className="bg-gold/10 border border-gold/30 rounded-lg p-3 flex items-center gap-3 mb-2">
                <span className="text-2xl">{badge.icon}</span>
                <div>
                  <div className="font-display text-sm text-gold">{badge.name}</div>
                  <div className="text-xs text-muted-foreground">{badge.description}</div>
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* Round Breakdown */}
      <div className="w-full max-w-md mb-4">
        <button
          onClick={() => setShowRounds(!showRounds)}
          className="w-full flex items-center justify-between p-3 bg-card/50 border border-border rounded-lg text-sm"
        >
          <span className="font-display uppercase text-xs tracking-wider text-muted-foreground">
            Round Breakdown
          </span>
          {showRounds ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showRounds && (
          <div className="mt-2 space-y-2">
            {roundResults.map((r, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-card/30 rounded-lg border border-border/50">
                {previews[i]?.artworkUrl && (
                  <img src={previews[i].artworkUrl!} alt="" className="w-10 h-10 rounded" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-body truncate">{roundSongs[i]?.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{roundSongs[i]?.artist}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className={cn("text-sm font-display", r.correct ? "text-pitch-light" : "text-destructive")}>
                    {r.correct ? `+${r.points}` : r.answered ? "MISS" : "TIMEOUT"}
                  </div>
                  <div className="text-xs text-muted-foreground">{roundSongs[i]?.fifaEdition}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Save Score */}
      {!saved && (
        <div className="w-full max-w-md mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name (for Ballon'd'Tune)"
              maxLength={20}
              className="flex-1 px-4 py-3 bg-card border border-border rounded-lg text-foreground font-body placeholder:text-muted-foreground/50 focus:outline-none focus:border-gold"
            />
            <button
              onClick={handleSave}
              disabled={!name.trim()}
              className="px-4 py-3 bg-gold/10 border border-gold text-gold font-display uppercase text-xs rounded-lg hover:bg-gold/20 transition-all disabled:opacity-30"
            >
              SAVE
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="w-full max-w-md flex gap-3">
        <button
          onClick={handleShare}
          className="flex-1 py-3 flex items-center justify-center gap-2 bg-card border border-border rounded-lg hover:bg-muted/30 transition-all"
        >
          <Share2 className="w-4 h-4" />
          <span className="font-display text-xs uppercase tracking-wider">Share</span>
        </button>

        {gameMode.type === "daily" ? (
          <Link
            to="/leaderboard"
            className="flex-1 py-3 flex items-center justify-center gap-2 bg-gold/10 border border-gold/50 rounded-lg hover:bg-gold/20 transition-all text-gold"
          >
            <Trophy className="w-4 h-4" />
            <span className="font-display text-xs uppercase tracking-wider">Ballon'd'Tune</span>
          </Link>
        ) : (
          <button
            onClick={onRestart}
            className="flex-1 py-3 flex items-center justify-center gap-2 bg-neon-cyan/10 border border-neon-cyan/50 rounded-lg hover:bg-neon-cyan/20 transition-all text-neon-cyan"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="font-display text-xs uppercase tracking-wider">Again</span>
          </button>
        )}
      </div>

      {gameMode.type === "daily" && (
        <p className="mt-6 text-sm text-muted-foreground font-body italic text-center">
          {COMEBACK_TOMORROW}
        </p>
      )}
    </div>
  );
}
