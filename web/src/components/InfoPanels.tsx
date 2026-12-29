import { useEffect, useState } from "react";
import { useNuiEvent } from "../lib/nui";
import { color } from "../lib/colors";
import { patch, shown, type Change, type Item } from "../lib/patch";
import { FaIcon, type IconProp } from "../icons/Icon";
import { Dock, Slot } from "./Dock";
import { Keys } from "./Keys";
import { NeedleTrack, type Track } from "./NeedleTrack";
import { Bars, Controls, Rows, type Bar, type Control, type Row } from "./PanelParts";
import { StepRow, type Step } from "./StepRow";

type Request = { keybind?: string; text: string; status?: "idle" | "active" | "done" };
type Data = {
  id: string;
  title: string;
  subtitle?: string | false;
  icon?: IconProp;
  iconColor?: string;
  description?: string | false;
  steps?: Item<Step>[];
  tracks?: Track[];
  bars?: Bar[];
  rows?: Row[];
  note?: string | false;
  request?: Request | false;
  controls?: Control[];
  position?: string;
};
type Live = Data & { leaving?: boolean };

const RequestBox = ({ request }: { request: Request }) => {
  const status = request.status ?? "active";
  return (
    <div className="info-request" data-status={status}>
      {request.keybind && status !== "idle" && <Keys value={request.keybind} strong />}
      <span>{request.text}</span>
    </div>
  );
};

const InfoPanel = ({ data, onGone }: { data: Live; onGone: () => void }) => {
  useEffect(() => {
    if (!data.leaving) return;
    const timer = window.setTimeout(onGone, 180);
    return () => clearTimeout(timer);
  }, [data.leaving]);
  const [steps, tracks, controls] = [shown(data.steps), shown(data.tracks), shown(data.controls)];
  return (
    <Dock at={data.position}>
      <Slot order={4} leaving={!!data.leaving}>
        <section className="panel hud info">
          <header className="info-head">
            {data.icon && <FaIcon icon={data.icon} size={14} color={color(data.iconColor, "var(--ox-soft)")} />}
            <span className="t-head min-w-0 flex-1">{data.title}</span>
            {data.subtitle && <span className="t-sub">{data.subtitle}</span>}
          </header>
          {data.description && <p className="t-sub">{data.description}</p>}
          {steps.length > 0 && (
            <ol className="steps">
              {steps.map((step, index) => (
                <StepRow key={step.id ?? index} step={step} />
              ))}
            </ol>
          )}
          {tracks.map((track, index) => (
            <NeedleTrack key={track.id ?? index} track={track} />
          ))}
          <Bars bars={shown(data.bars)} />
          <Rows rows={shown(data.rows)} />
          {data.note && <p className="t-sub">{data.note}</p>}
          {data.request && <RequestBox request={data.request} />}
          {controls.length > 0 && <Controls controls={controls} />}
        </section>
      </Slot>
    </Dock>
  );
};

export const InfoPanels = () => {
  const [list, setList] = useState<Live[]>([]);
  useNuiEvent<Data>("showInfoPanel", (next) => setList((old) => (old.some((item) => item.id === next.id) ? old.map((item) => (item.id === next.id ? next : item)) : [...old, next])));
  useNuiEvent<{ id: string; changes: Change }>("setInfoPanel", ({ id, changes }) => setList((old) => old.map((item) => (item.id === id ? patch(item, changes) : item))));
  useNuiEvent<{ id?: string }>("hideInfoPanel", (next) => setList((old) => old.map((item) => (next?.id === undefined || item.id === next.id ? { ...item, leaving: true } : item))));
  return list.map((item) => <InfoPanel key={item.id} data={item} onGone={() => setList((old) => old.filter((entry) => entry.id !== item.id || !entry.leaving))} />);
};
