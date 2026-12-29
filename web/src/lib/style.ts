import { useId } from "react";

type StyleTree = { [key: string]: string | number | StyleTree };

const unitless = new Set(["opacity", "zIndex", "fontWeight", "lineHeight", "flex", "flexGrow", "flexShrink", "order", "scale", "zoom"]);

const kebab = (key: string) => (key.startsWith("--") ? key : key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`));

const block = (selector: string, tree: StyleTree): string => {
  const own: string[] = [];
  const nested: string[] = [];
  for (const [key, value] of Object.entries(tree)) {
    if (value !== null && typeof value === "object") {
      if (key.startsWith("@")) nested.push(`${key}{${block(selector, value)}}`);
      else nested.push(block(key.includes("&") ? key.replaceAll("&", selector) : `${selector} ${key}`, value));
    } else {
      own.push(`${kebab(key)}:${typeof value === "number" && !unitless.has(key) ? `${value}px` : value}`);
    }
  }
  return `${own.length ? `${selector}{${own.join(";")}}` : ""}${nested.join("")}`;
};

export const useCustomStyle = (style: unknown) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (!style || typeof style !== "object" || Array.isArray(style)) return { className: "", css: "" };
  const className = `ox-s${id}`;
  return { className, css: block(`.${className}.${className}`, style as StyleTree) };
};
