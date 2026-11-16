import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { pick, randInt } from "../lib/random";

type Op = "+" | "−" | "×" | "÷";
type Phase = "idle" | "running" | "done";

interface Problem {
  text: string;
  answer: number;
}

const DURATION = 60;

function makeProblem(ops: Op[]): Problem {
  const op = ops.length > 0 ? pick(ops) : "+";
  if (op === "+") {
    const a = randInt(3, 99);
    const b = randInt(3, 99);
    return { text: `${a} + ${b}`, answer: a + b };
  }
  if (op === "−") {
    const a = randInt(10, 99);
    const b = randInt(2, a);
    return { text: `${a} − ${b}`, answer: a - b };
  }
  if (op === "×") {
    const a = randInt(2, 12);
    const b = randInt(2, 12);
    return { text: `${a} × ${b}`, answer: a * b };
  }
  const b = randInt(2, 12);
  const q = randInt(2, 12);
  return { text: `${b * q} ÷ ${b}`, answer: q };
}

const STR = {
  en: {
    operations: "Operations",
    start: "Start (60 seconds)",
    restart: "Try again",
    timeLeft: "Time left",
    seconds: "s",
    score: "Score",
    streak: "Streak",
    bestStreak: "Best streak",
    yourAnswer: "Your answer",
    correct: "Correct!",
    wrong: "Not quite — the answer was",
    finished: "Time up!",
    finalScore: "Final score",
    answered: "answered",
    correctCount: "correct",
    pressEnter: "Press Enter to answer. The next problem appears immediately.",
    ready: "Pick the operations to practice and press Start.",
  },
  ja: {
    operations: "演算",
    start: "スタート（60秒）",
    restart: "もう一度",
    timeLeft: "残り時間",
    seconds: "秒",
    score: "スコア",
    streak: "連続正解",
    bestStreak: "最高連続正解",
    yourAnswer: "答え",
    correct: "正解！",
    wrong: "残念。正解は",
    finished: "時間切れ！",
    finalScore: "最終スコア",
    answered: "回答数",
    correctCount: "正解",
    pressEnter: "Enterキーで回答します。次の問題がすぐに出ます。",
    ready: "練習する演算を選んでスタートを押してください。",
  },
  es: {
    operations: "Operaciones",
    start: "Iniciar (60 segundos)",
    restart: "Intentar de nuevo",
    timeLeft: "Tiempo restante",
    seconds: "s",
    score: "Puntuación",
    streak: "Racha",
    bestStreak: "Mejor racha",
    yourAnswer: "Tu respuesta",
    correct: "¡Correcto!",
    wrong: "Casi — la respuesta era",
    finished: "¡Se acabó el tiempo!",
    finalScore: "Puntuación final",
    answered: "respondidas",
    correctCount: "correctas",
    pressEnter: "Pulsa Enter para responder. El siguiente problema aparece de inmediato.",
    ready: "Elige las operaciones que quieres practicar y pulsa Iniciar.",
  },
  fr: {
    operations: "Opérations",
    start: "Démarrer (60 secondes)",
    restart: "Réessayer",
    timeLeft: "Temps restant",
    seconds: "s",
    score: "Score",
    streak: "Série",
    bestStreak: "Meilleure série",
    yourAnswer: "Votre réponse",
    correct: "Correct !",
    wrong: "Pas tout à fait — la réponse était",
    finished: "Temps écoulé !",
    finalScore: "Score final",
    answered: "réponses",
    correctCount: "correctes",
    pressEnter: "Appuyez sur Entrée pour répondre. Le problème suivant apparaît immédiatement.",
    ready: "Choisissez les opérations à pratiquer et appuyez sur Démarrer.",
  },
  de: {
    operations: "Operationen",
    start: "Start (60 Sekunden)",
    restart: "Noch einmal",
    timeLeft: "Verbleibende Zeit",
    seconds: "s",
    score: "Punktestand",
    streak: "Serie",
    bestStreak: "Beste Serie",
    yourAnswer: "Deine Antwort",
    correct: "Richtig!",
    wrong: "Nicht ganz — die Antwort war",
    finished: "Zeit um!",
    finalScore: "Endpunktestand",
    answered: "beantwortet",
    correctCount: "richtig",
    pressEnter: "Drücke Enter zum Antworten. Die nächste Aufgabe erscheint sofort.",
    ready: "Wähle die Operationen zum Üben und drücke Start.",
  },
  "pt-BR": {
    operations: "Operações",
    start: "Iniciar (60 segundos)",
    restart: "Tentar novamente",
    timeLeft: "Tempo restante",
    seconds: "s",
    score: "Pontuação",
    streak: "Sequência",
    bestStreak: "Melhor sequência",
    yourAnswer: "Sua resposta",
    correct: "Correto!",
    wrong: "Quase — a resposta era",
    finished: "Acabou o tempo!",
    finalScore: "Pontuação final",
    answered: "respondidas",
    correctCount: "corretas",
    pressEnter: "Pressione Enter para responder. O próximo problema aparece imediatamente.",
    ready: "Escolha as operações para praticar e pressione Iniciar.",
  },
  ko: {
    operations: "연산",
    start: "시작 (60초)",
    restart: "다시 하기",
    timeLeft: "남은 시간",
    seconds: "초",
    score: "점수",
    streak: "연속 정답",
    bestStreak: "최고 연속 정답",
    yourAnswer: "답",
    correct: "정답!",
    wrong: "아쉬워요 — 정답은",
    finished: "시간 종료!",
    finalScore: "최종 점수",
    answered: "답한 문제",
    correctCount: "정답",
    pressEnter: "Enter를 눌러 답하세요. 다음 문제가 바로 나타납니다.",
    ready: "연습할 연산을 선택하고 시작을 누르세요.",
  },
  "zh-Hans": {
    operations: "运算",
    start: "开始（60 秒）",
    restart: "再试一次",
    timeLeft: "剩余时间",
    seconds: "秒",
    score: "得分",
    streak: "连对",
    bestStreak: "最高连对",
    yourAnswer: "你的答案",
    correct: "答对了！",
    wrong: "差一点 — 正确答案是",
    finished: "时间到！",
    finalScore: "最终得分",
    answered: "已答",
    correctCount: "答对",
    pressEnter: "按 Enter 回答。下一题会立即出现。",
    ready: "选择要练习的运算，然后按开始。",
  },
  "zh-Hant": {
    operations: "運算",
    start: "開始（60 秒）",
    restart: "再試一次",
    timeLeft: "剩餘時間",
    seconds: "秒",
    score: "得分",
    streak: "連對",
    bestStreak: "最高連對",
    yourAnswer: "你的答案",
    correct: "答對了！",
    wrong: "差一點 — 正確答案是",
    finished: "時間到！",
    finalScore: "最終得分",
    answered: "已答",
    correctCount: "答對",
    pressEnter: "按 Enter 回答。下一題會立即出現。",
    ready: "選擇要練習的運算，然後按開始。",
  },
  hi: {
    operations: "संक्रियाएँ",
    start: "शुरू करें (60 सेकंड)",
    restart: "फिर से कोशिश करें",
    timeLeft: "शेष समय",
    seconds: "से",
    score: "स्कोर",
    streak: "लगातार सही",
    bestStreak: "सर्वश्रेष्ठ लगातार सही",
    yourAnswer: "आपका उत्तर",
    correct: "सही!",
    wrong: "पूरी तरह नहीं — उत्तर था",
    finished: "समय समाप्त!",
    finalScore: "अंतिम स्कोर",
    answered: "उत्तर दिए",
    correctCount: "सही",
    pressEnter: "उत्तर देने के लिए Enter दबाएँ। अगला प्रश्न तुरंत दिखाई देता है।",
    ready: "अभ्यास के लिए संक्रियाएँ चुनें और शुरू करें दबाएँ।",
  },
  ar: {
    operations: "العمليات",
    start: "بدء (60 ثانية)",
    restart: "حاول مرة أخرى",
    timeLeft: "الوقت المتبقي",
    seconds: "ث",
    score: "النقاط",
    streak: "سلسلة الإجابات الصحيحة",
    bestStreak: "أفضل سلسلة",
    yourAnswer: "إجابتك",
    correct: "صحيح!",
    wrong: "ليس تمامًا — كانت الإجابة",
    finished: "انتهى الوقت!",
    finalScore: "النقاط النهائية",
    answered: "تمت الإجابة",
    correctCount: "صحيحة",
    pressEnter: "اضغط Enter للإجابة. سيظهر السؤال التالي فورًا.",
    ready: "اختر العمليات التي تريد التدرب عليها واضغط بدء.",
  },
  id: {
    operations: "Operasi",
    start: "Mulai (60 detik)",
    restart: "Coba lagi",
    timeLeft: "Sisa waktu",
    seconds: "dtk",
    score: "Skor",
    streak: "Rentetan",
    bestStreak: "Rentetan terbaik",
    yourAnswer: "Jawaban Anda",
    correct: "Benar!",
    wrong: "Kurang tepat — jawabannya adalah",
    finished: "Waktu habis!",
    finalScore: "Skor akhir",
    answered: "dijawab",
    correctCount: "benar",
    pressEnter: "Tekan Enter untuk menjawab. Soal berikutnya muncul segera.",
    ready: "Pilih operasi yang ingin dilatih dan tekan Mulai.",
  },
} as const;

