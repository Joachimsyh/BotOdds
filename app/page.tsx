"use client";

import { useEffect, useState } from "react";

type Robot = { name: string; weapon: string; sourceUrl: string };
type Fight = { season: string; episode: string; red: string; blue: string; winner: string; method: string; duration: string; sourceUrl: string };
type MatchupResponse = { matchup: { left: Robot; right: Robot; headToHead: Fight[]; sourceCount: number }; provenance: string };
type FanPulse = { robot: string; score: number | null; sampleSize: number; positive: number; negative: number };
type FanPulseResponse = { pulse: FanPulse[]; commentsScanned: number; methodology: string };

const robotNames = ["End Game", "Hydra", "SawBlaze", "Witch Doctor"];

export default function Home() {
  const [left, setLeft] = useState("End Game");
  const [right, setRight] = useState("Hydra");
  const [data, setData] = useState<MatchupResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [fanPulse, setFanPulse] = useState<FanPulseResponse | null>(null);
  const [pulseLoading, setPulseLoading] = useState(false);
  const [pulseError, setPulseError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch(`/api/matchup?left=${encodeURIComponent(left)}&right=${encodeURIComponent(right)}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((response) => setData(response))
      .catch((error) => {
        if (error.name !== "AbortError") setData(null);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [left, right]);

  async function loadFanPulse() {
    setPulseLoading(true);
    setPulseError(null);
    try {
      const response = await fetch("/api/fan-pulse", { method: "POST" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Unable to load fan sentiment.");
      setFanPulse(payload);
    } catch (error) {
      setPulseError(error instanceof Error ? error.message : "Unable to load fan sentiment.");
    } finally {
      setPulseLoading(false);
    }
  }

  return (
    <main>
      <nav>
        <a className="brand" href="#top" aria-label="BotOdds home">BOT<span>ODDS</span></a>
        <span className="nav-status"><i /> Pro League intelligence</span>
      </nav>

      <section className="hero" id="top">
        <p className="eyebrow">THE CROWD IS LOUD. THE DATA IS LOUDER.</p>
        <h1>Who wins<br />the <em>BattleBox?</em></h1>
        <p className="intro">BotOdds turns real fight performance and public fan reaction into one clear matchup story.</p>
        <a className="reveal" href="#matchup">Explore a matchup <span>↓</span></a>
      </section>

      <section className="matchup" id="matchup" aria-label="Matchup preview">
        <div className="matchup-heading">
          <p className="eyebrow">MATCHUP EXPLORER</p>
          <p>Official-record API connected</p>
        </div>
        <div className="fighter fighter-left">
          <span className="fighter-number">01</span>
          <RobotPicker value={left} onChange={setLeft} label="First robot" />
          <h2>{left.split(" ").map((word) => <span key={word}>{word}<br /></span>)}</h2>
          <p>{data?.matchup.left.weapon ?? "Loading record…"}</p>
        </div>
        <div className="versus">VS</div>
        <div className="fighter fighter-right">
          <span className="fighter-number">02</span>
          <RobotPicker value={right} onChange={setRight} label="Second robot" />
          <h2>{right.split(" ").map((word) => <span key={word}>{word}<br /></span>)}</h2>
          <p>{data?.matchup.right.weapon ?? "Loading record…"}</p>
        </div>
      </section>

      <section className="record" aria-live="polite">
        <p className="eyebrow">VERIFIED HISTORY</p>
        {loading && <p>Loading official record…</p>}
        {!loading && data?.matchup.headToHead.length === 0 && <p>No verified head-to-head record is in the current catalogue. This is an honest data gap, not a prediction.</p>}
        {!loading && data?.matchup.headToHead.map((fight) => (
          <article key={`${fight.episode}-${fight.red}-${fight.blue}`}>
            <span>{fight.season} · Episode {fight.episode}</span>
            <strong>{fight.winner} defeated {fight.winner === fight.red ? fight.blue : fight.red}</strong>
            <p>{fight.method} · {fight.duration}</p>
            <a href={fight.sourceUrl} target="_blank" rel="noreferrer">View official record ↗</a>
          </article>
        ))}
      </section>

      <section className="fan-pulse" aria-live="polite">
        <div>
          <p className="eyebrow">FAN PULSE</p>
          <h2>What are fans saying?</h2>
          <p>Load public comments from four official BattleBots Pro League videos. This makes one server-side Bright Data request.</p>
        </div>
        <button onClick={loadFanPulse} disabled={pulseLoading}>{pulseLoading ? "Reading comments…" : "Load fan pulse"}</button>
        {pulseError && <p className="pulse-error">{pulseError}</p>}
        {fanPulse && (
          <div className="pulse-grid">
            {fanPulse.pulse.map((entry) => (
              <article key={entry.robot}>
                <span>{entry.robot}</span>
                <strong>{entry.score === null ? "—" : `${entry.score}/100`}</strong>
                <p>{entry.sampleSize} named comments · +{entry.positive} / −{entry.negative}</p>
              </article>
            ))}
          </div>
        )}
        {fanPulse && <p className="methodology">{fanPulse.methodology} {fanPulse.commentsScanned} comments scanned.</p>}
      </section>

      <section className="pillars" aria-label="BotOdds features">
        <article><span>01</span><h3>Performance</h3><p>Fight results, form, and weapon-matchup signals.</p></article>
        <article><span>02</span><h3>Fan pulse</h3><p>Public discussion distilled into crowd confidence.</p></article>
        <article><span>03</span><h3>The gap</h3><p>See precisely when hype and history disagree.</p></article>
      </section>

      <footer>Built for BattleBots Pro League · Analytics, not betting advice</footer>
    </main>
  );
}

function RobotPicker({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return (
    <label className="robot-picker">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {robotNames.map((robot) => <option key={robot}>{robot}</option>)}
      </select>
    </label>
  );
}
