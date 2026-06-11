# Mission: Starlight 🌟

A fully rendered 3D space adventure for young explorers (ages 6–8), starring a lost
baby star, a robot sidekick, and the real-life hunt for **Planet Nine**.

Built with Three.js, vanilla JavaScript, and zero build steps — it runs straight off
any static host (GitHub Pages) and works offline as a PWA after the first visit.

## The story
A baby star named **Luma** drifted into our solar system and was shattered into seven
shards by a mysterious "Shadow Planet." Players fly their ship across the real solar
system — the Moon, Mars, Europa, Saturn, Pluto — collecting shards and mystery clues,
then team up with the **Vera Rubin Observatory** to find the Shadow Planet the way real
astronomers hunt for Planet Nine: by spotting the dot that moves between sky photos.
Finale: bring Luma home to the star nursery where she was born — the Orion Nebula.

## The sneaky education
- **Math** (1st–3rd grade): counting, addition, subtraction, multiplication, patterns &
  skip counting, comparisons, word problems — all disguised as fuel calculations, drill
  power, surf gates, and zoom boots. Difficulty adapts per-skill as the player improves.
- **Space science**: 60+ curated questions with kid-friendly explanations, including a
  whole Planet Nine / Rubin Observatory set. Every fact learned lands in Bolt's databank.
- **Reading comprehension**: story-critical messages, rover logs, and observatory notes
  at a 2nd-grade level, with comprehension questions. Tap 🔊 anywhere for read-aloud.
- **The Star Journal**: every missed question becomes a journal memory with the answer
  and a friendly explanation. When a similar question shows up later, a glowing hint
  button points back to it. Missed science questions quietly come back around.
- **Mystery solving**: clues collect across chapters and the finale asks the player to
  put them together.

## For parents
Hold the ⚙️ gear for 1.5 seconds and pass the multiplication gate to reach the
**Parent Zone**: per-skill accuracy dashboard, recently-missed questions (dinner-table
practice ideas!), an editable real-world prize list tied to milestone badges,
difficulty override, and sound controls.

## Running it
Serve the folder with any static server and open in a browser:

```
python -m http.server 8000
# or: npx serve
```

Deploy by pushing this folder to a GitHub Pages repo. No build step, no dependencies,
no external requests at runtime.

Tested targets: iPad Safari (best as Add-to-Home-Screen), Chromebook, Amazon Fire tablet.
Tips: `?fast` query speeds up flights (handy for testing).

## Tech notes
- Three.js (vendored in `vendor/`), procedural canvas textures, primitive-built
  characters — no model/texture/audio files, total payload under ~800 KB.
- WebAudio procedural sound effects + ambient music; Web Speech API read-aloud.
- Saves to `localStorage`; service worker caches everything for offline play.
