# The Shelf: build plan

A personal digital library for books Quinten reads and listens to. It replaces an Apple note. The goal of version 1 is simple: something clearly better than that note, pleasant to open, and quick to add to.

Status on 21 December 2026: phase 1 is done. The search test page is live on GitHub Pages and its results are recorded under phase 1.

## Start here

The repo holds only the handoff so far:

| Path | What it is |
|---|---|
| `PLAN.md` | This plan. It is the source of truth |
| `design/*.png` | Pictures of the seven mockup screens. Look at these first |
| `design/mockup-source/` | Mockup markup, for exact sizes and colours |
| `README.md` | Only a title. Replace it with a short description in phase 1 |

Still to be set up:

- There is no app code, deployment or `data` branch yet. The `data` branch is created in phase 3.
- GitHub Pages must be switched on in phase 1. If that can't be done from Claude Code, ask Quinten to open the repo's Settings, choose Pages, and set the source to GitHub Actions.
- Only the built app goes online. Keep `PLAN.md` and `design` out of the deployment.

Begin with phase 1. Summarise it first, name anything unclear, and wait for Quinten's go.

## How to work on this

1. Build one phase at a time. Stop after each phase, say what to check on the iPhone, and wait for a go before the next one.
2. Items under "Settled" are Quinten's decisions. Don't reopen them without a concrete reason.
3. Items marked "Default" are proposals he hasn't explicitly confirmed. Use them, and mention them when they become visible in the app.
4. Items marked "Unverified" must be tested before anything depends on them.
5. When something doesn't work, first reconsider the approach before stacking fixes. Never invent book data: leave a field empty instead.
6. Don't add features outside this plan. Suggest them instead.
7. The interface is in English. No keyboard shortcuts, in the app or in instructions. No em dashes in interface text or documentation.
8. Visual finish matters: consistent spacing, exact alignment, calm details, in the spirit of Apple's own apps.

## Settled

| Topic | Decision |
|---|---|
| Name | The Shelf |
| Device | iPhone first (iPhone 17 Pro Max), installed on the Home Screen |
| Users | Only Quinten |
| Hosting | GitHub Pages, public repo `BlackCelestialDeer/the-shelf` |
| Data | Same public repo. Public book data is fine for him |
| Style | Clean gallery with covers standing on a shelf, plus a mood per book |
| Mood | The cover artwork itself, blurred and darkened. Not an extracted colour |
| Format | Audiobooks have square covers, books have tall covers |
| Theme | Follows the system's light or dark setting |
| Status | Wishlist, Reading, Listening, Finished, Stopped. Stopped may be removed later if unused |
| Progress | Status only. No sessions, pages, hours or percentages |
| Rating | Five stars with halves. Where you tap is the score |
| Series | Shown as one stack |

## Not in version 1

Discover, suggestions, Hardcover, accounts, a backend, statistics, sharing, reading goals, and syncing with Storytel, Kobo or Apple Books. Leave out a Discover tab completely instead of showing an empty one.

Keep ratings, tags and genres tidy in the data, because later suggestions will use them.

## Design

The `design` folder holds a picture of every screen and the mockup source. The `.dc.html` files need a design editor to run, so read them for exact sizes, colours and markup. Don't copy them as app code. If the mockups and this plan disagree, this plan wins.

The covers in the mockups are drawn stand-ins. Don't ship them. The app uses real artwork.

### Foundations

| Token | Light | Dark |
|---|---|---|
| Background | `#F3F4F7` | `#1C1E24` |
| Text | `#16181D` | `#F2F3F5` |
| Secondary text | `#5A606B` | `#B4B9C3` |
| Control background | `#E6E8EC` | `#31353D` |
| Selected control | `#FFFFFF` | `#5A606B` |
| Shelf edge | `#FFFFFF` to `#C9CDD6` | `#4A4F5A` to `#31353D` |
| Primary button | `#16181D` with white text | `#F2F3F5` with dark text |

