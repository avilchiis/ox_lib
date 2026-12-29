import { useEffect, useRef, useState } from "react";
import { fetchNui, useNuiEvent } from "../lib/nui";
import { color } from "../lib/colors";
import { usePresence } from "../lib/usePresence";
import { FaIcon, type IconProp } from "../icons/Icon";
import { Keys } from "./Keys";

type Data = {
  label?: string;
  duration: number;
  position?: "middle" | "bottom";
  description?: string;
  icon?: IconProp;
  iconColor?: string;
  color?: string;
  canCancel?: boolean;
  cancelKey?: string;
  title?: string;
  step?: number;
  steps?: number[];
};
type Kind = "progress" | "circleProgress";

const RADIUS = 34;
const LENGTH = 2 * Math.PI * RADIUS;

const Percent = ({ duration }: { duration: number }) => {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const started = performance.now();
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.floor(((performance.now() - started) / duration) * 100));
      setValue(next);
      if (next >= 100) clearInterval(timer);
    }, Math.max(50, duration / 100));
    return () => clearInterval(timer);
  }, [duration]);
  return <span className="mono">{value}%</span>;
};

const useProgress = (action: Kind) => {
  const [data, setData] = useState<Data>({ duration: 0 });
  const [run, setRun] = useState(0);
  const [open, setOpen] = useState(false);
  const timer = useRef(0);
  const later = useRef(0);
  const mounted = usePresence(open, 100, () => fetchNui("progressComplete"));
  useNuiEvent<Data>(action, (next) => {
    clearTimeout(timer.current);
    clearTimeout(later.current);
    setData(next);
    setRun((n) => n + 1);
    setOpen(true);
    if (next.steps && next.step && next.step < next.steps.length) later.current = window.setTimeout(() => fetchNui("progressComplete"), next.duration + 100);
    else timer.current = window.setTimeout(() => setOpen(false), next.duration);
  });
  useNuiEvent("progressCancel", () => {
    clearTimeout(timer.current);
    clearTimeout(later.current);
    setOpen(false);
  });
  const low = mounted && (action === "progress" || data.position === "bottom");
  useEffect(() => {
    if (!low) return;
    const root = document.documentElement.style;
    root.setProperty("--ox-progress", "max(20vh, 180px)");
    return () => {
      root.removeProperty("--ox-progress");
    };
  }, [low]);
  return { data, run, open, mounted };
};

type Labels = { cancel: string };

const Cancel = ({ labels, name }: { labels: Labels; name?: string }) => (
  <span className="hint">
    <Keys value={name ?? "X"} />
    {labels.cancel}
  </span>
);

const Count = ({ data }: { data: Data }) => (
  <span className="mono">
    {data.step}/{data.steps!.length}
  </span>
);

export const ProgressBar = ({ labels }: { labels: Labels }) => {
  const { data, run, open, mounted } = useProgress("progress");
  if (!mounted) return null;
  const fill = <div key={run} className="fill" style={{ animationDuration: `${data.duration}ms`, background: color(data.color) }} />;
  const under = data.title ? data.label : data.description;
  return (
    <div className="progress-area">
      <div className="panel bar pop" data-leaving={!open || undefined}>
        <div className="flex items-center gap-2.5">
          {data.icon && <FaIcon icon={data.icon} size={14} color={color(data.iconColor, "var(--ox-soft)")} />}
          <span className="t-title min-w-0 flex-1 truncate">{data.title ?? data.label}</span>
          <span className="t-sub">{data.steps ? <Count data={data} /> : <Percent key={run} duration={data.duration} />}</span>
        </div>
        {data.steps ? (
          <div className="segments">
            {data.steps.map((length, index) => (
              <div key={index} className="track" style={{ flexGrow: length }}>
                {index + 1 < data.step! ? <div className="fill-static" style={{ background: color(data.color, "var(--ox-primary-text)") }} /> : index + 1 === data.step && fill}
              </div>
            ))}
          </div>
        ) : (
          <div className="track">{fill}</div>
        )}
        {(under || data.canCancel || data.steps) && (
          <div className="flex items-center justify-between gap-4">
            <span className="t-sub min-w-0 truncate">{under || "\u00a0"}</span>
            {data.canCancel && <Cancel labels={labels} name={data.cancelKey} />}
          </div>
        )}
      </div>
    </div>
  );
};

export const ProgressCircle = ({ labels }: { labels: Labels }) => {
  const { data, run, open, mounted } = useProgress("circleProgress");
  if (!mounted) return null;
  return (
    <div className="progress-area" data-middle={(data.position || "middle") === "middle" || undefined}>
      <div className="circle pop" data-leaving={!open || undefined}>
        <div className="dial">
          <svg key={run} viewBox="0 0 84 84" aria-hidden="true">
            <circle cx="42" cy="42" r="42" className="dial-back" />
            <circle cx="42" cy="42" r={RADIUS} className="dial-track" />
            <circle cx="42" cy="42" r={RADIUS} className="dial-fill" strokeDasharray={LENGTH} style={{ animationDuration: `${data.duration}ms`, stroke: color(data.color), ["--len" as string]: LENGTH }} />
          </svg>
          <Percent key={run} duration={data.duration} />
        </div>
        {(data.label || data.title || data.canCancel) && (
          <div className="panel circle-label">
            {data.icon && <FaIcon icon={data.icon} size={13} color={color(data.iconColor, "var(--ox-soft)")} />}
            {(data.label || data.title) && <span className="t-title">{data.label ?? data.title}</span>}
            {data.steps && (
              <span className="t-sub">
                <Count data={data} />
              </span>
            )}
            {data.canCancel && <Cancel labels={labels} name={data.cancelKey} />}
          </div>
        )}
      </div>
    </div>
  );
};
