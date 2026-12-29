import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { fetchNui, useNuiEvent } from "../lib/nui";
import { color } from "../lib/colors";
import { usePresence } from "../lib/usePresence";
import { AnyIcon, FaIcon, type IconProp } from "../icons/Icon";
import { Markdown } from "./Markdown";
import { Keys } from "./Keys";

type Meta = string | { label: string; value?: unknown; progress?: number; colorScheme?: string };
type Option = {
  title?: string;
  description?: string;
  menu?: string;
  icon?: IconProp;
  iconColor?: string;
  iconAnimation?: string;
  image?: string;
  progress?: number;
  colorScheme?: string;
  arrow?: boolean;
  metadata?: string | Meta[] | Record<string, unknown>;
  disabled?: boolean;
  readOnly?: boolean;
};
type Menu = { title: string; position?: string; canClose?: boolean; menu?: string; search?: boolean | string; options: Record<string, Option> | Option[] };

const Meter = ({ value, tint }: { value: number; tint?: string }) => (
  <div className="track">
    <div className="fill-static" style={{ transform: `scaleX(${Math.max(0, Math.min(100, value)) / 100})`, background: color(tint) }} />
  </div>
);

const Details = ({ option, top, side }: { option: Option; top: number; side: "left" | "right" }) => {
  const rows: Meta[] = Array.isArray(option.metadata)
    ? option.metadata
    : option.metadata && typeof option.metadata === "object"
      ? Object.entries(option.metadata).map(([label, value]) => ({ label, value }))
      : [];
  return (
    <div className="panel details" data-side={side} style={{ top }}>
      {option.image && <img src={option.image} alt="" />}
      {rows.length > 0 && (
        <div className="details-rows">
          {rows.map((row, index) =>
            typeof row === "string" ? (
              <div key={index} className="t-body">{row}</div>
            ) : (
              <div key={index}>
                <div className="flex justify-between gap-6">
                  <span className="t-sub">{row.label}</span>
                  <span className="t-body text-right">{String(row.value ?? "")}</span>
                </div>
                {row.progress !== undefined && <Meter value={row.progress} tint={row.colorScheme || option.colorScheme} />}
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
};

const words = (value: unknown): string => (value && typeof value === "object" ? Object.values(value).map(words).join(" ") : String(value ?? ""));

export const ContextMenu = ({ labels }: { labels: { search?: string; noResults?: string } }) => {
  const [query, setQuery] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<Menu>({ title: "", options: [] });
  const [run, setRun] = useState(0);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<{ key: string; top: number } | null>(null);
  const mounted = usePresence(open, 100);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  useNuiEvent<Menu>("showContext", (next) => {
    setHover(null);
    setQuery("");
    setMenu(next);
    setRun((old) => old + 1);
    setOpen(true);
  });
  useNuiEvent("hideContext", () => setOpen(false));

  const close = () => {
    if (menu.canClose === false) return;
    setOpen(false);
    fetchNui("closeContext");
  };

  useEffect(() => {
    if (!open) return;
    const listener = (event: globalThis.KeyboardEvent) => event.code === "Escape" && close();
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [open, menu]);

  if (!mounted) return null;

  const wanted = query.trim().toLowerCase();
  const entries = Object.entries(menu.options).filter(([key, option]) => !wanted || `${option.title ?? key} ${option.description ?? ""} ${words(option.metadata)}`.toLowerCase().includes(wanted));
  const side = menu.position === "top-left" || menu.position === "bottom-left" ? "right" : "left";
  const active = hover && entries.find(([key]) => key === hover.key)?.[1];

  const inspect = (key: string, option: Option, target: HTMLElement) => {
    clearTimeout(timer.current);
    if (option.disabled || !(option.metadata || option.image)) return setHover(null);
    const top = target.getBoundingClientRect().top - (root.current?.getBoundingClientRect().top ?? 0);
    timer.current = window.setTimeout(() => setHover({ key, top }), hover ? 0 : 150);
  };

  const search = (value: string) => {
    if (list.current && !query) list.current.style.minHeight = `${list.current.offsetHeight}px`;
    setHover(null);
    setQuery(value);
  };

  const move = (event: KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = [...(root.current?.querySelectorAll<HTMLElement>(".context-search input, .row:not(:disabled)") ?? [])];
    const index = items.indexOf(document.activeElement as HTMLElement);
    items[(index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return (
    <div ref={root} className="context pop" data-position={menu.position || "top-right"} data-leaving={!open || undefined} onKeyDown={move} onMouseLeave={() => inspect("", {}, root.current!)}>
      <div className="panel context-panel">
        <header className="band">
          {menu.menu && (
            <button type="button" className="icon-btn" aria-label="Back" onClick={() => fetchNui("openContext", { id: menu.menu, back: true })}>
              <FaIcon icon="chevron-left" size={12} />
            </button>
          )}
          <div className="t-head min-w-0 flex-1">
            <Markdown>{menu.title}</Markdown>
          </div>
          {menu.canClose !== false && (
            <button type="button" className="esc-btn" aria-label="Close" onClick={close}>
              <Keys value="Esc" />
            </button>
          )}
        </header>
        {menu.search && (
          <label className="context-search">
            <FaIcon icon="magnifying-glass" size={12} />
            <input
              key={run}
              autoFocus
              value={query}
              placeholder={typeof menu.search === "string" ? menu.search : (labels.search ?? "Search")}
              onChange={(event) => search(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && root.current?.querySelector<HTMLButtonElement>(".row:not(:disabled, [data-readonly])")?.click()}
            />
          </label>
        )}
        <div key={run} ref={list} className="context-list">
          {!entries.length && <div className="t-sub context-none">{labels.noResults ?? "Nothing found"}</div>}
          {entries.map(([key, option]) => (
            <button
              key={key}
              type="button"
              className="row"
              disabled={option.disabled}
              data-readonly={option.readOnly || undefined}
              onMouseEnter={(event) => inspect(key, option, event.currentTarget)}
              onFocus={(event) => inspect(key, option, event.currentTarget)}
              onClick={() => {
                if (option.disabled || option.readOnly) return;
                if (option.menu) fetchNui("openContext", { id: option.menu, back: false });
                else fetchNui("clickContext", key);
              }}
            >
              {option.icon && (
                <span className="row-icon">
                  <AnyIcon icon={option.icon} size={15} color={color(option.iconColor)} animation={option.iconAnimation} />
                </span>
              )}
              <span className="min-w-0 flex-1">
                {(option.title || Number.isNaN(Number(key))) && (
                  <span className="t-title block">
                    <Markdown>{option.title || key}</Markdown>
                  </span>
                )}
                {option.description && (
                  <span className="t-sub block">
                    <Markdown>{option.description}</Markdown>
                  </span>
                )}
                {option.progress !== undefined && <Meter value={option.progress} tint={option.colorScheme} />}
              </span>
              {option.progress !== undefined && <span className="mono t-sub self-start">{Math.round(option.progress)}%</span>}
              {(option.menu || option.arrow) && option.arrow !== false && <FaIcon icon="chevron-right" size={10} className="row-arrow" />}
            </button>
          ))}
        </div>
      </div>
      {active && hover && <Details option={active} top={hover.top} side={side} />}
    </div>
  );
};