- Typeface: Instrument Sans, weights 400 to 700, hosted in the app so it works offline. Fall back to the system font.
- Side margin 24 px. The shelf edge runs wider, with a 12 px margin.
- Every touch target is at least 44 px.
- The app itself stays neutral. Colour comes only from covers.
- Respect the safe areas at the top and bottom of the iPhone. The mockups are 390 px wide, so layouts must stretch properly to the wider Pro Max.
- Text contrast is at least 4.5 to 1. Respect Reduce Motion.

### Screens

| Screen | Picture |
|---|---|
| Library, light | `design/library-light.png` |
| Library, dark, with series stacks | `design/library-dark-with-stacks.png` |
| Wishlist | `design/wishlist.png` |
| Add a book | `design/add-a-book.png` |
| Book page, reading | `design/book-page-reading.png` |
| Book page, listening | `design/book-page-listening.png` |
| Finish moment | `design/finish-moment.png` |

The dark Library is an example of a fuller collection. Its ratings and progress are made up, so don't use them as data.

**Library**
- Reading and Listening books stand large on the top shelf, aligned to the bottom, so tall and square covers share one line. With more than two, the shelf scrolls sideways.
- Finished sits below. One finished book of a series is shown as a normal book. Two or more become a stack with the most recently finished cover in front and "2 of 5" below it. Stars on a stack show the average of its rated books (Default).
- Tapping a stack opens the book page of its front book, where the series row leads to the others (Default).
- An unrated finished book shows empty stars and "Rate it".
- Stopped is a small closed section at the bottom, hidden when empty (Default).
- Filter: All, Read, Listen. Sort: Recent, Rating, Title.
- A settings button sits at the top right. It isn't in the mockups (Default).

**Wishlist**
- The same gallery, two per shelf, with an "Add a book" space after the last one.

**Navigation**
- A floating bar with Library and Wishlist, and a separate round + button.

**Add a book**
- One search field. Results show cover, title, author and whether it's a book or an audiobook.
- Pick a result, then choose Wishlist, Reading or Listening.
- Series name and number are optional fields before saving, filled in when known.
- "Add it yourself" is always available: title, author, format, series and an optional cover image.
- Warn when the same title and format is already in the library.

**Book page**
- Background: the cover enlarged to fill the screen, with a blur of about 50 px and a dark layer of about 50 percent. Text is white in both themes.
- Cover, title, author, status menu and a "Finish book" button. On a wishlist book, that button is replaced by "Start reading" and "Start listening".
- Series row with the volumes that are in the library, marked finished or current. Each one is tappable. Unknown volumes are simple numbered placeholders, shown only when the series length is known.
- Note. Audiobooks also have a narrator field.
- A small line under the note field: "Notes are public".
- The button with three dots holds Edit and Delete. Delete asks for confirmation.

**Finish moment**
- Cover, "You finished [title]", stars, and the question "What stood out?".
- Tags: World, Characters, Story. Audiobooks also get Narrator.
- "Put it on the shelf" saves, after which the cover lands on the shelf in a short animation. "Rate it later" saves without a rating.
- If the next volume is in the library, show it with "Start reading" or "Start listening", following the format of the finished book. If not, offer to add it (Default).
- "Rate it" in the Library opens this same screen.

**Rating control**
- Tapping the right half of the 4th star gives 4. Tapping its left half gives 3.5. The lowest score is 0.5.
- The score is shown in words below the stars, such as "3.5 stars".
- It must also work with VoiceOver, for example as a slider in steps of 0.5.

## Data

One file, `library.json`, on a separate branch called `data`. The app is on `main`. This way a saved book doesn't trigger a new deployment.

