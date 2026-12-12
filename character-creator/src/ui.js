/* Interlinked Expectations: creator UI, presets and story card */
'use strict';
const CITIES = {
  lagos: ['Lagos, Nigeria', 'Africa/Lagos'], seoul: ['Seoul, South Korea', 'Asia/Seoul'], saopaulo: ['São Paulo, Brazil', 'America/Sao_Paulo'],
  tokyo: ['Tokyo, Japan', 'Asia/Tokyo'], mumbai: ['Mumbai, India', 'Asia/Kolkata'], chicago: ['Chicago, USA', 'America/Chicago'],
  london: ['London, UK', 'Europe/London'], mexicocity: ['Mexico City, Mexico', 'America/Mexico_City'], cairo: ['Cairo, Egypt', 'Africa/Cairo'],
  manila: ['Manila, Philippines', 'Asia/Manila'], berlin: ['Berlin, Germany', 'Europe/Berlin'], toronto: ['Toronto, Canada', 'America/Toronto'],
  nairobi: ['Nairobi, Kenya', 'Africa/Nairobi'], sydney: ['Sydney, Australia', 'Australia/Sydney'], reykjavik: ['Reykjavík, Iceland', 'Atlantic/Reykjavik'],
  neworleans: ['New Orleans, USA', 'America/Chicago'], istanbul: ['Istanbul, Türkiye', 'Europe/Istanbul'], lima: ['Lima, Peru', 'America/Lima'],
  bangkok: ['Bangkok, Thailand', 'Asia/Bangkok'], losangeles: ['Los Angeles, USA', 'America/Los_Angeles'], newyork: ['New York, USA', 'America/New_York'],
  atlanta: ['Atlanta, USA', 'America/New_York'], dublin: ['Dublin, Ireland', 'Europe/Dublin'], marrakech: ['Marrakech, Morocco', 'Africa/Casablanca'],
};
const NAMES = ['Nia Okafor', 'Min-jun Park', 'Lucas Ferreira', 'Aiko Tanaka', 'Priya Raman', 'Marcus Bell', 'Elena Ruiz', 'Omar Haddad', 'Joaquín Reyes', 'Amara Diallo', 'Kofi Mensah', 'Sofia Rossi', 'Liam Byrne', 'Mei Chen', 'Zara Ahmed', 'Tomás Silva', 'Hana Kim', 'Dev Patel', 'Isla Brown', 'Yusuf Kaya', 'Camila Torres', 'Ren Watanabe', 'Ayo Adebayo', 'Freya Nilsson', 'Malik Johnson', 'Lena Fischer', 'Mateo Cruz', 'Inês Duarte', 'Kai Nakamura', 'Thandiwe Dube', 'Rafael Santos', 'Leilani Kahale'];
const JOBS = ['Night-shift paramedic', 'Barista and part-time student', 'Bike courier', 'Line cook', 'Software engineer', 'Tattoo artist', 'Street musician', 'High-school teacher', 'Mechanic', 'Rideshare driver', 'Graduate researcher', 'ER nurse', 'Club DJ', 'Personal trainer', 'Museum archivist', 'Firefighter', 'Streamer', 'Bartender', 'Paralegal', 'Florist', 'Security guard', 'Pro gamer'];
const AWAKENINGS = ['Survived a lightning strike on a rooftop and woke up hearing the storm talk back', 'Inherited a sealed box from a grandparent and opened it on the wrong night', 'Woke up mid-commute fluent in a language no one has spoken in a thousand years', 'Answered a phone call that came from a number that does not exist', 'Saw the city\'s hidden ley lines glowing after a citywide blackout', 'Made a deal at a 3 AM bus stop with someone who knew their full name', 'Healed a stranger with one touch during a shift and could not explain it', 'Played a song that made every streetlight on the block bloom with flowers', 'Bought an old blade at a pawn shop and it said their name out loud', 'Started dreaming of a dragon, and one morning the dream did not end', 'Was caught in a meteor shower at a music festival and walked out glowing', 'Got lost in a subway tunnel that is not on any map and came back changed'];
const TRAITS = ['brave', 'sarcastic', 'loyal', 'curious', 'reckless', 'calm', 'funny', 'guarded', 'kind', 'ambitious', 'stubborn', 'charming', 'anxious', 'honest', 'chaotic', 'protective', 'proud', 'gentle', 'sharp', 'impulsive'];

