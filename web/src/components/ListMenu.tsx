import { useEffect, useRef, useState } from "react";
import { fetchNui, useNuiEvent } from "../lib/nui";
import { color } from "../lib/colors";
import { AnyIcon, FaIcon, type IconProp } from "../icons/Icon";
import { Keys } from "./Keys";

type Value = string | { label: string; description?: string };
type Item = {
  label: string;
  progress?: number;
  colorScheme?: string;
  icon?: IconProp;
  iconColor?: string;
  values?: Value[];
  checked?: boolean;
  description?: string;
  defaultIndex?: number;
  close?: boolean;
};
type Menu = { title: string; subtitle?: string; position?: string; canClose?: boolean; items: Item[]; startItemIndex?: number };
type State = { menu: Menu; selected: number; scroll: Record<number, number>; checked: Record<number, boolean> };

const WAIT = 100;
const word = (value: Value | undefined) => (typeof value === "object" ? value.label : value);
const note = (item: Item | undefined, index: number) => {
  const value = item?.values?.[index];
  return Array.isArray(item?.values) && typeof value === "object" ? value.description : item?.description;
};

export const ListMenu = ({ labels }: { labels: { close: string } }) => {
  const [state, setState] = useState<State | null>(null);
  const live = useRef(state);
  live.current = state;
  const list = useRef<HTMLDivElement>(null);
  const timers = useRef<Record<string, number>>({});

  const later = (name: string, payload: () => unknown) => {
    clearTimeout(timers.current[name]);
    timers.current[name] = window.setTimeout(() => fetchNui(name, payload()), WAIT);
  };
  const update = (next: State | null) => {
    live.current = next;
    setState(next);
  };
  const announce = () =>
    later("changeSelected", () => {
      const now = live.current;
      if (!now) return [0, null, null];
      const item = now.menu.items[now.selected];
      return [now.selected, item.values ? now.scroll[now.selected] : item.checked ? now.checked[now.selected] : null, item.values ? "isScroll" : item.checked ? "isCheck" : null];
    });

  useNuiEvent<Menu>("setMenu", (menu) => {
    const items = Array.isArray(menu.items) ? menu.items : Object.values(menu.items as Record<string, Item>);
    const scroll: State["scroll"] = {};
    const checked: State["checked"] = {};
    items.forEach((item, index) => {
      if (Array.isArray(item.values)) scroll[index] = (item.defaultIndex || 1) - 1;
      else if (item.checked !== undefined) checked[index] = item.checked || false;
    });
    update({ menu: { ...menu, items }, selected: Math.max(0, Math.min(menu.startItemIndex ?? 0, items.length - 1)), scroll, checked });
    announce();
  });
  useNuiEvent("closeMenu", () => update(null));

  const open = !!state;
  useEffect(() => {
    if (!open) return;
    const listener = (event: KeyboardEvent) => {
      const now = live.current;
      if (!now) return;
      const { menu, selected } = now;
      const item = menu.items[selected];
      const count = menu.items.length;
      if (event.code === "ArrowDown" || event.code === "ArrowUp") {
        event.preventDefault();
        update({ ...now, selected: (selected + (event.code === "ArrowDown" ? 1 : -1) + count) % count });
        announce();
      } else if ((event.code === "ArrowRight" || event.code === "ArrowLeft") && Array.isArray(item?.values)) {
        event.preventDefault();
        const size = item.values.length;
        update({ ...now, scroll: { ...now.scroll, [selected]: (now.scroll[selected] + (event.code === "ArrowRight" ? 1 : -1) + size) % size } });
        later("changeIndex", () => [selected, live.current?.scroll[selected]]);
      } else if (event.code === "Enter" && item) {
        event.preventDefault();
        if (item.checked !== undefined && !item.values) {
          update({ ...now, checked: { ...now.checked, [selected]: !now.checked[selected] } });
          later("changeChecked", () => [selected, live.current?.checked[selected]]);
          return;
        }
        fetchNui("confirmSelected", [selected, now.scroll[selected]]);
        if (item.close === undefined || item.close) update(null);
      } else if ((event.code === "Escape" || event.code === "Backspace") && menu.canClose !== false) {
        update(null);
        fetchNui("closeMenu", event.code);
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [open]);

  useEffect(() => {
    list.current?.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" });
  }, [state?.selected, state?.menu]);

  if (!state) return null;
  const { menu, selected, scroll, checked } = state;
  const hasNotes = menu.items.some((item) => item.description || item.values?.some((value) => typeof value === "object" && value.description));
  const hasValues = menu.items.some((item) => item.values);

  return (
    <div className="panel listmenu pop" data-position={menu.position || "top-left"}>
      <header className="band">
        <div className="min-w-0 flex-1">
          <div className="t-head truncate">{menu.title}</div>
          {menu.subtitle && <div className="t-sub truncate">{menu.subtitle}</div>}
        </div>
        <span className="mono t-sub">
          {selected + 1}/{menu.items.length}
        </span>
      </header>
      <div ref={list} className="listmenu-rows" role="listbox" aria-label={menu.title}>
        {menu.items.map((item, index) =>
          item.label ? (
            <div key={index} role="option" aria-selected={index === selected} className="listmenu-row" data-active={index === selected || undefined}>
              {item.icon && (
                <span className="row-icon">
                  <AnyIcon icon={item.icon} size={14} color={color(item.iconColor)} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="t-title">{item.label}</div>
                {item.progress !== undefined && !item.values && (
                  <div className="track">
                    <div className="fill-static" style={{ transform: `scaleX(${Math.max(0, Math.min(100, item.progress)) / 100})`, background: color(item.colorScheme) }} />
                  </div>
                )}
              </div>
              {item.progress !== undefined && !item.values && <span className="mono t-sub self-start">{Math.round(item.progress)}%</span>}
              {item.values && (
                <span className="stepper">
                  <FaIcon icon="chevron-left" size={9} />
                  <span className="stepper-value">{word(item.values[scroll[index]])}</span>
                  <FaIcon icon="chevron-right" size={9} />
                </span>
              )}
              {item.checked !== undefined && !item.values && (
                <span className="tick" data-on={checked[index] || undefined}>
                  {checked[index] && <FaIcon icon="check" size={10} />}
                </span>
              )}
            </div>
          ) : null,
        )}
      </div>
      {hasNotes && <div className="listmenu-note t-sub">{note(menu.items[selected], scroll[selected])}</div>}
      <footer className="band listmenu-keys">
        <Keys value="↑/↓" />
        {hasValues && <Keys value="←/→" />}
        <Keys value="Enter" />
        {menu.canClose !== false && (
          <span className="hint ml-auto">
            <Keys value="Esc" />
            {labels.close}
          </span>
        )}
      </footer>
    </div>
  );
};
