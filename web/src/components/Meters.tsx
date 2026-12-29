import { useEffect, useRef, useState } from "react";
import { useNuiEvent } from "../lib/nui";
import { color } from "../lib/colors";
import { levelOf, share, textOf } from "../lib/gauge";
import { FaIcon, type IconProp } from "../icons/Icon";
import { Dock, Slot } from "./Dock";

type Data = {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  text?: string;
  icon?: IconProp;
  iconColor?: string;
  color?: string;
  warn?: number;
  danger?: number;
  reverse?: boolean;
  position?: string;
};
type Live = Data & { leaving?: boolean };

const Meter = ({ data, onGone }: { data: Live; onGone: () => void }) => {
  useEffect(() => {
    if (!data.leaving) return;
    const timer = window.setTimeout(onGone, 180);
    return () => clearTimeout(timer);
  }, [data.leaving]);
  const level = levelOf(data);
  return (
    <Dock at={data.position}>
      <Slot order={3} leaving={!!data.leaving}>
        <section className="panel hud gauge gauge-colors" data-level={level}>
          <div className="gauge-head">
            {data.icon && <FaIcon icon={data.icon} size={14} color={color(data.iconColor, "var(--ox-soft)")} />}
            <span className="t-title min-w-0 flex-1">{data.label}</span>
            <span className="gauge-value mono t-body">{textOf(data)}</span>
          </div>
          <div className="gauge-bar">
            <div className="track">
              <div className="gauge-fill" style={{ transform: `scaleX(${share(data, data.value)})`, background: level ? undefined : color(data.color) }} />
            </div>
            {[data.warn, data.danger].map((edge, index) => edge !== undefined && <i key={index} className="gauge-mark" style={{ left: `${share(data, edge) * 100}%` }} />)}
          </div>
        </section>
      </Slot>
    </Dock>
  );
};

export const Meters = () => {
  const [list, setList] = useState<Live[]>([]);
  const saved = useRef(list);
  saved.current = list;
  useNuiEvent<Data>("showMeter", (next) => setList((old) => (old.some((item) => item.id === next.id) ? old.map((item) => (item.id === next.id ? next : item)) : [...old, next])));
  useNuiEvent<Partial<Data> & { id: string }>("setMeter", (next) => setList((old) => old.map((item) => (item.id === next.id ? { ...item, ...next } : item))));
  useNuiEvent<{ id?: string }>("hideMeter", (next) => setList((old) => old.map((item) => (next?.id === undefined || item.id === next.id ? { ...item, leaving: true } : item))));
  return list.map((item) => <Meter key={item.id} data={item} onGone={() => setList((old) => old.filter((entry) => entry.id !== item.id || !entry.leaving))} />);
};
