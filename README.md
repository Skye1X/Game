# Questbook (working name)

A D&D-style fantasy questing app with deep character customization, drawn in an original 3D comic-book style: halftone dots, off-register print colors, bold ink lines and choppy "on twos" animation.

## Character creator prototype

`character-creator/` holds the creator: `index.html` plus `assets/` (models and textures). It uses ES modules and loads model files, so serve the folder (for example `npx serve character-creator`) rather than opening the file directly.

- Sculpted, rigged human bodies (two bases) with body sliders for height, build, shoulders, hips and head size
- Layered streetwear generated from the body mesh so it moves with the rig: tees, hoodies, cropped hoodies, bombers, varsity and denim jackets, flannels, puffer vests, joggers, track pants, jeans, cargo shorts, leggings, pleated skirts, high-tops, runners, boots and slides
- Headwear, headphones, backpack, chain, gloves, plus fantasy gear: weapons, shields, pauldrons, bracers, capes, horns, elf ears, tails, wings and magic auras
- Face sculpting (width, jaw, chin, cheekbones, eye size, spacing and tilt, brows, nose, lips, mouth), makeup, freckles, stubble shadow and face paint
- 10 races, 11 classes, 6 poses, saves and shareable hero codes
- Comic FX: halftone shading, off-register print colour, wobbly ink outlines, stepped "on twos" animation, comic backgrounds including a rooftop skyline

All characters are original designs.

### Asset credits

Base characters and hairstyles: [Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) by Quaternius, CC0 1.0 (see `character-creator/assets/LICENSE-Quaternius-CC0.txt`). Skin and hair textures were converted to tintable detail maps and resized for the web.
