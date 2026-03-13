import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Trophy, Calendar, Timer } from "lucide-react";
import { Link } from "react-router-dom";
import { getTopAllTime, getTopDaily, getTopWeekly } from "@/lib/leaderboard";
import { getTodayStr } from "@/lib/daily";
import { LEADERBOARD_EMPTY } from "@/lib/copy";
import { cn } from "@/lib/utils";

type Tab = "all" | "daily" | "weekly";

const RANK_STYLES: Record<number, string> = {
  1: "text-gold",
  2: "text-gray-300",
  3: "text-orange-400",
};

export default function Leaderboard() {
  const [tab, setTab] = useState<Tab>("all");
  const todayStr = getTodayStr();

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["leaderboard", tab, todayStr],
    queryFn: () => {
      switch (tab) {
        case "daily": return getTopDaily(todayStr);
        case "weekly": return getTopWeekly();
        default: return getTopAllTime();
      }
    },
  });

  return (
    <div className="min-h-screen py-8 px-4 stadium-glow">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="p-2 hover:bg-card rounded-lg transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-display text-2xl text-gold uppercase neon-text-gold">Ballon'd'Tune</h1>
            <p className="text-xs text-muted-foreground font-body">The leaderboard of legends</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-card/50 rounded-lg p-1 border border-border">
          {([
            { key: "all" as Tab, label: "All-Time", icon: Trophy },
            { key: "daily" as Tab, label: "Today", icon: Calendar },
            { key: "weekly" as Tab, label: "This Week", icon: Timer },
          ]).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                "flex-1 py-2 px-3 rounded-md flex items-center justify-center gap-1.5 text-xs font-display uppercase tracking-wider transition-all",
                tab === key
                  ? "bg-gold/10 text-gold border border-gold/30"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Empty */}
        {!isLoading && entries.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="w-10 h-10 text-gold/30 mx-auto mb-3" />
            <p className="text-muted-foreground font-body text-sm italic">{LEADERBOARD_EMPTY}</p>
          </div>
        )}

        {/* Entries */}
        {!isLoading && entries.length > 0 && (
          <div className="space-y-2">
            {entries.map((entry, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-3 bg-card/50 border border-border rounded-lg"
              >
                <div className={cn("font-display text-lg w-8 text-center", RANK_STYLES[i + 1] || "text-muted-foreground")}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-body text-sm truncate">{entry.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {entry.correct}/{entry.totalRounds} correct
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-lg text-gold">{entry.score}</div>
                  <div className="text-xs text-muted-foreground uppercase">{entry.difficulty?.replace("-", " ")}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
