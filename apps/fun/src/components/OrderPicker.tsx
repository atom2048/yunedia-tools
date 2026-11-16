import { useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { shuffle } from "../lib/random";
import { copyText } from "../lib/clipboard";

const STR = {
  en: {
    items: "Items (one per line)",
    shuffle: "Shuffle the order",
    reshuffle: "Reshuffle",
    result: "Order",
    copy: "Copy the order",
    copied: "Copied",
    copyFailed: "Copy failed",
    errItems: "Enter at least 2 items.",
    placeholder: "Alice\nBob\nCarol",
  },
  ja: {
    items: "項目（1行に1つ）",
    shuffle: "順番を決める",
    reshuffle: "並べ直す",
    result: "順番",
    copy: "順番をコピー",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    errItems: "項目を2つ以上入力してください。",
    placeholder: "太郎\n花子\n次郎",
  },
  es: {
    items: "Elementos (uno por línea)",
    shuffle: "Mezclar el orden",
    reshuffle: "Volver a mezclar",
    result: "Orden",
    copy: "Copiar el orden",
    copied: "Copiado",
    copyFailed: "Error al copiar",
    errItems: "Introduce al menos 2 elementos.",
    placeholder: "Alicia\nBruno\nCarmen",
  },
  fr: {
    items: "Éléments (un par ligne)",
    shuffle: "Mélanger l'ordre",
    reshuffle: "Remélanger",
    result: "Ordre",
    copy: "Copier l'ordre",
    copied: "Copié",
    copyFailed: "Échec de la copie",
    errItems: "Saisissez au moins 2 éléments.",
    placeholder: "Alice\nBruno\nChloé",
  },
  de: {
    items: "Elemente (eines pro Zeile)",
    shuffle: "Reihenfolge mischen",
    reshuffle: "Neu mischen",
    result: "Reihenfolge",
    copy: "Reihenfolge kopieren",
    copied: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    errItems: "Gib mindestens 2 Elemente ein.",
    placeholder: "Anna\nBen\nClara",
  },
  "pt-BR": {
    items: "Itens (um por linha)",
    shuffle: "Embaralhar a ordem",
    reshuffle: "Embaralhar de novo",
    result: "Ordem",
    copy: "Copiar a ordem",
    copied: "Copiado",
    copyFailed: "Falha ao copiar",
    errItems: "Insira pelo menos 2 itens.",
    placeholder: "Alice\nBruno\nCarla",
  },
  ko: {
    items: "항목 (한 줄에 하나씩)",
    shuffle: "순서 정하기",
    reshuffle: "다시 섞기",
    result: "순서",
    copy: "순서 복사",
    copied: "복사했습니다",
    copyFailed: "복사에 실패했습니다",
    errItems: "항목을 2개 이상 입력하세요.",
    placeholder: "민준\n서연\n지훈",
  },
  "zh-Hans": {
    items: "项目（每行一个）",
    shuffle: "随机排序",
    reshuffle: "重新排序",
    result: "顺序",
    copy: "复制顺序",
    copied: "已复制",
    copyFailed: "复制失败",
    errItems: "请至少输入 2 个项目。",
    placeholder: "小明\n小红\n小刚",
  },
  "zh-Hant": {
    items: "項目（每行一個）",
    shuffle: "隨機排序",
    reshuffle: "重新排序",
    result: "順序",
    copy: "複製順序",
    copied: "已複製",
    copyFailed: "複製失敗",
    errItems: "請至少輸入 2 個項目。",
    placeholder: "小明\n小紅\n小剛",
  },
  hi: {
    items: "आइटम (प्रत्येक पंक्ति में एक)",
    shuffle: "क्रम मिलाएं",
    reshuffle: "फिर से मिलाएं",
    result: "क्रम",
    copy: "क्रम कॉपी करें",
    copied: "कॉपी हो गया",
    copyFailed: "कॉपी विफल",
    errItems: "कम से कम 2 आइटम दर्ज करें।",
    placeholder: "आरव\nदीया\nकबीर",
  },
  ar: {
    items: "العناصر (عنصر واحد في كل سطر)",
    shuffle: "اخلط الترتيب",
    reshuffle: "اخلط مجددًا",
    result: "الترتيب",
    copy: "انسخ الترتيب",
    copied: "تم النسخ",
    copyFailed: "فشل النسخ",
    errItems: "أدخل عنصرين على الأقل.",
    placeholder: "ليلى\nعمر\nسارة",
  },
  id: {
    items: "Item (satu per baris)",
    shuffle: "Acak urutan",
    reshuffle: "Acak ulang",
    result: "Urutan",
    copy: "Salin urutan",
    copied: "Disalin",
    copyFailed: "Gagal menyalin",
    errItems: "Masukkan setidaknya 2 item.",
    placeholder: "Andi\nBudi\nCitra",
  },
} as const;

interface Props {
  locale: Locale;
}

export default function OrderPicker({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [text, setText] = useState("");
  const [order, setOrder] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const doShuffle = () => {
    setFeedback(null);
    const items = text.split("\n").map((l) => l.trim()).filter((l) => l !== "");
    if (items.length < 2) {
      setError(s.errItems);
      return;
    }
    setError(null);
    setOrder(shuffle(items));
  };

  const doCopy = async () => {
    const ok = await copyText(order.map((item, i) => `${i + 1}. ${item}`).join("\n"));
    setFeedback(ok ? s.copied : s.copyFailed);
  };

  return (
    <div>
      <label className="yt-label" htmlFor="order-items">{s.items}</label>
      <textarea id="order-items" className="yt-textarea" rows={7} value={text}
        placeholder={s.placeholder} onChange={(e) => setText(e.target.value)} />
      {error && <p className="yt-error" role="alert">{error}</p>}
      <div className="yt-row" style={{ marginTop: "0.75rem" }}>
        <button type="button" className="yt-btn yt-btn-primary" onClick={doShuffle}>
          {order.length > 0 ? s.reshuffle : s.shuffle}
        </button>
        {order.length > 0 && (
          <button type="button" className="yt-btn" onClick={doCopy}>{s.copy}</button>
        )}
        {feedback && <span className="yt-muted" role="status">{feedback}</span>}
      </div>
      {order.length > 0 && (
        <div style={{ marginTop: "1rem" }}>
          <h3 style={{ margin: "0 0 0.5rem" }}>{s.result}</h3>
          <ol style={{ margin: 0, paddingLeft: "1.6rem", display: "grid", gap: "0.25rem" }}>
            {order.map((item, i) => <li key={i}>{item}</li>)}
          </ol>
        </div>
      )}
    </div>
  );
}
