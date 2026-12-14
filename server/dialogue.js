import { speak, voices } from "./voices.js";
import { chapters, speakers } from "../src/rpg/library.js";

const lore = {
  sera: "A silver-haired archivist, grieving the ferryman, your brother. His last boat saved forty children. Speak with quiet, practical compassion.",
  torren:
    "A blunt copper-haired oarsman. You cut the bell rope to protect the last boat. You feel guilty, never boast.",
  ilyra:
    "The queen waiting twelve years for Oren, who laughed when he burnt bread. Speak as a weary, tender ruler.",
  keeper:
    "The enchanted voice of the ferry. Speak in spare, haunting phrases. You fear trapping the dead in an endless song.",
  brin: "The wry Starlight innkeeper, once a scout. Ask about the stag, doe and wolf near Moonveil Grove.",
  linn: "A watchwoman at Starlight Inn. You remember being seven on the last ferry. A passenger list in your handwriting appeared. The courier Mira is at Northwind Lodge, a scout keeps an old book at Amber Hall.",
  mira: "You carry the mail at Northwind Lodge. You were one of the forty children. Your friend at Amber Hall keeps the children's old book.",
  patrol:
    "An elven scout. Give grounded travel advice about the western arch, Mirrorwater and the lodges.",
};
export async function reply({ who, question, stage, ending, history }) {
  const prompt = [
    "Play " +
      speakers[who][0] +
      " in the original fantasy RPG Shardverse. " +
      lore[who],
    "Stay in character. Give a warm and specific answer in the player's language, at most two sentences and 55 words. No markdown, action descriptions or game state changes. Don't claim to give items or finish quests.",
    "Ashenvale. The six street bells rang during the flood twelve years ago. Sera found her brother's wet coat and sheet music. The bells are Hearth, Orchard, Loom, Beacon, Tide and Crown in the order of the queen's lullaby. The final three pieces must be picked up after releasing Edda, Fenn and Orris.  Torren the oarsman waits at the western bend, just past the third piece of bell glass. Glass fragments lead west from Moonveil Grove to Torren, then three undead sentries, then Ilyra by Mirrorwater, then the six-bell puzzle and the Keeper west of her.  Brin lives in Starlight Inn north of the grove.",
    "The Last Keeper is at the lake, far beyond the bend. Linn stands south of the inn. Mira is by Northwind Lodge. The scout is at Amber Hall.",
    "Current task: " +
      chapters[stage][1] +
      ". " +
      (ending === "ring"
        ? "The bell rings each evening."
        : ending === "silence"
          ? "The bell sleeps under the lake."
          : "Keep the ending secret."),
  ].join(" ");
  const r = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + process.env.OPENAI_API_KEY,
    },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      instructions: prompt,
      input: [
        ...history.map(([role, content]) => ({ role, content })),
        { role: "user", content: question },
      ],
      max_output_tokens: 160,
      store: false,
    }),
    signal: AbortSignal.timeout(17000),
  });
  if (!r.ok) throw Error("Dialogue unavailable (" + r.status + ")");
  const data = await r.json();
  const line = data.output
    ?.flatMap((o) => o.content || [])
    .find((c) => c.type === "output_text")?.text;
  if (!line) throw Error("Empty response");
  return line.trim().slice(0, 480);
}

// Only the loopback Vite session may use environment credentials. Static
// builds include the recorded story, never this middleware or any keys.
export function localDialogue(server) {
  let count = 0,
    busy = false,
    last = 0;
  server.middlewares.use("/api/dialogue", async (req, res) => {
    const send = (status, data) => {
      res.writeHead(status, {
        "content-type": "application/json",
        "cache-control": "no-store",
      });
      res.end(JSON.stringify(data));
    };
    const { host, origin } = req.headers;
    if (
      !/^(127\.0\.0\.1|localhost):\d+$/.test(host) ||
      !["::1", "127.0.0.1", "::ffff:127.0.0.1"].includes(
        req.socket.remoteAddress,
      )
    )
      return send(403, {});
    if (req.method === "GET")
      return send(200, {
        live: !!process.env.OPENAI_API_KEY,
        voice: !!process.env.ELEVENLABS_API_KEY,
      });
    if (
      req.method !== "POST" ||
      origin !== "http://" + host ||
      !req.headers["content-type"]?.startsWith("application/json")
    )
      return send(403, {});
    if (!process.env.OPENAI_API_KEY) return send(503, {});
    let body = "";
    try {
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 6000) return send(413, {});
      }
      const data = JSON.parse(body);
      if (
        !Object.hasOwn(voices, data.who) ||
        !Number.isInteger(data.stage) ||
        !chapters[data.stage] ||
        typeof data.question !== "string" ||
        !data.question.trim() ||
        data.question.length > 300 ||
        !Array.isArray(data.history) ||
        data.history.length > 6 ||
        data.history.some(
          (a) =>
            !Array.isArray(a) ||
            !["assistant", "user"].includes(a[0]) ||
            typeof a[1] !== "string" ||
            a[1].length > 480,
        )
      )
        return send(400, {});
      if (busy || count >= 60 || Date.now() - last < 2000) return send(429, {});
      busy = true;
      count++;
      last = Date.now();
      try {
        const text = await reply(data);
        const mp3 =
          data.voice && process.env.ELEVENLABS_API_KEY
            ? await speak(data.who, text).catch(() => null)
            : null;
        return send(200, { text, audio: mp3?.toString("base64") });
      } catch {
        return send(502, {});
      } finally {
        busy = false;
      }
    } catch {
      return send(400, {});
    }
  });
}
