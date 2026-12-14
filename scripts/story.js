import { Compiler } from "inkjs/full";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { speak, voices } from "../server/voices.js";
const lines = [];
let key;
const source = readFileSync("story/mirrorwater.ink", "utf8")
  .split(/\r?\n/)
  .map((line) => {
    if (line.startsWith("===")) key = line.split(" ")[1];
    if (!line.includes(" # ")) return line;
    const [text, who] = line.split(" # ");
    if (!voices[who] || !key) throw Error("Missing character in " + key);
    lines.push({ key, text, who });
    return line + " # line:" + key;
  })
  .join("\n");
const story = new Compiler(source).Compile();
writeFileSync("src/rpg/story.json", story.ToJson() + "\n");
console.log(
  lines.length,
  "lines",
  lines.reduce((n, l) => n + l.text.length, 0),
  "characters",
);
if (process.argv.includes("--record")) {
  for (const { key, who, text } of lines) {
    const file = "public/voices/" + key + ".mp3";
    if (existsSync(file)) continue;
    const data = await speak(who, text);
    writeFileSync(file, data);
    console.log(key, data.length);
  }
}
