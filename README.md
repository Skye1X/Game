# Questbook (working name)

A D&D-style fantasy questing app with deep character customization, drawn in an original 3D comic-book style: halftone dots, off-register print colors, bold ink lines and choppy "on twos" animation.

## Character creator prototype

`character-creator/index.html` is a single self-contained page (three.js 0.157 from a CDN). Open it in a browser to play.

- 10 races, 12 classes, body sliders, face, hair, outfit, gear, magic auras, horns, tails, wings and colors
- 27-point ability score buy with derived HP, AC, initiative and proficiency
- Save up to 8 heroes in the browser, or copy and paste a hero code
- Comic FX tab: print palette, panel background, frame rate, halftone size, misregistration, ink weight, grain and line wobble

How the look works: toon materials with inverted-hull ink outlines (with a "boil" wobble), then a post-processing shader adds halftone shading, RGB misregistration, a glitch kick on every change, paper grain and the comic panel backgrounds. The character animates at 12fps while the camera moves smoothly.
