import { useMemo, useState, type FormEvent } from "react";
import { Button, Modal } from "@heroui/react";
import { formatDate } from "../lib/dates";
import { Field, type Row, type Words } from "./fields";

type Size = "xs" | "sm" | "md" | "lg" | "xl";
export type DialogData = { heading: string; subtitle?: string; rows: Row[]; options?: { allowCancel?: boolean; size?: Size; subtitle?: string } };

const moment = (value: unknown) => new Date(value as string | number).getTime();

const start = (row: Row) => {
  if (row.type === "checkbox") return row.checked ?? false;
  if (row.type === "slider") return row.default ?? row.min ?? 0;
  if (row.type === "date" || row.type === "date-range" || row.type === "time") {
    if (row.default === true) return Date.now();
    if (Array.isArray(row.default)) return row.default.map(moment);
    return row.default ? moment(row.default) : null;
  }
  if (row.type === "input" || row.type === "textarea") return row.default ?? "";
  return row.default ?? null;
};

const empty = (value: unknown) => value === undefined || value === null || value === "" || value === false || (Array.isArray(value) && value.every((item) => item === null || item === undefined));

const outside = (row: Row, value: unknown) => {
  if (row.type !== "date" && row.type !== "date-range") return false;
  const list = (Array.isArray(value) ? value : [value]).filter((item): item is number => typeof item === "number");
  const from = row.min ? new Date(row.min).setHours(0, 0, 0, 0) : -Infinity;
  const to = row.max ? new Date(row.max).setHours(23, 59, 59, 999) : Infinity;
  return list.some((item) => item < from || item > to);
};

const check = (row: Row, value: unknown, words: Words) => {
  if (row.required && empty(value)) return words.required ?? "Required";
  const least = row.type === "input" ? row.min : row.type === "textarea" ? row.minLength : 0;
  if (least && typeof value === "string" && value && value.length < least) return `${value.length}/${least}`;
  if (outside(row, value)) return [row.min, row.max].map((edge) => (edge ? formatDate(edge, row.format ?? "DD/MM/YYYY") : "")).join(" - ");
  return undefined;
};

const finish = (row: Row, value: unknown) => {
  if ((row.type !== "date" && row.type !== "date-range") || !row.returnString) return value ?? null;
  const write = (item: unknown) => (item ? formatDate(item as number, row.format || "DD/MM/YYYY") : null);
  return Array.isArray(value) ? value.map(write) : write(value);
};

const widths: Record<Size, number> = { xs: 360, sm: 420, md: 480, lg: 640, xl: 800 };

export default function InputDialog({ data, open, labels, onCancel, onSubmit }: { data: DialogData; open: boolean; labels: Words; onCancel: () => void; onSubmit: (values: unknown[]) => void }) {
  const rows = useMemo(() => (Array.isArray(data.rows) ? data.rows : Object.values(data.rows as Record<string, Row>)), [data]);
  const [values, setValues] = useState<unknown[]>(() => rows.map(start));
  const [errors, setErrors] = useState<Record<number, string>>({});
  const canCancel = data.options?.allowCancel !== false;
  const subtitle = data.subtitle ?? data.options?.subtitle;
  const size = data.options?.size ?? "xs";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<number, string> = {};
    rows.forEach((row, index) => {
      const problem = check(row, values[index], labels);
      if (problem) next[index] = problem;
    });
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first === undefined) return onSubmit(rows.map((row, index) => finish(row, values[index])));
    (event.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-row="${first}"] :is(input, textarea, button, [role="spinbutton"])`)?.focus();
  };

  return (
    <Modal.Backdrop isOpen={open} onOpenChange={(next) => !next && canCancel && onCancel()} isDismissable={false} isKeyboardDismissDisabled={!canCancel} variant="transparent">
      <Modal.Container scroll="inside">
        <Modal.Dialog className="panel dialog" style={{ width: widths[size] ?? size, maxWidth: "calc(100vw - 48px)" }}>
          <form onSubmit={submit} noValidate>
            <div className="dialog-head">
              <Modal.Heading className="t-head">{data.heading}</Modal.Heading>
              {subtitle && <div className="t-sub">{subtitle}</div>}
            </div>
            <div className="dialog-body">
              {rows.map((row, index) => (
                <div key={index} data-row={index}>
                  <Field
                    row={row}
                    value={values[index]}
                    error={errors[index]}
                    words={labels}
                    onChange={(value) => {
                      setValues((old) => old.map((item, at) => (at === index ? value : item)));
                      setErrors(({ [index]: _, ...rest }) => rest);
                    }}
                  />
                </div>
              ))}
            </div>
            <footer className="dialog-foot">
              <Button variant="tertiary" isDisabled={!canCancel} onPress={onCancel}>
                {labels.cancel}
              </Button>
              <Button type="submit">{labels.confirm}</Button>
            </footer>
          </form>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