const DEF = {
  seed: 7, race: 'tiefling', cls: 'warlock', name: 'Nia Okafor', pronouns: 'she/her', age: 24, city: 'lagos', job: 'Night-shift paramedic', awakening: 5, traits: ['brave', 'sarcastic', 'protective'],
  goal: 'Find whoever else woke up the same night she did, before something else finds them first.', flaw: 'Will not ask for help, even when it is the smart move.',
  faceW: .97, cheek: .97, jaw: .74, chinW: .26, chinL: 4, forehead: 0, headScale: 1, headY: 14, tilt: -2,
  skin: '#c4473b', ears: 'pointed', earSize: 1, earY: 0,
  eyeShape: 'cat', eyeSize: 1.02, eyeSpace: 1, eyeTilt: 3, eyeY: 0, eyeOpen: .95, eyeColor: '#e3b23c', eyeColor2: '#3f7fb5', hetero: false, irisSize: 1, pupil: 'slit', pupilSize: 1, gaze: 0, lashes: 1.2, liner: .4, eyeGlow: false, solidEyes: false,
  browStyle: 'arched', browThick: 4.5, browArch: 3, browExp: .3, browY: 0, browColor: '#14100f', browSlit: true,
  nose: 'straight', noseSize: .95, noseY: 0,
  mouth: 'smirk', mouthW: 1, mouthY: 0, lips: 1.15, lipColor: '#3b1b2a', lipAmt: .5, tusks: 0, fangs: false,
  hair: 'locs', hairColor: '#14100f', hairColor2: '#b46bff', ombre: true, hairVol: 1, hairLen: 1, hairline: 0,
  beard: 'none', beardColor: '#14100f', beardLen: .5, stubble: 0,
  freckles: 0, glowFreckles: false, blush: 0, shadowAmt: .35, shadowColor: '#b46bff', paint: 'eldritch', paintColor: '#ffffff', raceMark: 'auto', scar: 'none', beautyMark: false,
  pierceNose: 'none', pierceLip: 'none', pierceBrow: false, earring: 'stack',
  build: 1, neckW: 1,
  top: 'hoodie', outer: 'longcoat', open: true, cTop: '#2c2b36', cOuter: '#16151c', cTrim: '#4a2f6b', metal: '#d8b45a', cHat: '#2c2b36', cMask: '#16151c', topPattern: 'none', pins: true, cowl: false,
  pauldron: 'none', armorMat: 'plate', gorget: false, harness: false, bandolier: false, stole: false, sash: false, cape: 'none', necklace: 'pendant',
  backGear: 'none', floatItem: 'orb', horns: 'ram', hornColor: '#2c2b35', hornSize: 1, wings: 'none', wingColor: '#2c2b36', aura: 'shadow', auraAmt: .6, magic: '#b46bff', halo: false,
  headwear: 'none', glasses: 'none', mask: 'none',
  bg: 'city', bgA: '#2a1d4a', bgB: '#ff5ec8', misreg: .35, halftone: 1, inkW: 2.6, grain: .2, rim: .6, rimColor: '#7cf3ff', captions: true, animate: true,
};
const FANTASY_RESET = { horns: 'none', tusks: 0, fangs: false, halo: false, pupil: 'round', solidEyes: false, glowFreckles: false, eyeGlow: false, raceMark: 'auto', browSlit: false, wings: 'none' };
const RACE_PRESET = {
  human: { ears: 'human', nose: 'straight', build: 1, neckW: 1, headScale: 1, eyeSize: 1, eyeShape: 'almond' },
  elf: { ears: 'long', nose: 'pointed', eyeShape: 'almond', eyeTilt: 6, build: .92, neckW: .9, headScale: .99, eyeSize: 1.02 },
  dwarf: { ears: 'human', nose: 'roman', noseSize: 1.15, build: 1.2, neckW: 1.3, headScale: 1.02, beard: 'braided', beardLen: .8, eyeShape: 'hooded', browThick: 7 },
  halfling: { ears: 'pointed', earSize: .85, nose: 'button', eyeSize: 1.08, eyeShape: 'round', build: .9, headScale: 1.04, freckles: .5, hair: 'curlytop' },
  gnome: { ears: 'pointed', earSize: .9, nose: 'button', noseSize: 1.2, eyeSize: 1.18, eyeShape: 'doe', build: .86, headScale: 1.07, freckles: .3 },
  orc: { ears: 'pointed', earSize: 1.05, nose: 'broad', tusks: 1, build: 1.24, neckW: 1.4, browThick: 7, eyeShape: 'fierce', headScale: 1 },
  tiefling: { ears: 'pointed', horns: 'ram', pupil: 'slit', solidEyes: false, eyeColor: '#e3b23c', eyeShape: 'cat', build: 1, browSlit: false },
  dragonborn: { ears: 'fins', horns: 'ridge', pupil: 'slit', eyeColor: '#e3b23c', nose: 'snout', build: 1.14, neckW: 1.3, eyeShape: 'fierce', hornColor: '#e8e0cf' },
  goliath: { ears: 'human', nose: 'broad', build: 1.32, neckW: 1.45, headScale: .96, eyeShape: 'hooded', browThick: 6 },
  aasimar: { ears: 'human', halo: true, glowFreckles: true, freckles: .45, eyeColor: '#e3b23c', eyeShape: 'almond' },
};
const CLASS_PRESET = {
  fighter: { top: 'tee', outer: 'bomber', open: false, pauldron: 'one', armorMat: 'plate', backGear: 'sword', floatItem: 'none', aura: 'sparks', auraAmt: .35, magic: '#ffd25e', necklace: 'tags', cTop: '#ece6da', cOuter: '#3e6b3f', cTrim: '#e0703a', cape: 'none', harness: false, bandolier: false, stole: false, sash: false, gorget: false, headwear: 'none', glasses: 'none', paint: 'none' },
  wizard: { top: 'turtleneck', outer: 'longcoat', open: true, pauldron: 'none', backGear: 'none', floatItem: 'tome', aura: 'runes', auraAmt: .5, magic: '#7cf3ff', necklace: 'none', cTop: '#26406f', cOuter: '#2c2b36', cTrim: '#e9b949', glasses: 'round', cape: 'none', harness: false, bandolier: false, stole: false, sash: false, gorget: false, headwear: 'none', paint: 'none' },
  rogue: { top: 'hoodie', outer: 'leather', open: true, pauldron: 'none', backGear: 'daggers', floatItem: 'none', aura: 'shadow', auraAmt: .45, magic: '#2be0b0', necklace: 'chain', cTop: '#4d4b57', cOuter: '#16151c', cTrim: '#21535e', cape: 'none', harness: false, bandolier: true, stole: false, sash: false, gorget: false, headwear: 'none', glasses: 'none', paint: 'none' },
  cleric: { top: 'turtleneck', outer: 'robe', open: true, pauldron: 'none', backGear: 'none', floatItem: 'symbol', aura: 'glow', auraAmt: .5, magic: '#ffd25e', necklace: 'symbol', cTop: '#ece6da', cOuter: '#ece6da', cTrim: '#26406f', stole: true, cape: 'none', harness: false, bandolier: false, sash: false, gorget: false, headwear: 'none', glasses: 'none', paint: 'none' },
  ranger: { top: 'henley', outer: 'flannel', open: true, pauldron: 'none', backGear: 'bow', floatItem: 'none', aura: 'leaves', auraAmt: .4, magic: '#7dff8a', necklace: 'none', cTop: '#c9b28e', cOuter: '#7a2430', cTrim: '#16151c', cape: 'scarf', harness: false, bandolier: false, stole: false, sash: false, gorget: false, headwear: 'none', glasses: 'none', paint: 'none' },
  bard: { top: 'tee', outer: 'denim', open: true, pins: true, pauldron: 'none', backGear: 'lute', floatItem: 'none', aura: 'notes', auraAmt: .55, magic: '#ff5ec8', necklace: 'chain', cTop: '#16151c', cOuter: '#5a77b8', cTrim: '#e9b949', cape: 'none', earring: 'stack', harness: false, bandolier: false, stole: false, sash: false, gorget: false, headwear: 'none', glasses: 'none', paint: 'none' },
  paladin: { top: 'turtleneck', outer: 'longcoat', open: false, pauldron: 'both', armorMat: 'plate', gorget: true, backGear: 'greatsword', floatItem: 'none', aura: 'glow', auraAmt: .55, magic: '#ffd25e', necklace: 'none', cTop: '#ece6da', cOuter: '#26406f', cTrim: '#7a2430', cape: 'cape', harness: false, bandolier: false, stole: false, sash: false, headwear: 'none', glasses: 'none', paint: 'none' },
  warlock: { top: 'hoodie', outer: 'longcoat', open: true, pauldron: 'none', backGear: 'none', floatItem: 'orb', aura: 'shadow', auraAmt: .6, magic: '#b46bff', necklace: 'pendant', cTop: '#2c2b36', cOuter: '#16151c', cTrim: '#4a2f6b', paint: 'eldritch', cape: 'none', harness: false, bandolier: false, stole: false, sash: false, gorget: false, headwear: 'none', glasses: 'none' },
  druid: { top: 'sweater', outer: 'none', pauldron: 'none', backGear: 'staff', floatItem: 'none', aura: 'leaves', auraAmt: .55, magic: '#7dff8a', necklace: 'beads', cTop: '#6f7d3d', cOuter: '#6b4630', cTrim: '#a57a4f', cape: 'mantle', harness: false, bandolier: false, stole: false, sash: false, gorget: false, headwear: 'none', glasses: 'none', paint: 'none' },
  monk: { top: 'tank', outer: 'none', pauldron: 'none', backGear: 'none', floatItem: 'none', aura: 'electric', auraAmt: .45, magic: '#7cf3ff', necklace: 'beads', cTop: '#e0703a', cOuter: '#16151c', cTrim: '#c23b32', sash: true, headwear: 'headband', cHat: '#c23b32', cape: 'none', harness: false, bandolier: false, stole: false, gorget: false, glasses: 'none', paint: 'none' },
  sorcerer: { top: 'tee', outer: 'track', open: false, pauldron: 'none', backGear: 'none', floatItem: 'flame', aura: 'flames', auraAmt: .55, magic: '#ff6a3d', necklace: 'crystal', cTop: '#16151c', cOuter: '#c23b32', cTrim: '#16151c', cape: 'none', harness: false, bandolier: false, stole: false, sash: false, gorget: false, headwear: 'none', glasses: 'none', paint: 'none' },
};
const EXPR = {
  Neutral: { mouth: 'neutral', browExp: 0, eyeOpen: 1, browY: 0 }, Confident: { mouth: 'smirk', browExp: .3, eyeOpen: .92, browY: 0 },
  Happy: { mouth: 'smile', browExp: -.4, eyeOpen: .85, browY: -1 }, Laughing: { mouth: 'grin', browExp: -.6, eyeOpen: .7, browY: -2 },
  Fierce: { mouth: 'fierce', browExp: 1.3, eyeOpen: .88, browY: 2 }, Shocked: { mouth: 'open', browExp: -1.2, eyeOpen: 1.2, browY: -6 },
  Sad: { mouth: 'frown', browExp: -1.4, eyeOpen: .9, browY: -2 }, Battle_cry: { mouth: 'shout', browExp: 1.5, eyeOpen: 1, browY: 2 }, Soft: { mouth: 'soft', browExp: -.3, eyeOpen: .9, browY: 0 },
};
const BGS = { 'Neon night': ['#2a1d4a', '#ff5ec8'], 'Dawn': ['#f0a26a', '#fff1c1'], 'Rain city': ['#1e3346', '#7cf3ff'], 'Ember': ['#3d1414', '#ff6a3d'], 'Forest': ['#1f3a2a', '#c8f06a'], 'Ink & paper': ['#efe6d2', '#1b1226'], 'Royal': ['#20264f', '#ffd25e'], 'Bubblegum': ['#ffb3c7', '#5d7bff'] };
const opt = (arr) => arr.map(v => Array.isArray(v) ? v : [v, cap(v.replace(/_/g, ' '))]);

