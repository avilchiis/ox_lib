import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNuiEvent } from "../lib/nui";
import { color } from "../lib/colors";
import { useCustomStyle } from "../lib/style";
import { AnyIcon, type IconProp } from "../icons/Icon";
import { Markdown } from "./Markdown";

type Notice = {
  id?: string | number;
  title?: string;
  description?: string;
  duration?: number;
  showDuration?: boolean;
  position?: string;
  type?: string;
  style?: unknown;
  icon?: IconProp;
  iconAnimation?: string;
  iconColor?: string;
  alignIcon?: "top" | "center";
};
type Live = Notice & { key: string; run: number; leaving?: boolean };

const positions = ["top", "top-left", "top-right", "bottom", "bottom-left", "bottom-right", "center-left", "center-right"];
const defaults: Record<string, [string, string]> = {
  error: ["circle-xmark", "var(--danger)"],
  success: ["circle-check", "var(--success)"],
  warning: ["circle-exclamation", "var(--warning)"],
};
const EXIT = 180;
const RADIUS = 15;
const LENGTH = 2 * Math.PI * RADIUS;

const Toast = ({ notice, onLeave, onGone }: { notice: Live; onLeave: () => void; onGone: () => void }) => {
  const custom = useCustomStyle(notice.style);
  const [icon, tint] = defaults[notice.type ?? ""] ?? ["circle-info", "var(--ox-primary-text)"];
  const paint = color(notice.iconColor, tint);
  const duration = notice.duration || 3000;
  useEffect(() => {
    const timer = window.setTimeout(onLeave, duration);
    return () => clearTimeout(timer);
  }, [notice.run, duration]);
  useEffect(() => {
    if (!notice.leaving) return;
    const timer = window.setTimeout(onGone, EXIT);
    return () => clearTimeout(timer);
  }, [notice.leaving]);
  return (
    <div className="toast-slot" data-leaving={notice.leaving || undefined}>
      <div className={`panel notice ${custom.className}`} role="status">
        {custom.css && <style>{custom.css}</style>}
        <span className="toast-icon" style={{ color: paint, alignSelf: notice.alignIcon === "top" ? "flex-start" : "center" }}>
          {notice.showDuration !== false && (
            <svg key={notice.run} viewBox="0 0 34 34" className="toast-ring" aria-hidden="true">
              <circle cx="17" cy="17" r={RADIUS} />
              <circle cx="17" cy="17" r={RADIUS} strokeDasharray={LENGTH} style={{ animationDuration: `${duration}ms`, ["--len" as string]: LENGTH }} />
            </svg>
          )}
          <AnyIcon icon={notice.icon || icon} size={14} color={paint} animation={notice.iconAnimation} imageSize={18} />
        </span>
        <div className="min-w-0 flex-1 self-center">
          {notice.title && <div className="t-title">{notice.title}</div>}
          {notice.description && (
            <div className={`description ${notice.title ? "t-sub" : "t-body"}`}>
              <Markdown>{notice.description}</Markdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Stack = ({ position, children }: { position: string; children: ReactNode }) => {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!box.current || !position.startsWith("top")) return;
    const root = document.documentElement.style;
    const name = `--ox-${position === "top" ? "top-center" : position}`;
    const observer = new ResizeObserver(([entry]) => root.setProperty(name, `${Math.round(entry.contentRect.height)}px`));
    observer.observe(box.current);
    return () => {
      observer.disconnect();
      root.removeProperty(name);
    };
  }, [position]);
  return (
    <div ref={box} className="toasts" data-position={position}>
      {children}
    </div>
  );
};

export const Notifications = () => {
  const [list, setList] = useState<Live[]>([]);
  const count = useRef(0);
  useNuiEvent<Notice>("notify", (data) => {
    if (!data.title && !data.description) return;
    count.current += 1;
    const run = count.current;
    const position = positions.includes(data.position ?? "") ? data.position : "top-right";
    const key = data.id !== undefined ? String(data.id) : `n${run}`;
    const next: Live = { ...data, position, key, run };
    setList((old) => (old.some((item) => item.key === key) ? old.map((item) => (item.key === key ? next : item)) : [...old, next]));
  });
  const patch = (key: string, run: number, change: Partial<Live> | null) => setList((old) => old.flatMap((item) => (item.key !== key || item.run !== run ? [item] : change ? [{ ...item, ...change }] : [])));
  if (!list.length) return null;
  return positions.map((position) => {
    const items = list.filter((item) => item.position === position);
    if (!items.length) return null;
    const ordered = position.startsWith("bottom") ? items : [...items].reverse();
    return (
      <Stack key={position} position={position}>
        {ordered.map((item) => (
          <Toast key={item.key} notice={item} onLeave={() => patch(item.key, item.run, { leaving: true })} onGone={() => patch(item.key, item.run, null)} />
        ))}
      </Stack>
    );
  });
};
