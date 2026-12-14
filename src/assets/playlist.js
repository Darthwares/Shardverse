// One media element keeps playback on the same user-activated audio graph.
// Invalidate callbacks when switching songs, muting the playlist or retrying.
export function playlist(media, tracks, onTrack, onFailure) {
  let current = -1,
    revision = 0;
  function stop() {
    revision++;
    media.onended = media.onerror = null;
    media.pause();
  }
  function play(index) {
    stop();
    const request = revision;
    if (index !== current || media.ended || media.error) {
      current = index;
      media.src = tracks[index].file;
    }
    onTrack(index);
    media.onended = () => {
      if (request === revision) play((index + 1) % tracks.length);
    };
    const fail = (error) => {
      if (request !== revision) return;
      stop();
      current = -1;
      onFailure(error);
    };
    media.onerror = fail;
    media.play().catch(fail);
  }
  return { play, stop };
}
