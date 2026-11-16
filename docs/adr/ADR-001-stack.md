# ADR-001: 技術スタック

## 状態
採用（2026-11-16）

## 決定
- TypeScript strict、Astro（静的出力）、React islands、Tailwind CSS v4
- pnpm Workspace + Turborepo のモノレポ
- 純粋ロジックは `packages/core-*` に分離し Vitest で検証する
- ツール定義は `packages/tool-registry` の型付き Registry に一元化し、ポータル・サイトマップ・実装マトリクスを生成する
- 言語は en（標準、ルートパス）と ja（/ja/ プレフィックス）を初期リリースとする

## 理由
- 静的HTML優先で Core Web Vitals と SEO を両立できる
- ロジックをフレームワークから分離すると、テスト・Web Worker 化・再利用が容易になる
- Registry 駆動にすると 100 超のツールでも URL・多言語・状態管理が破綻しない

## 代替案と却下理由
- Next.js 単体: 静的ツール集には過剰で、Cloudflare 配信でも不利
- 素の HTML/JS の手作業量産: Registry との整合・多言語・SEO の一貫性が保てない
