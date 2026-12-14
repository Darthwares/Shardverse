export const voices = {
  linn: "FGY2WhTYpPnrIDTdsKH5",
  mira: "EXAVITQu4vr4xnSDxMaL",
  sera: "pFZP5JQG7iQjIQuC4Bku",
  torren: "JBFqnCBsd6RMkjVDRZzb",
  ilyra: "Xb7hH8MSUJpSbSDYk0k2",
  keeper: "N2lVS1w4EtoT3dr4eOWO",
  brin: "XrExE9yKIg1WjnnlVkGX",
  patrol: "onwK4e9ZLuTAKqWW03F9",
};
export async function speak(who, text) {
  const r = await fetch(
    "https://api.elevenlabs.io/v1/text-to-speech/" +
      voices[who] +
      "?output_format=mp3_44100_128",
    {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.48,
          similarity_boost: 0.76,
          style: 0.26,
          use_speaker_boost: true,
          speed: 0.94,
        },
      }),
      signal: AbortSignal.timeout(35000),
    },
  );
  if (!r.ok) throw Error("Speech unavailable (" + r.status + ")");
  return Buffer.from(await r.arrayBuffer());
}
