import { NextResponse } from "next/server";
import { collectFanPulse, proLeagueVideoUrls } from "../../../src/server/fan-pulse";

export async function POST() {
  const apiKey = process.env.BRIGHT_DATA_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Add BRIGHT_DATA_API_KEY to .env.local before loading fan sentiment." }, { status: 503 });
  }

  try {
    const result = await collectFanPulse(apiKey);
    return NextResponse.json({
      ...result,
      videos: proLeagueVideoUrls,
      methodology: "Counts public comments that explicitly name a robot. Scores use transparent positive/neutral/negative keyword rules; this is a public-comment sample, not betting advice."
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load fan sentiment.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
