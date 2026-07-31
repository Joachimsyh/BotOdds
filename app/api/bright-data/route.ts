import { NextResponse } from "next/server";

export async function GET() {
  if (!process.env.BRIGHT_DATA_API_KEY) {
    return NextResponse.json({
      ready: false,
      message: "Add BRIGHT_DATA_API_KEY to .env.local before connecting live sources."
    });
  }

  // Keep Bright Data requests here, never in a browser component.
  // Next: request public BattleBots discussions, normalize them, and cache the result.
  return NextResponse.json({ ready: true, message: "Bright Data connection point is ready." });
}
