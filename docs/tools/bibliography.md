# Bibliography Generator (study.yunedia.com/bibliography)

- Tool ID: `bibliography` / App: `apps/study` / Island: `Bibliography.tsx`
- Purpose: Format book, journal-article and website references in APA 7,
  MLA 9 and Chicago author-date styles. Free, no account.

## Processing

Authors are entered one per line as "Family, Given" and parsed into
family/given parts. Each style formatter builds the reference as a list
of segments (plain or italic), rendered with `<i>` elements in the
preview and concatenated as plain text for copying (no markdown markers).

- APA 7: authors as "Family, G. M." joined with ", & " before the last;
  year in parentheses; sentence-case titles; italic book and journal
  titles and volume; page ranges with en dashes.
- MLA 9: first author inverted, second author in normal order, "et al."
  from three authors; title-case titles; "vol."/"no."/"pp." labels;
  websites include the access date if given.
- Chicago author-date: first author inverted, up to three authors listed
  ("et al." beyond), year after the author list, title case, journal
  volume (issue): pages.

Title casing is algorithmic: APA sentence case capitalizes the first
word and the word after a colon; title case capitalizes all words except
a small stopword list in mid-title.

## Storage

None. Field contents live in component state only.

## Privacy

Nothing is stored or transmitted; copying uses the Clipboard API with a
textarea fallback (`apps/study/src/lib/clipboard.ts`).

## Behaviour notes

A reference is only produced when a year and at least an author or a
title are present; otherwise an explanatory message is shown. Italic
formatting is visible in the preview but the copied text is plain, as
documented on the page.

## Limitations

Simplified subset of each style: no DOI field for journal articles, no
publisher location, no hanging-indent layout, no editors/translators or
edition fields. Automated capitalization can mishandle proper nouns, so
results should be proofread before submission.

## Flow

```mermaid
flowchart LR
  A[Source type + style + fields] --> B[Author parsing]
  B --> C[Style formatter - segments]
  C --> D[Preview with italics]
  C --> E[Copy as plain text]
```
