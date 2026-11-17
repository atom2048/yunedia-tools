import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { Button } from "@yunedia/ui/react";
import { EFFECTS } from "../lib/effects";

interface Props {
  locale: Locale;
}

const STR = {
  en: {
    volume: "Master volume",
    unsupported: "This browser does not provide the Web Audio API, so the effects cannot be played.",
    note: "Every effect is synthesized live with the Web Audio API — this page loads no audio files. Sounds play through your device speakers or headphones.",
  },
  ja: {
    volume: "全体の音量",
    unsupported: "このブラウザは Web Audio API を提供していないため、効果音を再生できません。",
    note: "すべての効果音は Web Audio API でリアルタイムに合成されており、このページは音声ファイルを読み込みません。音は端末のスピーカーやヘッドホンから再生されます。",
  },
  es: {
    volume: "Volumen principal",
    unsupported: "Este navegador no ofrece la Web Audio API, por lo que no se pueden reproducir los efectos.",
    note: "Cada efecto se sintetiza en vivo con la Web Audio API: esta página no carga ningún archivo de audio. Los sonidos se reproducen por los altavoces o auriculares de tu dispositivo.",
  },
  fr: {
    volume: "Volume principal",
    unsupported: "Ce navigateur ne fournit pas la Web Audio API, les effets ne peuvent donc pas être lus.",
    note: "Chaque effet est synthétisé en direct avec la Web Audio API — cette page ne charge aucun fichier audio. Les sons sont diffusés par les haut-parleurs ou le casque de votre appareil.",
  },
  de: {
    volume: "Gesamtlautstärke",
    unsupported: "Dieser Browser stellt die Web Audio API nicht bereit, daher können die Effekte nicht abgespielt werden.",
    note: "Jeder Effekt wird live mit der Web Audio API synthetisiert — diese Seite lädt keine Audiodateien. Die Klänge werden über die Lautsprecher oder Kopfhörer Ihres Geräts abgespielt.",
  },
  "pt-BR": {
    volume: "Volume principal",
    unsupported: "Este navegador não oferece a Web Audio API, portanto os efeitos não podem ser reproduzidos.",
    note: "Cada efeito é sintetizado ao vivo com a Web Audio API — esta página não carrega nenhum arquivo de áudio. Os sons são reproduzidos pelos alto-falantes ou fones de ouvido do seu dispositivo.",
  },
  ko: {
    volume: "전체 볼륨",
    unsupported: "이 브라우저는 Web Audio API를 제공하지 않아 효과음을 재생할 수 없습니다.",
    note: "모든 효과음은 Web Audio API로 실시간 합성되며, 이 페이지는 오디오 파일을 불러오지 않습니다. 소리는 기기의 스피커나 헤드폰으로 재생됩니다.",
  },
  "zh-Hans": {
    volume: "主音量",
    unsupported: "此浏览器不提供 Web Audio API，因此无法播放音效。",
    note: "每个音效都使用 Web Audio API 实时合成——本页面不加载任何音频文件。声音通过您设备的扬声器或耳机播放。",
  },
  "zh-Hant": {
    volume: "主音量",
    unsupported: "此瀏覽器不提供 Web Audio API，因此無法播放音效。",
    note: "每個音效都使用 Web Audio API 即時合成——本頁面不載入任何音訊檔案。聲音透過您裝置的喇叭或耳機播放。",
  },
  hi: {
    volume: "मुख्य वॉल्यूम",
    unsupported: "यह ब्राउज़र Web Audio API प्रदान नहीं करता है, इसलिए प्रभाव नहीं चलाए जा सकते।",
    note: "प्रत्येक प्रभाव Web Audio API के साथ लाइव संश्लेषित किया जाता है — यह पेज कोई ऑडियो फ़ाइल लोड नहीं करता। ध्वनियाँ आपके डिवाइस के स्पीकर या हेडफ़ोन से चलती हैं।",
  },
  ar: {
    volume: "مستوى الصوت الرئيسي",
    unsupported: "لا يوفر هذا المتصفح Web Audio API، لذا لا يمكن تشغيل المؤثرات.",
    note: "يتم توليف كل مؤثر مباشرةً باستخدام Web Audio API — لا تحمّل هذه الصفحة أي ملفات صوتية. تُشغَّل الأصوات عبر مكبرات صوت جهازك أو سماعات الرأس.",
  },
  id: {
    volume: "Volume utama",
    unsupported: "Browser ini tidak menyediakan Web Audio API, sehingga efek tidak dapat diputar.",
    note: "Setiap efek disintesis secara langsung dengan Web Audio API — halaman ini tidak memuat file audio apa pun. Suara diputar melalui speaker atau headphone perangkat Anda.",
  },
} as const;

export default function SoundEffects({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  // Capability probe: the server cannot know which APIs the browser
  // has, so probing during render makes the first client render differ
  // from the server render and hydration fails (React error #418).
  // Probe in an effect instead; null means "not probed yet" and the
  // component renders nothing until the probe lands.
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported(typeof AudioContext !== "undefined");
  }, []);
  const [volume, setVolume] = useState(0.8);
  const [lastPlayed, setLastPlayed] = useState<string | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const ensureCtx = (): { ctx: AudioContext; gain: GainNode } => {
    if (!ctxRef.current) {
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.gain.value = volume;
      gain.connect(ctx.destination);
      ctxRef.current = ctx;
      gainRef.current = gain;
    }
    return { ctx: ctxRef.current, gain: gainRef.current as GainNode };
  };

  useEffect(() => {
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(volume, ctxRef.current.currentTime, 0.02);
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      if (ctxRef.current && ctxRef.current.state !== "closed") {
        void ctxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  if (supported === null) return null;
  if (!supported) {
    return (
      <div className="yt-tool-panel">
        <p className="yt-error" role="alert">{s.unsupported}</p>
      </div>
    );
  }

  return (
    <div className="yt-tool-panel">
      <div style={{ maxWidth: "320px" }}>
        <label className="yt-label" htmlFor="yt-fx-vol">
          {s.volume}: {Math.round(volume * 100)}%
        </label>
        <input
          id="yt-fx-vol"
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          style={{ width: "100%" }}
        />
      </div>
      <div
        style={{
          display: "grid",
          gap: "10px",
          gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          marginTop: "12px",
        }}
      >
        {EFFECTS.map((effect) => (
          <Button
            key={effect.id}
            variant={lastPlayed === effect.id ? "primary" : "secondary"}
            style={{ padding: "18px 10px", fontSize: "1.05rem" }}
            onClick={() => {
              const { ctx, gain } = ensureCtx();
              if (ctx.state === "suspended") void ctx.resume();
              effect.play(ctx, gain);
              setLastPlayed(effect.id);
            }}
          >
            {effect.name[locale] ?? effect.name.en}
          </Button>
        ))}
      </div>
      <p className="yt-muted" style={{ marginTop: "14px" }}>{s.note}</p>
    </div>
  );
}
