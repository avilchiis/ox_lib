import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  Autocomplete,
  Calendar,
  Checkbox,
  ColorArea,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  DateField,
  DatePicker,
  DateRangePicker,
  Description,
  FieldError,
  I18nProvider,
  Input,
  InputGroup,
  Label,
  ListBox,
  NumberField,
  RangeCalendar,
  SearchField,
  Select,
  Slider,
  TextArea,
  TextField,
  TimeField,
  useFilter,
  type Color,
} from "@heroui/react";
import { CalendarDate, getLocalTimeZone, Time } from "@internationalized/date";
import { color } from "../lib/colors";
import { readColor, writeColor } from "../lib/colorFormat";
import { dateLocale } from "../lib/dates";
import { FaIcon, type IconProp } from "../icons/Icon";

export type Choice = { value: string | number; label?: string };
export type Row = {
  type: string;
  label: string;
  description?: string;
  placeholder?: string;
  icon?: IconProp;
  iconColor?: string;
  default?: unknown;
  checked?: boolean;
  required?: boolean;
  disabled?: boolean;
  password?: boolean;
  clearable?: boolean;
  searchable?: boolean;
  maxSelectedValues?: number;
  options?: Choice[];
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  minLength?: number;
  maxLength?: number;
  autosize?: boolean;
  format?: string;
  returnString?: boolean;
};
export type Words = { cancel: string; confirm: string; required?: string; search?: string; noResults?: string };
type Props = { row: Row; value: unknown; onChange: (value: unknown) => void; error?: string; words: Words };

const Prefix = ({ row }: { row: Row }) => (row.icon ? <FaIcon icon={row.icon} size={13} color={color(row.iconColor, "var(--ox-soft)")} /> : null);

const Caption = ({ row }: { row: Row }) => (
  <Label className="field-label">
    {row.label}
    {row.required && <span className="field-required"> *</span>}
  </Label>
);

const Foot = ({ row, error }: { row: Row; error?: string }) => (
  <>
    {row.description && <Description className="t-sub">{row.description}</Description>}
    {error && <FieldError className="t-sub field-error">{error}</FieldError>}
  </>
);

const Clear = ({ onPress }: { onPress: () => void }) => (
  <button type="button" className="field-clear" aria-label="Clear" onPointerDown={(event) => event.stopPropagation()} onClick={onPress}>
    <FaIcon icon="xmark" size={11} />
  </button>
);

const shared = (row: Row, error?: string) => ({ isDisabled: row.disabled, isInvalid: !!error, className: "w-full" });

const Check = ({ row, value, onChange, error }: Props) => (
  <Checkbox isSelected={!!value} onChange={onChange} isDisabled={row.disabled} isInvalid={!!error}>
    <Checkbox.Content>
      <Checkbox.Control>
        <Checkbox.Indicator />
      </Checkbox.Control>
      <span>
        <span className="t-body block">
          {row.label}
          {row.required && <span className="field-required"> *</span>}
        </span>
        {row.description && <span className="t-sub block">{row.description}</span>}
      </span>
    </Checkbox.Content>
  </Checkbox>
);

const NumberInput = ({ row, value, onChange, error }: Props) => {
  const step = row.step ?? 1;
  const digits = row.precision ?? 0;
  const current = typeof value === "number" ? value : NaN;
  const bump = (direction: number) => {
    if (row.disabled) return;
    const next = Number.isNaN(current) ? (row.min ?? 0) : current + step * direction;
    onChange(Number(Math.min(row.max ?? Infinity, Math.max(row.min ?? -Infinity, next)).toFixed(digits)));
  };
  const keys = (event: KeyboardEvent) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    event.stopPropagation();
    bump(event.key === "ArrowUp" ? 1 : -1);
  };
  return (
    <NumberField {...shared(row, error)} variant="secondary" isWheelDisabled value={current} onChange={(next) => onChange(Number.isNaN(next) ? null : next)} minValue={row.min} maxValue={row.max} formatOptions={{ useGrouping: false, minimumFractionDigits: digits, maximumFractionDigits: digits }}>
      <Caption row={row} />
      <NumberField.Group className="number" onKeyDownCapture={keys}>
        {row.icon && (
          <span className="number-icon">
            <Prefix row={row} />
          </span>
        )}
        <NumberField.Input className="mono" placeholder={row.placeholder} />
        <button type="button" tabIndex={-1} className="number-btn" aria-label="Decrease" disabled={row.disabled || current <= (row.min ?? -Infinity)} onClick={() => bump(-1)}>
          <FaIcon icon="minus" size={10} />
        </button>
        <button type="button" tabIndex={-1} className="number-btn" aria-label="Increase" disabled={row.disabled || current >= (row.max ?? Infinity)} onClick={() => bump(1)}>
          <FaIcon icon="plus" size={10} />
        </button>
      </NumberField.Group>
      <Foot row={row} error={error} />
    </NumberField>
  );
};

