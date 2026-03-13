import { useState, useCallback, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { FifaSong } from "@/data/songs";
import { getRandomSongs } from "@/data/songs";
import { fetchAllPreviews } from "@/lib/deezer";
import StartScreen from "@/components/StartScreen";
import GameScreen from "@/components/GameScreen";
import ResultScreen from "@/components/ResultScreen";
import type { Difficulty, GameMode, RoundResult, PreviewData } from "@/lib/types";
import { getDailySongs, getTodayStr, hasPlayedToday, getDailyResult, saveDailyResult } from "@/lib/daily";
import { LOADING_MESSAGES } from "@/lib/copy";

type Phase = "start" | "loading" | "playing" | "results";

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const Index = () => {
  const [phase, setPhase] = useState<Phase>("start");
  const [roundSongs, setRoundSongs] = useState<FifaSong[]>([]);
  const [previews, setPreviews] = useState<PreviewData[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>("sunday-league");
  const [gameMode, setGameMode] = useState<GameMode>({ type: "practice", rounds: 5, difficulty: "sunday-league" });
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0]);

  // Rotate loading messages
  useEffect(() => {
    if (phase !== "loading") return;
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % LOADING_MESSAGES.length;
      setLoadingMsg(LOADING_MESSAGES[i]);
    }, 800);
    return () => clearInterval(interval);
  }, [phase]);

  const handleStart = useCallback(async (rounds: number, diff: Difficulty) => {
    setDifficulty(diff);
    setGameMode({ type: "practice", rounds, difficulty: diff });
    const selected = getRandomSongs(rounds);
    setRoundSongs(selected);
    setCurrentRound(0);
    setScore(0);
    setCorrectCount(0);
    setRoundResults([]);
    setPhase("loading");
    const data = await fetchAllPreviews(selected);
    setPreviews(data);
    setPhase("playing");
  }, []);

  const handleStartDaily = useCallback(async (diff: Difficulty) => {
    setDifficulty(diff);
    const todayStr = getTodayStr();

    // Already played today — show results
    if (hasPlayedToday()) {
      const result = getDailyResult(todayStr);
      if (result) {
        const songs = getDailySongs(todayStr);
        setRoundResults(result.results);
        setScore(result.score);
        setCorrectCount(result.results.filter(r => r.correct).length);
        setRoundSongs(songs);
        setGameMode({ type: "daily", date: todayStr });
        setDifficulty(result.difficulty as Difficulty);
        setPhase("loading");
        const data = await fetchAllPreviews(songs);
        setPreviews(data);
        setPhase("results");
        return;
      }
    }

    // New daily — 5 songs
    const songs = getDailySongs(todayStr);
    setRoundSongs(songs);
    setGameMode({ type: "daily", date: todayStr });
    setCurrentRound(0);
    setScore(0);
    setCorrectCount(0);
    setRoundResults([]);
    setPhase("loading");
    const data = await fetchAllPreviews(songs);
    setPreviews(data);
    setPhase("playing");
  }, []);

  const handleAnswer = useCallback(
    (result: RoundResult) => {
      if (result.correct) {
        setScore((s) => s + result.points);
        setCorrectCount((c) => c + 1);
      } else if (result.points > 0) {
        // Near-miss partial points
        setScore((s) => s + result.points);
      }
      setRoundResults((prev) => [...prev, result]);
      setTimeout(() => {
        if (currentRound + 1 >= roundSongs.length) {
          setPhase("results");
        } else {
          setCurrentRound((r) => r + 1);
        }
      }, 2500); // Delay to read feedback + trivia
    },
    [currentRound, roundSongs]
  );

  const handleRestart = useCallback(() => {
    setPhase("start");
    setRoundResults([]);
  }, []);

  // Save daily result
  useEffect(() => {
    if (phase === "results" && gameMode.type === "daily" && roundResults.length > 0) {
      const todayStr = getTodayStr();
      if (!getDailyResult(todayStr)) {
        saveDailyResult({
          date: todayStr,
          score,
          correct: correctCount > 0,
          results: roundResults,
          difficulty,
          completedAt: new Date().toISOString(),
        });
      }
    }
  }, [phase, gameMode, roundResults, score, correctCount, difficulty]);

  return (
    <div className="min-h-screen bg-background stadium-glow">
      <AnimatePresence mode="wait">
        {phase === "start" && (
          <motion.div key="start" {...pageVariants} transition={{ duration: 0.3 }}>
            <StartScreen
              onStart={handleStart}
              onStartDaily={handleStartDaily}
              dailyPlayed={hasPlayedToday()}
            />
          </motion.div>
        )}

        {phase === "loading" && (
          <motion.div
            key="loading"
            {...pageVariants}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center justify-center min-h-screen gap-4"
          >
            <div className="w-10 h-10 border-2 border-neon-pink border-t-transparent rounded-full animate-spin" />
            <p className="font-display text-sm tracking-[0.3em] text-neon-pink/70 animate-pulse uppercase">
              {loadingMsg}
            </p>
          </motion.div>
        )}

        {phase === "playing" && roundSongs[currentRound] && (
          <motion.div
            key="playing"
            {...pageVariants}
            transition={{ duration: 0.3 }}
            className="flex items-center justify-center min-h-screen py-8 px-4"
          >
            <GameScreen
              key={`round-${currentRound}`}
              song={roundSongs[currentRound]}
              previewUrl={previews[currentRound]?.previewUrl ?? null}
              artworkUrl={previews[currentRound]?.artworkUrl ?? null}
              round={currentRound + 1}
              totalRounds={roundSongs.length}
              difficulty={difficulty}
              onAnswer={handleAnswer}
              previousResults={roundResults}
            />
          </motion.div>
        )}

        {phase === "results" && (
          <motion.div key="results" {...pageVariants} transition={{ duration: 0.3 }}>
            <ResultScreen
              score={score}
              correct={correctCount}
              totalRounds={roundSongs.length}
              onRestart={handleRestart}
              gameMode={gameMode}
              roundResults={roundResults}
              roundSongs={roundSongs}
              difficulty={difficulty}
              previews={previews}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Index;
