import { useState } from "react";
import { useNuiEvent } from "../lib/nui";
import { color } from "../lib/colors";
import { usePresence } from "../lib/usePresence";
import { FaIcon, type IconProp } from "../icons/Icon";
import { Dock, Slot } from "./Dock";
import { StepRow, type Step } from "./StepRow";

type Data = { title: string; subtitle?: string; icon?: IconProp; iconColor?: string; position?: string; steps: Step[] };

const SHOWN = 6;

export const Objectives = ({ labels }: { labels: { moreSteps?: string } }) => {
  const [data, setData] = useState<Data>({ title: "", steps: [] });
  const [open, setOpen] = useState(false);
  const mounted = usePresence(open, 180);
  useNuiEvent<Data>("showObjectives", (next) => {
    setData(next);
    setOpen(true);
  });
  useNuiEvent<{ index: number; step: Partial<Step> }>("setObjective", ({ index, step }) => setData((old) => ({ ...old, steps: old.steps.map((item, at) => (at === index ? { ...item, ...step } : item)) })));
  useNuiEvent("hideObjectives", () => setOpen(false));
  if (!mounted) return null;
  const { steps } = data;
  const done = steps.filter((step) => step.status === "done").length;
  const focus = Math.max(0, steps.findIndex((step) => step.status === "active"));
  const from = Math.max(0, Math.min(focus - 2, steps.length - SHOWN));
  const rest = steps.length - from - SHOWN;
  return (
    <Dock at={data.position}>
      <Slot order={1} leaving={!open}>
        <section className="panel hud">
          <header className="hud-head band">
            {data.icon && <FaIcon icon={data.icon} size={15} color={color(data.iconColor, "var(--ox-soft)")} />}
            <div className="min-w-0 flex-1">
              <div className="t-title">{data.title}</div>
              {data.subtitle && <div className="t-sub">{data.subtitle}</div>}
            </div>
            <span className="mono t-sub">
              {done}/{steps.length}
            </span>
          </header>
          <ol className="steps">
            {steps.slice(from, from + SHOWN).map((step, index) => (
              <StepRow key={from + index} step={step} />
            ))}
          </ol>
          {rest > 0 && (
            <div className="hud-foot t-sub">
              +{rest} {labels.moreSteps ?? "more"}
            </div>
          )}
        </section>
      </Slot>
    </Dock>
  );
};
