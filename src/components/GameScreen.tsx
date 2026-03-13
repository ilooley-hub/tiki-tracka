import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, Zap } from "lucide-react";
import { motion } from "framer-motion";
import type { FifaSong } from "@/data/songs";
import { getYearOptions, getFifaLabel } from "@/data/songs";
import type { Difficulty, RoundResult } from "@/lib/types";
import { POINTS_BY_DIFFICULTY, DIFFICULTY_LABELS } from "@/lib/types";
import { playCorrectSound, playWrongSound, playTimeoutSound } from "@/lib/sounds";
import {
  getRandomCopy, CORRECT_RESPONSES, WRONG_RESPONSES, EL_CLASICO_FAIL_RESPONSES,
  TIMEOUT_RESPONSES, NEAR_MISS_RESPONSES, FIFA_TRIVIA,
} from "@/lib/copy";
import { cn } from "@/lib/utils";

const MAX_TIME_MS = 20000;

interface Props {
  song: FifaSong;
  previewUrl: string | null;
  artworkUrl: string | null;
  round: number;
  totalRounds: number;
  difficulty: Difficulty;
  onAnswer: (result: RoundResult) => void;
  /** Previous round results for progress pips */
  previousResults: RoundResult[];
}

function getSpeedBonus(timeMs: number, basePoints: number): number {
  if (timeMs < 5000) return Math.round(basePoints * 0.5);
  if (timeMs < 10000) return Math.round(basePoints * 0.25);
  return 0;
}

function getNearMissPoints(diff: number, basePoints: number): number {
  if (diff === 1) return Math.round(basePoints * 0.5);
  if (diff === 2) return Math.round(basePoints * 0.25);
  return 0;
}

