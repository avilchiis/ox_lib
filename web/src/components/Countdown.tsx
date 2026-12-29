import { useEffect, useState } from "react";
import { useNuiEvent } from "../lib/nui";
import { color } from "../lib/colors";
import { usePresence } from "../lib/usePresence";
import { FaIcon, type IconProp } from "../icons/Icon";
import { Dock, Slot } from "./Dock";
import { Keys } from "./Keys";

type Data = {
  title: string;
  description?: string;
  icon?: IconProp;
  iconColor?: string;
  color?: string;
  duration: number;
  warn?: number;
  position?: string;
  options?: Array<{ label: string; keybind?: string }>;
};

const clock = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
};

export const Countdown = () => {
  const [data, setData] = useState<Data & { ends: number; run: number }>({ title: "", duration: 0, ends: 0, run: 0 });
  const [left, setLeft] = useState(0);
  const [open, setOpen] = useState(false);
  const mounted = usePresence(open, 180);
  useNuiEvent<Data>("showCountdown", (next) => {
    setData((old) => ({ ...next, ends: performance.now() + next.duration, run: old.run + 1 }));
    setLeft(Math.ceil(next.duration / 1000));
    setOpen(true);
  });
  useNuiEvent("hideCountdown", () => setOpen(false));
  useEffect(() => {
    if (!open) return;
    let timer = 0;
    const tick = () => {
      const remaining = Math.max(0, data.ends - performance.now());
      setLeft(Math.ceil(remaining / 1000));
      if (remaining > 0) timer = window.setTimeout(tick, remaining % 1000 || 1000);
      else timer = window.setTimeout(() => setOpen(false), 600);
    };
    tick();
    return () => clearTimeout(timer);
  }, [open, data.run]);
  if (!mounted) return null;
  const late = left <= (data.warn ?? 10);
  return (
    <Dock at={data.position}>
      <Slot order={2} leaving={!open}>
        <section className="panel hud countdown" data-late={late || undefined}>
          <div className="countdown-main">
            {data.icon && <FaIcon icon={data.icon} size={15} color={color(data.iconColor, "var(--ox-soft)")} />}
            <div className="min-w-0 flex-1">
              <div className="t-title">{data.title}</div>
              {data.description && <div className="t-sub">{data.description}</div>}
            </div>
            <time className="countdown-time mono">{clock(left)}</time>
          </div>
          <div className="track thin">
            <div key={data.run} className="drain" style={{ animationDuration: `${data.duration}ms`, background: late ? undefined : color(data.color) }} />
          </div>
          {!!data.options?.length && (
            <div className="hud-keys">
              {data.options.map((option) => (
                <span key={option.label} className="hint">
                  {option.keybind && <Keys value={option.keybind} />}
                  {option.label}
                </span>
              ))}
            </div>
          )}
        </section>
      </Slot>
    </Dock>
  );
};
