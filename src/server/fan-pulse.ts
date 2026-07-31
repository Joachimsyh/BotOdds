const YOUTUBE_COMMENTS_DATASET = "gd_lk9q0ew71spt1mxywf";

export const proLeagueVideoUrls = [
  "https://www.youtube.com/watch?v=sUVfhWiLynU",
  "https://www.youtube.com/watch?v=xOOMHMxjsXg",
  "https://www.youtube.com/watch?v=t5VkvQfAg7k",
  "https://www.youtube.com/watch?v=GCU2BNN7jF4"
];

const robots = ["End Game", "Hydra", "SawBlaze", "Witch Doctor"] as const;
const positiveWords = ["win", "wins", "great", "love", "amazing", "best", "goat", "strong", "dominate", "destroy", "hype", "favorite", "favourite"];
const negativeWords = ["lose", "loses", "lost", "washed", "weak", "boring", "sucks", "bad", "disappointing", "hate", "terrible"];

type BrightDataComment = { comment_text?: string };

export type FanPulse = { robot: string; score: number | null; sampleSize: number; positive: number; neutral: number; negative: number };

function hasWord(text: string, words: string[]) {
  return words.some((word) => new RegExp(`\\b${word}\\b`, "i").test(text));
}

export function scoreFanPulse(comments: BrightDataComment[]) {
  return robots.map((robot): FanPulse => {
    const related = comments.filter((comment) => comment.comment_text?.toLowerCase().includes(robot.toLowerCase()));
    let positive = 0;
    let negative = 0;
    for (const comment of related) {
      const text = comment.comment_text ?? "";
      if (hasWord(text, positiveWords)) positive += 1;
      if (hasWord(text, negativeWords)) negative += 1;
    }
    const neutral = related.length - positive - negative;
    const score = related.length === 0 ? null : Math.max(0, Math.min(100, Math.round(50 + (50 * (positive - negative)) / related.length)));
    return { robot, score, sampleSize: related.length, positive, neutral, negative };
  });
}

export async function collectFanPulse(apiKey: string) {
  const response = await fetch(
    `https://api.brightdata.com/datasets/v3/scrape?dataset_id=${YOUTUBE_COMMENTS_DATASET}&include_errors=true`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ input: proLeagueVideoUrls.map((url) => ({ url })) }),
      cache: "no-store"
    }
  );

  if (!response.ok) throw new Error(`Bright Data request failed with ${response.status}.`);

  const rawBody = await response.text();
  let comments: BrightDataComment[];
  try {
    const parsed = JSON.parse(rawBody) as BrightDataComment[] | BrightDataComment;
    comments = Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    // Bright Data can return one JSON record per line when several video inputs are collected.
    comments = rawBody
      .split(/\r?\n/)
      .filter(Boolean)
      .flatMap((line) => {
        const parsed = JSON.parse(line) as BrightDataComment[] | BrightDataComment;
        return Array.isArray(parsed) ? parsed : [parsed];
      });
  }

  return { pulse: scoreFanPulse(comments), commentsScanned: comments.length };
}
