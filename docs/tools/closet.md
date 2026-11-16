# Closet Manager (closet.yunedia.com)

- Tool ID: `closet` / App: `apps/media` / Island: `Closet.tsx`
- Purpose: Manage a wardrobe on the device: clothing items with photos,
  categories, seasons and free-text details, plus named outfit sets made
  of those items. Free, no account.

## Processing

The island (`Closet.tsx`) keeps `ClosetItem` and `ClosetOutfit` records
in React state, loaded once on mount from IndexedDB and written through
on every change. Filtering (category, season, and a text search over
name/brand/colour) and the per-category counts are computed in memory
with `useMemo`; there is no server round-trip for anything. Item
deletion runs in two steps (the button first turns into a confirm
button), and deleting an item also prunes its id from every outfit that
referenced it, so outfits never point at items that no longer exist.
Deleting an outfit never touches the items themselves.

## Photo handling

Photos are optional. When a file is chosen, `downscalePhoto` in
`src/lib/closet-db.ts` decodes it through an `Image` element, draws it
to a canvas scaled so the longest side is at most 800 px (smaller
images keep their dimensions), and re-encodes it as JPEG at quality
0.85. Only the resulting Blob is stored; the form shows both the stored
size and the original file size before saving. When editing, the
existing photo is kept unless a new file is chosen or "Remove photo" is
pressed. Thumbnails and detail images are shown through object URLs
that are rebuilt when the item list changes and revoked on cleanup, so
Blob URLs do not leak.

## Storage

A dedicated IndexedDB database `yunedia-closet` (version 1) with two
object stores, `items` and `outfits`, both keyed by `id`, accessed
through the promise-based helper in `src/lib/closet-db.ts` (modelled on
the notes app's `idb.ts`). An item stores its metadata plus the
downscaled photo as a `Blob | null`; an outfit stores a name and an
array of item ids. Nothing is kept in localStorage.

## Privacy

Everything lives in IndexedDB under the closet.yunedia.com origin.
Nothing — neither metadata nor photos — is sent to a server, and the
page loads no third-party scripts for this tool. The flip side is
stated on the page itself: clearing the browser's site data deletes the
closet, and this version has no export or sync, so the data cannot be
moved to another browser or device. No fake export button is offered.

## Behaviour notes

The add/edit form is shared: clicking "Edit" on an item's detail panel
loads its values into the form, and saving writes the same record back
with its original `createdAt`. Outfit creation switches the item grid
into a pick mode with checkboxes; an outfit needs a name and at least
one item. Items with no photo render a labelled placeholder in the
grid, the detail panel and outfit member lists.

## Limitations

- No export, import, backup or cross-device sync in this version.
- Photos are stored downscaled (longest side ≤ 800 px, JPEG 0.85); the
  original full-quality file is not retained, and camera EXIF
  orientation depends on the browser's image decoding.
- Colour is free text, so filtering by colour only works through the
  text search, not as a structured facet.
- Outfits are flat sets: no ordering of pieces, no per-outfit photo,
  and no "worn on" history.
- Storage is bounded by the browser's IndexedDB quota for this origin;
  a save that exceeds it surfaces an error message instead of failing
  silently.

## Flow

```mermaid
flowchart LR
  A[Add / edit form] --> B{Photo chosen?}
  B -->|yes| C[Downscale to ≤800px, JPEG 0.85]
  B -->|no| D[Keep existing / none]
  C --> E[ClosetItem record]
  D --> E
  E --> F[(IndexedDB yunedia-closet / items)]
  F --> G[Grid with filters and search]
  G --> H[Detail panel: edit / two-step delete]
  G --> I[Pick mode]
  I --> J[ClosetOutfit record]
  J --> K[(IndexedDB yunedia-closet / outfits)]
  H -->|delete| L[Prune id from all outfits]
  L --> K
```
