/** Shared WebAudio beep helper. The AudioContext is created lazily and
 * resumed from user-gesture handlers (Start buttons) so that phase-end
 * beeps are allowed to play later. */

let ctx: AudioContext | null = null;

export function ensureAudio(): void {
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") void ctx.resume();
  } catch {
    /* audio unavailable: beeps are best-effort */
  }
}

export function beep(freq = 880, durationMs = 180, delayMs = 0): void {
  ensureAudio();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationMs / 1000 + 0.05);
  } catch {
    /* ignore */
  }
}
