import { useEffect, useRef, useState } from "react";
import { usePersistentState } from "@yunedia/state/react";
import type { Locale } from "@yunedia/i18n";
import CopyButton from "./CopyButton";

const dict = {
  en: {
    source: "Diagram source",
    examples: "Examples",
    flowchart: "Flowchart",
    sequence: "Sequence diagram",
    classDiagram: "Class diagram",
    render: "Render",
    rendering: "Rendering…",
    preview: "Preview",
    download: "Download SVG",
    errorPrefix: "Could not render the diagram:",
    empty: "Press Render to draw the diagram.",
  },
  ja: {
    source: "図のソース",
    examples: "サンプル",
    flowchart: "フローチャート",
    sequence: "シーケンス図",
    classDiagram: "クラス図",
    render: "描画",
    rendering: "描画中…",
    preview: "プレビュー",
    download: "SVGをダウンロード",
    errorPrefix: "図を描画できませんでした:",
    empty: "「描画」を押すと図が表示されます。",
  },
  es: {
    source: "Código del diagrama",
    examples: "Ejemplos",
    flowchart: "Diagrama de flujo",
    sequence: "Diagrama de secuencia",
    classDiagram: "Diagrama de clases",
    render: "Renderizar",
    rendering: "Renderizando…",
    preview: "Vista previa",
    download: "Descargar SVG",
    errorPrefix: "No se pudo renderizar el diagrama:",
    empty: "Pulsa Renderizar para dibujar el diagrama.",
  },
  fr: {
    source: "Source du diagramme",
    examples: "Exemples",
    flowchart: "Organigramme",
    sequence: "Diagramme de séquence",
    classDiagram: "Diagramme de classes",
    render: "Rendre",
    rendering: "Rendu…",
    preview: "Aperçu",
    download: "Télécharger le SVG",
    errorPrefix: "Impossible de rendre le diagramme :",
    empty: "Cliquez sur Rendre pour dessiner le diagramme.",
  },
  de: {
    source: "Diagrammquelltext",
    examples: "Beispiele",
    flowchart: "Flussdiagramm",
    sequence: "Sequenzdiagramm",
    classDiagram: "Klassendiagramm",
    render: "Rendern",
    rendering: "Wird gerendert…",
    preview: "Vorschau",
    download: "SVG herunterladen",
    errorPrefix: "Das Diagramm konnte nicht gerendert werden:",
    empty: "Klicke auf „Rendern“, um das Diagramm zu zeichnen.",
  },
  "pt-BR": {
    source: "Código do diagrama",
    examples: "Exemplos",
    flowchart: "Fluxograma",
    sequence: "Diagrama de sequência",
    classDiagram: "Diagrama de classes",
    render: "Renderizar",
    rendering: "Renderizando…",
    preview: "Pré-visualização",
    download: "Baixar SVG",
    errorPrefix: "Não foi possível renderizar o diagrama:",
    empty: "Pressione Renderizar para desenhar o diagrama.",
  },
  ko: {
    source: "다이어그램 소스",
    examples: "예제",
    flowchart: "순서도",
    sequence: "시퀀스 다이어그램",
    classDiagram: "클래스 다이어그램",
    render: "그리기",
    rendering: "그리는 중…",
    preview: "미리보기",
    download: "SVG 다운로드",
    errorPrefix: "다이어그램을 그릴 수 없습니다:",
    empty: "「그리기」를 누르면 다이어그램이 표시됩니다.",
  },
  "zh-Hans": {
    source: "图表源码",
    examples: "示例",
    flowchart: "流程图",
    sequence: "时序图",
    classDiagram: "类图",
    render: "渲染",
    rendering: "正在渲染…",
    preview: "预览",
    download: "下载 SVG",
    errorPrefix: "无法渲染图表：",
    empty: "点击“渲染”绘制图表。",
  },
  "zh-Hant": {
    source: "圖表原始碼",
    examples: "範例",
    flowchart: "流程圖",
    sequence: "循序圖",
    classDiagram: "類別圖",
    render: "彩現",
    rendering: "正在彩現…",
    preview: "預覽",
    download: "下載 SVG",
    errorPrefix: "無法彩現圖表：",
    empty: "點擊「彩現」繪製圖表。",
  },
  hi: {
    source: "आरेख स्रोत",
    examples: "उदाहरण",
    flowchart: "फ़्लोचार्ट",
    sequence: "अनुक्रम आरेख",
    classDiagram: "वर्ग आरेख",
    render: "रेंडर करें",
    rendering: "रेंडर किया जा रहा है…",
    preview: "पूर्वावलोकन",
    download: "SVG डाउनलोड करें",
    errorPrefix: "आरेख रेंडर नहीं हो सका:",
    empty: "आरेख बनाने के लिए रेंडर दबाएँ।",
  },
  ar: {
    source: "مصدر المخطط",
    examples: "أمثلة",
    flowchart: "مخطط انسيابي",
    sequence: "مخطط تسلسل",
    classDiagram: "مخطط فئات",
    render: "عرض",
    rendering: "جارٍ العرض…",
    preview: "معاينة",
    download: "تنزيل SVG",
    errorPrefix: "تعذّر عرض المخطط:",
    empty: "اضغط عرض لرسم المخطط.",
  },
  id: {
    source: "Sumber diagram",
    examples: "Contoh",
    flowchart: "Diagram alir",
    sequence: "Diagram urutan",
    classDiagram: "Diagram kelas",
    render: "Render",
    rendering: "Merender…",
    preview: "Pratinjau",
    download: "Unduh SVG",
    errorPrefix: "Tidak dapat merender diagram:",
    empty: "Tekan Render untuk menggambar diagram.",
  },
} as const;

