import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, Music, Clock } from "lucide-react";
import type { FifaSong } from "@/data/songs";
import { getYearOptions, getFifaLabel } from "@/data/songs";
import type { Difficulty, RoundResult } from "@/lib/types";
import { POINTS_BY_DIFFICULTY, DIFFICULTY_LABELS } from "@/lib/types";
import { playCorrectSound, playWrongSound, playTimeoutSound } from "@/lib/sounds";
import { getRandomCopy, CORRECT_RESPONSES, WRONG_RESPONSES, EL_CLASICO_FAIL_RESPONSES, TIMEOUT_RESPONSES } from "@/lib/copy";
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
}

export default function GameScreen({ song, previewUrl, artworkUrl, round, totalRounds, difficulty, onAnswer }: Props) {
  const [yearOptions] = useState(() => getYearOptions(song.fifaYear));
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [typedYear, setTypedYear] = useState("");
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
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

  const handleTimeout = useCallback(() => {
    if (answered) return;
    setAnswered(true);
    setIsCorrect(false);
    setFeedback(getRandomCopy(TIMEOUT_RESPONSES));
    playTimeoutSound();
    onAnswer({
      songId: song.id,
      answered: false,
      correct: false,
      guessedYear: null,
      correctYear: song.fifaYear,
      points: 0,
    });
  }, [answered, song, onAnswer]);

  const submitGuess = useCallback((guessedYear: number) => {
    if (answered) return;
    if (timerRef.current) clearInterval(timerRef.current);

    const correct = guessedYear === song.fifaYear;
    const points = correct ? POINTS_BY_DIFFICULTY[difficulty] : 0;

    setAnswered(true);
    setSelectedYear(guessedYear);
    setIsCorrect(correct);

    if (correct) {
      playCorrectSound();
      setFeedback(getRandomCopy(CORRECT_RESPONSES));
    } else {
      playWrongSound();
      if (difficulty === "el-clasico") {
        setFeedback(getRandomCopy(EL_CLASICO_FAIL_RESPONSES));
      } else {
        setFeedback(getRandomCopy(WRONG_RESPONSES));
      }
    }

    onAnswer({
      songId: song.id,
      answered: true,
      correct,
      guessedYear,
      correctYear: song.fifaYear,
      points,
    });
  }, [answered, song, difficulty, onAnswer]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const yearStr = typedYear.trim().replace(/[^0-9]/g, "");
    let year = parseInt(yearStr, 10);
    // Handle shorthand: "15" -> 2015, "98" -> 1998
    if (year < 100) {
      year = year >= 95 ? 1900 + year : 2000 + year;
    }
    if (!isNaN(year)) submitGuess(year);
  };

  // Audio
  const toggleAudio = () => {
    if (!audioRef.current) {
      if (!previewUrl) return;
      audioRef.current = new Audio(previewUrl);
      audioRef.current.onended = () => setIsPlaying(false);
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const timeLeft = Math.max(0, MAX_TIME_MS - elapsed);
  const progress = 1 - elapsed / MAX_TIME_MS;

  return (
    <div className="w-full max-w-lg mx-auto animate-slide-in">
      {/* Round indicator */}
      <div className="flex justify-between items-center mb-4 text-sm">
        <span className="font-display text-muted-foreground uppercase tracking-wider">
          Round {round}/{totalRounds}
        </span>
        <span className="font-display text-gold uppercase tracking-wider text-xs">
          {DIFFICULTY_LABELS[difficulty]}
        </span>
      </div>

      {/* Timer bar */}
      <div className="w-full h-1.5 bg-muted rounded-full mb-6 overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-100",
            progress > 0.5 ? "bg-gold" : progress > 0.25 ? "bg-orange-400" : "bg-destructive"
          )}
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {/* Song Card */}
      <div className="bg-card border border-border rounded-xl p-6 mb-6 text-center relative overflow-hidden">
        {artworkUrl && (
          <div className="absolute inset-0 opacity-10">
            <img src={artworkUrl} alt="" className="w-full h-full object-cover blur-2xl" />
          </div>
        )}
        <div className="relative z-10">
          <Music className="w-8 h-8 text-gold mx-auto mb-3 opacity-50" />
          <h2 className="font-display text-2xl md:text-3xl text-foreground uppercase leading-tight mb-2">
            {song.title}
          </h2>
          {showArtist && (
            <p className="text-lg text-muted-foreground font-body">
              {song.artist}
            </p>
          )}
          {!showArtist && !answered && (
            <p className="text-sm text-muted-foreground/50 italic font-body">
              Artist hidden. Good luck, mate.
            </p>
          )}
          {answered && !showArtist && (
            <p className="text-lg text-muted-foreground font-body">{song.artist}</p>
          )}
        </div>
      </div>

      {/* Audio Player */}
      {previewUrl && (
        <button
          onClick={toggleAudio}
          className="w-full mb-6 py-3 flex items-center justify-center gap-2 bg-card border border-border rounded-lg hover:bg-muted/30 transition-all text-sm"
        >
          {isPlaying ? <Pause className="w-4 h-4 text-neon-cyan" /> : <Play className="w-4 h-4 text-neon-cyan" />}
          <span className="font-display text-neon-cyan uppercase tracking-wider text-xs">
            {isPlaying ? "Pause" : "Have a Listen, Mate"}
          </span>
        </button>
      )}

      {/* Answer Area */}
      {!answered ? (
        <div>
          {isTextInput ? (
            <form onSubmit={handleTextSubmit} className="flex gap-2">
              <input
                type="text"
                value={typedYear}
                onChange={(e) => setTypedYear(e.target.value)}
                placeholder="Type the year (e.g. 2015 or 15)"
                className="flex-1 px-4 py-3 bg-card border border-border rounded-lg text-foreground font-body placeholder:text-muted-foreground/50 focus:outline-none focus:border-gold"
                autoFocus
              />
              <button
                type="submit"
                className="px-6 py-3 bg-gold/10 border border-gold text-gold font-display uppercase text-sm rounded-lg hover:bg-gold/20 transition-all"
              >
                SUBMIT
              </button>
            </form>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {yearOptions.map((year) => (
                <button
                  key={year}
                  onClick={() => submitGuess(year)}
                  className="py-4 px-3 bg-card border border-border rounded-lg font-display text-lg text-foreground hover:border-gold hover:bg-gold/5 transition-all uppercase"
                >
                  {getFifaLabel(year)}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Feedback */
        <div className={cn(
          "p-4 rounded-xl border text-center animate-score-reveal",
          isCorrect
            ? "bg-pitch/20 border-pitch-light text-pitch-light"
            : "bg-destructive/10 border-destructive/50 text-destructive"
        )}>
          <div className="font-display text-xl uppercase mb-2">
            {isCorrect ? "GOAL!" : "OFFSIDE!"}
          </div>
          <div className="text-sm font-body mb-2 text-foreground/80">{feedback}</div>
          <div className="text-xs text-muted-foreground font-body">
            Correct answer: <span className="text-gold font-display">{song.fifaEdition}</span>
          </div>
          {selectedYear && !isCorrect && (
            <div className="text-xs text-muted-foreground/60 mt-1 font-body">
              Your guess: {getFifaLabel(selectedYear)}
            </div>
          )}
        </div>
      )}

      {/* Timer display */}
      {!answered && (
        <div className="mt-4 text-center">
          <div className="flex items-center justify-center gap-1 text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span className="font-display text-xs tabular-nums">
              {Math.ceil(timeLeft / 1000)}s
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
