# OPUS N. — v1.3

Your private, local-first life archive. Dark Orchid theme, Montserrat, and #91C74A leaf green.

## Updating from v1.0, v1.1 or v1.2

1. In the old app, make an encrypted backup from Settings → Data management.
2. Close all old app tabs and installed app windows, including other tabs using the same Live Server address.
3. Extract this ZIP over the existing app folder (replace matching code files and keep all supplied scripts and assets). Keep the same Live Server URL, browser and browser profile.
4. Reopen the app and hard-refresh (Ctrl+Shift+R). If a service worker was active, close and reopen the app once more to make sure the update has loaded. About & help should show version 1.3.
5. Verify your existing entries. The browser database and backup format identifiers have not changed. Do not clear site data.

The upgrade preserves legacy tags, photos, notes, IDs, favourites and your stored entries, even if the simplified form no longer displays a particular field. Existing imported dates from older versions cannot always be distinguished from actual reading/viewing dates; review books with missing dates in the source and check “Actual reading/viewing date is unknown” where appropriate.

## What's new in v1.3

- Reading insights account for every completed book, including missing author names, unrated books, and books with missing page counts. Long charts have an explicit Show more control instead of silently dropping categories.
- Book genres are no longer shown, searched or included in spreadsheet/CSV exports; any previously saved book genre remains in the full backup for preservation. Film and music genres are unaffected.
- Food and wellbeing charts no longer truncate histories or foods; duplicate daily logs are counted once, and contradictory activity logs are identified.
- Date filters cover the entire chosen calendar period; unknown dates are never silently assigned to a year. Daily trackers and history views are distinct.
- Calendar recurrence respects multiple-day events and valid monthly dates. Monthly recaps count eligible memories, and yearbook selections include quotes, playlists and custom collections.
- Import previews expand to show all changed entries and warnings; journal drafts retain favourites, yearbook selection and attached photos.

## What's new in v1.2

- Status colours: soft green for read/watched/completed/visited/tried; mauve for in-progress or neutral entries; cream for planned/wishlist items; rose for overdue tasks.
- Refined forms with entry-specific tags and photos, optional tag suggestions, half-star ratings, automatically named daily logs, and calendar date fixes.
- Sleep duration/quality, activity duration and explicit no-activity days, suspected ovulation and optional pain location; same-day duplicate log protection.
- Test-result PDF upload, open and download (one PDF per health record, up to 15 MB). PDFs remain on-device and in full backups; spreadsheets identify their filenames only.
- Customisable Today trackers, richer entry summaries and collection filters/sorting by year, month, rating, favourites and title/date.
- Repeatable imports with a preview, stable Goodreads ID/ISBN matching and title/author fallback, date-aware Letterboxd film logs. Files with no actual read/watch date remain explicitly unknown and are excluded from date-specific counts.
- Private notes and imported reviews are excluded by default from Goodreads/Letterboxd exports; opt in only if you want them included. Letterboxd tags are also excluded unless opted in.
- Wellbeing insights show sleep duration, activity minutes, explicit inactive days, symptom-free check-ins, food associations, acne locations, mood/stress/energy, and logged cycle intervals. These are descriptive patterns, not diagnoses, causes or cycle predictions.
- Yearbook ratings, chosen diary excerpts, top 5/10 limits per section, monthly highlight selections, and export controls for notes/photos.
- Backup export date, optional weekly reminder, browser storage estimate, revision-check protection against outdated v1.2 tabs, and merge conflict confirmation with deletion markers. If the app blocks an outdated save, copy unsaved form text and export a recovery backup before refreshing.

## Start using the app

### Laptop: local preview

