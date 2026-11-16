/**
 * Synthesized one-shot sound effects, generated live with the Web Audio API.
 * No audio files are used. Each function takes a shared AudioContext and a
 * destination (a gain node for master volume) and schedules its own nodes,
 * which stop and disconnect themselves.
 */

type Ctx = AudioContext;

function tone(
  ctx: Ctx,
  dest: AudioNode,
  freq: number,
  startAt: number,
  duration: number,
  type: OscillatorType = "sine",
  peak = 0.5,
  endFreq?: number,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), startAt + duration);
  }
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(peak, startAt + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.05);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
}

export function playBeep(ctx: Ctx, dest: AudioNode): void {
  tone(ctx, dest, 880, ctx.currentTime, 0.18, "sine", 0.5);
}

export function playChime(ctx: Ctx, dest: AudioNode): void {
  const t = ctx.currentTime;
  tone(ctx, dest, 1318.5, t, 0.35, "sine", 0.4);
  tone(ctx, dest, 1760, t + 0.12, 0.5, "sine", 0.35);
}

export function playSuccess(ctx: Ctx, dest: AudioNode): void {
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    tone(ctx, dest, f, t + i * 0.09, 0.28, "triangle", 0.45);
  });
}

export function playError(ctx: Ctx, dest: AudioNode): void {
  const t = ctx.currentTime;
  tone(ctx, dest, 160, t, 0.22, "sawtooth", 0.35);
  tone(ctx, dest, 140, t + 0.16, 0.3, "sawtooth", 0.35);
}

export function playPop(ctx: Ctx, dest: AudioNode): void {
  tone(ctx, dest, 500, ctx.currentTime, 0.12, "sine", 0.6, 120);
}

export function playCoin(ctx: Ctx, dest: AudioNode): void {
  const t = ctx.currentTime;
  tone(ctx, dest, 987.77, t, 0.09, "square", 0.3);
  tone(ctx, dest, 1318.5, t + 0.09, 0.35, "square", 0.3);
}

export function playAlarm(ctx: Ctx, dest: AudioNode): void {
  const t = ctx.currentTime;
  for (let i = 0; i < 5; i++) {
    tone(ctx, dest, i % 2 === 0 ? 880 : 660, t + i * 0.3, 0.28, "square", 0.32);
  }
}

export function playWhoosh(ctx: Ctx, dest: AudioNode): void {
  const t = ctx.currentTime;
  const duration = 0.7;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(300, t);
  filter.frequency.exponentialRampToValueAtTime(3000, t + duration * 0.6);
  filter.frequency.exponentialRampToValueAtTime(400, t + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.5, t + duration * 0.3);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  source.start(t);
  source.stop(t + duration + 0.05);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
  };
}

export interface EffectDef {
  id: string;
  name: Record<string, string>;
  play: (ctx: Ctx, dest: AudioNode) => void;
}

export const EFFECTS: EffectDef[] = [
  { id: "beep", name: { en: "Beep", ja: "ビープ", es: "Pitido", fr: "Bip", de: "Piepton", "pt-BR": "Bipe", ko: "비프", "zh-Hans": "哔声", "zh-Hant": "嗶聲", hi: "बीप", ar: "صفير", id: "Bip" }, play: playBeep },
  { id: "chime", name: { en: "Chime", ja: "チャイム", es: "Campanada", fr: "Carillon", de: "Glockenspiel", "pt-BR": "Sino", ko: "차임", "zh-Hans": "铃声", "zh-Hant": "鈴聲", hi: "झंकार", ar: "رنين", id: "Lonceng" }, play: playChime },
  { id: "success", name: { en: "Success", ja: "成功", es: "Éxito", fr: "Succès", de: "Erfolg", "pt-BR": "Sucesso", ko: "성공", "zh-Hans": "成功", "zh-Hant": "成功", hi: "सफलता", ar: "نجاح", id: "Berhasil" }, play: playSuccess },
  { id: "error", name: { en: "Error", ja: "エラー", es: "Error", fr: "Erreur", de: "Fehler", "pt-BR": "Erro", ko: "에러", "zh-Hans": "错误", "zh-Hant": "錯誤", hi: "त्रुटि", ar: "خطأ", id: "Kesalahan" }, play: playError },
  { id: "pop", name: { en: "Pop", ja: "ポップ", es: "Pop", fr: "Pop", de: "Plopp", "pt-BR": "Pop", ko: "팝", "zh-Hans": "啪声", "zh-Hant": "啪聲", hi: "पॉप", ar: "فرقعة", id: "Pop" }, play: playPop },
  { id: "coin", name: { en: "Coin", ja: "コイン", es: "Moneda", fr: "Pièce", de: "Münze", "pt-BR": "Moeda", ko: "코인", "zh-Hans": "硬币", "zh-Hant": "硬幣", hi: "सिक्का", ar: "عملة معدنية", id: "Koin" }, play: playCoin },
  { id: "alarm", name: { en: "Alarm", ja: "アラーム", es: "Alarma", fr: "Alarme", de: "Alarm", "pt-BR": "Alarme", ko: "알람", "zh-Hans": "警报", "zh-Hant": "警報", hi: "अलार्म", ar: "منبه", id: "Alarm" }, play: playAlarm },
  { id: "whoosh", name: { en: "Whoosh", ja: "風切り音", es: "Soplo", fr: "Souffle", de: "Sausen", "pt-BR": "Sopro", ko: "바람 소리", "zh-Hans": "呼啸声", "zh-Hant": "呼嘯聲", hi: "सरसराहट", ar: "حفيف", id: "Desau" }, play: playWhoosh },
];