const TABS = [
  { id: 'origin', label: 'Origin', groups: [
    { h: 'Race', c: [{ t: 'chips', k: 'race', o: Object.keys(RACES).map(k => [k, RACES[k].n]), fn: 'race' }] },
    { h: 'Class', note: 'Classes set a starting outfit, gear and magic. You can change all of it after.', c: [{ t: 'chips', k: 'cls', o: opt(CLASSES), fn: 'cls' }] },
    { h: 'Expression', c: [{ t: 'expr' }] },
    { h: 'Quick start', c: [{ t: 'buttons', b: [['Random hero', 'random'], ['Random face only', 'randomFace'], ['Random outfit only', 'randomFit']] }] },
  ] },
  { id: 'face', label: 'Face', groups: [
    { h: 'Head shape', c: [['faceW', 'Face width', .85, 1.15, .01], ['cheek', 'Cheekbones', .88, 1.06, .01], ['jaw', 'Jaw width', .55, 1, .01], ['chinW', 'Chin width', .12, .5, .01], ['chinL', 'Chin length', -12, 18, 1], ['forehead', 'Forehead height', -8, 14, 1], ['headScale', 'Head size', .9, 1.1, .01], ['tilt', 'Head tilt', -8, 8, .5]] },
    { h: 'Nose', c: [{ t: 'chips', k: 'nose', o: opt(['button', 'straight', 'roman', 'wide', 'upturned', 'pointed', 'broad', 'snout']) }, ['noseSize', 'Size', .8, 1.3, .01], ['noseY', 'Height', -6, 8, 1]] },
    { h: 'Mouth', c: [{ t: 'chips', k: 'mouth', o: opt(Object.keys(MOUTHS)) }, ['mouthW', 'Width', .75, 1.3, .01], ['mouthY', 'Height', -6, 8, 1], ['lips', 'Lip fullness', .5, 1.8, .01], ['lipAmt', 'Lip colour strength', 0, 1, .01], { t: 'swatch', k: 'lipColor', l: 'Lip colour', o: ['#b2453e', '#c2526a', '#8e2a3c', '#5a2340', '#d97a6c', '#e5867f', '#3b1b2a', '#7b4fc0', '#2a2a33'] }, ['tusks', 'Tusks', 0, 2, .1], { t: 'toggle', k: 'fangs', l: 'Fangs (when the mouth is open)' }] },
    { h: 'Ears', c: [{ t: 'chips', k: 'ears', o: opt(['human', 'round', 'pointed', 'long', 'fins']) }, ['earSize', 'Size', .7, 1.4, .01], ['earY', 'Height', -10, 10, 1]] },
  ] },
  { id: 'eyes', label: 'Eyes', groups: [
    { h: 'Eye shape', c: [{ t: 'chips', k: 'eyeShape', o: opt(Object.keys(EYES)) }, ['eyeSize', 'Size', .8, 1.3, .01], ['eyeSpace', 'Spacing', .88, 1.14, .01], ['eyeTilt', 'Tilt', -8, 12, .5], ['eyeY', 'Height', -8, 8, 1], ['eyeOpen', 'Openness', .5, 1.3, .01], ['gaze', 'Look left / right', -1, 1, .05]] },
    { h: 'Iris and pupils', c: [{ t: 'swatch', k: 'eyeColor', l: 'Iris colour', o: EYEC }, { t: 'toggle', k: 'hetero', l: 'Two different eye colours' }, { t: 'swatch', k: 'eyeColor2', l: 'Second eye colour', o: EYEC, if: 'hetero' }, ['irisSize', 'Iris size', .8, 1.25, .01], { t: 'chips', k: 'pupil', o: opt(['round', 'slit', 'ring', 'none']) }, ['pupilSize', 'Pupil size', .6, 1.5, .01], { t: 'toggle', k: 'solidEyes', l: 'Solid colour eyes' }, { t: 'toggle', k: 'eyeGlow', l: 'Glowing eyes (uses the magic colour)' }] },
    { h: 'Lashes and liner', c: [['lashes', 'Lashes', 0, 2, .05], ['liner', 'Winged liner', 0, 1, .05], ['shadowAmt', 'Eyeshadow', 0, 1, .05], { t: 'swatch', k: 'shadowColor', l: 'Eyeshadow colour', o: ['#b46bff', '#ff5ec8', '#e0703a', '#7cf3ff', '#3b1b2a', '#c99a3a', '#2f6c50', '#c23b32'] }] },
    { h: 'Brows', c: [{ t: 'chips', k: 'browStyle', o: opt(['arched', 'straight', 'angled']) }, ['browThick', 'Thickness', 2, 9, .1], ['browArch', 'Arch', 0, 8, .1], ['browExp', 'Mood (worried to angry)', -1.5, 1.5, .05], ['browY', 'Height', -8, 8, 1], { t: 'swatch', k: 'browColor', l: 'Brow colour', o: HAIRC }, { t: 'toggle', k: 'browSlit', l: 'Brow slit' }] },
  ] },
  { id: 'hair', label: 'Hair', groups: [
    { h: 'Hairstyle', c: [{ t: 'chips', k: 'hair', o: opt(['bald', 'buzz', 'crop', 'sidepart', 'slick', 'curlytop', 'afro', 'cornrows', 'locs', 'braids', 'ponytail', 'buns', 'topknot', 'bob', 'pixie', 'curtain', 'wolf', 'longstraight', 'longwavy', 'mohawk', 'undercut']).map(([v, l]) => [v, { curlytop: 'Curly top', sidepart: 'Side part', longstraight: 'Long straight', longwavy: 'Long wavy', topknot: 'Top knot', buns: 'Space buns', locs: 'Locs', wolf: 'Wolf cut', curtain: 'Curtain bangs', slick: 'Slicked back' }[v] || l]) }, ['hairVol', 'Volume', .7, 1.3, .01], ['hairLen', 'Length', .5, 1.5, .01], ['hairline', 'Hairline height', -10, 14, 1]] },
    { h: 'Hair colour', c: [{ t: 'swatch', k: 'hairColor', l: 'Main colour', o: HAIRC }, { t: 'toggle', k: 'ombre', l: 'Two-tone ends' }, { t: 'swatch', k: 'hairColor2', l: 'Ends colour', o: HAIRC, if: 'ombre' }, { t: 'buttons', b: [['Match brows and beard to hair', 'matchHair']] }] },
    { h: 'Facial hair', c: [{ t: 'chips', k: 'beard', o: opt(['none', 'stubble', 'mustache', 'goatee', 'chinstrap', 'full', 'braided', 'viking']) }, ['beardLen', 'Beard length', 0, 1.5, .01], ['stubble', 'Shadow stubble', 0, 1, .05], { t: 'swatch', k: 'beardColor', l: 'Beard colour', o: HAIRC }] },
  ] },
  { id: 'skin', label: 'Skin & marks', groups: [
    { h: 'Skin tone', c: [{ t: 'skin' }] },
    { h: 'Body', c: [['build', 'Build', .8, 1.35, .01], ['neckW', 'Neck', .85, 1.5, .01]] },
    { h: 'Freckles, blush and race marks', c: [['freckles', 'Freckles', 0, 1, .05], { t: 'toggle', k: 'glowFreckles', l: 'Glowing freckles' }, ['blush', 'Blush', 0, 1, .05], { t: 'chips', k: 'raceMark', o: [['auto', 'Race default'], ['none', 'None'], ['scales', 'Scales'], ['stone', 'Stone lines'], ['tattoo', 'Tattoo'], ['glowlines', 'Glow lines']] }, { t: 'toggle', k: 'beautyMark', l: 'Beauty mark' }] },
    { h: 'Face paint', c: [{ t: 'chips', k: 'paint', o: opt(['none', 'stripes', 'band', 'tears', 'chin', 'rune', 'eldritch']) }, { t: 'swatch', k: 'paintColor', l: 'Paint colour', o: ['#ffffff', '#1b1226', '#c23b32', '#e9b949', '#7cf3ff', '#3f9a4c', '#b46bff'] }] },
    { h: 'Scars', c: [{ t: 'chips', k: 'scar', o: opt(['none', 'eye', 'brow', 'cheek', 'nose', 'lip']) }] },
    { h: 'Piercings', c: [{ t: 'chips', k: 'earring', o: [['none', 'No earrings'], ['studs', 'Studs'], ['hoops', 'Hoops'], ['stack', 'Stacked'], ['drop', 'Crystal drop'], ['cuff', 'Ear cuff']] }, { t: 'chips', k: 'pierceNose', o: [['none', 'No nose piercing'], ['stud', 'Nose stud'], ['ring', 'Nose ring'], ['septum', 'Septum']] }, { t: 'chips', k: 'pierceLip', o: [['none', 'No lip piercing'], ['ring', 'Lip ring'], ['stud', 'Labret']] }, { t: 'toggle', k: 'pierceBrow', l: 'Brow ring' }] },
  ] },
  { id: 'outfit', label: 'Outfit', groups: [
    { h: 'Top', c: [{ t: 'chips', k: 'top', o: opt(['none', 'tee', 'vneck', 'tank', 'henley', 'shirt', 'turtleneck', 'hoodie', 'sweater', 'bodysuit']).map(([v, l]) => [v, v === 'vneck' ? 'V-neck' : l]) }, { t: 'swatch', k: 'cTop', l: 'Top colour', o: CLOTH }] },
    { h: 'Jacket', c: [{ t: 'chips', k: 'outer', o: opt(['none', 'bomber', 'leather', 'denim', 'varsity', 'puffer', 'flannel', 'track', 'blazer', 'longcoat', 'robe']).map(([v, l]) => [v, v === 'longcoat' ? 'Long coat' : v === 'robe' ? 'Mage robe' : l]) }, { t: 'toggle', k: 'open', l: 'Wear it open' }, { t: 'toggle', k: 'pins', l: 'Pins and patches (denim)' }, { t: 'toggle', k: 'cowl', l: 'Cowl (mage robe)' }, { t: 'swatch', k: 'cOuter', l: 'Jacket colour', o: CLOTH }, { t: 'swatch', k: 'cTrim', l: 'Trim and accent colour', o: CLOTH }] },
    { h: 'Armor and straps', c: [{ t: 'chips', k: 'pauldron', o: [['none', 'No shoulder armor'], ['one', 'One pauldron'], ['both', 'Both pauldrons']] }, { t: 'chips', k: 'armorMat', o: [['plate', 'Plate'], ['leather', 'Leather']] }, { t: 'toggle', k: 'gorget', l: 'Gorget (neck plate)' }, { t: 'toggle', k: 'harness', l: 'Chest harness' }, { t: 'toggle', k: 'bandolier', l: 'Potion bandolier' }, { t: 'toggle', k: 'stole', l: 'Holy stole' }, { t: 'toggle', k: 'sash', l: 'Monk sash' }, { t: 'swatch', k: 'metal', l: 'Metal', o: METAL }] },
    { h: 'Cape, scarf and necklace', c: [{ t: 'chips', k: 'cape', o: opt(['none', 'cape', 'scarf', 'mantle']).map(([v, l]) => [v, v === 'mantle' ? 'Fur mantle' : l]) }, { t: 'chips', k: 'necklace', o: opt(['none', 'chain', 'pendant', 'crystal', 'symbol', 'tags', 'choker', 'beads']).map(([v, l]) => [v, { symbol: 'Holy symbol', tags: 'Dog tags' }[v] || l]) }] },
  ] },
  { id: 'gear', label: 'Gear', groups: [
    { h: 'On the back', c: [{ t: 'chips', k: 'backGear', o: opt(['none', 'sword', 'greatsword', 'axe', 'spear', 'staff', 'bow', 'daggers', 'shield', 'lute', 'guitar']) }] },
    { h: 'Floating item', c: [{ t: 'chips', k: 'floatItem', o: opt(['none', 'tome', 'orb', 'cards', 'symbol', 'crystal', 'flame', 'phone']).map(([v, l]) => [v, { symbol: 'Holy symbol', phone: 'Rune phone', cards: 'Tarot cards' }[v] || l]) }] },
    { h: 'Headwear', c: [{ t: 'chips', k: 'headwear', o: opt(['none', 'beanie', 'cap', 'headband', 'bandana', 'hood', 'headphones', 'circlet', 'crown', 'witchhat']).map(([v, l]) => [v, { cap: 'Backwards cap', hood: 'Hood up', witchhat: 'Witch hat' }[v] || l]) }, { t: 'swatch', k: 'cHat', l: 'Headwear colour', o: CLOTH }] },
    { h: 'Eyewear and masks', c: [{ t: 'chips', k: 'glasses', o: opt(['none', 'round', 'rect', 'shades', 'visor', 'monocle']).map(([v, l]) => [v, v === 'rect' ? 'Rectangle' : l]) }, { t: 'chips', k: 'mask', o: [['none', 'No mask'], ['bandana', 'Face bandana'], ['domino', 'Domino mask'], ['respirator', 'Respirator']] }, { t: 'swatch', k: 'cMask', l: 'Mask colour', o: CLOTH }] },
  ] },
  { id: 'magic', label: 'Magic', groups: [
    { h: 'Aura', c: [{ t: 'chips', k: 'aura', o: opt(['none', 'glow', 'sparks', 'flames', 'frost', 'shadow', 'leaves', 'electric', 'runes', 'notes']) }, ['auraAmt', 'Strength', 0, 1, .05], { t: 'swatch', k: 'magic', l: 'Magic colour', o: MAGIC }, { t: 'toggle', k: 'halo', l: 'Halo' }, { t: 'toggle', k: 'eyeGlow', l: 'Glowing eyes' }] },
    { h: 'Horns', c: [{ t: 'chips', k: 'horns', o: opt(['none', 'nubs', 'ram', 'swept', 'demon', 'ridge', 'antlers', 'unicorn']).map(([v, l]) => [v, v === 'ridge' ? 'Dragon ridge' : l]) }, ['hornSize', 'Size', .6, 1.4, .01], { t: 'swatch', k: 'hornColor', l: 'Horn colour', o: ['#2c2b35', '#e8e0cf', '#6b4630', '#8e4a8f', '#c4473b', '#d8b45a', '#9aa58b', '#14100f'] }] },
    { h: 'Wings', c: [{ t: 'chips', k: 'wings', o: opt(['none', 'feather', 'bat', 'energy']).map(([v, l]) => [v, { feather: 'Feathered', bat: 'Leathery', energy: 'Energy' }[v] || l]) }, { t: 'swatch', k: 'wingColor', l: 'Wing colour', o: ['#f6f2ea', '#2c2b36', '#7a2430', '#4a2f6b', '#d8b45a', '#8b8a90', '#21535e'] }] },
  ] },
  { id: 'story', label: 'Story', groups: [
    { h: 'Who they are', c: [{ t: 'text', k: 'name', l: 'Name' }, { t: 'chips', k: 'pronouns', o: [['she/her', 'she/her'], ['he/him', 'he/him'], ['they/them', 'they/them']] }, ['age', 'Age', 16, 70, 1], { t: 'select', k: 'city', l: 'Home city', o: Object.keys(CITIES).map(k => [k, CITIES[k][0]]) }, { t: 'select', k: 'job', l: 'Day job', o: JOBS.map(j => [j, j]) }] },
    { h: 'Awakening', c: [{ t: 'select', k: 'awakening', l: 'How their powers showed up', o: AWAKENINGS.map((a, i) => [i, a]), num: true }] },
    { h: 'Personality', c: [{ t: 'multi', k: 'traits', o: TRAITS, max: 4 }, { t: 'area', k: 'goal', l: 'What they want' }, { t: 'area', k: 'flaw', l: 'What holds them back' }] },
    { h: 'Storyteller prompt', note: 'Paste this into the AI storyteller to start the story with this hero.', c: [{ t: 'prompt' }] },
  ] },
  { id: 'style', label: 'Print style', groups: [
    { h: 'Scene', c: [{ t: 'chips', k: 'bg', o: opt(['studio', 'city', 'burst', 'portal', 'paper']).map(([v, l]) => [v, { city: 'City at night', burst: 'Action burst' }[v] || l]) }, { t: 'bgpal' }, { t: 'toggle', k: 'captions', l: 'Comic captions (city, local time, name)' }] },
    { h: 'Comic print', c: [['inkW', 'Ink weight', 1.6, 4, .05], ['halftone', 'Halftone dots', 0, 1.6, .05], ['misreg', 'Off-register colour', 0, 1.5, .05], ['grain', 'Paper grain', 0, .6, .02], ['rim', 'Rim light', 0, 1, .05], { t: 'swatch', k: 'rimColor', l: 'Rim light colour', o: ['#7cf3ff', '#ff5ec8', '#ffd25e', '#7dff8a', '#ffffff', '#ff6a3d', '#b46bff'] }, { t: 'toggle', k: 'animate', l: 'Idle animation (blink, breathe, sparkle)' }] },
    { h: 'Hero code', note: 'Copy a code to share this hero, or paste one to load it.', c: [{ t: 'code' }] },
  ] },
];

