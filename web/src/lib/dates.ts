const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const token = /\[([^\]]+)]|Y{1,4}|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g;
const pad = (value: number, size = 2) => String(value).padStart(size, "0");

export const formatDate = (value: number | string, format: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid Date";
  const hour = date.getHours();
  const zone = -date.getTimezoneOffset();
  const offset = `${zone < 0 ? "-" : "+"}${pad(Math.floor(Math.abs(zone) / 60))}:${pad(Math.abs(zone) % 60)}`;
  const parts: Record<string, string | number> = {
    YY: String(date.getFullYear()).slice(-2),
    YYYY: pad(date.getFullYear(), 4),
    M: date.getMonth() + 1,
    MM: pad(date.getMonth() + 1),
    MMM: months[date.getMonth()].slice(0, 3),
    MMMM: months[date.getMonth()],
    D: date.getDate(),
    DD: pad(date.getDate()),
    d: date.getDay(),
    dd: days[date.getDay()].slice(0, 2),
    ddd: days[date.getDay()].slice(0, 3),
    dddd: days[date.getDay()],
    H: hour,
    HH: pad(hour),
    h: hour % 12 || 12,
    hh: pad(hour % 12 || 12),
    a: hour < 12 ? "am" : "pm",
    A: hour < 12 ? "AM" : "PM",
    m: date.getMinutes(),
    mm: pad(date.getMinutes()),
    s: date.getSeconds(),
    ss: pad(date.getSeconds()),
    SSS: pad(date.getMilliseconds(), 3),
    Z: offset,
    ZZ: offset.replace(":", ""),
  };
  return format.replace(token, (match, escaped) => escaped ?? String(parts[match] ?? match));
};

export const dateLocale = (format?: string) => {
  const order = format?.replace(/\[[^\]]*]/g, "").match(/[YMD]/)?.[0];
  if (order === "Y") return "en-CA";
  if (order === "M") return "en-US";
  if (order === "D") return "en-GB";
  const region = navigator.language.split("-")[1];
  return region?.length === 2 ? `en-${region}` : navigator.language.startsWith("en") ? "en-US" : "en-GB";
};