```json
{
  "schema": 1,
  "updatedAt": "2026-12-18T11:40:00Z",
  "books": [
    {
      "id": "b7c1e0f2",
      "title": "A Clash of Kings",
      "author": "George R. R. Martin",
      "format": "read",
      "status": "active",
      "series": { "name": "A Song of Ice and Fire", "number": 2, "total": 5 },
      "cover": { "url": null, "source": null },
      "narrator": null,
      "genres": [],
      "rating": null,
      "tags": [],
      "note": "",
      "added": "2026-12-18",
      "started": null,
      "finished": null,
      "sourceIds": { "apple": null, "openLibrary": null },
      "updatedAt": "2026-12-18T11:40:00Z",
      "deleted": false
    }
  ]
}
```

- `status` is `wishlist`, `active`, `finished` or `stopped`. The interface shows `active` as Reading or Listening, based on `format`. This prevents impossible combinations.
- `format` is `read`, `listen` or `null`. Only wishlist books may be `null`, meaning either.
- One entry is one book in one format. Reading and listening to the same title gives two entries.
- Changing a status fills in `started` or `finished` with today's date. Never overwrite a date that is already there, and never guess a date from before the app existed.
- A deleted book stays in the file with `deleted: true`, so another device doesn't bring it back.
- `rating` is `null` or 0.5 to 5 in steps of 0.5.

### Starting library

| Title | Author | Series | Format | Status |
|---|---|---|---|---|
| A Game of Thrones | George R. R. Martin | A Song of Ice and Fire, 1 | read | finished, not rated |
| A Clash of Kings | George R. R. Martin | A Song of Ice and Fire, 2 | read | active |
| The Hunger Games | Suzanne Collins | The Hunger Games, 1 | listen | active |
| Dune | Frank Herbert | Dune, 1 | null | wishlist |
| Throne of Glass | Sarah J. Maas | Throne of Glass, 1 | null | wishlist |
| The Lord of the Rings | J. R. R. Tolkien | none | null | wishlist |

Set `added` to the day the file is created. Leave `started` and `finished` empty. The Lord of the Rings is one entry for now, because he listed it that way.

### Saving

1. Every change is written to the iPhone immediately, in IndexedDB. The interface never waits for the network.
2. About three seconds after the last change, the app writes `library.json` to the `data` branch through the GitHub contents API, using the file's current `sha`.
3. If the file changed in the meantime, fetch it, merge, and try again, at most three times. Merge per book: the newest `updatedAt` wins.
4. Offline changes stay marked as unsaved and are sent the next time the app opens with a connection.
5. On opening, fetch the latest version and merge it the same way.
6. Show a message only when something is waiting or has failed. Normal saving is silent.

Details to get right:
- Encode the file as UTF-8 before base64, so accented names survive.
- Read through the API, not through `raw.githubusercontent.com`, which can return an older cached version.
- Own cover images are scaled down to at most 600 px and stored as separate files in `covers/` on the `data` branch.

### The key

- A fine-grained GitHub token, limited to `the-shelf`, with read and write access to Contents only.
- Quinten creates it himself and enters it in the app's settings. It is never put in the repo, the code, a log, an export file or a chat.
- Settings explains in short steps how to create it, tests it before accepting it, and can remove it.
- When GitHub refuses the key, show a clear message with a button to settings. Local changes stay safe.
- The app works fully without a key. It then saves only on the iPhone and says so in settings.
- All of his GitHub Pages projects share one web origin. Prefix every storage name with `the-shelf`. In a normal browser, his other pages could technically read this storage, so load no third-party scripts except the Apple lookup described below, if that turns out to be needed.

### Backup

Settings has "Save a copy" and "Restore from a copy". Restoring asks for confirmation and merges instead of wiping.

## Book search

| Source | Use | Known |
|---|---|---|
| Apple Search API | First choice, for both books and audiobooks. US store | No key needed. About 20 searches a minute. Normal browser requests work. Large covers, no series or narrator |
| Open Library | Backup | No key needed. About 1 request a second. Small covers, messy genres |

- Wait until typing pauses for about 400 ms, and cancel outdated searches.
- He reads and listens in English, so prefer English editions.
- Larger Apple covers are commonly requested by changing the size in the image address. This isn't documented, so fall back to the original address if it fails.
- Series names, numbers and narrators may be missing. That's fine: they are optional.
- Both services were tested in phase 1. See its result for details.

