import { clamp } from "./math.js";
import { playlist } from "./assets/playlist.js";
export function sound(score, { height, shore, road }, tracks = []) {
  let mode = tracks.length ? "recording" : "instrumental",
    queue,
    media,
    retry,
    mix,
    active = 0,
    failed = false;
  function select(value, index = 0) {
    mode = value;
    retry = null;
    if (!ctx) return;
    scoreBus.gain.setTargetAtTime(
      mode === "instrumental" ? 1 : 0,
      ctx.currentTime,
      0.12,
    );
    if (mode !== "recording") {
      queue?.stop();
      return;
    }
    if (!queue) {
      media = new Audio();
      media.ontimeupdate = media.ondurationchange = () => {
        if (mode === "recording" && Number.isFinite(media.duration))
          api.onProgress?.(media.currentTime, media.duration);
      };
      ctx.createMediaElementSource(media).connect(gain(mix, 0.74));
      queue = playlist(
        media,
        tracks,
        (i) => {
          active = i;
          api.onTrack?.(i);
        },
        (error) => {
          if (error?.name === "NotAllowedError") {
            retry = () => select("recording", active);
            return;
          }
          console.warn(
            "Soundtrack unavailable",
            media.error?.message ?? error?.message,
          );
          failed = true;
          select("instrumental");
          api.onFallback?.();
        },
      );
    }
    failed = false;
    queue.play(index);
  }
  let ctx,
    master,
    echo,
    noise,
    water,
    rain,
    fire,
    music,
    scoreBus,
    forest,
    next,
    bar = 0,
    call = 0,
    lastBeat = 0,
    muted = false;
  function gain(out, value) {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(out);
    return g;
  }
  function envelope(out, t, peak, attack, duration, pan = 0) {
    const stereo = ctx.createStereoPanner();
    stereo.pan.value = pan;
    stereo.connect(out);
    const g = gain(stereo, 0);
    g.gain.setValueAtTime(0.00001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.00001, t + duration);
    return g;
  }
  function tone(out, t, f, peak, a, d, type = "sine", pan = 0, end = f) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + d * 0.65);
    osc.connect(envelope(out, t, peak, a, d, pan));
    osc.start(t);
    osc.stop(t + d);
  }
  function rustle(out, type, f, amount, seconds = 0) {
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = f;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const g = gain(out, amount);
    src.connect(filter);
    filter.connect(g);
    src.start(0, Math.random() * 6);
    if (seconds) src.stop(ctx.currentTime + seconds);
    return g;
  }
  function start() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      retry?.();
      return;
    }
    ctx = new AudioContext();
    master = gain(ctx.destination, 0.62);
    mix = gain(master, 0.78);
    scoreBus = gain(mix, mode === "instrumental" ? 1 : 0);
    music = gain(scoreBus, 1);
    forest = gain(master, 0.72);
    const impulse = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate);
    noise = ctx.createBuffer(2, ctx.sampleRate * 8, ctx.sampleRate);
    for (const buf of [impulse, noise])
      for (let c = 0; c < 2; c++) {
        const data = buf.getChannelData(c);
        for (let i = 0; i < data.length; i++)
          data[i] =
            (Math.random() * 2 - 1) *
            (buf === noise ? 1 : (1 - i / data.length) ** 3);
      }
    echo = ctx.createConvolver();
    echo.buffer = impulse;
    echo.connect(gain(scoreBus, 0.35));
    music.connect(echo);
    rustle(forest, "lowpass", 340, 0.38);
    rustle(forest, "bandpass", 1200, 0.046);
    rain = rustle(forest, "bandpass", 4700, 0);
    fire = rustle(forest, "lowpass", 590, 0);
    water = rustle(forest, "bandpass", 3200, 0);
    next = ctx.currentTime + 0.07;
    call = next + 1;
    select(mode);
  }
  function update(p, phase, gait, climate, room, landed) {
    if (!ctx) return;
    const t = ctx.currentTime;
    if (mode === "instrumental" && t > next - 0.24) {
      next = Math.max(t, next);
      score.play({ ctx, music, tone }, next, bar++);
      next += score.seconds;
    }
    rain.gain.setTargetAtTime(
      climate.condition === "Rain" ? (room ? 0.063 : 0.26) : 0,
      t,
      0.4,
    );
    fire.gain.setTargetAtTime(room ? 0.22 : 0, t, 0.25);
    const wading = height(p.x, p.z) < 0;
    if (landed) {
      if (wading)
        rustle(
          envelope(forest, t, 0.49, 0.027, 0.67),
          "bandpass",
          1630,
          0.48,
          0.7,
        );
      tone(forest, t, 134, 0.45, 0.005, 0.35, "sine", 0, 39);
      rustle(envelope(forest, t, 0.23, 0.009, 0.19), "bandpass", 945, 1, 0.2);
    }
    if (t > call && !room) {
      const pan = Math.random() * 1.7 - 0.85,
        f =
          (climate.day < 0.3 ? 380 : 1350) +
          Math.random() * (climate.day < 0.3 ? 70 : 1450);
      for (let i = 0; i < 4; i++)
        tone(
          forest,
          t + i * 0.17,
          f + i * 160,
          0.022,
          0.037,
          0.24,
          "sine",
          pan,
          f * (i % 2 ? 0.88 : 1.34),
        );
      for (let i = 0; i < 9; i++)
        tone(
          forest,
          t + 0.7 + i * 0.091,
          4900,
          0.006,
          0.02,
          0.06,
          "sine",
          -pan,
          4820,
        );
      call = t + 2 + Math.random() * 5;
    }
    water.gain.setTargetAtTime(
      0.18 * clamp(1 - shore(p.x, p.z) / 25, 0, 1),
      t,
      0.38,
    );
    const cycle = phase / Math.PI;
    const beat =
      Math.floor(cycle) * 2 + (gait > 0.76 && cycle % 1 > 0.675 ? 1 : 0);
    if (beat !== lastBeat && gait > 0.14) {
      const onRoad = road(p.x, p.z) < 3.45,
        accent = [1, 0.54, 0.8, 0.48][beat % 4];
      const peak =
          (p.mounted ? 1 : 0.54) *
          gait *
          accent *
          (climate.snow.value > 0.6 ? 0.62 : 1),
        pan = beat % 2 ? 0.24 : -0.24;
      tone(
        forest,
        t,
        138 + Math.random() * 33,
        0.32 * peak,
        0.004,
        0.18,
        "sine",
        pan,
        48,
      );
      tone(
        forest,
        t,
        390 + Math.random() * 34,
        peak * (p.mounted ? (onRoad ? 0.088 : 0.034) : 0.004),
        0.001,
        0.078,
        "triangle",
        pan,
        143,
      );
      rustle(
        envelope(forest, t, (p.mounted ? 0.17 : 0.29) * peak, 0.005, 0.14, pan),
        "bandpass",
        wading ? 3550 : onRoad ? 1300 : 2450,
        1,
        0.15,
      );
    }
    lastBeat = beat;
  }
  document.addEventListener("visibilitychange", () => {
    if (ctx) document.hidden ? ctx.suspend() : ctx.resume();
  });
  const api = {
    start,
    update,
    select,
    seek(t) {
      if (mode === "recording" && Number.isFinite(media?.duration))
        media.currentTime = t;
    },
    get failed() {
      return failed;
    },
    get muted() {
      return muted;
    },
    toggle() {
      start();
      muted = !muted;
      master.gain.setTargetAtTime(muted ? 0 : 0.62, ctx.currentTime, 0.07);
      return muted;
    },
    volume(which, value) {
      start();
      (which === "music" ? mix : forest).gain.setTargetAtTime(
        value,
        ctx.currentTime,
        0.1,
      );
    },
  };
  return api;
}
