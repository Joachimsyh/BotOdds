import { NextRequest, NextResponse } from "next/server";
import { getMatchup, robots } from "../../../src/server/performance-data";

export function GET(request: NextRequest) {
  const left = request.nextUrl.searchParams.get("left") ?? "End Game";
  const right = request.nextUrl.searchParams.get("right") ?? "Hydra";

  if (left === right) {
    return NextResponse.json({ error: "Choose two different robots." }, { status: 400 });
  }

  const matchup = getMatchup(left, right);
  if (!matchup) {
    return NextResponse.json({ error: "Unknown robot." }, { status: 404 });
  }

  return NextResponse.json({
    matchup,
    robots,
    provenance: "Verified historical results from official BattleBots robot-profile pages."
  });
}
