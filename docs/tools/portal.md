# Portal (tools.yunedia.com)

## Purpose

The portal is the front door of Yunedia Tools. It lists every tool registered
in `@yunedia/tool-registry`, lets visitors search and filter tools by name,
description and category, and links out to each tool on its own subdomain.
It also hosts the platform-wide About, Privacy, Terms and Contact pages.

A tool is only presented as usable when its registry status is `IMPLEMENTED`,
`VERIFIED` or `DEPLOYED`. Tools in any other state are shown as plain,
non-link cards with an honest status label ("In progress" / "Not started").
No page on the portal links to a tool that does not exist yet.

## Routes

| Route | Content |
| --- | --- |
| `/` and `/ja/` | Home: site name, tagline, search island, per-category listings, about summary |
| `/tools/<id>` and `/ja/tools/<id>` | Detail page for every registered tool: description, category, canonical URL, status, related tools, WebApplication JSON-LD |
| `/about`, `/privacy`, `/terms`, `/contact` (+ `/ja/` variants) | Platform-wide informational and legal pages |
| `/sitemap.xml` | Home, legal pages, and detail pages of available tools only, in English and Japanese |
| `/robots.txt` | Allows all crawlers and points to the sitemap |
| `/404` | Not-found page in English with a Japanese note |

English is the default at the root path; Japanese lives under `/ja/`.
Canonical URLs, hreflang alternates and the language switcher are emitted by
`@yunedia/ui/BaseLayout.astro`.

## Structure

- `apps/portal/src/pages/` — thin route files only.
- `apps/portal/src/components/pages/` — one component per page
  (`HomePage`, `ToolDetailPage`, `AboutPage`, `PrivacyPage`, `TermsPage`,
  `ContactPage`), each taking a `locale` prop.
- `apps/portal/src/components/ToolSearch.tsx` — React island (`client:load`)
  receiving a serialized list of all tools from the registry. Filtering is
  live and happens entirely on the client.
- All names, descriptions, statuses and URLs come from
  `@yunedia/tool-registry`; shared UI strings come from `@yunedia/i18n`.
  The registry is the single source of truth — the portal hardcodes no tool
  data.

## Data handling

The portal itself processes no user content. The search query is kept in
React component state and is never sent anywhere. Following a link to an
available tool navigates to that tool's subdomain, where the tool's own
privacy rules apply. The only browser storage used on the portal is the
shared theme preference (`yt-theme` in localStorage) written by the layout.

## Flowchart

```mermaid
flowchart TD
  A[Visitor opens tools.yunedia.com] --> B[Home page renders from Tool Registry]
  B --> C{Search or browse by category}
  C -->|Tool is available| D[Link to canonical tool URL on its subdomain]
  C -->|Tool not yet available| E[Non-link card with honest status label]
  B --> F[Tool detail page /tools/id]
  F -->|Available| D
  F -->|Not available| G[Notice: under development, no link]
  F --> H[Related tools link to their portal detail pages]
```
