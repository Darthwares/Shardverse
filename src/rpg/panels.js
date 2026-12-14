import * as T from "three";
import { Story } from "inkjs";
import script from "./story.json";
import {
  classes,
  slots,
  sets,
  hairs,
  skins,
  cuts,
  speakers,
  chapters,
  bells,
  refrain,
  melody,
} from "./library.js";
import { opening, stats } from "./adventure.js";
import { warden } from "../assets/warden.js";
import { idlePose } from "./realm.js";

const $ = (id) => document.getElementById(id);
export const glyph = (n) =>
  '<i class="glyph" style="background-position:' +
  ((n % 4) * 100) / 3 +
  "% " +
  (Math.floor(n / 4) * 100) / 3 +
  '%"></i>';
function button(container, title, onClick, style = "") {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = title;
  b.onclick = onClick;
  b.className = style;
  container.append(b);
  return b;
}
function mannequin() {
  const canvas = document.createElement("canvas");
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(1.35);
  renderer.setSize(320, 418, false);
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(31, 320 / 418, 0.01, 15);
  const rig = warden(),
    key = new T.DirectionalLight(0xffe0bb, 3.45),
    rim = new T.DirectionalLight(0x7cfbff, 4.5);
  key.position.set(-2, 3, 3);
  rim.position.set(2, 1, -1);
  scene.add(
    rig.root,
    key,
    rim,
    new T.HemisphereLight(0xffefff, 0x9ab1ee, 1.83),
  );
  let yaw = 0,
    tilt = 0,
    near = false;
  canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      yaw += e.movementX * 0.016;
      tilt = Math.min(0.55, Math.max(-0.55, tilt + e.movementY * 0.008));
    }
  };
  function render() {
    const t = performance.now() / 1000;
    idlePose(rig, t, Math.sin(t * 0.75) * 0.07);
    rig.root.rotation.y = Math.PI + yaw + 0.18;
    cam.position.set(0, (near ? 1.78 : 1.19) + tilt, near ? 1.92 : 3.78);
    cam.lookAt(0, near ? 1.51 : 0.96, 0);
    renderer.render(scene, cam);
  }
  return {
    canvas,
    render,
    dress: rig.dress,
    zoom() {
      near = !near;
    },
    rotate() {
      yaw += Math.PI;
    },
  };
}

