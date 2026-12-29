import { useEffect, useRef } from "react";
import { color } from "../lib/colors";
import type { Item } from "../lib/patch";
import { Segments } from "./PanelParts";

type Sweep = { id?: string | number; pace?: number; elapsed?: number };
export type Track = Item<{ label?: string; value?: number; zone?: [number, number]; sweep?: Sweep; color?: string; segments?: number; done?: number; result?: string | false }>;

const LATE = 25;

const SweepNeedle = ({ sweep }: { sweep: Sweep }) => {
  const node = useRef<HTMLDivElement>(null);
  const start = useRef<{ id?: string | number; from: number } | null>(null);
  const { id, pace = 1, elapsed } = sweep;
  const from = performance.now() - (elapsed ?? 0);
  const known = start.current;
  if (!known || known.id !== id || (elapsed !== undefined && known.from - from > LATE)) start.current = { id, from };

  useEffect(() => {
    let frame = 0;
    const move = () => {
      const phase = ((Math.max(0, performance.now() - start.current!.from) / 1000) * pace) % 2;
      if (node.current) node.current.style.transform = `translateX(${(phase <= 1 ? phase : 2 - phase) * 100}%)`;
      frame = requestAnimationFrame(move);
    };
    move();
    return () => cancelAnimationFrame(frame);
  }, [pace]);

  return (
    <div ref={node} className="needle">
      <i />
    </div>
  );
};

export const NeedleTrack = ({ track }: { track: Track }) => {
  const at = Math.max(0, Math.min(1, track.value ?? 0));
  const [low, high] = (track.zone ?? [0, 0]).map((edge) => Math.max(0, Math.min(1, edge)));
  const inside = !track.sweep && !!track.zone && at >= low && at <= high;
  return (
    <div className="needle-block">
      {track.label && <span>{track.label}</span>}
      <div className="needle-track" data-inside={inside || undefined}>
        {track.zone && <div className="needle-zone" style={{ left: `${low * 100}%`, width: `${Math.max(0, high - low) * 100}%`, background: color(track.color) }} />}
        {track.sweep ? (
          <SweepNeedle key="sweep" sweep={track.sweep} />
        ) : (
          <div key="value" className="needle" data-smooth style={{ transform: `translateX(${at * 100}%)` }}>
            <i />
          </div>
        )}
      </div>
      {!!track.segments && <Segments count={track.segments} lit={track.done ?? 0} />}
      {(!!track.segments || track.result !== undefined) && <div className="needle-result t-sub">{track.result}</div>}
    </div>
  );
};
