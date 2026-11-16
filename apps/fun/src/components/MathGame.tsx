import { useEffect, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { pick, randomIntBetween } from "../lib/random";

const STR = {
  en: {
    difficulty: "Difficulty",
    easy: "Easy",
    normal: "Normal",
    hard: "Hard",
    start: "Start (60 seconds)",
    restart: "Play again",
    timeLeft: "Time",
    score: "Score",
    streak: "Streak",
    best: "Best",
    answerPlaceholder: "Your answer",
    submit: "Answer",
    correct: "Correct!",
    wrong: "Not quite — the answer was",
    ready: "Pick a difficulty and start. You have 60 seconds; each correct answer scores 1 point.",
    over: "Time up!",
    finalScore: "Final score",
    answered: "Answered",
    accuracy: "Accuracy",
    noBest: "No best score yet for this difficulty.",
  },
  ja: {
    difficulty: "難易度",
    easy: "かんたん",
    normal: "ふつう",
    hard: "むずかしい",
    start: "スタート（60秒）",
    restart: "もう一度遊ぶ",
    timeLeft: "残り時間",
    score: "スコア",
    streak: "連続正解",
    best: "ベスト",
    answerPlaceholder: "答えを入力",
    submit: "回答",
    correct: "正解！",
    wrong: "残念 — 正解は",
    ready: "難易度を選んでスタート。制限時間は60秒、正解1つにつき1点です。",
    over: "時間切れ！",
    finalScore: "最終スコア",
    answered: "回答数",
    accuracy: "正答率",
    noBest: "この難易度のベストスコアはまだありません。",
  },
  es: {
    difficulty: "Dificultad",
    easy: "Fácil",
    normal: "Normal",
    hard: "Difícil",
    start: "Empezar (60 segundos)",
    restart: "Jugar de nuevo",
    timeLeft: "Tiempo",
    score: "Puntos",
    streak: "Racha",
    best: "Récord",
    answerPlaceholder: "Tu respuesta",
    submit: "Responder",
    correct: "¡Correcto!",
    wrong: "Casi — la respuesta era",
    ready: "Elige una dificultad y empieza. Tienes 60 segundos; cada respuesta correcta vale 1 punto.",
    over: "¡Se acabó el tiempo!",
    finalScore: "Puntuación final",
    answered: "Respuestas",
    accuracy: "Precisión",
    noBest: "Aún no hay récord en esta dificultad.",
  },
  fr: {
    difficulty: "Difficulté",
    easy: "Facile",
    normal: "Normal",
    hard: "Difficile",
    start: "Démarrer (60 secondes)",
    restart: "Rejouer",
    timeLeft: "Temps",
    score: "Score",
    streak: "Série",
    best: "Record",
    answerPlaceholder: "Votre réponse",
    submit: "Répondre",
    correct: "Correct !",
    wrong: "Pas tout à fait — la réponse était",
    ready: "Choisissez une difficulté et démarrez. Vous avez 60 secondes ; chaque bonne réponse vaut 1 point.",
    over: "Temps écoulé !",
    finalScore: "Score final",
    answered: "Réponses",
    accuracy: "Précision",
    noBest: "Pas encore de record pour cette difficulté.",
  },
  de: {
    difficulty: "Schwierigkeit",
    easy: "Leicht",
    normal: "Normal",
    hard: "Schwer",
    start: "Start (60 Sekunden)",
    restart: "Nochmal spielen",
    timeLeft: "Zeit",
    score: "Punkte",
    streak: "Serie",
    best: "Rekord",
    answerPlaceholder: "Deine Antwort",
    submit: "Antworten",
    correct: "Richtig!",
    wrong: "Nicht ganz — die Antwort war",
    ready: "Wähle eine Schwierigkeit und starte. Du hast 60 Sekunden; jede richtige Antwort gibt 1 Punkt.",
    over: "Zeit um!",
    finalScore: "Endpunktzahl",
    answered: "Beantwortet",
    accuracy: "Genauigkeit",
    noBest: "Noch kein Rekord für diese Schwierigkeit.",
  },
  "pt-BR": {
    difficulty: "Dificuldade",
    easy: "Fácil",
    normal: "Normal",
    hard: "Difícil",
    start: "Começar (60 segundos)",
    restart: "Jogar de novo",
    timeLeft: "Tempo",
    score: "Pontos",
    streak: "Sequência",
    best: "Recorde",
    answerPlaceholder: "Sua resposta",
    submit: "Responder",
    correct: "Correto!",
    wrong: "Quase — a resposta era",
    ready: "Escolha uma dificuldade e comece. Você tem 60 segundos; cada acerto vale 1 ponto.",
    over: "Acabou o tempo!",
    finalScore: "Pontuação final",
    answered: "Respostas",
    accuracy: "Precisão",
    noBest: "Ainda não há recorde nesta dificuldade.",
  },
  ko: {
    difficulty: "난이도",
    easy: "쉬움",
    normal: "보통",
    hard: "어려움",
    start: "시작 (60초)",
    restart: "다시 하기",
    timeLeft: "남은 시간",
    score: "점수",
    streak: "연속 정답",
    best: "최고 기록",
    answerPlaceholder: "답 입력",
    submit: "제출",
    correct: "정답!",
    wrong: "아쉬워요 — 정답은",
    ready: "난이도를 고르고 시작하세요. 제한 시간은 60초, 정답 1개당 1점입니다.",
    over: "시간 종료!",
    finalScore: "최종 점수",
    answered: "답한 문제",
    accuracy: "정답률",
    noBest: "이 난이도의 최고 기록이 아직 없습니다.",
  },
  "zh-Hans": {
    difficulty: "难度",
    easy: "简单",
    normal: "普通",
    hard: "困难",
    start: "开始（60 秒）",
    restart: "再玩一次",
    timeLeft: "剩余时间",
    score: "得分",
    streak: "连对",
    best: "最佳成绩",
    answerPlaceholder: "输入答案",
    submit: "提交",
    correct: "答对了！",
    wrong: "差一点——正确答案是",
    ready: "选择难度后开始。你有 60 秒时间，每答对一题得 1 分。",
    over: "时间到！",
    finalScore: "最终得分",
    answered: "作答数",
    accuracy: "正确率",
    noBest: "该难度暂无最佳成绩。",
  },
  "zh-Hant": {
    difficulty: "難度",
    easy: "簡單",
    normal: "普通",
    hard: "困難",
    start: "開始（60 秒）",
    restart: "再玩一次",
    timeLeft: "剩餘時間",
    score: "得分",
    streak: "連對",
    best: "最佳成績",
    answerPlaceholder: "輸入答案",
    submit: "提交",
    correct: "答對了！",
    wrong: "差一點——正確答案是",
    ready: "選擇難度後開始。你有 60 秒時間，每答對一題得 1 分。",
    over: "時間到！",
    finalScore: "最終得分",
    answered: "作答數",
    accuracy: "正確率",
    noBest: "此難度尚無最佳成績。",
  },
  hi: {
    difficulty: "कठिनाई",
    easy: "आसान",
    normal: "सामान्य",
    hard: "कठिन",
    start: "शुरू करें (60 सेकंड)",
    restart: "फिर से खेलें",
    timeLeft: "समय",
    score: "स्कोर",
    streak: "लगातार सही",
    best: "सर्वश्रेष्ठ",
    answerPlaceholder: "अपना उत्तर",
    submit: "उत्तर दें",
    correct: "सही!",
    wrong: "पूरी तरह नहीं — उत्तर था",
    ready: "कठिनाई चुनकर शुरू करें। आपके पास 60 सेकंड हैं; हर सही उत्तर पर 1 अंक मिलता है।",
    over: "समय समाप्त!",
    finalScore: "अंतिम स्कोर",
    answered: "उत्तर दिए",
    accuracy: "सटीकता",
    noBest: "इस कठिनाई का अभी कोई सर्वश्रेष्ठ स्कोर नहीं है।",
  },
  ar: {
    difficulty: "الصعوبة",
    easy: "سهل",
    normal: "عادي",
    hard: "صعب",
    start: "ابدأ (60 ثانية)",
    restart: "العب مجددًا",
    timeLeft: "الوقت",
    score: "النقاط",
    streak: "السلسلة",
    best: "الأفضل",
    answerPlaceholder: "إجابتك",
    submit: "أجب",
    correct: "صحيح!",
    wrong: "ليس تمامًا — كانت الإجابة",
    ready: "اختر مستوى الصعوبة وابدأ. لديك 60 ثانية؛ كل إجابة صحيحة بنقطة واحدة.",
    over: "انتهى الوقت!",
    finalScore: "النتيجة النهائية",
    answered: "تمت الإجابة",
    accuracy: "الدقة",
    noBest: "لا توجد نتيجة أفضل بعد لهذا المستوى.",
  },
  id: {
    difficulty: "Kesulitan",
    easy: "Mudah",
    normal: "Normal",
    hard: "Sulit",
    start: "Mulai (60 detik)",
    restart: "Main lagi",
    timeLeft: "Waktu",
    score: "Skor",
    streak: "Beruntun",
    best: "Terbaik",
    answerPlaceholder: "Jawabanmu",
    submit: "Jawab",
    correct: "Benar!",
    wrong: "Kurang tepat — jawabannya adalah",
    ready: "Pilih kesulitan dan mulai. Kamu punya 60 detik; setiap jawaban benar bernilai 1 poin.",
    over: "Waktu habis!",
    finalScore: "Skor akhir",
    answered: "Dijawab",
    accuracy: "Akurasi",
    noBest: "Belum ada skor terbaik untuk kesulitan ini.",
  },
} as const;

type Difficulty = "easy" | "normal" | "hard";
type Phase = "idle" | "playing" | "over";

interface Problem {
  text: string;
  answer: number;
}

function makeProblem(d: Difficulty): Problem {
  if (d === "easy") {
    const op = pick(["+", "−"] as const);
    const a = randomIntBetween(1, 20);
    const b = randomIntBetween(1, 20);
    if (op === "+") return { text: `${a} + ${b}`, answer: a + b };
    const hi = Math.max(a, b);
    const lo = Math.min(a, b);
    return { text: `${hi} − ${lo}`, answer: hi - lo };
  }
  if (d === "normal") {
    const op = pick(["+", "−", "×", "÷"] as const);
    if (op === "+") {
      const a = randomIntBetween(1, 100);
      const b = randomIntBetween(1, 100);
      return { text: `${a} + ${b}`, answer: a + b };
    }
    if (op === "−") {
      const a = randomIntBetween(1, 100);
      const b = randomIntBetween(1, a);
      return { text: `${a} − ${b}`, answer: a - b };
    }
    if (op === "×") {
      const a = randomIntBetween(2, 9);
      const b = randomIntBetween(2, 9);
      return { text: `${a} × ${b}`, answer: a * b };
    }
    const divisor = randomIntBetween(2, 9);
    const quotient = randomIntBetween(2, 9);
    return { text: `${divisor * quotient} ÷ ${divisor}`, answer: quotient };
  }
  const op = pick(["+", "−", "×", "÷"] as const);
  if (op === "+") {
    const a = randomIntBetween(11, 1000);
    const b = randomIntBetween(11, 1000);
    return { text: `${a} + ${b}`, answer: a + b };
  }
  if (op === "−") {
    const a = randomIntBetween(11, 1000);
    const b = randomIntBetween(11, a);
    return { text: `${a} − ${b}`, answer: a - b };
  }
  if (op === "×") {
    const a = randomIntBetween(12, 99);
    const b = randomIntBetween(2, 9);
    return { text: `${a} × ${b}`, answer: a * b };
  }
  const divisor = randomIntBetween(3, 12);
  const quotient = randomIntBetween(11, 30);
  return { text: `${divisor * quotient} ÷ ${divisor}`, answer: quotient };
}

const BEST_KEY = "yt-mathgame-best";
const GAME_SECONDS = 60;

function loadBest(): Record<string, number> {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed as Record<string, number>;
    }
  } catch {
    // Ignore: best scores are a nicety, not required to play.
  }
  return {};
}

