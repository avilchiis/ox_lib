import { Children, cloneElement, isValidElement, memo, type ReactElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { FaIcon } from "../icons/Icon";

const plugins = [remarkGfm];
const token = /\[([A-Za-z0-9+/ ↑↓←→]{1,12})\](\s*-\s+)?/g;

const caps = (children: ReactNode): ReactNode =>
  Children.map(children, (child) => {
    if (typeof child !== "string") return child;
    const out: ReactNode[] = [];
    let last = 0;
    for (const match of child.matchAll(token)) {
      if (match.index > last) out.push(child.slice(last, match.index));
      out.push(
        <kbd key={match.index} className="cap" data-strong>
          {match[1]}
        </kbd>,
      );
      last = match.index + match[0].length;
    }
    return last ? [...out, child.slice(last)] : child;
  });

const tones: Record<string, [string, string]> = {
  NOTE: ["circle-info", "var(--ox-primary-text)"],
  TIP: ["circle-check", "var(--success)"],
  WARNING: ["triangle-exclamation", "var(--warning)"],
  CAUTION: ["circle-exclamation", "var(--danger)"],
};

const Quote = ({ children }: { children?: ReactNode }) => {
  const parts = Children.toArray(children).filter((part) => part !== "\n");
  const first = parts[0] as ReactElement<{ children: ReactNode }> | undefined;
  const [lead, ...others] = isValidElement(first) ? Children.toArray(first.props.children) : [];
  const head = typeof lead === "string" ? lead.match(/^\[!(NOTE|TIP|WARNING|CAUTION)\][ \t]*([^\n]*)\n?([\s\S]*)$/) : null;
  if (!head) return <blockquote>{children}</blockquote>;
  const [icon, tint] = tones[head[1]];
  const rest = head[3] || others.length ? cloneElement(first!, {}, head[3], ...others) : null;
  return (
    <div className="callout" style={{ ["--tone" as string]: tint }}>
      <FaIcon icon={icon} size={14} />
      <div className="min-w-0">
        {head[2] && <div className="callout-title">{head[2]}</div>}
        {rest}
        {parts.slice(1)}
      </div>
    </div>
  );
};

const Head = ({ children }: { children?: ReactNode }) => <strong className="md-head">{children}</strong>;

const base: Components = {
  h1: Head,
  h2: Head,
  h3: Head,
  a: ({ children }) => <span className="md-link">{children}</span>,
  blockquote: Quote,
};
const keyed: Components = {
  ...base,
  p: ({ children }) => <p>{caps(children)}</p>,
  li: ({ children }) => <li>{caps(children)}</li>,
  strong: ({ children }) => <strong>{caps(children)}</strong>,
};

const plain = /^[^\n*_`~[\]#>|!<&\\:@]+$/;
const list = /^\s*(?:[-+]|\d+[.)])\s|^ {4}|www\./;

export const Markdown = memo(({ children, keys = false }: { children: string | number; keys?: boolean }) => {
  const text = String(children);
  return (
    <div className="md">
      {plain.test(text) && !list.test(text) ? (
        <p>{text}</p>
      ) : (
        <ReactMarkdown remarkPlugins={plugins} components={keys ? keyed : base} urlTransform={(url) => url}>
          {text}
        </ReactMarkdown>
      )}
    </div>
  );
});
