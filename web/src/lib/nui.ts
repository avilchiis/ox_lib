import { useEffect, useRef } from "react";

export const isEnvBrowser = () => !(window as unknown as { invokeNative?: unknown }).invokeNative;

export async function fetchNui<T = unknown>(name: string, payload?: unknown): Promise<T | undefined> {
  if (isEnvBrowser()) {
    window.dispatchEvent(new CustomEvent("nui-call", { detail: { name, payload } }));
    return undefined;
  }
  const parent = (window as unknown as { GetParentResourceName?: () => string }).GetParentResourceName?.() ?? "ox_lib";
  const response = await fetch(`https://${parent}/${name}`, {
    method: "post",
    headers: { "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify(payload),
  });
  return (await response.json()) as T;
}

export function useNuiEvent<T = unknown>(action: string, handler: (data: T) => void) {
  const saved = useRef(handler);
  saved.current = handler;
  useEffect(() => {
    const listener = (event: MessageEvent) => {
      const message = event.data as { action?: string; data?: T } | undefined;
      if (message?.action === action) saved.current(message.data as T);
    };
    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, [action]);
}

export const emitNui = (action: string, data?: unknown) => window.postMessage({ action, data }, "*");