export default function GameScreen({
  song, previewUrl, artworkUrl, round, totalRounds, difficulty, onAnswer, previousResults
}: Props) {
  const [yearOptions] = useState(() => getYearOptions(song.fifaYear));
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [typedYear, setTypedYear] = useState("");
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isNearMiss, setIsNearMiss] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedBonusPts, setSpeedBonusPts] = useState(0);
  const [earnedPoints, setEarnedPoints] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef(Date.now());

  const isTextInput = difficulty === "champions-league" || difficulty === "el-clasico";
  const showArtist = difficulty !== "el-clasico";

  // Timer
  useEffect(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const ms = Date.now() - startTimeRef.current;
      setElapsed(ms);
      if (ms >= MAX_TIME_MS) {
        clearInterval(timerRef.current!);
        handleTimeout();
      }
    }, 50);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  // Auto-play audio on mount
  useEffect(() => {
    if (!previewUrl) return;
    const audio = new Audio(previewUrl);
    audioRef.current = audio;
    audio.onended = () => setIsPlaying(false);
    audio.play().then(() => setIsPlaying(true)).catch(() => {});
    return () => { audio.pause(); audioRef.current = null; };
  }, [previewUrl]);

  const handleTimeout = useCallback(() => {
    if (answered) return;
    setAnswered(true);
    setIsCorrect(false);
    setFeedback(getRandomCopy(TIMEOUT_RESPONSES));
    playTimeoutSound();
    const timeMs = Date.now() - startTimeRef.current;
    onAnswer({
      songId: song.id, answered: false, correct: false,
      guessedYear: null, correctYear: song.fifaYear,
      points: 0, speedBonus: 0, timeMs,
    });
  }, [answered, song, onAnswer]);

  const submitGuess = useCallback((guessedYear: number) => {
    if (answered) return;
    if (timerRef.current) clearInterval(timerRef.current);

    const timeMs = Date.now() - startTimeRef.current;
    const basePoints = POINTS_BY_DIFFICULTY[difficulty];
    const yearDiff = Math.abs(guessedYear - song.fifaYear);
    const correct = yearDiff === 0;
    const nearMiss = !correct && yearDiff <= 2;

    let points = 0;
    let bonus = 0;

    if (correct) {
      points = basePoints;
      bonus = getSpeedBonus(timeMs, basePoints);
      points += bonus;
      playCorrectSound();
      setFeedback(getRandomCopy(CORRECT_RESPONSES));
    } else if (nearMiss) {
      points = getNearMissPoints(yearDiff, basePoints);
      playCorrectSound(); // satisfying partial sound
      setFeedback(getRandomCopy(NEAR_MISS_RESPONSES));
    } else {
      playWrongSound();
      setFeedback(
        difficulty === "el-clasico"
          ? getRandomCopy(EL_CLASICO_FAIL_RESPONSES)
          : getRandomCopy(WRONG_RESPONSES)
      );
    }

    setAnswered(true);
    setSelectedYear(guessedYear);
    setIsCorrect(correct);
    setIsNearMiss(nearMiss);
    setSpeedBonusPts(bonus);
    setEarnedPoints(points);

    onAnswer({
      songId: song.id, answered: true, correct,
      guessedYear, correctYear: song.fifaYear,
      points, speedBonus: bonus, timeMs,
    });
  }, [answered, song, difficulty, onAnswer]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const yearStr = typedYear.trim().replace(/[^0-9]/g, "");
    let year = parseInt(yearStr, 10);
    if (year < 100) year = year >= 95 ? 1900 + year : 2000 + year;
    if (!isNaN(year)) submitGuess(year);
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const timeLeft = Math.max(0, MAX_TIME_MS - elapsed);
  const progress = 1 - elapsed / MAX_TIME_MS;
  const trivia = FIFA_TRIVIA[song.fifaYear];

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-lg mx-auto"
    >
      {/* Progress pips + difficulty badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex gap-1.5">
          {Array.from({ length: totalRounds }).map((_, i) => {
            const prev = previousResults[i];
            const isCurrent = i === round - 1;
            return (
              <div
                key={i}
                className={cn(
                  "w-2.5 h-2.5 rounded-full border transition-all",
                  isCurrent && "border-neon-pink animate-pulse-glow scale-125",
                  !isCurrent && prev?.correct && "bg-green-400 border-green-400",
                  !isCurrent && prev && !prev.correct && "bg-destructive border-destructive",
                  !isCurrent && !prev && "border-soft bg-transparent",
                )}
              />
            );
          })}
        </div>
        <span className="font-display text-[10px] uppercase tracking-widest px-2 py-0.5 rounded border border-neon-pink/30 text-neon-pink">
          {DIFFICULTY_LABELS[difficulty]}
        </span>
      </div>

      {/* Timer bar */}
      <div className="w-full h-1 bg-soft rounded-full mb-5 overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-100",
            progress > 0.5 ? "bg-neon-pink" : progress > 0.25 ? "bg-orange-400" : "bg-destructive"
          )}
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {/* Song Card */}
      <div className="bg-card border border-soft rounded-xl p-5 mb-4 text-center relative overflow-hidden">
        {/* Blurred artwork bg with vignette */}
        {artworkUrl && (
          <>
            <div className="absolute inset-0 opacity-[0.15]">
              <img src={artworkUrl} alt="" className="w-full h-full object-cover blur-2xl scale-125" />
            </div>
            <div className="absolute inset-0 bg-gradient-radial from-transparent to-card" />
          </>
        )}
        <div className="relative z-10">
          {/* Artwork image */}
          {artworkUrl && (
            <img
              src={artworkUrl}
              alt=""
              className="w-24 h-24 rounded-lg mx-auto mb-3 object-cover shadow-lg shadow-black/50"
            />
          )}
          <h2 className="font-display text-2xl md:text-3xl text-foreground uppercase leading-tight mb-1 tracking-wide">
            {song.title}
          </h2>
          {showArtist && (
            <p className="text-sm text-muted-foreground font-body">{song.artist}</p>
          )}
          {!showArtist && !answered && (
            <p className="text-xs text-muted-foreground/50 italic font-body">Artist hidden. Good luck, mate.</p>
          )}
          {answered && !showArtist && (
            <p className="text-sm text-muted-foreground font-body">{song.artist}</p>
          )}
        </div>
      </div>

      {/* Audio toggle */}
      {previewUrl && (
        <button
          onClick={toggleAudio}
          className="w-full mb-4 py-2 flex items-center justify-center gap-2 bg-card border border-neon-blue/30 hover:border-neon-blue/60 rounded-lg transition-all"
        >
          {isPlaying
            ? <Pause className="w-3.5 h-3.5 text-neon-blue" />
            : <Play className="w-3.5 h-3.5 text-neon-blue" />}
          <span className="font-display text-neon-blue uppercase tracking-widest text-[10px]">
            {isPlaying ? "Pause" : "Play"}
          </span>
        </button>
      )}

      {/* Answer area */}
      {!answered ? (
        <div>
          {isTextInput ? (
            <form onSubmit={handleTextSubmit} className="flex gap-2">
              <input
                type="text"
                value={typedYear}
                onChange={(e) => setTypedYear(e.target.value)}
                placeholder="Type the year (e.g. 2015)"
                className="flex-1 px-4 py-3 bg-card border border-soft rounded-lg text-foreground font-body placeholder:text-muted-foreground/40 focus:outline-none focus:border-neon-pink transition-colors"
                autoFocus
              />
              <button
                type="submit"
                className="px-5 py-3 bg-neon-pink hover:opacity-90 text-white font-display uppercase text-sm rounded-lg transition-opacity"
              >
                Submit
              </button>
            </form>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {yearOptions.map((year) => (
                <button
                  key={year}
                  onClick={() => submitGuess(year)}
                  className="py-3.5 bg-card border border-soft rounded-lg font-display text-base text-foreground hover:border-neon-pink hover:text-neon-pink transition-all uppercase"
                >
                  {getFifaLabel(year)}
                </button>
              ))}
            </div>
          )}
          {/* Timer countdown */}
          <div className="mt-3 text-center text-muted-foreground font-display text-xs tabular-nums">
            {Math.ceil(timeLeft / 1000)}s
          </div>
        </div>
      ) : (
        /* Feedback */
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={cn(
            "p-4 rounded-xl border text-center",
            isCorrect && "bg-green-950/60 border-green-500/40",
            isNearMiss && "bg-amber-950/40 border-amber-500/40",
            !isCorrect && !isNearMiss && "bg-destructive/10 border-destructive/40",
          )}
        >
          <div className={cn(
            "font-display text-xl uppercase mb-1",
            isCorrect && "text-green-400",
            isNearMiss && "text-amber-400",
            !isCorrect && !isNearMiss && "text-destructive",
          )}>
            {isCorrect ? "GOAL!" : isNearMiss ? "CLOSE!" : "OFFSIDE!"}
          </div>
          <div className="text-sm font-body mb-1.5 text-foreground/80">{feedback}</div>

          {/* Near miss detail */}
          {isNearMiss && selectedYear && (
            <div className="text-xs text-amber-400/80 font-body mb-1">
              Off by {Math.abs(selectedYear - song.fifaYear)} year{Math.abs(selectedYear - song.fifaYear) > 1 ? "s" : ""} — {earnedPoints}pts
            </div>
          )}

          {/* Speed bonus */}
          {isCorrect && speedBonusPts > 0 && (
            <div className="text-xs text-neon-blue font-display flex items-center justify-center gap-1 mb-1">
              <Zap className="w-3 h-3" /> SPEED BONUS +{speedBonusPts}
            </div>
          )}

          <div className="text-xs text-muted-foreground font-body">
            Correct: <span className="text-neon-pink font-display">{song.fifaEdition}</span>
          </div>
          {selectedYear && !isCorrect && !isNearMiss && (
            <div className="text-xs text-muted-foreground/60 mt-0.5 font-body">
              Your guess: {getFifaLabel(selectedYear)}
            </div>
          )}

          {/* Trivia */}
          {trivia && (
            <div className="mt-3 pt-2 border-t border-soft">
              <p className="text-xs text-muted-foreground/70 font-body italic">{trivia}</p>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
