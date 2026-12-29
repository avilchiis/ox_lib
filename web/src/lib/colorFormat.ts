import { parseColor, type Color } from "@heroui/react";

export const readColor = (value: unknown): Color | null => {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    return parseColor(value.trim());
  } catch {
    return null;
  }
};

const byte = (value: number) => Math.round(value).toString(16).padStart(2, "0");

export const writeColor = (value: Color, format = "hex") => {
  const rgb = value.toFormat("rgb");
  const [red, green, blue] = (["red", "green", "blue"] as const).map((channel) => Math.round(rgb.getChannelValue(channel)));
  const alpha = Number(value.getChannelValue("alpha").toFixed(2));
  if (format === "rgb") return `rgb(${red}, ${green}, ${blue})`;
  if (format === "rgba") return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  if (format === "hsl" || format === "hsla") {
    const hsl = value.toFormat("hsl");
    const [hue, saturation, lightness] = (["hue", "saturation", "lightness"] as const).map((channel) => Math.round(hsl.getChannelValue(channel)));
    return format === "hsl" ? `hsl(${hue}, ${saturation}%, ${lightness}%)` : `hsla(${hue}, ${saturation}%, ${lightness}%, ${alpha})`;
  }
  return `#${byte(red)}${byte(green)}${byte(blue)}${format === "hexa" ? byte(alpha * 255) : ""}`;
};