1. Extract this ZIP into a new folder.
2. Open the folder in VS Code.
3. Open index.html with Live Server (or use a terminal in that folder: python -m http.server 8000, then visit http://localhost:8000/).
4. Use the same URL consistently. Browser storage belongs to the URL origin and browser profile.

Do not rely on double-clicking index.html: service workers and Web Crypto need HTTPS or localhost, and local file storage behavior differs by browser.

### Phone and laptop: GitHub Pages

1. Create a new repository (for example, opus-n) and place the extracted files and assets directory at its root. Keep index.html at the root.
2. Commit the files with VS Code / Git or GitHub. Only upload the app code, not your backup files or personal data.
3. In the repository Settings → Pages, select Deploy from a branch, main, / (root), and Save.
4. Open the HTTPS Pages URL. On mobile, use the browser's Add to Home Screen / Install app option, if offered.
5. You may enable offline access after the first successful load.

The GitHub repository contains only app code and fonts/icons; diary entries and health records are stored in the browser's IndexedDB. The site itself does not upload data or make automatic external requests. YouTube and other external links open only when you choose to open them.

## Important: local-first is not synchronization

The browser on your phone and browser on your laptop have separate stores. Use Settings → Data management → Encrypted backup, then Restore / merge backup on the other device to transfer entries. Merge combines records by their stable IDs and keeps the newer edit. Your settings and yearbook preferences primarily stay on the current device when merging; Replace restores the whole backup and overwrites the destination.

Make regular backups. Browser storage can be lost if the browser/profile is removed, site data is cleared, the website origin changes, or a storage eviction occurs. Request persistent storage in Settings → Privacy & security if your browser offers it. Do not use only one browser as your sole archive.

## Core features

- Today dashboard, calendar with day/week/month/year views, task completion, repeating meetings/events, birthdays and anniversaries.
- Diary, reflections, favourite entries, personal notes, photo memories and previous-year rediscovery.
- Collections for reading, film & television, music, digital content, travel, food, experiences, world news, personal life and beauty; plus custom collections.
- Book, film, documentary and TV ratings on a 0.5–5 scale; YouTube/music links for songs, albums, discoveries, and favourites.
- Meal diary, digestive check-in (bloating, abdominal pain, constipation, note), skin check-in, skincare routine and optional photographs; other optional wellbeing trackers.
- Date-filtered insights, including counts, ratings, meal types, symptom days, activity duration, sleep quality and duration, and same-day food/symptom associations. These associations are not diagnoses and cannot establish causation.
- Annual yearbook, monthly recaps, favourites and curation, section order, ranking, reflection, print/PDF and text for Canva.
- Global search, tags, optional menu/trackers, recently deleted, exports.

## Data tools

- Excel: generates a genuine XLSX workbook with separate worksheets for recorded entry types.
- CSV: export all or selected categories; filtered export from Insights.
- JSON: full archive with photographs, optional password-protected AES-GCM encryption. Restore/merge on another device.
- Goodreads: export your library CSV from Goodreads My Books → Import and export. In OPUS N., Settings → Integrations → Goodreads → Import Goodreads CSV, preview and apply. Re-import updates matching books and adds new books; identical records are skipped. Ambiguous matches are reported for manual review. Goodreads uses whole-star ratings, so half-stars are rounded for its export only.
- Letterboxd: export and unzip account data. In Settings → Integrations → Letterboxd select diary.csv, watched.csv, ratings.csv, reviews.csv and watchlist.csv together or separately. Review the proposed changes before applying. Dated rewatches are kept separate. Export watched films or a separate watchlist; import the watchlist into Letterboxd’s watchlist, not watched films. Titles without an actual viewing date are not assigned a fabricated watching date. Previously imported watched.csv records may need manual date review; the current importer cannot know the source of older manually saved dates.
- Calendar: export ICS and import into Google Calendar/device calendar. No live calendar account synchronization.
- No Google Maps review integration.

## Security

App lock is optional. Turn it on in Settings → Privacy & security to encrypt the local archive using AES-GCM and PBKDF2. Choose a strong memorable password. A forgotten password cannot be recovered; keep a separate safe backup. App lock requires a secure browser context (HTTPS or localhost). Plain backups, CSV and XLSX exports are not encrypted.

Photos are compressed for storage; full JSON backups preserve the stored image copies, not the original uncompressed files, and include the uploaded PDF bytes. Excel and CSV record whether a photo exists and the PDF filename, but do not embed attachments.

## Current limitations

This release is designed to work offline once cached. Reminder notifications are best-effort while the app is open; use exported calendar events for dependable device-calendar notifications. Goodreads and Letterboxd are file transfers, not continuous account sync; there is no automatic metadata lookup, cloud sync, native app-store version, separate graphical yearbook image export, or arbitrary statistical modeling. Journal draft text is saved locally as you type; explicitly save the entry to commit it to the archive.

The route rendering, entry schemas, recurrence logic, repeated library imports, unknown dates, rewatch handling, legacy tags/photos, PDF attachment backup round trip, filters, yearbook selections, XLSX generation and stale revision checks were tested using programmatic JavaScript harnesses. A full live-browser interaction and mobile installation test could not be completed in the development environment; try adding, editing and exporting a few non-sensitive test records before relying on it for your actual diary.

## Licenses

Montserrat is included locally under the SIL Open Font License. Icons use Lucide (ISC license); the applicable licenses are in assets/.
