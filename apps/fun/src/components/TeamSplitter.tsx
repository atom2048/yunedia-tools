import { useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { shuffle } from "../lib/random";
import { copyText } from "../lib/clipboard";

const STR = {
  en: {
    names: "Names (one per line)",
    mode: "Split by",
    byTeams: "Number of teams",
    bySize: "Members per team",
    teamCount: "Teams",
    teamSize: "Members per team",
    split: "Split into teams",
    team: "Team",
    copyAll: "Copy all teams",
    copied: "Copied",
    copyFailed: "Copy failed",
    errNames: "Enter at least 2 names.",
    errTeams: "The number of teams cannot exceed the number of names.",
    errSize: "Members per team must be at least 1.",
    placeholder: "Alice\nBob\nCarol\nDave",
  },
  ja: {
    names: "名前（1行に1人）",
    mode: "分け方",
    byTeams: "チーム数で分ける",
    bySize: "1チームの人数で分ける",
    teamCount: "チーム数",
    teamSize: "1チームの人数",
    split: "チーム分けする",
    team: "チーム",
    copyAll: "全チームをコピー",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    errNames: "名前を2人以上入力してください。",
    errTeams: "チーム数は人数以下にしてください。",
    errSize: "1チームの人数は1以上にしてください。",
    placeholder: "太郎\n花子\n次郎\n三郎",
  },
  es: {
    names: "Nombres (uno por línea)",
    mode: "Dividir por",
    byTeams: "Número de equipos",
    bySize: "Miembros por equipo",
    teamCount: "Equipos",
    teamSize: "Miembros por equipo",
    split: "Dividir en equipos",
    team: "Equipo",
    copyAll: "Copiar todos los equipos",
    copied: "Copiado",
    copyFailed: "Error al copiar",
    errNames: "Introduce al menos 2 nombres.",
    errTeams: "El número de equipos no puede superar el número de nombres.",
    errSize: "Los miembros por equipo deben ser al menos 1.",
    placeholder: "Lucía\nDiego\nCarmen\nPablo",
  },
  fr: {
    names: "Noms (un par ligne)",
    mode: "Diviser par",
    byTeams: "Nombre d'équipes",
    bySize: "Membres par équipe",
    teamCount: "Équipes",
    teamSize: "Membres par équipe",
    split: "Former les équipes",
    team: "Équipe",
    copyAll: "Copier toutes les équipes",
    copied: "Copié",
    copyFailed: "Échec de la copie",
    errNames: "Saisissez au moins 2 noms.",
    errTeams: "Le nombre d'équipes ne peut pas dépasser le nombre de noms.",
    errSize: "Les membres par équipe doivent être au moins 1.",
    placeholder: "Emma\nLouis\nChloé\nHugo",
  },
  de: {
    names: "Namen (einer pro Zeile)",
    mode: "Aufteilen nach",
    byTeams: "Anzahl der Teams",
    bySize: "Mitglieder pro Team",
    teamCount: "Teams",
    teamSize: "Mitglieder pro Team",
    split: "In Teams aufteilen",
    team: "Team",
    copyAll: "Alle Teams kopieren",
    copied: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    errNames: "Gib mindestens 2 Namen ein.",
    errTeams: "Die Anzahl der Teams darf die Anzahl der Namen nicht überschreiten.",
    errSize: "Mitglieder pro Team müssen mindestens 1 sein.",
    placeholder: "Anna\nBen\nClara\nDavid",
  },
  "pt-BR": {
    names: "Nomes (um por linha)",
    mode: "Dividir por",
    byTeams: "Número de equipes",
    bySize: "Membros por equipe",
    teamCount: "Equipes",
    teamSize: "Membros por equipe",
    split: "Dividir em equipes",
    team: "Equipe",
    copyAll: "Copiar todas as equipes",
    copied: "Copiado",
    copyFailed: "Falha ao copiar",
    errNames: "Insira pelo menos 2 nomes.",
    errTeams: "O número de equipes não pode exceder o número de nomes.",
    errSize: "Os membros por equipe devem ser pelo menos 1.",
    placeholder: "Alice\nBruno\nCarla\nDiego",
  },
  ko: {
    names: "이름 (한 줄에 한 명)",
    mode: "나누는 방법",
    byTeams: "팀 수로 나누기",
    bySize: "팀당 인원으로 나누기",
    teamCount: "팀 수",
    teamSize: "팀당 인원",
    split: "팀 나누기",
    team: "팀",
    copyAll: "모든 팀 복사",
    copied: "복사했습니다",
    copyFailed: "복사에 실패했습니다",
    errNames: "이름을 2명 이상 입력하세요.",
    errTeams: "팀 수는 이름 수보다 클 수 없습니다.",
    errSize: "팀당 인원은 1명 이상이어야 합니다.",
    placeholder: "민준\n서연\n지훈\n하은",
  },
  "zh-Hans": {
    names: "姓名（每行一个）",
    mode: "分组方式",
    byTeams: "按队伍数量",
    bySize: "按每队人数",
    teamCount: "队伍数量",
    teamSize: "每队人数",
    split: "分组",
    team: "队伍",
    copyAll: "复制所有队伍",
    copied: "已复制",
    copyFailed: "复制失败",
    errNames: "请输入至少 2 个姓名。",
    errTeams: "队伍数量不能超过姓名数量。",
    errSize: "每队人数至少为 1。",
    placeholder: "小明\n小红\n小刚\n小丽",
  },
  "zh-Hant": {
    names: "姓名（每行一個）",
    mode: "分組方式",
    byTeams: "按隊伍數量",
    bySize: "按每隊人數",
    teamCount: "隊伍數量",
    teamSize: "每隊人數",
    split: "分組",
    team: "隊伍",
    copyAll: "複製所有隊伍",
    copied: "已複製",
    copyFailed: "複製失敗",
    errNames: "請輸入至少 2 個姓名。",
    errTeams: "隊伍數量不能超過姓名數量。",
    errSize: "每隊人數至少為 1。",
    placeholder: "小明\n小紅\n小剛\n小麗",
  },
  hi: {
    names: "नाम (एक प्रति पंक्ति)",
    mode: "विभाजन का आधार",
    byTeams: "टीमों की संख्या",
    bySize: "प्रति टीम सदस्य",
    teamCount: "टीमें",
    teamSize: "प्रति टीम सदस्य",
    split: "टीमों में बाँटें",
    team: "टीम",
    copyAll: "सभी टीमें कॉपी करें",
    copied: "कॉपी हो गया",
    copyFailed: "कॉपी विफल",
    errNames: "कम से कम 2 नाम दर्ज करें।",
    errTeams: "टीमों की संख्या नामों की संख्या से अधिक नहीं हो सकती।",
    errSize: "प्रति टीम सदस्य कम से कम 1 होने चाहिए।",
    placeholder: "आरव\nप्रिया\nरोहन\nअनन्या",
  },
  ar: {
    names: "الأسماء (واحد في كل سطر)",
    mode: "التقسيم حسب",
    byTeams: "عدد الفرق",
    bySize: "الأعضاء في كل فريق",
    teamCount: "الفرق",
    teamSize: "الأعضاء في كل فريق",
    split: "تقسيم إلى فرق",
    team: "فريق",
    copyAll: "نسخ كل الفرق",
    copied: "تم النسخ",
    copyFailed: "فشل النسخ",
    errNames: "أدخل اسمين على الأقل.",
    errTeams: "لا يمكن أن يتجاوز عدد الفرق عدد الأسماء.",
    errSize: "يجب أن يكون عدد الأعضاء في كل فريق 1 على الأقل.",
    placeholder: "علي\nسارة\nعمر\nليلى",
  },
  id: {
    names: "Nama (satu per baris)",
    mode: "Bagi berdasarkan",
    byTeams: "Jumlah tim",
    bySize: "Anggota per tim",
    teamCount: "Tim",
    teamSize: "Anggota per tim",
    split: "Bagi menjadi tim",
    team: "Tim",
    copyAll: "Salin semua tim",
    copied: "Disalin",
    copyFailed: "Gagal menyalin",
    errNames: "Masukkan setidaknya 2 nama.",
    errTeams: "Jumlah tim tidak boleh melebihi jumlah nama.",
    errSize: "Anggota per tim harus setidaknya 1.",
    placeholder: "Andi\nBudi\nCitra\nDewi",
  },
} as const;

interface Props {
  locale: Locale;
}

export default function TeamSplitter({ locale }: Props) {
  const s = STR[locale] ?? STR.en;
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"teams" | "size">("teams");
  const [teamCount, setTeamCount] = useState("2");
  const [teamSize, setTeamSize] = useState("3");
  const [teams, setTeams] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const split = () => {
    setFeedback(null);
    const names = text.split("\n").map((l) => l.trim()).filter((l) => l !== "");
    if (names.length < 2) {
      setError(s.errNames);
      return;
    }
    let count: number;
    if (mode === "teams") {
      count = Number.parseInt(teamCount, 10);
      if (!Number.isInteger(count) || count < 2 || count > 8 || count > names.length) {
        setError(s.errTeams);
        return;
      }
    } else {
      const size = Number.parseInt(teamSize, 10);
      if (!Number.isInteger(size) || size < 1) {
        setError(s.errSize);
        return;
      }
      count = Math.ceil(names.length / size);
    }
    setError(null);
    const shuffled = shuffle(names);
    const out: string[][] = Array.from({ length: count }, () => []);
    // Round-robin dealing keeps team sizes within one member of each other.
    shuffled.forEach((name, i) => {
      (out[i % count] as string[]).push(name);
    });
    setTeams(out);
  };

  const doCopy = async () => {
    const body = teams
      .map((t, i) => `${s.team} ${i + 1}\n${t.map((m) => `- ${m}`).join("\n")}`)
      .join("\n\n");
    const ok = await copyText(body);
    setFeedback(ok ? s.copied : s.copyFailed);
  };

  return (
    <div>
      <label className="yt-label" htmlFor="teams-names">{s.names}</label>
      <textarea id="teams-names" className="yt-textarea" rows={7} value={text}
        placeholder={s.placeholder} onChange={(e) => setText(e.target.value)} />
      <div className="yt-row" style={{ marginTop: "0.75rem" }}>
        <div>
          <label className="yt-label" htmlFor="teams-mode">{s.mode}</label>
          <select id="teams-mode" className="yt-select" value={mode}
            onChange={(e) => setMode(e.target.value as "teams" | "size")}>
            <option value="teams">{s.byTeams}</option>
            <option value="size">{s.bySize}</option>
          </select>
        </div>
        {mode === "teams" ? (
          <div>
            <label className="yt-label" htmlFor="teams-count">{s.teamCount}</label>
            <input id="teams-count" className="yt-input" type="number" min={2} max={8}
              value={teamCount} onChange={(e) => setTeamCount(e.target.value)} />
          </div>
        ) : (
          <div>
            <label className="yt-label" htmlFor="teams-size">{s.teamSize}</label>
            <input id="teams-size" className="yt-input" type="number" min={1}
              value={teamSize} onChange={(e) => setTeamSize(e.target.value)} />
          </div>
        )}
        <button type="button" className="yt-btn yt-btn-primary" onClick={split}>{s.split}</button>
      </div>
      {error && <p className="yt-error" role="alert">{error}</p>}
      {teams.length > 0 && (
        <>
          <div className="yt-grid" style={{ marginTop: "1rem" }}>
            {teams.map((t, i) => (
              <div key={i} className="yt-card">
                <h3 style={{ marginTop: 0 }}>{s.team} {i + 1} ({t.length})</h3>
                <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                  {t.map((m, j) => <li key={j}>{m}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="yt-row" style={{ marginTop: "0.75rem" }}>
            <button type="button" className="yt-btn" onClick={doCopy}>{s.copyAll}</button>
            {feedback && <span className="yt-muted" role="status">{feedback}</span>}
          </div>
        </>
      )}
    </div>
  );
}
