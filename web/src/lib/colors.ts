import palette from "./palette.json";

const shades = palette as Record<string, string[]>;

export const color = (value: string | undefined, fallback?: string, shade = 5) => {
  if (!value) return fallback;
  const [name, index] = value.split(".");
  const scale = shades[name];
  if (!scale) return value;
  return scale[index === undefined ? shade : Number(index)] ?? scale[shade];
};

export const applyPrimary = (name: string, shade: number) => {
  const root = document.documentElement.style;
  const scale = shades[name];
  root.setProperty("--ox-primary", scale?.[shade] ?? name);
  root.setProperty("--ox-primary-text", scale?.[4] ?? name);
};
