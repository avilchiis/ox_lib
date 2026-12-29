import { type ReactNode } from "react";
import { createPortal } from "react-dom";

const places = ["top-left", "top-center", "top-right", "left-center", "right-center", "bottom-left", "bottom-center", "bottom-right"];
const docks = new Map<string, { stack: HTMLElement; text: HTMLElement }>();

const dock = (position: string) => {
  const known = docks.get(position);
  if (known) return known;
  const root = document.createElement("div");
  root.className = "dock";
  root.dataset.position = position;
  const stack = document.createElement("div");
  stack.className = "dock-stack";
  const text = document.createElement("div");
  text.className = "dock-text";
  root.append(stack, text);
  document.body.append(root);
  docks.set(position, { stack, text });
  return { stack, text };
};

export const Dock = ({ at, fallback = "right-center", text = false, children }: { at?: string; fallback?: string; text?: boolean; children: ReactNode }) => {
  const place = dock(places.includes(at ?? "") ? at! : fallback);
  return createPortal(children, text ? place.text : place.stack);
};

export const Slot = ({ order, leaving, children }: { order: number; leaving: boolean; children: ReactNode }) => (
  <div className="slot" style={{ order }} data-leaving={leaving || undefined}>
    <div className="slot-inner">{children}</div>
  </div>
);