## Technology (Default)

- Vite, TypeScript and Preact. Small, typed, and without a heavy framework.
- Deployment to GitHub Pages with GitHub Actions, only on changes to `main`. Set the base path to `/the-shelf/`.
- Installable web app with a manifest, an icon and offline support. Cached covers have a maximum, so storage doesn't keep growing.
- Keep search, storage, syncing and interface in separate modules, so a different backend can replace GitHub later.
- Automated tests for merging, saving after a conflict, status changes, series stacks and the rating position. These are the parts that can silently damage data.

## Phases

### Phase 1: search test

A small page that looks up the six starting books in both sources.

For each book, show: found or not, title, author, real cover, cover size, book or audiobook, genres, and whether series or narrator is present. Show one cover as a full book page background, with the blur and dark layer.

Done when:
- It runs on GitHub Pages and Quinten has opened it on his iPhone.
- There is a short written conclusion: which source and store to use, which request method works, and which fields are reliable.
- He has judged the blurred artwork. If mostly white, grey or black covers look flat, propose a colour boost.

If neither source works from the browser, stop and discuss the options. Don't add a backend without asking.

#### Result, 21 December 2026

Tested in the US, UK and NL Apple stores and in Open Library, on a computer and on the iPhone.

| Question | Conclusion |
|---|---|
| Source | Apple first. It found all six books in every store. Open Library stays the backup: it found them too, but its covers are small (about 320 by 500), its genres are messy and it doesn't say book or audiobook |
| Store | US (Default). All three stores found every book in English, so the test shows no difference |
| Request method | A normal browser request works for both sources. The script callback isn't needed, so no third-party script is loaded |
| Covers | Reliable. The enlarged Apple address worked every time: books about 800 by 1200, audiobooks 1200 by 1200 |
| Format | Reliable from Apple, because books and audiobooks are separate searches |
| Genres | Always present from Apple, sometimes noisy. Store them as given |
| Series | Never returned. Entered by hand |
| Narrator | Never returned. No automatic lookup: the narrator field on audiobooks is filled in by hand |
| Book page background | The planned treatment (blur and a dark layer) without a colour boost. Quinten preferred it on the iPhone |

Matching: Apple sells some audiobooks per volume. "The Lord of the Rings" matched "The Two Towers", and "The Hunger Games" matched a special edition. In "Add a book" he picks from the list himself, so no automatic choice is made.

### Phase 2: the app, saved on the iPhone

Library, Wishlist, adding, book page, finish moment, both themes, offline use, and the copy and restore buttons. Include the six starting books.

Before any books are added in normal Safari, explain how to put the app on the Home Screen with the Share button. The Home Screen app and Safari keep separate storage.

Done when:
- A book can be added in a few taps, from search and by hand.
- Every status change works and survives closing the app.
- The rating follows the tapped half of a star.
- The screens match the mockups in light and dark, on the iPhone itself.
- The app opens and works in flight mode.

### Phase 3: saving to GitHub

The `data` branch, the key, saving, merging and clear error messages. Remove the search test page.

Done when:
- A change on the iPhone appears as a new version in the repo.
- Changes made offline arrive later.
- Removing the app, installing it again and entering the key brings everything back.
- A wrong or expired key gives a clear message and loses nothing.

### After version 1

Use it for a few weeks first. Then decide about Discover, the Stopped status, and whether GitHub is still enough.

## Risks

| Risk | How to handle it |
|---|---|
| Browser search is blocked or poor | Phase 1 tests this first. Adding by hand always works |
| iPhone storage is cleared | Home Screen install, GitHub saving and the copy button |
| Two devices change the same book | The newest change wins. Older versions stay in the repo history |
| Public notes | The reminder under the note field. Deleted text stays visible in the history |
| Scope growth | The "Not in version 1" list |
