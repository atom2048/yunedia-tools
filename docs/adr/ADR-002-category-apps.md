# ADR-002: カテゴリー単位アプリとサブドメイン配信

## 状態
採用（2026-11-16）

## 決定
- 公開URLは仕様どおりツールカテゴリーごとのサブドメイン（clock.yunedia.com 等）を維持する
- ビルド単位はカテゴリーアプリとし、1アプリが複数サブドメインを配信する
  - apps/portal → tools.yunedia.com
  - apps/time → clock / timer / stopwatch / calendar
  - apps/notes → memo / list / count
  - apps/qr-text → qr / text（translate / paint は後続フェーズで同アプリに追加）
  - apps/calc → calc（finance は後続フェーズ）
- アプリ内ではパスがそのままツールパスになる（timer アプリの /pomodoro 等）。サブドメインのルートはそのサブドメインの代表ツールを指す
- どのサブドメインのどのパスが正規URLかは Tool Registry が唯一の正とする

## 理由
- 35アプリ個別ビルドは CI 時間・保守コストが過大で、共通UIの更新が全アプリ再ビルドになる
- カテゴリー単位なら Phase ごとの段階公開と障害分離が両立する
- サブドメイン分割の SEO 上の意味（独立したサイトとしての評価）は URL 構造で保持される

## 影響
- デプロイ時にアプリ→サブドメインの対応表を infra に保持する
- 将来、特定カテゴリーだけを独立アプリへ切り出すことは可能（URLは不変）