const Choices = ({ row, value, onChange, error, words }: Props) => {
  const { contains } = useFilter({ sensitivity: "base" });
  const many = row.type === "multi-select";
  const options = Array.isArray(row.options) ? row.options : Object.values((row.options ?? {}) as Record<string, Choice>);
  const chosen = (many ? (Array.isArray(value) ? value : []) : value === null || value === undefined ? [] : [value]) as Array<string | number>;
  const full = many && !!row.maxSelectedValues && chosen.length >= row.maxSelectedValues;
  const name = (option: Choice) => String(option.label || option.value);
  const list = (
    <ListBox selectionMode={many ? "multiple" : "single"} renderEmptyState={() => <div className="t-sub px-3 py-2">{words.noResults ?? "Nothing found"}</div>}>
      {options.map((option) => (
        <ListBox.Item key={option.value} id={option.value} textValue={name(option)} isDisabled={full && !chosen.includes(option.value)}>
          {name(option)}
          <ListBox.ItemIndicator />
        </ListBox.Item>
      ))}
    </ListBox>
  );
  const body = (
    <>
      <Caption row={row} />
      <div className="relative" data-clearable={(row.clearable && chosen.length > 0 && !row.disabled) || undefined}>
        <Select.Trigger className={many ? "multi w-full" : "w-full"}>
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            {row.icon && (
              <span className="mr-0.5">
                <Prefix row={row} />
              </span>
            )}
            {many ? (
              chosen.length ? (
                chosen.map((item) => (
                  <span key={item} className="chip">
                    {name(options.find((option) => option.value === item) ?? { value: item })}
                  </span>
                ))
              ) : (
                <span className="t-sub">{row.placeholder}</span>
              )
            ) : (
              <Select.Value className="min-w-0 truncate" />
            )}
          </span>
          <Select.Indicator />
        </Select.Trigger>
        {row.clearable && chosen.length > 0 && !row.disabled && <Clear onPress={() => onChange(many ? [] : null)} />}
      </div>
      <Select.Popover>
        {row.searchable ? (
          <Autocomplete.Filter filter={contains}>
            <SearchField autoFocus aria-label={words.search ?? "Search"} variant="secondary" className="choice-search">
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder={words.search ?? "Search"} />
              </SearchField.Group>
            </SearchField>
            {list}
          </Autocomplete.Filter>
        ) : (
          list
        )}
      </Select.Popover>
      <Foot row={row} error={error} />
    </>
  );
  return many ? (
    <Select {...shared(row, error)} variant="secondary" selectionMode="multiple" value={chosen} onChange={(next) => onChange([...(next as Iterable<string | number>)])}>
      {body}
    </Select>
  ) : (
    <Select {...shared(row, error)} variant="secondary" value={(value as string | number | null) ?? null} onChange={(next) => onChange(next)} placeholder={row.placeholder ?? " "}>
      {body}
    </Select>
  );
};

const Slide = ({ row, value, onChange }: Props) => (
  <div>
    <Slider value={Number(value)} onChange={(next) => onChange(Array.isArray(next) ? next[0] : next)} minValue={row.min ?? 0} maxValue={row.max ?? 100} step={row.step ?? 1} isDisabled={row.disabled} className="w-full">
      <Label className="field-label">{row.label}</Label>
      <Slider.Output className="mono t-body" />
      <Slider.Track>
        <Slider.Fill />
        <Slider.Thumb />
      </Slider.Track>
    </Slider>
    <div className="mono slide-ends">
      <span>{row.min ?? 0}</span>
      <span>{row.max ?? 100}</span>
    </div>
    {row.description && <div className="t-sub">{row.description}</div>}
  </div>
);

const toDay = (value: unknown) => {
  if (typeof value !== "number" && typeof value !== "string") return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
};
const stamp = (day: { toDate: (zone: string) => Date }) => day.toDate(getLocalTimeZone()).getTime();