/* ---------- state ---------- */
let S = JSON.parse(JSON.stringify(DEF));
let hist = [], future = [];
let tab = 'origin';
const $ = s => document.querySelector(s);
function snap() { hist.push(JSON.stringify(S)); if (hist.length > 80) hist.shift(); future = []; updUndo(); }
function updUndo() { const u = $('#undo'), r = $('#redo'); if (u) u.disabled = !hist.length; if (r) r.disabled = !future.length; }
function undo() { if (!hist.length) return; future.push(JSON.stringify(S)); S = JSON.parse(hist.pop()); afterLoad(); }
function redo() { if (!future.length) return; hist.push(JSON.stringify(S)); S = JSON.parse(future.pop()); afterLoad(); }
function afterLoad() { S = Object.assign({}, DEF, S); buildPanel(); draw(); updUndo(); }
let raf = 0;
function draw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawNow); }
function cityTime() { try { const c = CITIES[S.city]; return new Date().toLocaleTimeString('en-US', { timeZone: c[1], hour: 'numeric', minute: '2-digit' }) + ' local time'; } catch (e) { return ''; } }
function drawNow() {
  const R = Object.assign({}, S, { cityLabel: (CITIES[S.city] || ['?'])[0], hoodUp: S.headwear === 'hood' });
  try { $('#art').innerHTML = render(R, { time: cityTime() }); $('#err').hidden = true; }
  catch (e) { console.error(e); $('#err').hidden = false; $('#err').textContent = 'Drawing error: ' + e.message; }
  $('#art').classList.toggle('anim', !!S.animate);
  const p = $('#promptOut'); if (p) p.value = storyPrompt();
  $('#heroTitle').textContent = `${S.name || 'Unnamed'}, ${RACES[S.race].n} ${cap(S.cls)}`;
  save('ie-current', S);
}
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
function load(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }

