# I18n Glossary — canonical UI action terms

Status: normative from UI-6 (2026-11-18). Every locale string change
must follow this glossary. The source of truth for the shared action
words is `packages/i18n` (`action.*` keys); component-level string
tables use the same forms for the same actions. Audit background:
`docs/design/I18N_COPY_AUDIT.md`; audit tooling: `scripts/ui6-audit/`.

## Canonical action words

| Term | en | ja | es | fr | de | pt-BR | ko | zh-Hans | zh-Hant | hi | ar | id |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Clear | Clear | クリア | Borrar | Effacer | Leeren | Limpar | 지우기 | 清除 | 清除 | साफ़ करें | مسح | Bersihkan |
| Delete | Delete | 削除 | Eliminar | Supprimer | Löschen | Excluir | 삭제 | 删除 | 刪除 | हटाएँ | حذف | Hapus |
| Download (action) | Download | ダウンロード | Descargar | Télécharger | Herunterladen | Baixar | 다운로드 | 下载 | 下載 | डाउनलोड करें | تنزيل | Unduh |
| Start | Start | 開始 | Iniciar | Démarrer | Start | Iniciar | 시작 | 开始 | 開始 | शुरू करें | ابدأ | Mulai |
| Stop | Stop | 停止 | Detener | Arrêter | Stopp | Parar | 정지 | 停止 | 停止 | रोकें | إيقاف | Berhenti |
| Copy | Copy | コピー | Copiar | Copier | Kopieren | Copiar | 복사 | 复制 | 複製 | कॉपी करें | نسخ | Salin |
| Reset | Reset | リセット | Restablecer | Réinitialiser | Zurücksetzen | Redefinir | 초기화 | 重置 | 重設 | रीसेट करें | إعادة تعيين | Atur ulang |
| Save | Save | 保存 | Guardar | Enregistrer | Speichern | Salvar | 저장 | 保存 | 儲存 | सहेजें | حفظ | Simpan |

## Clear vs Delete (semantic rule)

- **Clear** empties the current input, canvas, selection, or view
  without deleting a stored record (calculator input, editor text,
  recent-colors list, canvas). Use the canonical Clear word.
- **Delete** removes a stored record (a saved item, note, list,
  account data). Use the canonical Delete word.
- Never label a Clear action with the locale's Delete word. UI-6
  fixed exactly this collision in German (clear buttons read
  "Löschen") and Indonesian (clear buttons read "Hapus").
- Phrase labels that genuinely remove stored items may use removal
  verbs in every locale (e.g. "Clear completed" in a to-do list,
  de "Erledigte löschen", id "Hapus yang selesai"). The rule targets
  bare action buttons, not descriptive phrases.

## Download: action vs metric label

- A download **button/action** uses the canonical verb form above.
- The SpeedTest **metric label** (the direction being measured, next
  to a throughput value) is a noun, not an action. Label forms:
  es "Descarga", fr "Téléchargement", de "Download", pt-BR "Download",
  ar "التنزيل"; ja/ko/zh/hi/id use the same form as the action.
  Do not "fix" the label into a verb, and do not use the label form
  on a button.

## Start

Buttons use the canonical Start word in every locale, including
games (no separate game-specific verb) and Arabic, where the
imperative ابدأ is used — not the noun بدء.

## Technical terms (retention rule)

Per the UI-6 audit adjudication, do **not** translate indiscriminately:

- Always retained: technical proper nouns (JSON Schema, JWT,
  WebAssembly, WebGPU, Open Graph, Twitter), math notation
  (`P(X = k)`, `f(x) =`), international unit names and symbols
  (Celsius, Kibibyte, °C, KB), brand names, sample/example data.
- In Latin-script locales, industry terms that are natural as-is
  (e.g. SeoTools "Meta description" in es/fr/pt-BR/id) stay.
- In non-Latin-script locales (ar, zh-Hans, zh-Hant, hi), a retained
  term must not sit as a bare Latin island when the surrounding UI is
  localized: localize the generic noun around it, following the
  pattern already used in the same file (e.g. SeoTools zh-Hans
  "Meta robots 标签", "Twitter 卡片"; hi "मेटा विवरण",
  "Twitter कार्ड"; ar "وصف ميتا").