interface Props {
  locale: Locale;
}

export default function MathGame({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [phase, setPhase] = useState<Phase>("idle");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(GAME_SECONDS);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [best, setBest] = useState<Record<string, number>>({});
  const endAtRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setBest(loadBest()), []);

  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0) {
        clearInterval(id);
        setPhase("over");
      }
    }, 200);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "over") {
      setBest((prev) => {
        if ((prev[difficulty] ?? -1) >= score) return prev;
        const next = { ...prev, [difficulty]: score };
        try {
          localStorage.setItem(BEST_KEY, JSON.stringify(next));
        } catch {
          // Storage unavailable: best score just is not kept.
        }
        return next;
      });
    }
  }, [phase, difficulty, score]);

  const start = () => {
    setScore(0);
    setStreak(0);
    setAnswered(0);
    setCorrectCount(0);
    setFeedback(null);
    setInput("");
    setSecondsLeft(GAME_SECONDS);
    endAtRef.current = Date.now() + GAME_SECONDS * 1000;
    setProblem(makeProblem(difficulty));
    setPhase("playing");
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const submit = () => {
    if (phase !== "playing" || !problem) return;
    const value = Number.parseInt(input, 10);
    if (Number.isNaN(value)) return;
    setAnswered((n) => n + 1);
    if (value === problem.answer) {
      setScore((n) => n + 1);
      setCorrectCount((n) => n + 1);
      setStreak((n) => n + 1);
      setFeedback(s.correct);
    } else {
      setStreak(0);
      setFeedback(`${s.wrong} ${problem.answer}`);
    }
    setInput("");
    setProblem(makeProblem(difficulty));
    inputRef.current?.focus();
  };

  const bestFor = best[difficulty];

  return (
    <div>
      <div className="yt-row">
        <div>
          <label className="yt-label" htmlFor="math-difficulty">{s.difficulty}</label>
          <select id="math-difficulty" className="yt-select" value={difficulty}
            disabled={phase === "playing"}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
            <option value="easy">{s.easy}</option>
            <option value="normal">{s.normal}</option>
            <option value="hard">{s.hard}</option>
          </select>
        </div>
        {phase !== "playing" && (
          <button type="button" className="yt-btn yt-btn-primary" onClick={start}>
            {phase === "over" ? s.restart : s.start}
          </button>
        )}
        <span className="yt-muted">
          {s.best}: {bestFor !== undefined ? bestFor : s.noBest}
        </span>
      </div>

      {phase === "idle" && <p className="yt-muted" style={{ marginTop: "1rem" }}>{s.ready}</p>}

      {phase === "playing" && problem && (
        <div style={{ marginTop: "1rem" }}>
          <div className="yt-row" role="status">
            <span>{s.timeLeft}: <strong>{secondsLeft}s</strong></span>
            <span>{s.score}: <strong>{score}</strong></span>
            <span>{s.streak}: <strong>{streak}</strong></span>
          </div>
          <p className="yt-big-display" style={{ margin: "1rem 0" }}>{problem.text} = ?</p>
          <div className="yt-row">
            <input ref={inputRef} className="yt-input" type="number" inputMode="numeric"
              value={input} placeholder={s.answerPlaceholder} aria-label={s.answerPlaceholder}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
              style={{ maxWidth: "180px", fontSize: "1.2rem" }} />
            <button type="button" className="yt-btn yt-btn-primary" onClick={submit}>{s.submit}</button>
          </div>
          {feedback && <p role="status" style={{ marginTop: "0.5rem" }}>{feedback}</p>}
        </div>
      )}

      {phase === "over" && (
        <div style={{ marginTop: "1rem" }} role="status">
          <p className="yt-big-display" style={{ margin: "0 0 0.5rem" }}>{s.over}</p>
          <table className="yt-table" style={{ maxWidth: "320px" }}>
            <tbody>
              <tr><th>{s.finalScore}</th><td>{score}</td></tr>
              <tr><th>{s.answered}</th><td>{answered}</td></tr>
              <tr>
                <th>{s.accuracy}</th>
                <td>{answered > 0 ? `${Math.round((correctCount / answered) * 100)}%` : "–"}</td>
              </tr>
              <tr><th>{s.best}</th><td>{best[difficulty] ?? score}</td></tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
