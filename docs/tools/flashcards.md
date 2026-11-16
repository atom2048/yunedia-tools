# Flashcards (study.yunedia.com/flashcards)

- Tool ID: `flashcards` / App: `apps/study` / Island: `Flashcards.tsx`
- Purpose: Create flashcard decks and study them with flip cards,
  shuffle and known/unknown self-marking. Free, no account.

## Processing

Three views: deck list, card editor for one deck, and study mode. Study
mode keeps an ordered list of card ids, a position, a flipped flag and a
per-session marks map (card id → known). Shuffle uses a Fisher–Yates
shuffle driven by `crypto.getRandomValues`. Marking a card as known or
still learning advances to the next card. Progress shows position, deck
size and the number of cards marked known in this session.

## Storage

IndexedDB database `yunedia-study`, object stores `flashcardDecks` and
`flashcardCards`, via `apps/study/src/lib/idb.ts`. Study marks and order
are kept in memory only and reset when leaving study mode.

## Privacy

Decks and cards never leave the device; nothing is sent to a server.

## Behaviour notes

Deleting a deck deletes all of its cards (with confirmation). Cards
require both a front and a back. The study card preserves line breaks
(`white-space: pre-wrap`).

## Limitations

Despite the registry label mentioning spaced repetition, this tool does
not implement an SRS scheduler (no SM-2 intervals); review is manual
flip-and-mark only, and marks do not persist between sessions. No
import/export or deck sharing.

## Flow

```mermaid
flowchart LR
  A[Deck list] --> B[Card editor CRUD]
  A --> C[Study mode]
  B --> D[IndexedDB yunedia-study]
  C --> D
  C --> E[Flip / shuffle / mark known]
```
