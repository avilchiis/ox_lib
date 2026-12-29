import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { fetchNui, useNuiEvent } from "../lib/nui";
import { patch, shown, type Change, type Item } from "../lib/patch";
import { usePresence } from "../lib/usePresence";
import { FaIcon } from "../icons/Icon";
import { Bars, Controls, Rows, type Bar, type Control, type Row } from "./PanelParts";

type Tab = "progress" | "guide" | "controls";
type Status = "pending" | "active" | "done" | "failed";
type Line = Item<{ label: string; status?: Status; bars?: string[] }>;
type Foot = { status?: "hint" | "warning" | "ready"; lines?: { keybind?: string; label: string }[]; pulse?: number };
type Data = { id: string; title: string; subtitle?: string | false; tabs?: Partial<Record<Tab, string>>; tab?: Tab; bars?: Bar[]; rows?: Row[]; note?: string | false; stages?: Line[]; guide?: Line[]; controls?: Control[]; foot?: Foot | false };
type Cursor = { x?: number; y?: number; click?: boolean; scroll?: number; out?: boolean; next?: boolean };

const REMEMBER = "ox_lib:work-tab";
const WHEEL = 60;
const names: Record<Tab, string> = { progress: "Progress", guide: "Guide", controls: "Controls" };

const order: Tab[] = ["progress", "guide", "controls"];
const saved = (id?: string) => order.find((name) => name === localStorage.getItem(`${REMEMBER}:${id}`));
const stageOf = (panel: Data) => `${panel.id}|${panel.title}|${panel.subtitle || ""}`;
const pulseOf = (panel: Data) => (panel.foot && panel.foot.pulse) || 0;

const Numbered = ({ lines, bars, tight }: { lines: Line[]; bars?: Bar[]; tight?: boolean }) => (
  <ol className="numbered" data-tight={tight || undefined}>
    {lines.map((line, index) => {
      const status = line.status ?? "pending";
      const live = status === "active" && line.bars && bars ? bars.filter((bar) => bar.id && line.bars!.includes(bar.id)) : [];
      return (
        <li key={line.id ?? index} data-status={status}>
          <i>{status === "done" ? <FaIcon icon="check" size={9} /> : status === "failed" ? <FaIcon icon="xmark" size={9} /> : index + 1}</i>
          <div className="min-w-0">
            {line.label}
            <Bars bars={live} />
          </div>
        </li>
      );
    })}
  </ol>
);

