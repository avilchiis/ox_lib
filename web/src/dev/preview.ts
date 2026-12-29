import { emitNui } from "../lib/nui";
import "./preview.css";
import { cups, grill, heat, mixer, work } from "./panels";

const query = new URLSearchParams(location.search);
document.body.dataset.scene = query.get("scene") ?? "day";

const calls: unknown[] = [];
(window as unknown as { calls: unknown[] }).calls = calls;
window.addEventListener("nui-call", (event) => {
  const call = (event as CustomEvent).detail as { name: string };
  calls.push(call);
  if (call.name === "radialClick" || call.name === "radialBack") emitNui("openRadialMenu", false);
});

const long = Number(query.get("duration") ?? 600000);

const demos: Record<string, () => void> = {
  notify: () => {
    const send = (data: object) => emitNui("notify", { duration: long, ...data });
    send({ title: "Garage", description: "Your **Sultan RS** is parked in Legion Square.", type: "info", icon: "warehouse" });
    send({ title: "Payment received", description: "You got $2,450 from Marco Bellini.", type: "success" });
    send({ title: "Low fuel", description: "About 4 km left. The nearest station is on Strawberry Avenue, next to the car wash.", type: "warning" });
    send({ description: "You don't have enough money.", type: "error" });
  },
  alert: () => emitNui("sendAlert", { header: "Sell vehicle", icon: "car-side", danger: true, centered: true, cancel: true, content: "Sell your **Sultan RS** for $12,500?\n\n> [!CAUTION] This can't be undone\n> The vehicle and everything in its trunk are removed.", labels: { confirm: "Sell", cancel: "Keep it" } }),
  plain: () => emitNui("sendAlert", { header: "Confirm deletion", content: "Are you sure that you want to remove this object?", centered: true, cancel: true }),
  list: () =>
    emitNui("setMenu", {
      title: "Vehicle settings",
      subtitle: "Karin Sultan RS",
      position: "top-left",
      items: [
        { label: "Radio station", icon: "radio", values: [{ label: "Non-Stop-Pop", description: "Pop and dance" }, { label: "West Coast Talk", description: "Talk radio" }, { label: "Off", description: "Turn the radio off" }] },
        { label: "Lock doors", icon: "lock", checked: true, description: "Passengers can still get out" },
        { label: "Neon lights", icon: "lightbulb", checked: false },
        { label: "Engine health", icon: "car-battery", progress: 72, colorScheme: "teal", description: "Repair it at any mechanic" },
        { label: "Suspension height", icon: "arrows-up-down", values: ["Stock", "Lowered", "Street", "Competition"], defaultIndex: 2 },
        { label: "Start driving", icon: "gauge-high" },
      ],
    }),
  radial: () => emitNui("openRadialMenu", { items: ["Vehicle:car-side", "Messages:envelope", "Clothing:shirt", "Emotes:person-walking", "Documents:id-card", "House keys:key"].map((entry, index) => ({ label: entry.split(":")[0], icon: entry.split(":")[1], menu: index ? undefined : "vehicle", badge: index === 1 ? 3 : undefined })) }),
  radial9: () => emitNui("openRadialMenu", { sub: true, items: Array.from({ length: 9 }, (_, index) => ({ label: `Entry number ${index + 1}`, icon: "star" })) }),
  radial2: () => emitNui("openRadialMenu", { items: [{ label: "Vehicle", icon: "car-side" }, { label: "Messages", icon: "envelope" }] }),
  skill: () => emitNui("startSkillCheck", { difficulty: ["easy", "medium", { areaSize: 60, speedMultiplier: query.has("slow") ? 0.05 : 1 }], inputs: ["w", "a", "s", "d"] }),
  skilltitle: () => emitNui("startSkillCheck", { difficulty: [{ areaSize: 60, speedMultiplier: 0.05 }, "easy", "easy"], inputs: ["w"], title: "Picking lock", description: "Press the key when the line is in the zone" }),
  controls: () => emitNui("textUi", { text: "Placing object", description: "Move it where you want it", position: "right-center", options: [{ label: "Rotate", keybind: "Q", icon: "rotate" }, { label: "Up / down", keybind: "SPACE / CTRL", icon: "arrows-up-down" }, { label: "Cancel", keybind: "X", icon: "xmark" }, { label: "Confirm", keybind: "ENTER", icon: "check" }] }),
  textui: () => emitNui("textUi", { text: "[E] Open garage" }),
  hints: () => emitNui("textUi", { text: "[←/→] Rotate   \n[SCROLL] Zoom   \n[ENTER] Confirm   \n[BACK] Cancel", position: "left-center" }),
  progress: () => emitNui("progress", { label: "Repairing engine", description: "Hold still", icon: "wrench", canCancel: true, duration: Number(query.get("duration") ?? 9000) }),
  circle: () => emitNui("circleProgress", { label: "Searching trunk", canCancel: true, duration: Number(query.get("duration") ?? 9000), position: (query.get("pos") as string) ?? "middle" }),
  context: () =>
    emitNui("showContext", {
      title: "Legion Square garage",
      menu: "parent",
      options: [
        { title: "Karin Sultan RS", description: "Plate 46EEK572", icon: "car-side", menu: "a", metadata: [{ label: "Fuel", value: "82%", progress: 82, colorScheme: "teal" }, { label: "Engine", value: "46%", progress: 46, colorScheme: "yellow" }, { label: "Mileage", value: "12,480 km" }] },
        { title: "Bravado Buffalo STX", description: "Plate 82HJK901", icon: "car-side", menu: "b" },
        { title: "Shitzu Hakuchou Drag", description: "Out on the street", icon: "motorcycle", disabled: true },
        { title: "Garage space", icon: "square-parking", progress: 60, colorScheme: "blue", readOnly: true, description: "6 of 10 spots used" },
        { title: "Transfer a vehicle", description: "Hand the keys over to another player nearby", icon: "right-left", arrow: true },
        { title: "Send to impound", description: "This can't be undone", icon: "triangle-exclamation", iconColor: "red" },
      ],
    }),
  plainbar: () => emitNui("progress", { label: "Repairing engine", duration: Number(query.get("duration") ?? 9000) }),
  input: () =>
    emitNui("openDialog", {
      heading: "Sell vehicle",
      subtitle: "Karin Sultan RS, 46EEK572",
      rows: [
        { type: "input", label: "Buyer", placeholder: "Citizen ID", icon: "user", required: true, description: "The buyer has to be next to you" },
        { type: "number", label: "Price", default: 24500, min: 0, step: 500, required: true },
        { type: "select", label: "Payment", icon: "wallet", default: "bank", options: [{ value: "bank", label: "Bank transfer" }, { value: "cash", label: "Cash" }, { value: "finance", label: "Financing" }] },
        { type: "multi-select", label: "Extras", placeholder: "None", default: ["toolbox", "tires"], options: [{ value: "toolbox", label: "Toolbox" }, { value: "tires", label: "Spare tires" }, { value: "nos", label: "Nitrous kit" }] },
        { type: "slider", label: "Deposit", min: 0, max: 100, step: 5, default: 25 },
        { type: "date", label: "Handover", default: true },
        { type: "checkbox", label: "Include the spare keys", checked: true },
      ],
    }),
};

