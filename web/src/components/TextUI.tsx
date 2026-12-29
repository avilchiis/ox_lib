import { useMemo, useState, type CSSProperties } from "react";
import { useNuiEvent } from "../lib/nui";
import { color } from "../lib/colors";
import { usePresence } from "../lib/usePresence";
import { FaIcon, type IconProp } from "../icons/Icon";
import { Dock } from "./Dock";
import { Markdown } from "./Markdown";
import { Keys } from "./Keys";

type Row = { label: string; keybind?: string; icon?: IconProp; iconColor?: string };
type Data = {
  text: string;
  description?: string;
  options?: Row[];
  keybind?: string;
  position?: string;
  icon?: IconProp;
  iconColor?: string;
  iconAnimation?: string;
  style?: CSSProperties | string;
  alignIcon?: "top" | "center";
  hold?: number;
};
type View = { title?: string; description?: string; key?: string; rows: Row[] };

const keyLine = /^\*{0,2}\[([^\][()]{1,14})\]\*{0,2}\s*(?:[-:]\s+)?(\S.*)$/;

const read = (data: Data): View => {
  const text = String(data.text ?? "");
  const options = Array.isArray(data.options) ? data.options.filter((row) => row?.label) : [];
  if (options.length === 1 && options[0].label === text) return { title: text, key: options[0].keybind, rows: [] };
  if (options.length) return { title: text, description: data.description, rows: options };
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const parsed = lines.map((line) => line.match(keyLine));
  if (lines.length === 1 && parsed[0]) return { title: parsed[0][2], key: parsed[0][1], description: data.description, rows: [] };
  const first = parsed.findIndex(Boolean);
  if (lines.length > 1 && first >= 0 && first < 2 && parsed.slice(first).every(Boolean))
    return { title: first ? lines[0] : undefined, description: data.description, rows: parsed.slice(first).map((hit) => ({ keybind: hit![1], label: hit![2] })) };
  return { title: text, key: data.keybind, description: data.description, rows: [] };
};

export const TextUI = ({ labels }: { labels: { hold?: string } }) => {
  const [data, setData] = useState<Data>({ text: "" });
  const [open, setOpen] = useState(false);
  const [held, setHeld] = useState<"start" | "stop" | "done">("stop");
  const mounted = usePresence(open, 100);
  const view = useMemo(() => read(data), [data]);
  useNuiEvent<Data>("textUi", (next) => {
    setData(next);
    setHeld("stop");
    setOpen(true);
  });
  useNuiEvent<"start" | "stop" | "done">("textUiHold", setHeld);
  useNuiEvent("textUiHide", () => setOpen(false));
  if (!mounted) return null;
  const icon = data.icon && (
    <span className="flex" style={{ alignSelf: data.alignIcon === "top" ? "flex-start" : "center" }}>
      <FaIcon icon={data.icon} size={15} color={color(data.iconColor, "var(--ox-soft)")} animation={data.iconAnimation} />
    </span>
  );
  const words = (view.title || view.description) && (
    <div className="min-w-0">
      {view.title && <Markdown keys>{view.title}</Markdown>}
      {view.description && <div className="t-sub">{view.description}</div>}
    </div>
  );
  return (
    <Dock at={data.position} text>
      <div className="panel textui pop" data-list={view.rows.length > 0 || undefined} data-hold={!!data.hold || undefined} data-leaving={!open || undefined} style={typeof data.style === "object" ? data.style : undefined}>
        {view.rows.length ? (
          <>
            {(icon || words) && (
              <div className="textui-head">
                {icon}
                {words}
              </div>
            )}
            <div className="textui-rows">
              {view.rows.map((row, index) => (
                <div key={index} className="textui-row">
                  {row.icon && <FaIcon icon={row.icon} size={13} color={color(row.iconColor, "var(--ox-soft)")} />}
                  <div className="min-w-0 flex-1">
                    <Markdown keys>{row.label}</Markdown>
                  </div>
                  {row.keybind && <Keys value={row.keybind} />}
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {!!data.hold && <span className="t-sub">{labels.hold ?? "Hold"}</span>}
            {view.key && <Keys value={view.key} strong />}
            {icon}
            {words}
          </>
        )}
        {!!data.hold && (
          <div className="track thin hold">
            <div className="hold-fill" data-state={held} style={{ ["--hold" as string]: `${data.hold}ms` }} />
          </div>
        )}
      </div>
    </Dock>
  );
};
