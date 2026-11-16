# ADR-003: 配信は Workers Static Assets の Direct Upload API で行う

## 状態
採用（2026-11-16、改訂）。当初は Pages を想定したが、Workers Static Assets にも
Direct Upload API があり、API のみで完結することが実証できたため差し替えた。
本番サブドメインへの公開は本人の承認後に別途判断する。

## 背景
- 仕様の基本構成は Workers Static Assets
- この環境では API トークンを CLI（wrangler）に渡す経路がない。トークンは Secure Vault 内にあり、Muse のヘルパー経由の API 呼び出しでのみ使える。トークン値をチャットや環境変数へ出すことは規約上できない
- Workers Static Assets にも Direct Upload フローがある（manifest 登録 → assets/upload → スクリプト PUT）。アップロード用 JWT は短命でメモリ内でのみ扱える

## 決定
- 配信は Workers Static Assets とし、`infra/deploy.py` が Direct Upload API でデプロイする
- ステージングは workers.dev サブドメイン（アカウントのサブドメイン quest-live）で公開し、ブラウザ検証を行う
- マルチサブドメインのアプリ（time / notes / qr-text）は Worker のホスト名ルーティングで `/<subdomain>` プレフィックスへ書き換える（ADR-002 のビルドパス規約と対応）
- 本番の各サブドメイン公開は、公開時点で本人の承認を得てから行う
- 動的APIが必要なツール（Phase 6 の共有系など）は Workers + Durable Objects で別途構築する

## 実証結果（2026-11-16）
- 5アプリすべてをデプロイし、主要パスの HTTP 応答（200 / スラッシュ補完 307 / 404）を確認した
  - https://yunedia-tools-portal.quest-live.workers.dev/
  - https://yunedia-tools-time.quest-live.workers.dev/
  - https://yunedia-tools-notes.quest-live.workers.dev/
  - https://yunedia-tools-qr-text.quest-live.workers.dev/
  - https://yunedia-tools-calc.quest-live.workers.dev/

## 注意（この環境の癖）
- pnpm は既存 lockfile の更新時に chown で EPERM になる。依存を変えるときは node_modules と pnpm-lock.yaml を消してから fresh install する
