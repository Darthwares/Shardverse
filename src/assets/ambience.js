// Decoded buffers loop on the audio clock. Only keep audible layers and their tails.
export function soundscape(ctx, buses, recordings) {
  const layers = Object.entries(recordings).map(([name, { file, bus }]) => ({
    name,
    file,
    out: buses[bus],
    level: 0,
    retry: 0,
  }));
  async function load(layer) {
    layer.loading = true;
    try {
      const response = await fetch(layer.file);
      if (!response.ok) throw new Error(String(response.status));
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (!layer.level) return;
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = 0;
      source.connect(gain).connect(layer.out);
      source.start(0, Math.random() * buffer.duration);
      gain.gain.setTargetAtTime(layer.level, ctx.currentTime, 0.78);
      layer.source = source;
      layer.gain = gain;
    } catch (error) {
      layer.retry = ctx.currentTime + 60;
      console.warn("Ambience unavailable", layer.name, error.message);
    } finally {
      layer.loading = false;
    }
  }
  return (levels) => {
    const t = ctx.currentTime;
    for (const layer of layers) {
      const value = levels[layer.name] || 0;
      const level = value < 0.008 ? 0 : value;
      if (layer.level !== level) {
        layer.level = level;
        layer.gain?.gain.setTargetAtTime(level, t, 0.64);
        if (!level) layer.release = t + 8;
      }
      if (!level && layer.source && t >= layer.release) {
        layer.source.stop();
        layer.gain.disconnect();
        layer.source = layer.gain = null;
      }
      if (level && !layer.source && !layer.loading && t >= layer.retry)
        load(layer);
    }
  };
}
