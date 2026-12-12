# Interlinked Expectations: demigod character creator

A 2D, illustrated character creator for Interlinked Expectations, a single-player story RPG where an AI storyteller runs the world and its NPCs. Heroes are modern-day demigods, children of the Greek gods, living in cities around the world.

Everything is drawn procedurally as layered SVG, so it runs in any browser with no images or WebGL.

## What you can customize
- **Godly parent:** the 12 Olympian houses (Zeus, Hera, Poseidon, Demeter, Ares, Athena, Apollo, Artemis, Hephaestus, Aphrodite, Hermes, Dionysus). Each sets colours, eye tint, aura and power.
- **Class:** Hoplite, Myrmidon, Toxotes, Peltast, Oracle, Theurge, Lyrist, Asklepian, Daedalean, Beastwarden.
- **Body:** presets plus sliders for height, head size, shoulders, chest, bust, waist, hips, arms, legs, muscle, hands, feet, pose and skin.
- **Face, eyes, hair, marks, outfit, armor, weapons, accessories, powers and scene**, with full, upper and face cameras.
- Undo/redo, saved heroes (localStorage), shareable hero codes, and a Story tab that writes a prompt for the AI storyteller.

## Build
`python3 build.py` inlines `src/face.js`, `src/body.js` and `src/ui.js` into `src/shell.html` and writes `index.html`.

## IP note
Greek mythology is public domain. All characters, the camp name ("Camp Aegis", editable) and the house setup are original. No characters, places or specific lore from any book series are used.
