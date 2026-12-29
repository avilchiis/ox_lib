import { useEffect, useState, type CSSProperties } from "react";

export type IconProp = string | [string, string];
type Pack = Record<string, [number, number, string] | string>;

const loaders: Record<string, () => Promise<{ default: unknown }>> = {
  fas: () => import("./fas.json"),
  far: () => import("./far.json"),
  fab: () => import("./fab.json"),
};
const packs: Record<string, Pack> = {};
const pending: Record<string, Promise<void>> = {};

export const loadPack = (prefix: string) =>
  (pending[prefix] ??= loaders[prefix]().then((module) => {
    packs[prefix] = module.default as Pack;
  }));

const prefixes: Record<string, string> = { fas: "fas", far: "far", fab: "fab", fa: "fas", "fa-solid": "fas", "fa-regular": "far", "fa-brands": "fab" };

export const parseIcon = (icon: IconProp): [string, string] => {
  if (Array.isArray(icon)) return [prefixes[icon[0]] ?? icon[0], icon[1].replace(/^fa-/, "")];
  let prefix = "fas";
  let name = "";
  for (const part of icon.trim().split(/\s+/)) {
    if (prefixes[part]) prefix = prefixes[part];
    else name = part.replace(/^fa-/, "");
  }
  return [prefix, name];
};

export const isIconUrl = (icon: IconProp | undefined): icon is string => typeof icon === "string" && (icon.includes("://") || icon.includes(".png") || icon.includes(".webp"));

export const FaIcon = ({ icon, size = 16, color, animation, className = "" }: { icon: IconProp; size?: number; color?: string; animation?: string; className?: string }) => {
  const [prefix, name] = parseIcon(icon);
  const [, refresh] = useState(0);
  const missing = !packs[prefix] && !!loaders[prefix];
  useEffect(() => {
    if (!missing) return;
    let alive = true;
    loadPack(prefix).then(() => alive && refresh((n) => n + 1));
    return () => {
      alive = false;
    };
  }, [prefix, missing]);
  const entry = packs[prefix]?.[name];
  const glyph = typeof entry === "string" ? (packs[prefix][entry] as [number, number, string]) : entry;
  const style: CSSProperties = { width: size * 1.25, height: size, color };
  return (
    <svg className={`fa ${animation ? `fa-${animation}` : ""} ${className}`} style={style} viewBox={glyph ? `0 0 ${glyph[0]} ${glyph[1]}` : "0 0 512 512"} aria-hidden="true">
      {glyph && <path d={glyph[2]} />}
    </svg>
  );
};

export const AnyIcon = ({ icon, size = 16, color, animation, imageSize = 24 }: { icon: IconProp; size?: number; color?: string; animation?: string; imageSize?: number }) =>
  isIconUrl(icon) ? <img src={icon} alt="" className="fa-img" style={{ width: imageSize, height: imageSize }} draggable={false} /> : <FaIcon icon={icon} size={size} color={color} animation={animation} />;
