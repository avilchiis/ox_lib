import { useState } from "react";
import { useNuiEvent } from "../lib/nui";
import { color } from "../lib/colors";
import { usePresence } from "../lib/usePresence";
import { AnyIcon, type IconProp } from "../icons/Icon";
import { Dock, Slot } from "./Dock";
import { Keys } from "./Keys";
import { Markdown } from "./Markdown";

type Data = {
  title: string;
  description?: string;
  icon?: IconProp;
  iconColor?: string;
  duration: number;
  position?: string;
  acceptKey: string;
  declineKey: string;
  acceptLabel?: string;
  declineLabel?: string;
};

export const QuickRequest = ({ labels }: { labels: { accept?: string; decline?: string } }) => {
  const [data, setData] = useState<Data & { run: number }>({ title: "", duration: 0, acceptKey: "U", declineKey: "J", run: 0 });
  const [answer, setAnswer] = useState<"accept" | "decline" | null>(null);
  const [open, setOpen] = useState(false);
  const mounted = usePresence(open, answer ? 320 : 180);
  useNuiEvent<Data>("showRequest", (next) => {
    setAnswer(null);
    setData((old) => ({ ...next, run: old.run + 1 }));
    setOpen(true);
  });
  useNuiEvent<{ answer?: "accept" | "decline" } | undefined>("hideRequest", (next) => {
    setAnswer(next?.answer ?? null);
    setOpen(false);
  });
  if (!mounted) return null;
  return (
    <Dock at={data.position} fallback="top-center">
      <Slot order={0} leaving={!open}>
        <section className="panel hud request" role="alert" data-answer={answer ?? undefined}>
          <div className="request-main">
            {data.icon && (
              <span className="request-icon">
                <AnyIcon icon={data.icon} size={16} color={color(data.iconColor, "var(--ox-primary-text)")} imageSize={34} />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="t-title">{data.title}</div>
              {data.description && (
                <div className="t-sub">
                  <Markdown>{data.description}</Markdown>
                </div>
              )}
            </div>
          </div>
          <div className="request-keys">
            <span className="request-key" data-kind="accept">
              <Keys value={data.acceptKey} strong />
              {data.acceptLabel ?? labels.accept ?? "Accept"}
            </span>
            <span className="request-key" data-kind="decline">
              <Keys value={data.declineKey} strong />
              {data.declineLabel ?? labels.decline ?? "Decline"}
            </span>
          </div>
          <div className="track thin">
            <div key={data.run} className="drain" style={{ animationDuration: `${data.duration}ms` }} />
          </div>
        </section>
      </Slot>
    </Dock>
  );
};