Object.assign(demos, {
  fields: () =>
    emitNui("openDialog", {
      heading: "Register citizen",
      options: { size: "sm" },
      rows: [
        { type: "date", label: "Date of birth", icon: "calendar", required: true, format: "DD/MM/YYYY", returnString: true, default: "1994/03/12", min: "1950/01/01", max: "2008/12/31", clearable: true },
        { type: "date-range", label: "Rental period", default: ["2026/12/22", "2026/12/28"], format: "DD/MM/YYYY", clearable: true },
        { type: "time", label: "Pick-up time", icon: "clock", default: true, clearable: true },
        { type: "color", label: "Paint", default: "rgba(56, 132, 214, 0.8)", format: "rgba" },
        { type: "select", label: "Nationality", icon: "globe", searchable: true, clearable: true, default: "mx", options: [["mx", "Mexico"], ["us", "United States"], ["it", "Italy"], ["fr", "France"], ["jp", "Japan"], ["br", "Brazil"]].map(([value, label]) => ({ value, label })) },
        { type: "input", label: "PIN", password: true, icon: "lock", min: 4, max: 6, default: "4821", description: "4 to 6 digits" },
        { type: "textarea", label: "Notes", autosize: true, min: 2, max: 5, maxLength: 200, placeholder: "Anything the clerk should know" },
      ],
    }),
  objectives: () =>
    emitNui("showObjectives", {
      title: "Fleeca bank job",
      subtitle: "Legion Square",
      icon: "sack-dollar",
      steps: [
        { label: "Disable the alarm", status: "done" },
        { label: "Drill the vault door", status: "active", description: "Keep the drill cool or it will jam" },
        { label: "Grab the cash", status: "pending", current: 0, max: 5 },
        { label: "Leave the area", status: "pending" },
      ],
    }),
  objectiveslong: () => emitNui("showObjectives", { title: "Warehouse supply run with a very long mission title that wraps", icon: "truck", steps: Array.from({ length: 11 }, (_, index) => ({ label: index === 5 ? "Load every crate from the north dock into the back of the truck" : `Step ${index + 1}`, status: index === 1 ? "failed" : index < 4 ? "done" : index === 4 ? "active" : "pending" })) }),
  countdown: () => emitNui("showCountdown", { title: "Police arrive", description: "Finish before they get here", icon: "tower-broadcast", duration: Number(query.get("time") ?? 92000), options: [{ label: "Leave early", keybind: "X" }] }),
  meter: () => {
    emitNui("showMeter", { id: "noise", label: "Noise", icon: "volume-high", value: Number(query.get("value") ?? 46), unit: " dB", warn: 60, danger: 85 });
    emitNui("showMeter", { id: "heat", label: "Drill temperature", icon: "temperature-half", value: 74, max: 120, unit: "°C", warn: 70, danger: 100 });
  },
  info: () => {
    let water = 30;
    let hold = 0;
    emitNui("showInfoPanel", {
      id: "plant",
      title: "Acapulco Gold",
      subtitle: "Sprout",
      bars: [
        { id: "water", label: "Water", value: water, text: "Thirsty", zone: [55, 94], color: "yellow" },
        { id: "food", label: "Food", value: 48, text: "Good", color: "green" },
        { id: "health", label: "Health", value: 100, unit: " %", color: "green", warn: 60, danger: 30, reverse: true },
      ],
      rows: [
        { id: "quality", label: "Quality so far", value: "100 %" },
        { id: "eats", label: "Eats", value: "Growth food" },
        { id: "left", label: "Ready in", value: "6 min" },
        { id: "can", label: "Watering can", value: "50 %" },
      ],
      controls: [
        { id: "water", keybind: "E", label: "Hold to water" },
        { id: "feed", keybind: "G", label: "Growth food" },
        { id: "foods", keybind: "Wheel", label: "Other food" },
        { id: "pull", keybind: "H", label: "Hold to pull it out" },
      ],
    });
    if (query.has("still")) return;
    const timer = window.setInterval(() => {
      water += 1;
      hold = (hold + 0.05) % 1.05;
      const good = water >= 55;
      emitNui("setInfoPanel", { id: "plant", changes: { bars: { water: { value: water, text: good ? "Good" : "Thirsty", color: good ? "green" : "yellow" } }, rows: { can: `${Math.round(50 - (water - 30) / 2)} %` }, controls: { pull: hold } } });
      if (water >= 90) {
        clearInterval(timer);
        emitNui("setInfoPanel", { id: "plant", changes: { controls: { pull: 0 } } });
      }
    }, 120);
  },
  machine: () => emitNui("showInfoPanel", heat),
  mixer: () => emitNui("showInfoPanel", mixer),
  grill: () => emitNui("showWorkPanel", { run: 1, panel: grill }),
  cups: () => emitNui("showWorkPanel", { run: 1, panel: cups }),
  work: () => emitNui("showWorkPanel", { run: 1, panel: work }),
  request: () => emitNui("showRequest", { title: "Crew invite", description: "**Marco Bellini** wants you to join the bank job.", icon: "user-group", duration: Number(query.get("duration") ?? 15000), acceptKey: "U", declineKey: "J" }),
  search: () => emitNui("showContext", { title: "Vehicle shop", search: true, position: "top-right", options: ["Karin Sultan RS", "Bravado Buffalo STX", "Annis Elegy Retro", "Grotti Turismo R", "Pfister Comet S2", "Obey 8F Drafter", "Dinka Jester RR", "Vapid Dominator GTX"].map((title, index) => ({ title, description: `$${(24500 + index * 13250).toLocaleString("en-US")}`, icon: "car-side" })) }),
});

const show = (query.get("show") ?? "").split(",").filter(Boolean);
setTimeout(() => show.forEach((name) => demos[name]?.()), 400);

const bar = document.createElement("nav");
bar.className = "dev-bar";
bar.hidden = query.has("clean");
for (const [name, run] of Object.entries(demos)) {
  const button = document.createElement("button");
  button.textContent = name;
  button.onclick = run;
  bar.append(button);
}
for (const [label, action] of [["hide text", "textUiHide"], ["cancel progress", "progressCancel"], ["hide context", "hideContext"]]) {
  const button = document.createElement("button");
  button.textContent = label;
  button.onclick = () => emitNui(action);
  bar.append(button);
}
const scene = document.createElement("button");
scene.textContent = "scene";
scene.onclick = () => (document.body.dataset.scene = document.body.dataset.scene === "day" ? "night" : "day");
bar.append(scene);
document.body.append(bar);
