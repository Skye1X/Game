# Interlinked Expectations: character creator

A single-player, AI-narrated roleplaying story set in the present day, where a select few people around the world have awakened as fantasy races and classes. This folder holds the character creator.

- `index.html` is the whole creator in one self-contained file (open it in a browser). It is built from `src/` by `python3 build.py`.
- `src/draw.js` draws the layered comic portrait as SVG: face shape, eyes, brows, nose, mouth, ears, 21 hairstyles, facial hair, skin marks, tops, jackets, armor, capes, necklaces, back gear, floating items, horns, wings, auras, backgrounds and comic print effects (ink weight, halftone, off-register colour, grain, rim light).
- `src/ui.js` holds the controls, the 10 race and 11 class presets (no Barbarian), expressions, randomizer, undo/redo, saved heroes, hero codes and the story card that writes a prompt for the AI storyteller.
- `src/shell.html` is the page layout and styles.

All art is original procedural line art. No third-party characters, models or images are used.
