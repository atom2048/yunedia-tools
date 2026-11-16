# Phase 0 監査結果（2026-11-16実施）

確定情報のみを記録する。推測は「未確認」と明記する。

## 既存リポジトリ

- この環境（MuseのVM）内に Yunedia Network / Connect のソースコードは存在しない。本人のPC側に存在する前提で、本プロジェクトは**独立リポジトリ** `yunedia-tools` として新規作成した。既存サービスのコードには一切触れない。
- GitHubアカウントは atom2048（連携済み）。本リポジトリのGitHubへのpushは未実施（本人の指示待ち）。

## Cloudflare構成（API読み取りで確認済み）

- アカウント: `bcfe08aa0c948734fe28c1b99e977b43`
- ゾーン: yunedia.com（ID `96015ab5e625d07d8f2c9c5c88b737e9`、status active、SSLモード Full）
- DNSレコードは3件のみ。全て AAAA `100::` のプロキシ済みレコード:
  - `yunedia.com`、`www.yunedia.com`、`staging.yunedia.com`
- Workers Custom Domains:
  - `yunedia.com` → yunedia-network（production）
  - `www.yunedia.com` → yunedia-www-redirect（production）
  - `staging.yunedia.com` → yunedia-network-staging（production）
- Workers スクリプト 5件: connect-social-standalone、connect-social-standalone-staging、yunedia-network、yunedia-network-staging、yunedia-www-redirect
- ゾーンの Workers Routes: なし
- D1 6件: connect-social、connect-social-image-staging-20261024、connect-social-media-e2e-20261001、yunedia-network-production、yunedia-network-staging、agentbid-db
- R2 3件: connect-social-media、connect-social-image-staging-20261024、connect-social-media-e2e-20261001
- KV名前空間: なし。Pagesプロジェクト: なし

## 影響評価

- Yunedia Tools が使う約35のサブドメイン（tools、clock、timer、…）は**すべて未使用**。DNSレコードもCustom Domainも存在しない。
- したがって新規サブドメインの追加は既存サービスと衝突しない。逆に、apex（yunedia.com）、www、staging の3ホスト名には絶対に触れないことを運用ルールとする。
- 既存D1・R2・Workersは流用しない。Yunedia Tools専用のリソースのみ新規作成する。

## 権限（APIトークン「Muse」）

- 読み取り検証済み: token verify、zones、accounts、workers/scripts、workers/domains、d1/database、r2/buckets、dns_records、zone settings
- 書き込みは未検証。トークンには Workers / KV / R2 / D1 / ゾーンDNS の編集権限グループが含まれる（ダッシュボードで確認済みの構成）。実際の書き込みはタスクごとに本人の承認を取ってから行う。

## 開発環境

- Node.js v24.22.1、npm 10.9.4、pnpm 10.34.9（本日導入）
- npm registry 到達可能。ディスク空き 145GB
- Astro / React / Tailwind のインストールとビルドはこの環境で完結できる見込み（Phase 1で実証する）

## 未確認事項

- Pages への書き込み権限（トークンの権限グループに Pages が含まれるかはダッシュボード表示のみで、API書き込みは未検証）
- Cloudflare Free プランのアカウント全体上限に対する現在の消費量の詳細（Workers 5/100 等は概数として把握、正確な上限値はデプロイ時に再確認）
- AdSense: 承認済み Publisher ID は未取得。広告は連携準備までとし、有効化は保留（仕様書 9章どおり）
