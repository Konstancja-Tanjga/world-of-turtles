@AGENTS.md

# World of Turtles

A private Polish course about turtles, sister of World of Raptors and the scientific illustration course.

- Content and UI in Polish, code, comments and commits in English. The owner writes Polish.
- The tortoise is called Teksas; the name is not declined, and Teksas's sex is unknown, so keep the wording neutral.
- Import design system components from `src/components/ds.ts`, never from `@bighat/ui`.
- Every fact in a lesson needs a source in `<zrodla data-id="…">` (ids in `content/biblioteka.json`). Never invent quotes or numbers.
- Every photo needs author, licence and link in `content/zdjecia.json`. Photos live in `public/zdjecia` as webp, at most 1280 px.
- Care and disease lessons are for learning; keep the note that a vet decides.
- The module with `otoczenie: true` in `content/moduly.json` is the ground on the shell map; the other 13 are its large scutes.
- Lesson tags are documented in `src/components/Markdown.tsx`; quiz format in `src/lib/content.ts`.
- Stores use `utworzMagazyn` with a versioned `wot:*` key.
