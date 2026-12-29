import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const dir = process.argv[2];
const file = readdirSync(dir).find((name) => name.endsWith(".js"));
const source = readFileSync(join(dir, file), "utf8");
const packs = { fas: {}, far: {}, fab: {} };
const pattern = /\{prefix:"(fas|far|fab)",iconName:"([^"]+)",icon:\[(\d+),(\d+),(\[[^\]]*\]),"([^"]*)","([^"]+)"\]\}/g;
for (const [, prefix, name, w, h, aliases, , path] of source.matchAll(pattern)) {
  packs[prefix][name] = [Number(w), Number(h), path];
  for (const alias of JSON.parse(aliases)) if (typeof alias === "string") packs[prefix][alias] ??= name;
}
for (const [prefix, icons] of Object.entries(packs)) {
  writeFileSync(join("src/icons", `${prefix}.json`), JSON.stringify(icons));
  console.log(prefix, Object.keys(icons).length);
}
const names = ["dark","gray","red","pink","grape","violet","indigo","blue","cyan","teal","green","lime","yellow","orange"];
const palette = {};
for (const name of names) {
  const hit = source.match(new RegExp(`${name}:(\\["#[0-9A-Fa-f]{6}"(?:,"#[0-9A-Fa-f]{6}"){9}\\])`));
  if (hit) palette[name] = JSON.parse(hit[1]);
}
writeFileSync("src/lib/palette.json", JSON.stringify(palette));
console.log("palette", Object.keys(palette).join(" "));
