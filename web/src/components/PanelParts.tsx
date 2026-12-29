import { color } from "../lib/colors";
import { levelOf, share, textOf, type GaugeData } from "../lib/gauge";
import type { Item } from "../lib/patch";
import { Keys } from "./Keys";

export type Bar = Item<GaugeData & { label: string; color?: string; zone?: [number, number]; segments?: number; mark?: number }>;
export type Row = Item<{ label: string; value?: string | number; color?: string }>;
export type Control = Item<{ keybind?: string; label: string; progress?: number; disabled?: boolean }>;

export const Segments = ({ count, lit, tint }: { count: number; lit: number; tint?: string }) => (
  <div className="segments">
    {Array.from({ length: Math.min(count, 20) }, (_, index) => (
      <div key={index} className="track">
        <div className="gauge-fill" style={{ transform: `scaleX(${index < lit ? 1 : 0})`, background: tint }} />
      </div>
    ))}
  </div>
);

export const BarLine = ({ bar }: { bar: Bar }) => {
  const level = levelOf(bar);
  const zone = bar.zone && bar.zone.map((edge) => share(bar, edge) * 100);
  const full = share(bar, bar.value ?? 0);
  const tint = level ? undefined : color(bar.color);
  return (
    <div className="info-bar gauge-colors" data-level={level}>
      <div className="info-line">
        <span>{bar.label}</span>
        <b className="gauge-value">{textOf(bar)}</b>
      </div>
      {bar.segments ? (
        <Segments count={bar.segments} lit={Math.round(full * bar.segments)} tint={tint} />
      ) : (
        <div className="info-track">
          <div className="track">
            {zone && <i className="info-zone" style={{ left: `${zone[0]}%`, width: `${zone[1] - zone[0]}%`, background: color(bar.color) }} />}
            <div className="gauge-fill" style={{ transform: `scaleX(${full})`, background: tint }} />
          </div>
          {bar.mark !== undefined && <i className="info-mark" style={{ left: `${share(bar, bar.mark) * 100}%` }} />}
        </div>
      )}
    </div>
  );
};

export const Bars = ({ bars }: { bars: Bar[] }) =>
  bars.length > 0 && (
    <div className="info-bars">
      {bars.map((bar, index) => (
        <BarLine key={bar.id ?? index} bar={bar} />
      ))}
    </div>
  );

export const Rows = ({ rows }: { rows: Row[] }) =>
  rows.length > 0 && (
    <div className="info-rows">
      {rows.map((row, index) => (
        <div key={row.id ?? index} className="info-line">
          <span>{row.label}</span>
          <b style={{ color: color(row.color) }}>{row.value}</b>
        </div>
      ))}
    </div>
  );

export const Controls = ({ controls }: { controls: Control[] }) => (
  <div className="info-controls">
    {controls.map((control, index) => (
      <div key={control.id ?? index} className="info-control" data-disabled={control.disabled || undefined} data-plain={!control.keybind || undefined}>
        {control.keybind && <Keys value={control.keybind} />}
        <span>
          {control.label}
          <i style={{ transform: `scaleX(${Math.max(0, Math.min(1, control.progress ?? 0))})` }} />
        </span>
      </div>
    ))}
  </div>
);