const EXAMPLES: Record<"flowchart" | "sequence" | "class", string> = {
  flowchart: `flowchart TD
  A[Start] --> B{Is it working?}
  B -- Yes --> C[Ship it]
  B -- No --> D[Debug]
  D --> B`,
  sequence: `sequenceDiagram
  participant U as User
  participant B as Browser
  participant S as Server
  U->>B: Open page
  B->>S: GET /index.html
  S-->>B: 200 OK
  B-->>U: Rendered page`,
  class: `classDiagram
  class Tool {
    +String id
    +String name
    +render()
  }
  class DevTool {
    +String category
  }
  Tool <|-- DevTool`,
};

export default function MermaidEditor({ locale }: { locale: Locale }) {
  const s = dict[locale] ?? dict.en;
  const [source, setSource] = usePersistentState("mermaid-editor", "input", EXAMPLES.flowchart, { backend: "local" });
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const renderSeq = useRef(0);

  const render = async (text: string) => {
    const seq = ++renderSeq.current;
    setBusy(true);
    try {
      const mermaid = (await import("mermaid")).default;
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict" });
      const { svg: rendered } = await mermaid.render(`yt-mermaid-${seq}`, text);
      if (seq !== renderSeq.current) return;
      setSvg(rendered);
      setError(null);
    } catch (e) {
      if (seq !== renderSeq.current) return;
      setError(`${s.errorPrefix} ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      if (seq === renderSeq.current) setBusy(false);
    }
  };

  useEffect(() => {
    void render(source);
    // Render the initial example once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDownload = () => {
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "diagram.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="yt-editor">
      <div className="yt-editor-toolbar">
        <span className="yt-muted">{s.examples}:</span>
        {(Object.keys(EXAMPLES) as (keyof typeof EXAMPLES)[]).map((key) => (
          <button
            key={key}
            type="button"
            className="yt-btn"
            onClick={() => {
              setSource(EXAMPLES[key]);
              void render(EXAMPLES[key]);
            }}
          >
            {key === "flowchart" ? s.flowchart : key === "sequence" ? s.sequence : s.classDiagram}
          </button>
        ))}
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          onClick={() => void render(source)}
          disabled={busy}
          aria-busy={busy}
        >
          {busy ? s.rendering : s.render}
        </button>
        {svg && (
          <>
            <button type="button" className="yt-btn" onClick={onDownload}>
              {s.download}
            </button>
            <CopyButton locale={locale} text={svg} />
          </>
        )}
      </div>
      {error && (
        <p className="yt-error" role="alert">
          {error}
        </p>
      )}
      <div className="yt-editor-panes">
        <div className="yt-editor-pane">
          <label className="yt-label" htmlFor="mm-source">
            {s.source}
          </label>
          <textarea
            id="mm-source"
            className="yt-textarea yt-code"
            rows={10}
            value={source}
            onChange={(e) => setSource(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="yt-editor-pane">
          <span className="yt-label">{s.preview}</span>
          {svg ? (
            // Mermaid output with securityLevel "strict" is sanitized by the library.
            <div
              className="yt-card"
              style={{ overflowX: "auto" }}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          ) : (
            <p className="yt-muted">{s.empty}</p>
          )}
        </div>
      </div>
    </div>
  );
}
