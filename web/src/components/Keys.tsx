const names: Record<string, string> = { BACKSPACE: "Back", ESCAPE: "Esc", RETURN: "↵", ENTER: "↵", ARROWUP: "↑", ARROWDOWN: "↓", ARROWLEFT: "←", ARROWRIGHT: "→" };

const split = (value: string) => (value.trim().length < 2 ? [value.trim()] : value.split(/\s*\/\s*|\s+\+\s+/).filter(Boolean));

export const Keys = ({ value, strong = false }: { value: string; strong?: boolean }) => (
  <span className="keys">
    {split(value).map((key) => (
      <kbd key={key} className="cap" data-strong={strong || undefined}>
        {names[key.toUpperCase()] ?? key}
      </kbd>
    ))}
  </span>
);
