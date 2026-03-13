import type { LeaderboardEntry } from "@/lib/types";

const NAME_KEY = "tiki-tracka-player-name";

async function fetchLeaderboard(params: Record<string, string>): Promise<LeaderboardEntry[]> {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`/api/leaderboard?${qs}`);
  if (!res.ok) throw new Error("Failed to fetch leaderboard");
  return res.json();
}

export async function getTopAllTime(limit = 20): Promise<LeaderboardEntry[]> {
  return fetchLeaderboard({ tab: "all", limit: String(limit) });
}

export async function getTopDaily(dateStr: string, limit = 20): Promise<LeaderboardEntry[]> {
  return fetchLeaderboard({ tab: "daily", date: dateStr, limit: String(limit) });
}

export async function getTopWeekly(limit = 20): Promise<LeaderboardEntry[]> {
  return fetchLeaderboard({ tab: "weekly", limit: String(limit) });
}

export async function saveEntry(entry: LeaderboardEntry): Promise<LeaderboardEntry[]> {
  const res = await fetch("/api/leaderboard/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(entry),
  });
  if (!res.ok) throw new Error("Failed to submit score");
  return res.json();
}

export function getPlayerName(): string {
  return localStorage.getItem(NAME_KEY) || "";
}

export function setPlayerName(name: string): void {
  localStorage.setItem(NAME_KEY, name);
}
