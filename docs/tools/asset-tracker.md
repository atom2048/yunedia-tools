# Asset Tracker (Manual) (finance.yunedia.com)

- Tool ID: `asset-tracker` / App: `apps/finance` / Island: `AssetTracker.tsx`
- Purpose: Track accounts and holdings by typing their amounts in by
  hand, with totals and allocation. Free, no account. No market data is
  fetched and nothing is synced from any bank or broker.

## Processing

The island keeps a list of entries
`{ id, name, kind, amount, note, updatedAt }` where `kind` is one of
`cash`, `bank`, `stock`, `fund`, `crypto`, `other`. The total balance,
per-kind subtotals and allocation shares are plain sums over the
entries, recomputed on every render. The allocation donut is an inline
SVG whose stroke-dasharray segments are computed from the positive
subtotals. Shares in the table use the same positive total, so the
figures always agree with the chart.

Amounts are validated on add and on edit: the name must be non-empty
and the amount must be a finite number of 0 or more. Amounts are stored
as plain numbers exactly as typed. The currency setting (JPY, USD or
EUR) only drives `Intl.NumberFormat` currency formatting — values are
never converted when the setting changes, and the page says so next to
the selector.

## Storage

Entries are stored in IndexedDB database `yunedia-finance`, object
store `assets`, keyed by `id`, through the promise wrapper in
`apps/finance/src/lib/idb.ts` (adapted from the notes app). The
currency preference is kept in localStorage key `yt-finance-currency`.

Export downloads a JSON envelope
`{ app, tool, version, exportedAt, currency, entries }`. Import accepts
that envelope or a bare array of entries, strictly validates every
entry (id, name, kind, finite amount, note, updatedAt), and rejects the
whole file if any entry is invalid. Because importing replaces all
current entries, the validated entries are first held in a pending
state and the user must press a second, explicit "Replace all entries
and import" button; only then is the store swapped in a single
transaction (`replaceAll`). The imported file's currency field is
informational only and does not change the current setting.

Deleting an entry is a two-step in-place confirmation on the entry
itself. Editing happens inline in the entry's panel and stamps a new
`updatedAt`.

## Privacy

Everything runs and stays in the browser on the user's device. No
network requests are made, no market prices are fetched, and the tool
is not connected to any bank, broker or exchange. It is a personal
ledger, not financial advice, and it makes no product recommendations.
Clearing browser data deletes the entries; the JSON export is the
backup mechanism.

## Behaviour notes

If IndexedDB is unavailable (for example in some private-browsing
modes), the page shows a storage error and changes are not saved.
Entries are listed grouped by kind in a fixed order (cash, bank,
stock, fund, crypto, other), largest amount first within each kind.
Negative amounts are rejected, so the tracker models assets only, not
liabilities.

## Flow

```mermaid
flowchart LR
  A[Add / edit form] --> B[Validate name and amount]
  B --> C[IndexedDB yunedia-finance / assets]
  C --> D[Totals, subtotals, allocation donut]
  C --> E[Export JSON download]
  F[Import JSON file] --> G[Strict validation]
  G --> H[Two-step replace confirmation]
  H --> C
```