export function panels(game, audio, save, apply, reset, move, stopMoving) {
  const book = $("book"),
    page = $("pages"),
    hero = game.hero;
  let preview,
    anim,
    revision = 0,
    live = false;
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1")
    fetch("/api/dialogue")
      .then((r) => r.json())
      .then((d) => (live = d.live === true))
      .catch(() => {});
  function clear() {
    revision++;
    cancelAnimationFrame(anim);
    audio.say(null);
  }
  function close() {
    book.close();
  }
  book.addEventListener("close", clear);
  book.oncancel = (e) => {
    if (game.combat.dead) e.preventDefault();
  };
  $("leaveBook").onclick = close;
  function open(name, markup) {
    if (document.pointerLockElement) document.exitPointerLock();
    clear();
    stopMoving();
    page.innerHTML = markup;
    book.className = name;
    $("leaveBook").hidden = game.combat.dead;
    book.setAttribute(
      "aria-label",
      page.querySelector("h2")?.textContent ?? name,
    );
    if (!book.open) book.showModal();
    book.scrollTop = 0;
  }
  function conversation(who, index = 0) {
    const [name, role, icon] = speakers[who];
    const story = new Story(script);
    story.ChoosePathString(opening(hero, who, index));
    open(
      "talk",
      '<div class="portrait">' +
        glyph(icon) +
        '</div><div class="talk-body"><small>' +
        role +
        "</small><h2>" +
        name +
        '</h2><p id="line"></p><div id="choices"></div><div id="request"></div></div>',
    );
    const choices = $("choices"),
      line = $("line"),
      request = $("request"),
      history = [];
    function read() {
      revision++;
      request.replaceChildren();
      choices.replaceChildren();
      if (!story.canContinue) {
        close();
        return;
      }
      const text = story.Continue().trim();
      if (!text) {
        close();
        return;
      }
      const [actor, ...tags] = story.currentTags;
      const key = tags.find((t) => t.startsWith("line:")).slice(5);
      line.textContent = text;
      const play = () =>
        audio.say(import.meta.env.BASE_URL + "voices/" + key + ".mp3");
      play();
      for (const tag of tags)
        if (!tag.startsWith("line:")) {
          game.advance(tag);
          if (
            [
              "gather",
              "hunt",
              "summon",
              "duel",
              "ring",
              "silence",
              "finish",
            ].includes(tag)
          )
            hero.tracking = "main";
          save();
          apply();
        }
      const quest = {
        roadSix: [1, "65 XP · Mistleaf cloak"],
        sentries: [2, "90 XP · Bellglass shoulders"],
        cradle: [3, "60 XP · Bellglass focus"],
        seventh: [4, "145 XP · Sovereign headpiece"],
        farewell: [4, "145 XP · Sovereign headpiece"],
        verdict: [4, "145 XP · Sovereign headpiece"],
        coatHome: [5, "120 XP · Sovereign chest"],
        coatSong: [5, "120 XP · Sovereign chest"],
      }[key];
      if (quest) {
        const [stage, reward] = quest;
        const [title, goal] = chapters[stage];
        choices.insertAdjacentHTML(
          "beforeend",
          '<section class="offer"><b>' +
            title +
            "</b><p>" +
            goal +
            "</p><small>Reward · " +
            reward +
            "</small></section>",
        );
      }
      story.currentChoices.forEach((choice) =>
        button(
          choices,
          choice.index + 1 + "   ·   " + choice.text,
          () => {
            story.ChooseChoiceIndex(choice.index);
            read();
          },
          "choice",
        ),
      );
      if (!story.currentChoices.length)
        button(
          choices,
          who === "keeper" ? "Face the Keeper   ·   E" : "Farewell   ·   E",
          close,
          "choice",
        );
      button(choices, "Replay voice", play, "minor");
      if (live) {
        const form = document.createElement("form");
        request.innerHTML = '<p class="whisper" hidden></p>';
        request.append(form);
        form.innerHTML =
          '<input aria-label="Question" maxlength="300" placeholder="Ask ' +
          name +
          '…" required><button>Ask</button>';
        request.insertAdjacentHTML(
          "beforeend",
          "<small>Live · Questions go to OpenAI. Voiced replies use ElevenLabs.</small>",
        );
        const field = form.querySelector("input"),
          answer = request.querySelector("p"),
          submit = form.querySelector("button");
        form.onsubmit = async (event) => {
          event.preventDefault();
          const question = field.value.trim();
          if (!question || submit.disabled) return;
          const token = revision;
          submit.disabled = true;
          answer.hidden = false;
          answer.textContent = name + " is thinking…";
          audio.say(null);
          try {
            const r = await fetch("/api/dialogue", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                who: actor,
                stage: hero.stage,
                ending: hero.ending,
                question,
                history: history.slice(-6),
                voice: !audio.muted && +$("voice").value > 0,
              }),
            });
            if (!r.ok) throw Error();
            const data = await r.json();
            if (revision !== token || !book.open) return;
            history.push(["user", question], ["assistant", data.text]);
            answer.textContent = data.text;
            field.value = "";
            if (data.audio) audio.say("data:audio/mpeg;base64," + data.audio);
          } catch {
            answer.textContent =
              "Live voice is resting. You can still follow the story above.";
          } finally {
            submit.disabled = false;
          }
        };
      }
    }
    read();
  }
  function character() {
    if (game.combat.active || game.combat.dead) return;
    const draft = structuredClone(hero);
    open(
      "wardrobe",
      '<small>Veilwarden &nbsp; ✦ &nbsp; Character</small><h2>Choose your path</h2><div id="wardGrid"><div id="paper"><div id="turn"></div></div><div id="custom"><label>Name <input id="playerName" maxlength="18"></label><div id="jobs"></div><p id="style"></p><div id="swatches"></div><div id="slots"></div><p id="attributes"></p><button class="primary" id="wear">Save character</button></div></div>',
    );
    preview ??= mannequin();
    $("paper").prepend(preview.canvas);
    button($("turn"), "Turn", preview.rotate, "minor");
    button($("turn"), "Zoom", preview.zoom, "minor");
    const loop = () => {
      preview.render();
      anim = requestAnimationFrame(loop);
    };
    loop();
    $("playerName").value = draft.name;
    const names = ["Sky", "Amber", "Lilac", "Jade"];
    function refresh() {
      const current = classes[draft.job],
        details = stats(draft);
      $("style").textContent = current.style;
      $("attributes").textContent =
        "Level " +
        details.level +
        "  ·  " +
        details.max +
        " health  ·  +" +
        details.power +
        " spell power";
      $("jobs")
        .querySelectorAll("button")
        .forEach((b, i) => b.setAttribute("aria-pressed", draft.job === i));
      for (const b of $("swatches").querySelectorAll("button"))
        b.setAttribute(
          "aria-pressed",
          draft[b.dataset.key] === +b.dataset.index,
        );
      $("swatches")
        .querySelectorAll('[data-key="cut"]')
        .forEach((b, i) => {
          b.textContent = (
            draft.body === 1
              ? ["Parted", "Cropped", "Beard"]
              : ["Long", "Buns", "Cropped"]
          )[i];
          b.setAttribute("aria-label", b.textContent);
        });
      preview.dress(draft);
    }
    classes.forEach((job, i) => {
      const b = button($("jobs"), job.name, () => {
        draft.job = i;
        refresh();
      });
      b.insertAdjacentHTML("afterbegin", glyph(4 + i * 4));
      b.title = job.spells.map((s) => s[0] + " · " + s[6]).join("\n");
    });
    for (const [key, title, values] of [
      ["body", "Model", ["Feminine", "Masculine"]],
      ["skin", "Skin", skins],
      ["hair", "Hair", hairs],
      ["eyes", "Eyes", ["#57f9ff", "#ffc058", "#b698ff", "#91ff8f"]],
      ["cut", "Haircut", cuts],
    ]) {
      const row = document.createElement("div");
      row.textContent = title;
      $("swatches").append(row);
      values.forEach((v, i) => {
        const b = button(row, ["body", "cut"].includes(key) ? v : "", () => {
          draft[key] = i;
          refresh();
        });
        if (!["body", "cut"].includes(key)) b.style.background = v;
        b.setAttribute(
          "aria-label",
          key === "eyes"
            ? names[i]
            : ["body", "cut"].includes(key)
              ? v
              : title + " " + (i + 1),
        );
        b.dataset.key = key;
        b.dataset.index = i;
      });
    }
    slots.forEach((slot, i) => {
      const label = document.createElement("label");
      label.textContent = slot;
      const select = document.createElement("select");
      draft.bag[i].forEach((k) => select.add(new Option(sets[k].name, k)));
      select.value = draft.gear[i];
      select.onchange = () => {
        draft.gear[i] = Number(select.value);
        refresh();
      };
      label.append(select);
      $("slots").append(label);
    });
    $("wear").onclick = () => {
      draft.name = $("playerName").value.trim() || "Elowen";
      draft.created = true;
      Object.assign(hero, draft);
      game.combat.hp = stats(hero).max;
      apply();
      save();
      close();
    };
    refresh();
  }
  function journal() {
    const h = hero;
    open(
      "log",
      '<small>ASHENVALE &nbsp; ✦ &nbsp; QUEST JOURNAL</small><h2>The Six Bells</h2><p id="progress"></p><div id="entries"></div><div id="logActions"></div>',
    );
    $("progress").textContent =
      "Level " +
      stats(hero).level +
      " · " +
      hero.xp +
      " XP · " +
      h.wins +
      " victories · Saved in this browser";
    for (const [i, [title, body]] of chapters.entries()) {
      const item = document.createElement("div");
      item.className = "entry " + (i === h.stage ? "current" : "");
      if (i > h.stage) break;
      item.textContent = (i === h.stage ? "◆ " : "✓ ") + title;
      if (i === h.stage)
        item.insertAdjacentHTML("beforeend", "<p>" + body + "</p>");
      $("entries").append(item);
    }
    if (h.shards.length) {
      const collection = document.createElement("section");
      collection.className = "relics";
      collection.innerHTML =
        "<small>Bell glass · " +
        h.shards.length +
        " / 6</small>" +
        (h.stage >= 3 ? "<p>" + refrain + "</p>" : "");
      for (const [i, [name, tint, verse, memory]] of bells.entries()) {
        if (!h.shards.includes(i)) continue;
        collection.insertAdjacentHTML(
          "beforeend",
          '<details><summary style="color:#' +
            tint.toString(16) +
            '">' +
            name +
            (melody.indexOf(i) < h.tolls ? "  ✓" : "") +
            "</summary><p>" +
            memory +
            "</p></details>",
        );
      }
      $("entries").append(collection);
    }
    if (h.ending)
      $("entries").insertAdjacentHTML(
        "beforeend",
        "<p>" +
          (h.ending === "ring"
            ? "The choir sings each evening."
            : "The dead rest beneath the reeds.") +
          "</p>",
      );
    const relay = [
      "Meet Linn by the road south of Starlight Inn.",
      "Bring the passenger list to Mira at Northwind Lodge.",
      "Find the scout on the road outside Amber Hall.",
      "Bring the book back to Linn by Starlight Inn.",
      "The school has opened at Starlight Inn.",
    ][h.relay];
    $("entries").insertAdjacentHTML(
      "beforeend",
      '<div class="entry">The Forty Names<p>' + relay + "</p></div>",
    );
    const side =
      h.side === 2
        ? "Complete · Briar the wolf can travel with you."
        : h.side === 0
          ? "Find Brin inside Starlight Inn."
          : h.wild.length === 3
            ? "Return to Brin."
            : "Study the stag, deer and wolf with E. " +
              h.wild.length +
              " of 3";
    $("entries").insertAdjacentHTML(
      "beforeend",
      '<div class="entry">Tracks in the Heather<p>' +
        side +
        '</p></div><div class="entry">Vael, the wind eater<p>' +
        (h.dragon
          ? "Defeated · Challenge again at the north arch."
          : "A dragon haunts the north arch. Recommended level 5.") +
        "</p></div>",
    );
    for (const [key, label] of [
      ["main", "Track story"],
      ["relay", "Track letters"],
      ["wild", "Track wildlife"],
      ["dragon", "Track Vael"],
    ]) {
      if (
        (key === "wild" && h.side === 2) ||
        (key === "relay" && h.relay === 4)
      )
        continue;
      button(
        $("logActions"),
        label,
        () => {
          h.tracking = key;
          save();
          close();
        },
        key === h.tracking ? "primary" : "choice",
      );
    }
    if (!game.combat.active) {
      if (h.side === 2)
        button(
          $("logActions"),
          h.companion ? "Dismiss Briar" : "Call Briar",
          () => {
            h.companion = !h.companion;
            save();
            close();
          },
          "minor",
        );
      if (h.tracking !== "main")
        button(
          $("logActions"),
          "Travel to objective",
          () => {
            const [x, z] = game.destination();
            move(x, z);
            close();
          },
          "minor",
        );
      button(
        $("logActions"),
        "New journey",
        () => {
          open(
            "log",
            "<h2>Begin again?</h2><p>This removes this browser’s hero, inventory and quest progress.</p>",
          );
          button(page, "Keep playing", close, "choice");
          button(page, "Erase this journey", reset, "minor");
        },
        "minor",
      );
    }
  }
  function fallen() {
    open(
      "log",
      "<small>THE SIX BELLS</small><h2>The grove calls you home</h2><p>Your equipment and quest progress are safe.</p>",
    );
    button(
      page,
      "Return to Moonveil Grove",
      () => {
        game.revive();
        move(180, 0);
        close();
      },
      "primary",
    );
  }
  return { book, conversation, character, journal, fallen };
}
