import type { PreviewData } from "@/lib/types";

async function fetchSongData(query: string): Promise<PreviewData> {
  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=1`;
    const res = await fetch(url);
    const data = await res.json();
    const result = data?.results?.[0];
    return {
      previewUrl: result?.previewUrl ?? null,
      artworkUrl: result?.artworkUrl100?.replace("100x100", "300x300") ?? null,
    };
  } catch (err) {
    console.error("iTunes fetch failed for:", query, err);
    return { previewUrl: null, artworkUrl: null };
  }
}

export async function fetchAllPreviews(
  songs: { title: string; artist: string }[]
): Promise<PreviewData[]> {
  return Promise.all(
    songs.map((s) => fetchSongData(`${s.artist} ${s.title}`))
  );
}

export async function fetchPreview(title: string, artist: string): Promise<PreviewData> {
  return fetchSongData(`${artist} ${title}`);
}