/* ---------- presets ---------- */
function applyRace(r, keepLook) {
  Object.assign(S, FANTASY_RESET, RACE_PRESET[r] || {}); S.race = r;
  const [fw, ck, jw, cw, cl] = RACES[r].face; Object.assign(S, { faceW: fw, cheek: ck, jaw: jw, chinW: cw, chinL: cl });
  const pal = SKIN[r] && r !== 'human' && !['dwarf', 'halfling', 'gnome'].includes(r) ? SKIN[r] : SKIN.human;
  if (!keepLook) S.skin = pal[Math.floor(Math.random() * Math.min(pal.length, r === 'human' ? 10 : pal.length))];
  if (r === 'dwarf' && S.beard === 'none') S.beard = 'braided';
  if (r !== 'dwarf' && S.beard === 'braided') S.beard = 'none';
  if (r === 'goliath' && !['bald', 'buzz', 'cornrows', 'topknot', 'braids'].includes(S.hair)) S.hair = Math.random() < .5 ? 'bald' : 'topknot';
}
function applyClass(c) { S.cls = c; Object.assign(S, CLASS_PRESET[c] || {}); if (c === 'druid' && S.horns === 'none' && Math.random() < .5) S.horns = 'antlers'; }
const pick = a => a[Math.floor(Math.random() * a.length)];
const rr = (a, b) => a + Math.random() * (b - a);
function randomFace() {
  Object.assign(S, { faceW: rr(.9, 1.08), cheek: rr(.92, 1.03), jaw: rr(.62, .95), chinW: rr(.18, .42), chinL: Math.round(rr(-8, 12)), forehead: Math.round(rr(-4, 8)), tilt: rr(-4, 4),
    eyeShape: pick(Object.keys(EYES)), eyeSize: rr(.92, 1.12), eyeSpace: rr(.94, 1.06), eyeTilt: rr(-2, 7), eyeColor: pick(EYEC.slice(0, 10)), lashes: rr(.4, 1.6), browStyle: pick(['arched', 'straight', 'angled']), browThick: rr(3, 7.5), browArch: rr(1, 5),
    nose: pick(['button', 'straight', 'roman', 'wide', 'upturned', 'pointed']), noseSize: rr(.88, 1.15), mouthW: rr(.85, 1.15), lips: rr(.7, 1.5), freckles: Math.random() < .3 ? rr(.2, .8) : 0, seed: Math.floor(Math.random() * 9999) });
  const rp = RACE_PRESET[S.race] || {}; for (const k of ['ears', 'pupil', 'solidEyes', 'tusks']) if (k in rp) S[k] = rp[k];
  if (S.race === 'dragonborn') S.nose = 'snout'; if (S.race === 'orc' || S.race === 'goliath') S.nose = 'broad'; if (S.race === 'gnome' || S.race === 'halfling') S.nose = 'button';
}
function randomHair() {
  S.hair = pick(['buzz', 'crop', 'sidepart', 'slick', 'curlytop', 'afro', 'cornrows', 'locs', 'braids', 'ponytail', 'buns', 'topknot', 'bob', 'pixie', 'curtain', 'wolf', 'longstraight', 'longwavy', 'mohawk', 'undercut']);
  const natural = HAIRC.slice(0, 11), fun = HAIRC.slice(11);
  S.hairColor = Math.random() < .75 ? pick(natural) : pick(fun); S.ombre = Math.random() < .35; S.hairColor2 = pick(fun.concat(natural));
  S.hairVol = rr(.9, 1.12); S.hairLen = rr(.75, 1.3); S.browColor = lum(S.hairColor) > .6 ? shadeC(S.hairColor, .4) : S.hairColor; S.beardColor = S.hairColor;
  if (S.race !== 'dwarf') S.beard = S.pronouns === 'he/him' && Math.random() < .45 ? pick(['stubble', 'goatee', 'full', 'mustache', 'chinstrap']) : 'none';
}
function randomFit() {
  const c = CLASS_PRESET[S.cls]; Object.assign(S, c);
  S.cTop = pick(CLOTH); S.cOuter = pick(CLOTH); S.cTrim = pick(CLOTH.filter(x => x !== S.cOuter)); S.metal = pick(METAL);
  if (Math.random() < .5) S.outer = pick(['bomber', 'leather', 'denim', 'varsity', 'puffer', 'flannel', 'track', 'blazer', 'longcoat']);
  if (Math.random() < .4) S.top = pick(['tee', 'vneck', 'henley', 'hoodie', 'turtleneck', 'sweater', 'shirt']);
  S.open = Math.random() < .6; S.earring = pick(['none', 'studs', 'hoops', 'stack', 'drop', 'cuff']);
  if (Math.random() < .25) S.headwear = pick(['beanie', 'cap', 'headphones', 'bandana', 'hood']);
  const k = pick(Object.keys(BGS)); [S.bgA, S.bgB] = BGS[k]; S.bg = pick(['studio', 'city', 'city', 'burst', 'portal']);
}
function randomHero() {
  S.seed = Math.floor(Math.random() * 99999);
  S.pronouns = pick(['she/her', 'he/him', 'they/them']);
  applyRace(pick(Object.keys(RACES))); applyClass(pick(CLASSES));
  randomFace(); randomHair(); randomFit();
  S.name = pick(NAMES); S.city = pick(Object.keys(CITIES)); S.job = pick(JOBS); S.awakening = Math.floor(Math.random() * AWAKENINGS.length);
  S.traits = [...TRAITS].sort(() => Math.random() - .5).slice(0, 3); S.age = Math.round(rr(18, 45));
  Object.assign(S, EXPR[pick(['Confident', 'Happy', 'Fierce', 'Neutral', 'Soft'])]);
  S.paint = S.cls === 'warlock' && Math.random() < .5 ? 'eldritch' : (Math.random() < .12 ? pick(['stripes', 'tears', 'band']) : 'none');
  S.scar = Math.random() < .2 ? pick(['eye', 'brow', 'cheek', 'nose', 'lip']) : 'none';
}

