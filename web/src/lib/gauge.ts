export type GaugeData = { value?: number; min?: number; max?: number; unit?: string; text?: string; warn?: number; danger?: number; reverse?: boolean };

export const share = ({ min = 0, max = 100 }: GaugeData, value: number) => Math.max(0, Math.min(1, (value - min) / (max - min || 1)));

export const levelOf = ({ value = 0, warn, danger, reverse }: GaugeData) => {
  const past = (edge?: number) => edge !== undefined && (reverse ? value <= edge : value >= edge);
  return past(danger) ? "danger" : past(warn) ? "warn" : undefined;
};

export const textOf = ({ value = 0, unit = "", text }: GaugeData) => text ?? `${Math.round(value * 10) / 10}${unit}`;
