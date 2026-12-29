import { FaIcon } from "../icons/Icon";

export type Step = { label: string; description?: string; status?: "pending" | "active" | "done" | "failed"; current?: number; max?: number };

export const StepRow = ({ step }: { step: Step }) => {
  const status = step.status ?? "pending";
  return (
    <li className="step" data-status={status}>
      <span className="step-node">{status === "done" ? <FaIcon icon="check" size={9} /> : status === "failed" ? <FaIcon icon="xmark" size={9} /> : null}</span>
      <div className="min-w-0 flex-1">
        <div className="step-label t-body">{step.label}</div>
        {status === "active" && step.description && <div className="t-sub">{step.description}</div>}
      </div>
      {step.max !== undefined && status !== "done" && (
        <span className="mono t-sub">
          {step.current ?? 0}/{step.max}
        </span>
      )}
    </li>
  );
};