/* ---------- story ---------- */
function looks() {
  const hairN = { bald: 'a shaved head', buzz: 'a buzz cut', crop: 'a textured crop', sidepart: 'a sharp side part', slick: 'slicked-back hair', curlytop: 'a curly top fade', afro: 'a full afro', cornrows: 'cornrows', locs: 'locs', braids: 'twin braids', ponytail: 'a high ponytail', buns: 'space buns', topknot: 'a top knot', bob: 'a blunt bob', pixie: 'a pixie cut', curtain: 'curtain bangs', wolf: 'a shaggy wolf cut', longstraight: 'long straight hair', longwavy: 'long wavy hair', mohawk: 'a mohawk', undercut: 'an undercut' }[S.hair];
  const parts = [];
  const hc = colorName(S.hairColor);
  parts.push(S.hair === 'bald' ? hairN : `${hairN} in ${hc}${S.ombre ? ` fading to ${colorName(S.hairColor2)}` : ''}`);
  parts.push(S.eyeGlow ? `glowing ${colorName(S.magic)} eyes` : `${S.hetero ? `mismatched ${colorName(S.eyeColor)} and ${colorName(S.eyeColor2)}` : colorName(S.eyeColor)} eyes${S.pupil === 'slit' ? ' with slit pupils' : ''}`);
  if (S.horns !== 'none') parts.push(`${S.horns === 'ridge' ? 'a crest of dragon ridges' : S.horns === 'antlers' ? 'antlers' : `${S.horns} horns`}`);
  if (S.tusks > .3) parts.push('tusks');
  if (S.ears === 'long' || S.ears === 'pointed') parts.push(`${S.ears} ears`);
  if (S.beard !== 'none') parts.push(`a ${S.beard === 'braided' ? 'braided beard' : S.beard === 'viking' ? 'double-braided beard' : S.beard}`);
  if (S.scar !== 'none') parts.push(`a scar on the ${S.scar}`);
  if (S.freckles > .2) parts.push(S.glowFreckles ? 'freckles that glow faintly' : 'freckles');
  if (S.paint !== 'none') parts.push(S.paint === 'eldritch' ? 'eldritch marks under the eyes' : `${S.paint} face paint`);
  const fit = [];
  if (S.outer !== 'none') fit.push(`a ${colorName(S.cOuter)} ${S.outer === 'longcoat' ? 'long coat' : S.outer === 'robe' ? 'mage robe' : S.outer + ' jacket'}`);
  if (S.top !== 'none') fit.push(`${S.outer !== 'none' ? 'over ' : ''}a ${colorName(S.cTop)} ${S.top === 'vneck' ? 'V-neck' : S.top}`);
  const gear = [];
  if (S.pauldron !== 'none') gear.push(S.pauldron === 'one' ? 'a single pauldron' : 'shoulder armor');
  if (S.backGear !== 'none') gear.push(`a ${S.backGear} on their back`);
  if (S.floatItem !== 'none') gear.push(`a floating ${S.floatItem === 'phone' ? 'rune-lit phone' : S.floatItem}`);
  if (S.headwear !== 'none') gear.push(S.headwear === 'hood' ? 'the hood up' : `a ${S.headwear}`);
  if (S.glasses !== 'none') gear.push(`${S.glasses} glasses`);
  if (S.wings !== 'none') gear.push(`${S.wings} wings`);
  if (S.aura !== 'none') gear.push(`a ${colorName(S.magic)} ${S.aura} aura`);
  return `${parts.join(', ')}. Wears ${fit.join(' ')}${gear.length ? ', with ' + gear.join(', ') : ''}.`;
}
function colorName(hex) {
  const named = { '#14100f': 'jet black', '#2b1b14': 'dark brown', '#4a2c1c': 'brown', '#6e3b1e': 'chestnut', '#a24a22': 'auburn', '#c77a3c': 'copper', '#e0b46a': 'honey blonde', '#f1dca3': 'platinum blonde', '#d9d5cf': 'silver', '#8e8a88': 'grey', '#f6f2ea': 'white', '#e2558a': 'pink', '#8b4fd0': 'violet', '#3f6fe0': 'electric blue', '#2aa6a0': 'teal', '#3f9a4c': 'green', '#c3262f': 'red', '#1e2a4a': 'midnight blue', '#e3b23c': 'gold', '#3a2418': 'dark brown', '#6b3f22': 'brown', '#8c6a2c': 'hazel', '#4f7a3a': 'green', '#3f7fb5': 'blue', '#7d8c99': 'grey', '#c98a1e': 'amber', '#7b4fc0': 'violet', '#c0302c': 'red', '#cfe8f2': 'ice-white', '#141414': 'black', '#2fbfa0': 'jade', '#e055a0': 'rose', '#b46bff': 'violet', '#7cf3ff': 'cyan', '#ff5ec8': 'magenta', '#ffd25e': 'golden', '#7dff8a': 'green', '#ff6a3d': 'ember orange', '#5d7bff': 'blue', '#ffffff': 'white', '#2be0b0': 'jade', '#ff3355': 'crimson' };
  if (named[hex]) return named[hex];
  const [r, g, b] = hex2rgb(hex), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510;
  if (mx - mn < 24) return l < .2 ? 'black' : l < .45 ? 'charcoal' : l < .75 ? 'grey' : 'off-white';
  let h = 0; const d = mx - mn; if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h = (h * 60 + 360) % 360;
  const base = h < 15 ? 'red' : h < 40 ? 'orange' : h < 65 ? 'yellow' : h < 160 ? 'green' : h < 200 ? 'teal' : h < 255 ? 'blue' : h < 290 ? 'purple' : h < 335 ? 'magenta' : 'red';
  return (l < .25 ? 'deep ' : l > .7 ? 'pale ' : '') + base;
}
function storyPrompt() {
  const c = CITIES[S.city] || ['somewhere', ''];
  const pr = S.pronouns.split('/');
  return `You are the storyteller for Interlinked Expectations, a single-player roleplaying story set in the present day. A select few people around the world have awakened as fantasy races and classes, and most of the world does not know yet.

Player character: ${S.name || 'Unnamed'} (${S.pronouns}), ${S.age}, a ${RACES[S.race].n.toLowerCase()} ${S.cls} from ${c[0]} who works as a ${S.job.toLowerCase()}.
Look: ${looks()}
Awakening: ${AWAKENINGS[S.awakening] || ''}.
Personality: ${S.traits.join(', ') || 'unknown'}.
Wants: ${S.goal}
Holding ${pr[1] === 'him' ? 'him' : pr[1] === 'her' ? 'her' : 'them'} back: ${S.flaw}

Run every other character as an NPC with their own goals and secrets. Keep magic hidden from the public unless the story breaks it open. Describe scenes in vivid, grounded detail, give the player real choices, and never decide what the player character says or does. Open the first scene tonight in ${c[0].split(',')[0]}.`;
}

