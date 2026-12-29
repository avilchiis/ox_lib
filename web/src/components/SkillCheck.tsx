import { useEffect, useRef, useState } from "react";
import { fetchNui, useNuiEvent } from "../lib/nui";
import { usePresence } from "../lib/usePresence";
import { Keys } from "./Keys";

type Level = "easy" | "medium" | "hard" | { areaSize: number; speedMultiplier: number };
type Data = { difficulty: Level | Level[]; inputs?: string[]; title?: string; description?: string };
type Round = { index: number; angle: number; area: number; speed: number; key: string; run: number };

const areas = { easy: 50, medium: 40, hard: 25 };
const speeds = { easy: 1, medium: 1.5, hard: 1.75 };
const TURN = 2000;
const RADIUS = 56;
const LENGTH = 2 * Math.PI * RADIUS;

const deal = (data: Data, index: number, run: number): Round => {
  const level = Array.isArray(data.difficulty) ? data.difficulty[index] : data.difficulty;
  const area = typeof level === "object" ? level.areaSize : areas[level];
  const speed = typeof level === "object" ? level.speedMultiplier : speeds[level];
  const key = (data.inputs ? data.inputs[Math.floor(Math.random() * data.inputs.length)] : "e").toLowerCase();
  const low = 120;
  return { index, run, area, speed, key, angle: -90 + Math.floor(Math.random() * (360 - area - low)) + low };
};

const pressed = (event: KeyboardEvent) => {
  if (event.key.charCodeAt(0) < 128) return event.key.toLowerCase();
  if (event.code.startsWith("Key") && event.code.length === 4) return event.code[3].toLowerCase();
  if (event.code.startsWith("Digit") && event.code.length === 6) return event.code[5];
  return event.key.toLowerCase();
};

export const SkillCheck = () => {
  const [data, setData] = useState<Data | null>(null);
  const [round, setRound] = useState<Round | null>(null);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<"won" | "lost" | null>(null);
  const needle = useRef<SVGGElement>(null);
  const runs = useRef(0);
  const mounted = usePresence(open, 160);

  useNuiEvent<Data>("startSkillCheck", (next) => {
    runs.current += 1;
    setData(next);
    setResult(null);
    setRound(deal(next, 0, runs.current));
    setOpen(true);
  });
  useNuiEvent("skillCheckCancel", () => {
    setOpen(false);
    fetchNui("skillCheckOver", false);
  });

  useEffect(() => {
    if (!open || !round || !data) return;
    const total = TURN / Math.max(round.speed || 0, 0.0001);
    let started = 0;
    let frame = 0;
    let done = false;
    const angleAt = (now: number) => -90 + Math.min((now - started) / total, 1) * 360;
    const finish = (won: boolean) => {
      done = true;
      cancelAnimationFrame(frame);
      const count = Array.isArray(data.difficulty) ? data.difficulty.length : 1;
      if (won && round.index < count - 1) {
        runs.current += 1;
        return setRound(deal(data, round.index + 1, runs.current));
      }
      setResult(won ? "won" : "lost");
      setOpen(false);
      fetchNui("skillCheckOver", won);
    };
    const tick = (now: number) => {
      if (done) return;
      started ||= now;
      const angle = angleAt(now);
      needle.current?.setAttribute("transform", `rotate(${angle} 70 70)`);
      if (angle >= 270) return finish(false);
      frame = requestAnimationFrame(tick);
    };
    const listener = (event: KeyboardEvent) => {
      if (done || !started) return;
      const key = pressed(event);
      if (data.inputs && !data.inputs.some((input) => input.toLowerCase() === key)) return;
      const angle = angleAt(performance.now());
      finish(key === round.key && angle >= round.angle && angle <= round.angle + round.area);
    };
    window.addEventListener("keydown", listener);
    frame = requestAnimationFrame(tick);
    return () => {
      done = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", listener);
    };
  }, [open, round]);

  if (!mounted || !round || !data) return null;
  const rounds = Array.isArray(data.difficulty) ? data.difficulty.length : 1;
  return (
    <div className="skill-area">
      <div className="skill pop" data-leaving={!open || undefined} data-result={result || undefined}>
        {data.title && (
          <div className="panel skill-title">
            <span className="t-title">{data.title}</span>
            {data.description && <span className="t-sub">{data.description}</span>}
          </div>
        )}
        <div className="skill-dial">
          <svg viewBox="0 0 140 140" aria-hidden="true">
            <circle cx="70" cy="70" r="70" className="dial-back" />
            <circle cx="70" cy="70" r={RADIUS} className="skill-track" />
            <circle cx="70" cy="70" r={RADIUS} className="skill-zone" strokeDasharray={`${(LENGTH * round.area) / 360} ${LENGTH}`} transform={`rotate(${round.angle} 70 70)`} />
            <g ref={needle} transform="rotate(-90 70 70)">
              <rect x={70 + RADIUS - 9} y={68.5} width={18} height={3} rx={1.5} className="skill-needle" />
            </g>
          </svg>
          <Keys value={round.key.toUpperCase()} strong />
        </div>
        {rounds > 1 && (
          <div className="skill-rounds">
            {Array.from({ length: rounds }, (_, index) => (
              <span key={index} data-state={index < round.index || result === "won" ? "done" : index === round.index ? "now" : undefined} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
