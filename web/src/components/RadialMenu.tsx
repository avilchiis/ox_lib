import { useMemo, useRef, useState, type MouseEvent } from "react";
import { fetchNui, isEnvBrowser, useNuiEvent } from "../lib/nui";
import { usePresence } from "../lib/usePresence";
import { FaIcon, isIconUrl, type IconProp } from "../icons/Icon";

type Item = { icon: IconProp; label: string; menu?: string; iconWidth?: number; iconHeight?: number; badge?: number | string; isMore?: boolean };
type Data = { items: Item[]; sub?: boolean; option?: string };
type State = Data & { page: number };

const PAGE = 6;
const SIZE = 380;
const C = SIZE / 2;
const OUTER = 186;
const INNER = 74;
const GAP = 5;
const CORNER = 9;

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const at = (degrees: number, radius: number) => `${(C + radius * Math.cos(rad(degrees))).toFixed(2)} ${(C + radius * Math.sin(rad(degrees))).toFixed(2)}`;

const wedge = (from: number, to: number) => {
  const pad = (radius: number) => (GAP / 2 / radius) * (180 / Math.PI);
  const turn = (radius: number) => (CORNER / radius) * (180 / Math.PI);
  const [o1, o2] = [from + pad(OUTER), to - pad(OUTER)];
  const [i1, i2] = [from + pad(INNER), to - pad(INNER)];
  return [
    `M${at(o1 + turn(OUTER), OUTER)}`,
    `A${OUTER} ${OUTER} 0 0 1 ${at(o2 - turn(OUTER), OUTER)}`,
    `Q${at(o2, OUTER)} ${at(o2, OUTER - CORNER)}`,
    `L${at(i2, INNER + CORNER)}`,
    `Q${at(i2, INNER)} ${at(i2 - turn(INNER), INNER)}`,
    `A${INNER} ${INNER} 0 0 0 ${at(i1 + turn(INNER), INNER)}`,
    `Q${at(i1, INNER)} ${at(i1, INNER + CORNER)}`,
    `L${at(o1, OUTER - CORNER)}`,
    `Q${at(o1, OUTER)} ${at(o1 + turn(OUTER), OUTER)}`,
    "Z",
  ].join(" ");
};

const slicePage = ({ items, page }: State, more: string) => {
  if (items.length <= PAGE) return items;
  const end = PAGE * page - page + 1;
  const shown = items.slice(PAGE * (page - 1) - (page - 1), end);
  if (end < items.length) shown[shown.length - 1] = { icon: "ellipsis", label: more, isMore: true };
  return shown;
};

export const RadialMenu = ({ labels }: { labels: { more: string } }) => {
  const [state, setState] = useState<State>({ items: [], page: 1 });
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(-1);
  const wheel = useRef<HTMLDivElement>(null);
  const mounted = usePresence(open, 90);

  useNuiEvent<Data | false>("openRadialMenu", (data) => {
    setHover(-1);
    if (!data) return setOpen(false);
    const found = data.option ? data.items.findIndex((item) => item.menu === data.option) : -1;
    setState({ ...data, page: found >= 0 ? Math.floor(found / PAGE) + 1 : 1 });
    setOpen(true);
  });
  useNuiEvent<Item[]>("refreshItems", (items) => setState((old) => ({ ...old, items })));

  const items = useMemo(() => slicePage(state, labels.more), [state, labels.more]);
  if (!mounted) return null;

  const step = 360 / Math.max(3, items.length);
  const middle = (index: number) => 90 - step / 2 - index * step;

  const turnPage = async (change: number) => {
    setHover(-1);
    setOpen(false);
    const go = await fetchNui<boolean>("radialTransition");
    if (!go && !isEnvBrowser()) return;
    setState((old) => ({ ...old, page: old.page + change }));
    setOpen(true);
  };

  const find = (event: MouseEvent) => {
    const box = wheel.current!.getBoundingClientRect();
    const scale = box.width / SIZE;
    const x = (event.clientX - box.left) / scale - C;
    const y = (event.clientY - box.top) / scale - C;
    const distance = Math.hypot(x, y);
    if (distance < INNER - GAP) return -2;
    if (distance > OUTER + 24) return -1;
    const angle = (((90 - (Math.atan2(y, x) * 180) / Math.PI) % 360) + 360) % 360;
    const index = Math.floor(angle / step);
    return index < items.length ? index : -1;
  };

  const click = (event: MouseEvent) => {
    if (!open) return;
    const index = find(event);
    if (index === -2) {
      if (state.page > 1) turnPage(-1);
      else if (state.sub) fetchNui("radialBack");
      else {
        setOpen(false);
        fetchNui("radialClose");
      }
    } else if (index >= 0) {
      if (items[index].isMore) turnPage(1);
      else fetchNui("radialClick", state.page === 1 ? index : PAGE * (state.page - 1) - (state.page - 1) + index);
    }
  };

  const back = (event: MouseEvent) => {
    event.preventDefault();
    if (!open) return;
    if (state.page > 1) turnPage(-1);
    else if (state.sub) fetchNui("radialBack");
  };

  const picked = items[hover];

  return (
    <div className="radial-area">
      <div ref={wheel} className="radial pop" data-leaving={!open || undefined} data-hot={hover !== -1 || undefined} style={{ width: SIZE, height: SIZE }} onMouseMove={(event) => setHover(find(event))} onMouseLeave={() => setHover(-1)} onClick={click} onContextMenu={back}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
          {items.map((_, index) => (
            <path key={index} className="radial-slice" data-on={index === hover || undefined} d={wedge(middle(index) - step / 2, middle(index) + step / 2)} />
          ))}
          <circle cx={C} cy={C} r={INNER - GAP} className="radial-slice" data-on={hover === -2 || undefined} />
        </svg>
        {items.map((item, index) => {
          const radius = (OUTER + INNER) / 2;
          const angle = rad(middle(index));
          return (
            <div key={index} className="radial-item" data-on={index === hover || undefined} style={{ left: C + radius * Math.cos(angle), top: C + radius * Math.sin(angle) }}>
              <span className="radial-icon">
                {isIconUrl(item.icon) ? (
                  <img src={item.icon} alt="" draggable={false} style={{ width: Math.min(Math.max(item.iconWidth || 50, 0), 100), height: Math.min(Math.max(item.iconHeight || 50, 0), 100), objectFit: "contain" }} />
                ) : (
                  <FaIcon icon={item.icon} size={22} />
                )}
                {item.badge !== undefined && <span className="radial-badge mono">{item.badge}</span>}
              </span>
              <span className="radial-label">{item.label}</span>
            </div>
          );
        })}
        <div className="radial-center">{picked ? <span className="t-head">{picked.label}</span> : <FaIcon icon={state.sub || state.page > 1 ? "arrow-left" : "xmark"} size={18} color={hover === -2 ? undefined : "var(--ox-soft)"} />}</div>
      </div>
    </div>
  );
};