/* ---------- panel ---------- */
function buildTabs() {
  $('#tabs').innerHTML = TABS.map(t => `<button role="tab" aria-selected="${t.id === tab}" data-tab="${t.id}">${t.label}</button>`).join('');
}
function buildPanel() {
  buildTabs();
  const T = TABS.find(t => t.id === tab), el = $('#controls');
  el.innerHTML = T.groups.map(g => `<section class="grp"><h3>${g.h}</h3>${g.note ? `<p class="note">${g.note}</p>` : ''}${g.c.map(ctl).join('')}</section>`).join('');
  el.scrollTop = 0;
}
function ctl(c) {
  if (Array.isArray(c)) { const [k, l, mn, mx, st] = c; return `<label class="sl"><span>${l}<b data-v="${k}">${fmt(S[k])}</b></span><input type="range" min="${mn}" max="${mx}" step="${st}" value="${S[k]}" data-k="${k}"></label>`; }
  if (c.if && !S[c.if]) return '';
  switch (c.t) {
    case 'chips': return `<div class="chips" role="radiogroup">${c.o.map(([v, l]) => `<button role="radio" aria-checked="${String(S[c.k]) === String(v)}" data-k="${c.k}" data-v="${v}"${c.fn ? ` data-fn="${c.fn}"` : ''}>${l}</button>`).join('')}</div>`;
    case 'toggle': return `<label class="tg"><input type="checkbox" data-k="${c.k}" ${S[c.k] ? 'checked' : ''}><span>${c.l}</span></label>`;
    case 'swatch': return `<div class="sw"><span class="lbl">${c.l}</span><div class="sws">${c.o.map(v => `<button class="dot${S[c.k] === v ? ' on' : ''}" style="--c:${v}" title="${colorName(v)}" aria-label="${colorName(v)}" data-k="${c.k}" data-v="${v}"></button>`).join('')}<label class="dot pick" title="Custom colour"><input type="color" data-k="${c.k}" value="${/^#[0-9a-f]{6}$/i.test(S[c.k]) ? S[c.k] : '#888888'}"></label></div></div>`;
    case 'skin': { const pal = SKIN.human.concat(S.race !== 'human' && SKIN[S.race] ? SKIN[S.race] : []), extra = ['orc', 'tiefling', 'dragonborn', 'goliath', 'elf'].filter(r => r !== S.race).flatMap(r => SKIN[r]); return ctl({ t: 'swatch', k: 'skin', l: `Everyday and ${RACES[S.race].n.toLowerCase()} tones`, o: pal }) + ctl({ t: 'swatch', k: 'skin', l: 'More fantasy tones', o: extra }); }
    case 'buttons': return `<div class="btns">${c.b.map(([l, a]) => `<button class="act" data-act="${a}">${l}</button>`).join('')}</div>`;
    case 'expr': return `<div class="chips">${Object.keys(EXPR).map(k => `<button data-expr="${k}">${k.replace('_', ' ')}</button>`).join('')}</div>`;
    case 'text': return `<label class="tx"><span>${c.l}</span><input type="text" maxlength="28" data-k="${c.k}" value="${esc(S[c.k])}"></label>`;
    case 'area': return `<label class="tx"><span>${c.l}</span><textarea rows="2" maxlength="220" data-k="${c.k}">${esc(S[c.k])}</textarea></label>`;
    case 'select': return `<label class="tx"><span>${c.l}</span><select data-k="${c.k}"${c.num ? ' data-num="1"' : ''}>${c.o.map(([v, l]) => `<option value="${esc(v)}"${String(S[c.k]) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
    case 'multi': return `<p class="note">Pick up to ${c.max}.</p><div class="chips">${c.o.map(v => `<button role="checkbox" aria-checked="${S[c.k].includes(v)}" data-multi="${c.k}" data-v="${v}" data-max="${c.max}">${cap(v)}</button>`).join('')}</div>`;
    case 'prompt': return `<textarea id="promptOut" class="out" rows="12" readonly>${esc(storyPrompt())}</textarea><div class="btns"><button class="act primary" data-act="copyPrompt">Copy storyteller prompt</button><span class="ok" id="copied" hidden>Copied</span></div>`;
    case 'bgpal': return `<div class="btns pal">${Object.entries(BGS).map(([n, [a, b]]) => `<button class="act" data-bg="${n}"><i style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></i>${n}</button>`).join('')}</div>`;
    case 'code': return `<textarea id="codeBox" class="out" rows="3" placeholder="Hero code"></textarea><div class="btns"><button class="act" data-act="makeCode">Copy this hero's code</button><button class="act" data-act="loadCode">Load code</button><span class="ok" id="codeMsg" hidden></span></div>`;
  }
  return '';
}
const fmt = v => typeof v === 'number' ? (Math.abs(v) >= 10 || Number.isInteger(v) ? Math.round(v) : v.toFixed(2)) : v;
function copyText(t, okEl) {
  const done = () => { if (okEl) { okEl.hidden = false; setTimeout(() => okEl.hidden = true, 1600); } };
  const fallback = () => { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { } ta.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
}
function heroCode() { const d = {}; for (const k in S) if (JSON.stringify(S[k]) !== JSON.stringify(DEF[k])) d[k] = S[k]; return 'IE1.' + btoa(unescape(encodeURIComponent(JSON.stringify(d)))); }
function readCode(c) { c = c.trim(); if (!c.startsWith('IE1.')) throw new Error('bad'); const d = JSON.parse(decodeURIComponent(escape(atob(c.slice(4))))); return Object.assign(JSON.parse(JSON.stringify(DEF)), d); }

const SFX = ['SHING!', 'FWOOSH', 'KRAK!', 'BAMF', 'ZZAP!', 'SNIKT', 'WHUMP', 'VWORP', 'POW!', 'SHWING'];
function sfx() { const e = $('#sfx'); e.textContent = pick(SFX); e.style.setProperty('--r', (Math.random() * 16 - 8) + 'deg'); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }

function onClick(e) {
  const b = e.target.closest('button,[data-tab]'); if (!b) return;
  if (b.dataset.tab) { tab = b.dataset.tab; buildPanel(); return; }
  if (b.dataset.k && b.dataset.v !== undefined) {
    snap(); const k = b.dataset.k; let v = b.dataset.v;
    if (typeof DEF[k] === 'number') v = +v;
    if (b.dataset.fn === 'race') { applyRace(v); sfx(); }
    else if (b.dataset.fn === 'cls') { applyClass(v); sfx(); }
    else S[k] = v;
    if (k === 'headwear' && v === 'hood' && S.hair !== 'bald') { }
    buildPanel(); draw(); return;
  }
  if (b.dataset.multi) { snap(); const k = b.dataset.multi, v = b.dataset.v, arr = S[k]; const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else { arr.push(v); if (arr.length > +b.dataset.max) arr.shift(); } buildPanel(); draw(); return; }
  if (b.dataset.expr) { snap(); Object.assign(S, EXPR[b.dataset.expr]); draw(); buildPanel(); return; }
  if (b.dataset.bg) { snap(); [S.bgA, S.bgB] = BGS[b.dataset.bg]; draw(); return; }
  const a = b.dataset.act; if (!a) return;
  if (a === 'random') { snap(); randomHero(); sfx(); buildPanel(); draw(); }
  if (a === 'randomFace') { snap(); randomFace(); randomHair(); buildPanel(); draw(); }
  if (a === 'randomFit') { snap(); randomFit(); buildPanel(); draw(); }
  if (a === 'matchHair') { snap(); S.browColor = S.beardColor = S.hairColor; draw(); buildPanel(); }
  if (a === 'undo') undo(); if (a === 'redo') redo();
  if (a === 'copyPrompt') copyText(storyPrompt(), $('#copied'));
  if (a === 'makeCode') { const c = heroCode(); $('#codeBox').value = c; copyText(c, Object.assign($('#codeMsg'), { textContent: 'Copied' })); }
  if (a === 'loadCode') { try { const n = readCode($('#codeBox').value); snap(); S = n; afterLoad(); sfx(); } catch (err) { const m = $('#codeMsg'); m.textContent = 'That code did not work'; m.hidden = false; setTimeout(() => m.hidden = true, 2000); } }
  if (a === 'save') saveSlot();
  if (a === 'loadSlot') { const list = load('ie-heroes') || []; const h = list[+b.dataset.i]; if (h) { snap(); S = Object.assign(JSON.parse(JSON.stringify(DEF)), h); afterLoad(); sfx(); } }
  if (a === 'delSlot') { const list = load('ie-heroes') || []; list.splice(+b.dataset.i, 1); save('ie-heroes', list); slots(); }
}
function saveSlot() {
  const list = load('ie-heroes') || []; list.unshift(JSON.parse(JSON.stringify(S))); if (list.length > 8) list.pop();
  if (!save('ie-heroes', list)) { $('#slotMsg').textContent = 'Saving is not available here. Use Print style, then Hero code, to keep this hero.'; $('#slotMsg').hidden = false; return; }
  slots(); sfx();
}
function slots() {
  const list = load('ie-heroes') || [], el = $('#slots');
  el.innerHTML = list.length ? list.map((h, i) => { const H = Object.assign({}, DEF, h, { captions: false, misreg: 0, grain: 0, animate: false, cityLabel: '' }); let svg = ''; try { svg = render(H, { noCaptions: true }); } catch (e) { } return `<div class="slot"><button class="thumb" data-act="loadSlot" data-i="${i}" title="Load ${esc(h.name)}"><svg viewBox="150 140 300 330">${svg.replace(/id="/g, `id="s${i}_`).replace(/url\(#/g, `url(#s${i}_`)}</svg><span>${esc(h.name || 'Unnamed')}</span></button><button class="x" data-act="delSlot" data-i="${i}" aria-label="Delete ${esc(h.name)}">×</button></div>`; }).join('') : '<p class="note">Saved heroes show up here.</p>';
}
function onInput(e) {
  const t = e.target, k = t.dataset.k; if (!k) return;
  if (t.type === 'range') { S[k] = +t.value; const b = document.querySelector(`[data-v="${k}"]`); if (b) b.textContent = fmt(S[k]); draw(); }
  else if (t.type === 'checkbox') { snap(); S[k] = t.checked; draw(); if (TABS.find(x => x.id === tab).groups.some(g => g.c.some(c => c.if === k))) buildPanel(); }
  else if (t.type === 'color') { S[k] = t.value; draw(); }
  else if (t.tagName === 'SELECT') { snap(); S[k] = t.dataset.num ? +t.value : t.value; draw(); }
  else { S[k] = t.value; draw(); }
}
function onStart(e) { const t = e.target; if (!t.dataset || !t.dataset.k) return; if (e.type === 'pointerdown' && (t.type === 'range' || t.type === 'color')) snap(); if (e.type === 'focusin' && (t.type === 'text' || t.tagName === 'TEXTAREA')) snap(); if (e.type === 'keydown' && t.type === 'range' && !e.repeat) snap(); }

function init() {
  const cur = load('ie-current'); if (cur) S = Object.assign(JSON.parse(JSON.stringify(DEF)), cur);
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', e => { if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') return; });
  document.addEventListener('pointerdown', onStart, true); document.addEventListener('focusin', onStart, true); document.addEventListener('keydown', onStart, true);
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); e.shiftKey ? redo() : undo(); } });
  buildPanel(); draw(); slots(); updUndo();
  setInterval(draw, 60000);
}
init();
