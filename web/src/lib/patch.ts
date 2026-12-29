export type Item<T> = T & { id?: string; hidden?: boolean };
export type Change = Record<string, unknown>;

const main: Record<string, string> = { steps: "status", stages: "status", guide: "status", tracks: "value", bars: "value", rows: "value", controls: "progress" };

const patchList = (items: Item<object>[], change: unknown, field: string) => {
  if (Array.isArray(change)) return change;
  const byId = change as Change;
  return items.map((item) => {
    const next = item.id === undefined ? undefined : byId[item.id];
    if (next === undefined || next === null) return item;
    if (typeof next === "boolean") return { ...item, hidden: !next };
    return { ...item, hidden: false, ...(typeof next === "object" ? next : { [field]: next }) };
  });
};

export const patch = <T extends { id: string }>(panel: T, changes: Change): T => {
  const old = panel as unknown as Change;
  const next: Change = { ...old, ...changes, id: panel.id };
  for (const [name, field] of Object.entries(main)) if (changes[name]) next[name] = patchList((old[name] as Item<object>[]) ?? [], changes[name], field);
  if (changes.request && old.request) next.request = { ...(old.request as object), ...(changes.request as object) };
  return next as unknown as T;
};

export const shown = <T extends object>(items?: Item<T>[]) => (Array.isArray(items) ? items.filter((item) => !item.hidden) : []);