export const WorkPanel = () => {
  const [data, setData] = useState<Data | null>(null);
  const live = useRef<{ panel: Data; run: number } | null>(null);
  const [flash, setFlash] = useState(0);
  const [run, setRun] = useState(0);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Record<string, Tab>>({});
  const [over, setOver] = useState<Tab | null>(null);
  const mounted = usePresence(open, 120);
  const root = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const pointer = useRef<HTMLDivElement>(null);

  const guide = shown(data?.guide);
  const controls = shown(data?.controls);
  const tabs = order.filter((name) => (name === "guide" ? guide.length : name === "controls" ? controls.length : true));
  const tab = data ? (picked[data.id] ?? saved(data.id) ?? data.tab ?? "guide") : "guide";
  const stage = data ? stageOf(data) : "";
  const current = tabs.includes(tab) ? tab : "progress";
  const now = guide.findIndex((line) => line.status === "active");

  const pick = (next: Tab) => {
    const { id } = live.current!.panel;
    setPicked((old) => ({ ...old, [id]: next }));
    localStorage.setItem(`${REMEMBER}:${id}`, next);
  };
  const leave = () => {
    setOver(null);
    if (pointer.current) pointer.current.style.opacity = "0";
  };

  const draw = (panel: Data, at: number) => {
    const old = live.current;
    const same = !!old && old.run === at && stageOf(old.panel) === stageOf(panel);
    if (!same) setFlash(0);
    else if (pulseOf(panel) > pulseOf(old.panel)) setFlash((count) => count + 1);
    live.current = { panel, run: at };
    setData(panel);
  };

  useNuiEvent<{ panel: Data; run: number }>("showWorkPanel", (next) => {
    draw(next.panel, next.run);
    setRun(next.run);
    setOpen(true);
  });
  useNuiEvent<{ id: string; changes: Change }>("setWorkPanel", ({ id, changes }) => {
    const old = live.current;
    if (old?.panel.id === id) draw(patch(old.panel, changes), old.run);
  });
  useNuiEvent("hideWorkPanel", () => {
    setOpen(false);
    leave();
  });
  useNuiEvent<Cursor>("workPanelCursor", (cursor) => {
    if (!open || !root.current) return;
    if (cursor.next) return pick(tabs[(tabs.indexOf(current) + 1) % tabs.length]);
    if (cursor.out || cursor.x === undefined || cursor.y === undefined) return leave();
    const x = cursor.x * window.innerWidth;
    const y = cursor.y * window.innerHeight;
    pointer.current!.style.opacity = "1";
    pointer.current!.style.transform = `translate(${x}px, ${y}px)`;
    const hit = [...head.current!.children].findIndex((item) => {
      const box = item.getBoundingClientRect();
      return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    });
    const target = tabs[hit] ?? null;
    setOver(target);
    if (cursor.click && target) pick(target);
    if (cursor.scroll) body.current?.scrollBy({ top: -cursor.scroll * WHEEL });
  });

  useLayoutEffect(() => {
    const node = root.current;
    if (!open || !node || !data) return;
    let last = "";
    const report = () => {
      const box = node.getBoundingClientRect();
      const area = { x: box.left / window.innerWidth, y: box.top / window.innerHeight, w: box.width / window.innerWidth, h: box.height / window.innerHeight };
      const text = JSON.stringify(area);
      if (text === last) return;
      last = text;
      fetchNui("workPanelArea", { id: data.id, area });
    };
    report();
    const observer = new ResizeObserver(report);
    observer.observe(node);
    window.addEventListener("resize", report);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", report);
    };
  }, [open, data?.id, run]);

  useEffect(() => {
    document.body.toggleAttribute("data-work-panel", open);
  }, [open]);

  useLayoutEffect(() => {
    const box = body.current;
    if (!box) return;
    const line = current === "guide" ? box.querySelector<HTMLElement>('[data-status="active"]') : null;
    if (!line) return void box.scrollTo({ top: 0 });
    const top = line.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top + line.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTo({ top: Math.max(0, top - 24) });
  }, [current, now, run, stage]);

  if (!mounted || !data) return null;
  const foot = data.foot || undefined;
  const lines = foot?.lines ?? [];
  const bars = shown(data.bars);
  const stages = shown(data.stages);
  return (
    <>
      <section ref={root} className="panel work" data-leaving={!open || undefined}>
        <header className="info-head">
          <span className="t-head min-w-0 flex-1 truncate">{data.title}</span>
          {data.subtitle && <span className="t-sub">{data.subtitle}</span>}
        </header>
        <div ref={head} className="work-tabs" role="tablist">
          {tabs.map((name) => (
            <div key={name} role="tab" aria-selected={name === current} data-over={name === over || undefined}>
              {data.tabs?.[name] ?? names[name]}
            </div>
          ))}
        </div>
        <div ref={body} className="work-body">
          {current === "progress" && (
            <Fragment key={stage}>
              <Bars bars={bars} />
              <Rows rows={shown(data.rows)} />
              {data.note && <p className="t-sub">{data.note}</p>}
              {stages.length > 0 && <Numbered lines={stages} tight />}
            </Fragment>
          )}
          {current === "guide" && <Numbered key={stage} lines={guide} bars={bars} />}
          {current === "controls" && <Controls controls={controls} />}
        </div>
        <footer className="work-foot" data-status={foot?.status ?? "hint"} data-empty={!lines.length || undefined}>
          {lines.length > 0 && <Controls controls={lines} />}
          {flash > 0 && <i key={flash} className="work-flash" />}
        </footer>
      </section>
      <div ref={pointer} className="work-pointer" aria-hidden>
        <svg width="20" height="24" viewBox="0 0 20 24">
          <path d="M2 2v17l4.6-4.2 3 6.8 3.2-1.4-3-6.6H16z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};