const ALL_OPS: Op[] = ["+", "−", "×", "÷"];

export default function ArithmeticPractice({ locale }: { locale: Locale }) {
  const s = STR[locale] ?? STR.en;
  const [ops, setOps] = useState<Op[]>([...ALL_OPS]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackOk, setFeedbackOk] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => stopTimer, [stopTimer]);

  const start = () => {
    stopTimer();
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setAnswered(0);
    setFeedback(null);
    setInput("");
    setTimeLeft(DURATION);
    setProblem(makeProblem(ops));
    setPhase("running");
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          stopTimer();
          setPhase("done");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const submit = () => {
    if (phase !== "running" || !problem) return;
    const value = Number(input);
    if (input.trim() === "" || Number.isNaN(value)) return;
    setAnswered((n) => n + 1);
    if (value === problem.answer) {
      setScore((n) => n + 1);
      setStreak((n) => {
        const next = n + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      setFeedbackOk(true);
      setFeedback(s.correct);
    } else {
      setStreak(0);
      setFeedbackOk(false);
      setFeedback(`${s.wrong} ${problem.answer}`);
    }
    setInput("");
    setProblem(makeProblem(ops));
    inputRef.current?.focus();
  };

  const toggleOp = (op: Op) =>
    setOps((prev) =>
      prev.includes(op) ? prev.filter((o) => o !== op) : [...prev, op],
    );

  return (
    <div>
      <div className="yt-row" style={{ alignItems: "flex-end", flexWrap: "wrap" }}>
        <div>
          <div className="yt-label">{s.operations}</div>
          <div className="yt-row" style={{ gap: "12px" }}>
            {ALL_OPS.map((op) => (
              <label
                key={op}
                style={{ display: "inline-flex", gap: "4px", alignItems: "center" }}
              >
                <input
                  type="checkbox"
                  checked={ops.includes(op)}
                  disabled={phase === "running"}
                  onChange={() => toggleOp(op)}
                />
                {op}
              </label>
            ))}
          </div>
        </div>
        {phase !== "running" ? (
          <button
            type="button"
            className="yt-btn yt-btn-primary"
            onClick={start}
            disabled={ops.length === 0}
          >
            {phase === "done" ? s.restart : s.start}
          </button>
        ) : (
          <div>
            <div className="yt-muted">
              {s.timeLeft}: <strong>{timeLeft}</strong>
              {s.seconds}
            </div>
            <div
              style={{
                height: "8px",
                width: "180px",
                borderRadius: "4px",
                background: "var(--yt-bg-soft)",
                border: "1px solid var(--yt-border)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${(timeLeft / DURATION) * 100}%`,
                  background: "var(--yt-accent)",
                  transition: "width 1s linear",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {phase === "idle" && (
        <p className="yt-muted" style={{ marginTop: "16px" }}>
          {s.ready}
        </p>
      )}

      {phase === "running" && problem && (
        <div className="yt-card" style={{ marginTop: "20px" }}>
          <div className="yt-row" style={{ gap: "28px", flexWrap: "wrap" }}>
            <span>
              {s.score}: <strong>{score}</strong>
            </span>
            <span>
              {s.streak}: <strong>{streak}</strong>
            </span>
            <span>
              {s.bestStreak}: <strong>{bestStreak}</strong>
            </span>
          </div>
          <div
            className="yt-big-display"
            style={{ fontFamily: "var(--yt-font-mono)", margin: "12px 0" }}
          >
            {problem.text} = ?
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <label className="yt-label" htmlFor="ap-answer">
              {s.yourAnswer}
            </label>
            <input
              id="ap-answer"
              ref={inputRef}
              className="yt-input"
              type="number"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{ maxWidth: "200px", fontSize: "1.2rem" }}
            />
          </form>
          <p className="yt-muted" style={{ fontSize: "0.85rem" }}>
            {s.pressEnter}
          </p>
          {feedback && (
            <p
              role="status"
              style={{
                margin: "4px 0 0",
                color: feedbackOk ? "var(--yt-success)" : "var(--yt-danger)",
                fontWeight: 600,
              }}
            >
              {feedback}
            </p>
          )}
        </div>
      )}

      {phase === "done" && (
        <div className="yt-card" style={{ marginTop: "20px" }}>
          <div className="yt-big-display">{s.finished}</div>
          <p style={{ margin: "8px 0 0" }}>
            {s.finalScore}: <strong>{score}</strong> · {s.answered}: {answered} ·{" "}
            {s.correctCount}: {score} · {s.bestStreak}: {bestStreak}
          </p>
        </div>
      )}
    </div>
  );
}