const DateInput = ({ row, value, onChange, error }: Props) => (
  <I18nProvider locale={dateLocale(row.format)}>
    <DatePicker {...shared(row, error)} shouldForceLeadingZeros minValue={toDay(row.min)} maxValue={toDay(row.max)} value={toDay(value) ?? null} onChange={(next) => onChange(next ? stamp(next) : null)}>
      <Caption row={row} />
      <DateField.Group fullWidth variant="secondary">
        {row.icon && (
          <DateField.Prefix>
            <Prefix row={row} />
          </DateField.Prefix>
        )}
        <DateField.Input className="mono">{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        <DateField.Suffix>
          {row.clearable && !!value && !row.disabled && <Clear onPress={() => onChange(null)} />}
          <DatePicker.Trigger>
            <DatePicker.TriggerIndicator />
          </DatePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>
      <DatePicker.Popover>
        <Calendar aria-label={row.label}>
          <Calendar.Header>
            <Calendar.YearPickerTrigger>
              <Calendar.YearPickerTriggerHeading />
              <Calendar.YearPickerTriggerIndicator />
            </Calendar.YearPickerTrigger>
            <Calendar.NavButton slot="previous" />
            <Calendar.NavButton slot="next" />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
            <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
          </Calendar.Grid>
          <Calendar.YearPickerGrid>
            <Calendar.YearPickerGridBody>{({ year }) => <Calendar.YearPickerCell year={year} />}</Calendar.YearPickerGridBody>
          </Calendar.YearPickerGrid>
        </Calendar>
      </DatePicker.Popover>
      <Foot row={row} error={error} />
    </DatePicker>
  </I18nProvider>
);

const RangeInput = ({ row, value, onChange, error }: Props) => {
  const [from, to] = Array.isArray(value) ? [toDay(value[0]), toDay(value[1])] : [];
  return (
    <I18nProvider locale={dateLocale(row.format)}>
      <DateRangePicker {...shared(row, error)} shouldForceLeadingZeros minValue={toDay(row.min)} maxValue={toDay(row.max)} value={from && to ? { start: from, end: to } : null} onChange={(next) => onChange(next ? [stamp(next.start), stamp(next.end)] : [null, null])}>
        <Caption row={row} />
        <DateField.Group fullWidth variant="secondary">
          {row.icon && (
            <DateField.Prefix>
              <Prefix row={row} />
            </DateField.Prefix>
          )}
          <DateField.InputContainer className="range-inputs">
            <DateField.Input slot="start" className="mono">{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
            <DateRangePicker.RangeSeparator />
            <DateField.Input slot="end" className="mono">{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
          </DateField.InputContainer>
          <DateField.Suffix>
            {row.clearable && from && !row.disabled && <Clear onPress={() => onChange([null, null])} />}
            <DateRangePicker.Trigger>
              <DateRangePicker.TriggerIndicator />
            </DateRangePicker.Trigger>
          </DateField.Suffix>
        </DateField.Group>
        <DateRangePicker.Popover>
          <RangeCalendar aria-label={row.label}>
            <RangeCalendar.Header>
              <RangeCalendar.Heading />
              <RangeCalendar.NavButton slot="previous" />
              <RangeCalendar.NavButton slot="next" />
            </RangeCalendar.Header>
            <RangeCalendar.Grid>
              <RangeCalendar.GridHeader>{(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}</RangeCalendar.GridHeader>
              <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
            </RangeCalendar.Grid>
          </RangeCalendar>
        </DateRangePicker.Popover>
        <Foot row={row} error={error} />
      </DateRangePicker>
    </I18nProvider>
  );
};

const TimeInput = ({ row, value, onChange, error }: Props) => {
  const date = typeof value === "number" ? new Date(value) : null;
  return (
    <TimeField {...shared(row, error)} hourCycle={String(row.format) === "24" ? 24 : 12} shouldForceLeadingZeros value={date ? new Time(date.getHours(), date.getMinutes()) : null} onChange={(next) => onChange(next ? new Date().setHours(next.hour, next.minute, 0, 0) : null)}>
      <Caption row={row} />
      <TimeField.Group fullWidth variant="secondary">
        {row.icon && (
          <TimeField.Prefix>
            <Prefix row={row} />
          </TimeField.Prefix>
        )}
        <TimeField.Input className="mono">{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
        {row.clearable && date && !row.disabled && (
          <TimeField.Suffix>
            <Clear onPress={() => onChange(null)} />
          </TimeField.Suffix>
        )}
      </TimeField.Group>
      <Foot row={row} error={error} />
    </TimeField>
  );
};

const ColorInput = ({ row, value, onChange, error }: Props) => {
  const text = String(value ?? "");
  const [draft, setDraft] = useState(text);
  useEffect(() => setDraft(text), [text]);
  const parsed = readColor(value);
  const picked = parsed ?? readColor("#ffffff")!;
  const alpha = !!row.format?.endsWith("a") && row.format !== "rgb";
  const pick = (next: Color) => onChange(writeColor(next, row.format));
  const settle = () => {
    if (!draft.trim()) return text && onChange("");
    const next = readColor(draft) ?? readColor(`#${draft.trim()}`);
    if (next) pick(next);
    else setDraft(text);
  };
  return (
    <TextField {...shared(row, error)} value={draft} onChange={setDraft} onBlur={settle} onKeyDown={(event) => event.key === "Enter" && settle()}>
      <Caption row={row} />
      <InputGroup variant="secondary" fullWidth>
        <InputGroup.Prefix>
          <ColorPicker value={picked} onChange={pick}>
            <ColorPicker.Trigger aria-label={row.label} className="color-trigger" isDisabled={row.disabled}>
              {parsed ? <ColorSwatch size="xs" color={parsed} /> : <span className="color-none" />}
            </ColorPicker.Trigger>
            <ColorPicker.Popover className="color-pop">
              <ColorArea aria-label={row.label} colorSpace="hsb" xChannel="saturation" yChannel="brightness">
                <ColorArea.Thumb />
              </ColorArea>
              <ColorSlider aria-label="Hue" channel="hue" colorSpace="hsb">
                <ColorSlider.Track>
                  <ColorSlider.Thumb />
                </ColorSlider.Track>
              </ColorSlider>
              {alpha && (
                <ColorSlider aria-label="Opacity" channel="alpha" colorSpace="hsb">
                  <ColorSlider.Track>
                    <ColorSlider.Thumb />
                  </ColorSlider.Track>
                </ColorSlider>
              )}
            </ColorPicker.Popover>
          </ColorPicker>
        </InputGroup.Prefix>
        <InputGroup.Input className="mono" placeholder={row.placeholder} />
        {row.icon && (
          <InputGroup.Suffix>
            <Prefix row={row} />
          </InputGroup.Suffix>
        )}
      </InputGroup>
      <Foot row={row} error={error} />
    </TextField>
  );
};

const LongText = ({ row, value, onChange, error }: Props) => {
  const box = useRef<HTMLTextAreaElement>(null);
  const text = String(value ?? "");
  const rows = row.min ?? (row.autosize ? 2 : 3);
  useEffect(() => {
    const element = box.current;
    if (!element || !row.autosize) return;
    const { lineHeight, paddingTop, paddingBottom } = getComputedStyle(element);
    const line = parseFloat(lineHeight) || 18;
    const padding = parseFloat(paddingTop) + parseFloat(paddingBottom);
    element.style.height = "0px";
    const height = Math.max(element.scrollHeight, line * rows + padding);
    element.style.height = `${row.max ? Math.min(height, line * row.max + padding) : height}px`;
  }, [text]);
  return (
    <TextField {...shared(row, error)} value={text} onChange={onChange} maxLength={row.maxLength}>
      <div className="flex items-baseline justify-between gap-4">
        <Caption row={row} />
        {!!row.maxLength && (
          <span className="mono t-sub">
            {text.length}/{row.maxLength}
          </span>
        )}
      </div>
      <TextArea ref={box} variant="secondary" placeholder={row.placeholder} rows={rows} className="area" data-autosize={row.autosize || undefined} />
      <Foot row={row} error={error} />
    </TextField>
  );
};

const Text = ({ row, value, onChange, error }: Props) => {
  const [shown, setShown] = useState(false);
  return (
    <TextField {...shared(row, error)} value={String(value ?? "")} onChange={onChange} type={row.password && !shown ? "password" : "text"} maxLength={row.max}>
      <Caption row={row} />
      {row.icon || row.password ? (
        <InputGroup variant="secondary" fullWidth>
          {row.icon && (
            <InputGroup.Prefix>
              <Prefix row={row} />
            </InputGroup.Prefix>
          )}
          <InputGroup.Input placeholder={row.placeholder} />
          {row.password && (
            <InputGroup.Suffix>
              <button type="button" tabIndex={-1} className="field-eye" aria-label="Show text" aria-pressed={shown} onClick={() => setShown(!shown)}>
                <FaIcon icon={shown ? "eye-slash" : "eye"} size={13} />
              </button>
            </InputGroup.Suffix>
          )}
        </InputGroup>
      ) : (
        <Input variant="secondary" placeholder={row.placeholder} />
      )}
      <Foot row={row} error={error} />
    </TextField>
  );
};

const kinds: Record<string, (props: Props) => ReactNode> = {
  input: Text,
  textarea: LongText,
  number: NumberInput,
  checkbox: Check,
  select: Choices,
  "multi-select": Choices,
  slider: Slide,
  color: ColorInput,
  date: DateInput,
  "date-range": RangeInput,
  time: TimeInput,
};

export const Field = (props: Props) => {
  const Kind = kinds[props.row.type];
  return Kind ? <Kind {...props} /> : null;
};
