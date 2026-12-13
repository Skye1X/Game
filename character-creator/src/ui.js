/* Interlinked Expectations: demigod creator UI */
'use strict';
const CITIES = {
  newyork: ['New York, USA', 'America/New_York'], losangeles: ['Los Angeles, USA', 'America/Los_Angeles'], athens: ['Athens, Greece', 'Europe/Athens'], lagos: ['Lagos, Nigeria', 'Africa/Lagos'],
  seoul: ['Seoul, South Korea', 'Asia/Seoul'], saopaulo: ['São Paulo, Brazil', 'America/Sao_Paulo'], tokyo: ['Tokyo, Japan', 'Asia/Tokyo'], mumbai: ['Mumbai, India', 'Asia/Kolkata'],
  chicago: ['Chicago, USA', 'America/Chicago'], london: ['London, UK', 'Europe/London'], mexicocity: ['Mexico City, Mexico', 'America/Mexico_City'], cairo: ['Cairo, Egypt', 'Africa/Cairo'],
  manila: ['Manila, Philippines', 'Asia/Manila'], toronto: ['Toronto, Canada', 'America/Toronto'], sydney: ['Sydney, Australia', 'Australia/Sydney'], neworleans: ['New Orleans, USA', 'America/Chicago'],
  istanbul: ['Istanbul, Türkiye', 'Europe/Istanbul'], rome: ['Rome, Italy', 'Europe/Rome'], miami: ['Miami, USA', 'America/New_York'], seattle: ['Seattle, USA', 'America/Los_Angeles'],
};
const NAMES = ['Amara Diallo', 'Leo Marchetti', 'Nia Okafor', 'Min-jun Park', 'Sofia Reyes', 'Theo Kostas', 'Priya Raman', 'Malik Johnson', 'Aiko Tanaka', 'Elena Vasquez', 'Kai Nakamura', 'Zara Ahmed', 'Dimitri Alexiou', 'Isla Brown', 'Mateo Cruz', 'Hana Kim', 'Ayo Adebayo', 'Callie Moreau', 'Rafael Santos', 'Leilani Kahale', 'Jonah Price', 'Thandiwe Dube', 'Iris Papadakis', 'Dev Patel'];
const CLAIMED = ['Got claimed in the middle of a school field trip when every fountain in the museum turned toward them', 'Found out after a monster wearing a substitute teacher\'s face tried to end them in a stairwell', 'Their mortal parent finally told them the truth on their 13th birthday, then handed over a sealed gift', 'Woke up in a hospital after a car crash with a glowing mark that would not wash off', 'Was tracked down by a protector disguised as their best friend for three years', 'Survived a storm at sea that should have drowned everyone on the boat', 'Stumbled through a door in a subway tunnel and came out somewhere very old', 'Started hearing voices in the wind that knew things nobody could know', 'Got recruited after beating a monster with a baseball bat and pure panic', 'Was sent a dream every night for a year until they finally followed it'];
const FLAWS = ['Hubris: certain they can handle anything alone', 'Loyalty to a fault: will doom the world to save one friend', 'Grudges: never forgets a betrayal', 'Recklessness: jumps before anyone can make a plan', 'Ambition: needs to be the hero of every story', 'Self-doubt: freezes when it matters most', 'Curiosity: cannot leave a mystery alone, even a deadly one', 'Pride: would rather lose than ask for help', 'Temper: their power flares when they get angry'];
const TRAITS = ['brave', 'sarcastic', 'loyal', 'curious', 'reckless', 'calm', 'funny', 'guarded', 'kind', 'ambitious', 'stubborn', 'charming', 'anxious', 'honest', 'chaotic', 'protective', 'proud', 'gentle', 'clever', 'impulsive'];
const MOODS = { Neutral: { mouth: 'neutral', browExp: 0, eyeOpen: 1, browY: 0 }, Confident: { mouth: 'smirk', browExp: .3, eyeOpen: .92, browY: 0 }, Happy: { mouth: 'smile', browExp: -.4, eyeOpen: .85, browY: -1 }, Laughing: { mouth: 'grin', browExp: -.6, eyeOpen: .7, browY: -2 }, Fierce: { mouth: 'fierce', browExp: 1.3, eyeOpen: .88, browY: 2 }, Shocked: { mouth: 'open', browExp: -1.2, eyeOpen: 1.2, browY: -6 }, Sad: { mouth: 'frown', browExp: -1.4, eyeOpen: .9, browY: -2 }, Battle_cry: { mouth: 'shout', browExp: 1.5, eyeOpen: 1, browY: 2 }, Soft: { mouth: 'soft', browExp: -.3, eyeOpen: .9, browY: 0 } };
const SCENES = { Sunset: ['sunset', '#e0703a', '#ffd27a'], Ruins: ['ruins', '#c9a77a', '#f3e2bf'], Seaside: ['sea', '#7cc4e8', '#2a7fa8'], Campfire: ['forest', '#2b3a2a', '#ffb347'], 'City dusk': ['city', '#4a3a6b', '#ff9a6a'], 'Starry night': ['night', '#2a2d5a', '#9fb4ff'], Studio: ['studio', '#c9b8d9', '#ffffff'] };
const SKINS = ['#fde4d0', '#f6d0ae', '#ebb78f', '#dca27a', '#c78a63', '#ad714d', '#8e5839', '#71432a', '#58331f', '#3e2417', '#f3d9c4', '#e6bfa4'];
// women's and men's starting builds: they only move sliders, so every value stays customizable afterwards
const FRAMES = {
  fem: { frame: 'fem', pronouns: 'she/her', bust: .45, shoulders: .96, chest: 1, waist: .9, hips: 1.1, muscle: .4, neckW: .92, jaw: .72, chinW: .24, chinL: 2, faceW: .95, cheek: .99, browThick: 3.6, browStyle: 'arched', browArch: 3, lashes: 1.1, lips: 1.3, lipAmt: .35, blush: .25, adam: false, baseTop: false },
  masc: { frame: 'masc', pronouns: 'he/him', bust: 0, shoulders: 1.1, chest: 1.06, waist: 1, hips: .96, muscle: .6, neckW: 1.18, armThick: 1.08, jaw: .84, chinW: .32, chinL: 8, faceW: .95, cheek: .96, browThick: 4.8, browStyle: 'straight', browArch: 1.5, lashes: .15, liner: 0, lips: .85, lipAmt: .08, blush: 0, adam: true, baseTop: false },
};
const BODY_PRESETS = {
  Lean: { shoulders: .95, chest: .95, bust: 0, waist: .9, hips: .95, muscle: .3, armThick: .9, thigh: .9, calf: .92 },
  Athletic: { shoulders: 1.06, chest: 1.05, waist: .94, hips: 1, muscle: .65, armThick: 1.06, thigh: 1.05, calf: 1.02 },
  Strong: { shoulders: 1.2, chest: 1.18, waist: 1.08, hips: 1.08, muscle: .95, armThick: 1.28, thigh: 1.22, calf: 1.15, neckW: 1.25 },
  Curvy: { shoulders: .93, chest: 1, bust: .8, waist: .86, hips: 1.24, thigh: 1.16, calf: 1.04, muscle: .25, armThick: .96 },
  Soft: { shoulders: 1.06, chest: 1.18, bust: .35, waist: 1.3, hips: 1.26, thigh: 1.26, calf: 1.12, armThick: 1.2, muscle: .15 },
  Petite: { height: 6.9, shoulders: .9, chest: .92, waist: .92, hips: .96, headScale: 1.04, legLen: .96 },
  Tall: { height: 8.3, legLen: 1.04, armLen: 1.03 },
};
const HOUSE_LOOK = {
  zeus: { headwear: 'none', armTattoo: 'lightning', shoes: null }, hera: { headwear: 'diadem', armTattoo: 'none' }, poseidon: { headwear: 'none', armTattoo: 'none' },
  demeter: { headwear: 'flowers', armTattoo: 'none' }, ares: { headwear: 'none', scar: 'cheek', armTattoo: 'meander' }, athena: { headwear: 'none', armTattoo: 'none' },
  apollo: { headwear: 'laurel', armTattoo: 'none' }, artemis: { headwear: 'moon', armTattoo: 'none' }, hephaestus: { headwear: 'goggles', armTattoo: 'none' },
  aphrodite: { headwear: 'none', liner: .6, shadowAmt: .45, lipAmt: .75, armTattoo: 'none' }, hermes: { headwear: 'none', shoes: 'winged', armTattoo: 'none' }, dionysus: { headwear: 'grapevine', armTattoo: 'none' },
};
const CLASS_KIT = {
  hoplite: { handR: 'spear', handL: 'shield', cuirass: 'bronze', pteruges: true, greaves: true, pauldrons: false, bracers: false, top: 'camptee', jacket: 'none', bottom: 'jeans', shoes: 'gladiator', belt: 'plain', satchel: false, quiver: false, cloak: 'short' },
  myrmidon: { handR: 'xiphos', handL: 'dagger', cuirass: 'leather', pteruges: false, greaves: false, pauldrons: true, bracers: true, top: 'tank', jacket: 'none', bottom: 'joggers', shoes: 'sneakers', belt: 'plain', satchel: false, quiver: false, cloak: 'none' },
  toxotes: { handR: 'none', handL: 'bow', cuirass: 'none', pteruges: false, greaves: false, pauldrons: false, bracers: true, top: 'longsleeve', jacket: 'none', bottom: 'cargo', shoes: 'boots', belt: 'pouch', satchel: false, quiver: true, cloak: 'short' },
  peltast: { handR: 'javelin', handL: 'none', cuirass: 'none', pteruges: false, greaves: false, pauldrons: false, bracers: false, top: 'hoodie', jacket: 'none', bottom: 'joggers', shoes: 'hightops', belt: 'pouch', satchel: false, quiver: false, cloak: 'none' },
  oracle: { handR: 'scroll', handL: 'none', cuirass: 'none', pteruges: false, greaves: false, pauldrons: false, bracers: false, top: 'chiton', jacket: 'none', bottom: 'chitonskirt', shoes: 'sandals', belt: 'none', satchel: false, quiver: false, cloak: 'long', necklace: 'sigil' },
  theurge: { handR: 'staff', handL: 'none', cuirass: 'none', pteruges: false, greaves: false, pauldrons: false, bracers: false, top: 'turtleneck', jacket: 'coat', bottom: 'jeans', shoes: 'boots', belt: 'none', satchel: false, quiver: false, cloak: 'none', necklace: 'sigil' },
  lyrist: { handR: 'none', handL: 'lyre', cuirass: 'none', pteruges: false, greaves: false, pauldrons: false, bracers: false, top: 'tee', jacket: 'denim', bottom: 'jeans', shoes: 'sneakers', belt: 'none', satchel: false, quiver: false, cloak: 'none' },
  asklepian: { handR: 'rod', handL: 'none', cuirass: 'none', pteruges: false, greaves: false, pauldrons: false, bracers: false, top: 'shirt', jacket: 'none', bottom: 'cargo', shoes: 'sneakers', belt: 'none', satchel: true, quiver: false, cloak: 'none' },
  daedalean: { handR: 'hammer', handL: 'wrench', cuirass: 'none', pteruges: false, greaves: false, pauldrons: false, bracers: true, top: 'tank', jacket: 'none', bottom: 'cargo', shoes: 'boots', belt: 'tools', satchel: false, quiver: false, cloak: 'none' },
  beastwarden: { handR: 'torch', handL: 'none', cuirass: 'leather', pteruges: false, greaves: false, pauldrons: false, bracers: true, top: 'henley', jacket: 'none', bottom: 'cargo', shoes: 'boots', belt: 'pouch', satchel: false, quiver: false, cloak: 'short', necklace: 'tooth' },
};

const DEF = {
  seed: 21, house: 'hephaestus', cls: 'daedalean', houseColor: '#a1532a', houseColor2: '#ff9a3d', campName: 'Camp Aegis',
  name: 'Amara Diallo', pronouns: 'she/her', age: 18, city: 'newyork', claimed: 3, traits: ['clever', 'stubborn', 'protective'], flaw: 1, goal: 'Build something that makes her father finally notice her.',
  race: 'human', raceMark: 'none', tusks: 0, fangs: false,
  height: 7.2, headScale: 1, shoulders: .98, chest: 1, bust: .4, waist: .92, hips: 1.08, torsoLen: 1, legLen: 1, armLen: 1, armThick: 1.02, thigh: 1.05, calf: 1, muscle: .5, neckW: .95, neckLen: 1, handSize: 1, footSize: 1, stance: .2, armAngle: 9, pose: .6, frame: 'fem', adam: false, baseTop: false, baseShorts: false, cBase: '#4a4550',
  faceW: .96, cheek: .98, jaw: .74, chinW: .26, chinL: 2, forehead: 0, headY: 0, tilt: -1,
  skin: '#71432a', ears: 'human', earSize: 1, earY: 0,
  eyeShape: 'almond', eyeSize: 1.06, eyeSpace: 1, eyeTilt: 3, eyeY: 0, eyeOpen: .95, eyeColor: '#6b3f22', eyeColor2: '#3f7fb5', hetero: false, irisSize: 1.02, pupil: 'round', pupilSize: 1, gaze: 0, lashes: 1.1, liner: 0, eyeGlow: false, solidEyes: false,
  browStyle: 'arched', browThick: 4.6, browArch: 3, browExp: .3, browY: 0, browColor: '#14100f', browSlit: false,
  nose: 'wide', noseSize: .95, noseY: 0, mouth: 'smirk', mouthW: 1, mouthY: 0, lips: 1.3, lipColor: '#7a3a3a', lipAmt: .35,
  hair: 'locs', hairColor: '#14100f', hairColor2: '#c77a3c', ombre: true, hairVol: 1, hairLen: 1, hairline: 0,
  beard: 'none', beardColor: '#14100f', beardLen: .5, stubble: 0,
  freckles: 0, glowFreckles: false, blush: .2, shadowAmt: 0, shadowColor: '#c77a3c', paint: 'none', paintColor: '#2b1b1e', scar: 'none', beautyMark: false, armTattoo: 'none',
  pierceNose: 'none', pierceLip: 'none', pierceBrow: false, earring: 'studs',
  top: 'tank', cTop: '#e0703a', jacket: 'none', cJacket: '#2c2b36', open: true, bottom: 'cargo', cBottom: '#5a5a4a', rips: false, shoes: 'boots', cShoes: '#4b3022', cTrim: '#6b4630', cCloak: '#7a2430',
  cuirass: 'none', pteruges: false, greaves: false, pauldrons: false, bracers: true, cloak: 'none', emblem: true, metal: '#c98a3e',
  handR: 'hammer', handL: 'wrench', quiver: false, belt: 'tools', satchel: false, necklace: 'none',
  headwear: 'goggles', cHat: '#2c2b36', glasses: 'none', mask: 'none', cMask: '#16151c',
  aura: 'embers', auraAmt: .5, magic: '#ff8a3d',
  scene: 'forest', bgA: '#2b3a2a', bgB: '#ffb347', camera: 'full', inkW: 1.7, rim: .5, rimColor: '#ffb347', animate: true,
};
const opt = arr => arr.map(v => Array.isArray(v) ? v : [v, cap(v.replace(/_/g, ' '))]);
const L = (o, labels) => opt(o).map(([v, l]) => [v, (labels && labels[v]) || l]);

const TABS = [
  { id: 'origin', label: 'Origin', groups: [
    { h: 'Godly parent', note: 'Each of the twelve Olympians has a house of demigods. Picking one sets your colours, powers and a signature look.', c: [{ t: 'house' }] },
    { h: 'Class', note: 'How your demigod fights. Sets starting gear, armor and outfit, all of which you can change.', c: [{ t: 'cls' }] },
    { h: 'Expression', c: [{ t: 'mood' }] },
    { h: 'Quick start', c: [{ t: 'buttons', b: [['Random demigod', 'random'], ['Random face', 'randomFace'], ['Random body', 'randomBody'], ['Random outfit', 'randomFit']] }] },
  ] },
  { id: 'body', label: 'Body', groups: [
    { h: 'Build', note: 'Starts the body and face from a women\'s or men\'s build. Every slider stays yours to change.', c: [{ t: 'framepre' }] },
    { h: 'Body type', c: [{ t: 'bodypre' }] },
    { h: 'Frame', c: [['height', 'Height', 6.6, 8.6, .01], ['headScale', 'Head size', .88, 1.14, .01], ['shoulders', 'Shoulder width', .82, 1.3, .01], ['chest', 'Chest', .82, 1.3, .01], ['bust', 'Bust', 0, 1.2, .01], ['waist', 'Waist', .78, 1.4, .01], ['hips', 'Hips', .82, 1.35, .01], ['torsoLen', 'Torso length', .9, 1.12, .01], ['legLen', 'Leg length', .9, 1.1, .01]] },
    { h: 'Limbs and tone', c: [['muscle', 'Muscle definition', 0, 1, .01], ['armThick', 'Arm thickness', .8, 1.4, .01], ['armLen', 'Arm length', .92, 1.08, .01], ['thigh', 'Thighs', .8, 1.4, .01], ['calf', 'Calves', .8, 1.3, .01], ['neckW', 'Neck width', .8, 1.4, .01], ['neckLen', 'Neck length', .7, 1.3, .01], ['handSize', 'Hand size', .85, 1.2, .01], ['footSize', 'Foot size', .85, 1.2, .01]] },
    { h: 'Pose', c: [['pose', 'Relaxed hip-shot stance', 0, 1, .01], ['stance', 'Stance width', -.4, 1.2, .01], ['armAngle', 'Arms out', 3, 22, .5], ['tilt', 'Head tilt', -8, 8, .5]] },
    { h: 'Skin tone', c: [{ t: 'swatch', k: 'skin', l: 'Skin', o: SKINS }] },
  ] },
  { id: 'face', label: 'Face', groups: [
    { h: 'Head shape', c: [['faceW', 'Face width', .85, 1.15, .01], ['cheek', 'Cheekbones', .88, 1.06, .01], ['jaw', 'Jaw width', .55, 1, .01], ['chinW', 'Chin width', .12, .5, .01], ['chinL', 'Chin length', -12, 18, 1], ['forehead', 'Forehead height', -8, 14, 1]] },
    { h: 'Nose', c: [{ t: 'chips', k: 'nose', o: opt(['button', 'straight', 'roman', 'wide', 'upturned', 'pointed', 'broad']) }, ['noseSize', 'Size', .8, 1.3, .01], ['noseY', 'Height', -6, 8, 1]] },
    { h: 'Mouth', c: [{ t: 'chips', k: 'mouth', o: opt(['neutral', 'smile', 'grin', 'smirk', 'frown', 'open', 'fierce', 'soft', 'shout']) }, ['mouthW', 'Width', .75, 1.3, .01], ['mouthY', 'Height', -6, 8, 1], ['lips', 'Lip fullness', .5, 1.8, .01], ['lipAmt', 'Lip colour strength', 0, 1, .01], { t: 'swatch', k: 'lipColor', l: 'Lip colour', o: ['#b2453e', '#c2526a', '#8e2a3c', '#7a3a3a', '#d97a6c', '#e5867f', '#3b1b2a', '#c58aff'] }] },
    { h: 'Ears', c: [{ t: 'chips', k: 'ears', o: opt(['human', 'round', 'pointed']) }, ['earSize', 'Size', .7, 1.3, .01]] },
  ] },
  { id: 'eyes', label: 'Eyes', groups: [
    { h: 'Eye shape', c: [{ t: 'chips', k: 'eyeShape', o: opt(Object.keys(EYES)) }, ['eyeSize', 'Size', .8, 1.3, .01], ['eyeSpace', 'Spacing', .88, 1.14, .01], ['eyeTilt', 'Tilt', -8, 12, .5], ['eyeY', 'Height', -8, 8, 1], ['eyeOpen', 'Openness', .5, 1.3, .01], ['gaze', 'Look left or right', -1, 1, .05]] },
    { h: 'Iris', c: [{ t: 'swatch', k: 'eyeColor', l: 'Iris colour', o: EYEC }, { t: 'toggle', k: 'hetero', l: 'Two different eye colours' }, { t: 'swatch', k: 'eyeColor2', l: 'Second eye colour', o: EYEC, if: 'hetero' }, ['irisSize', 'Iris size', .8, 1.25, .01], { t: 'chips', k: 'pupil', o: opt(['round', 'slit', 'ring', 'none']) }, { t: 'toggle', k: 'eyeGlow', l: 'Glowing eyes (power colour)' }] },
    { h: 'Lashes and makeup', c: [['lashes', 'Lashes', 0, 2, .05], ['liner', 'Winged liner', 0, 1, .05], ['shadowAmt', 'Eyeshadow', 0, 1, .05], { t: 'swatch', k: 'shadowColor', l: 'Eyeshadow colour', o: ['#c58aff', '#ff9ac8', '#e0703a', '#7cf3ff', '#3b1b2a', '#c99a3a', '#2f6c50', '#c23b32'] }, ['blush', 'Blush', 0, 1, .05]] },
    { h: 'Brows', c: [{ t: 'chips', k: 'browStyle', o: opt(['arched', 'straight', 'angled']) }, ['browThick', 'Thickness', 2, 9, .1], ['browArch', 'Arch', 0, 8, .1], ['browExp', 'Mood (worried to angry)', -1.5, 1.5, .05], ['browY', 'Height', -8, 8, 1], { t: 'swatch', k: 'browColor', l: 'Brow colour', o: HAIRC }, { t: 'toggle', k: 'browSlit', l: 'Brow slit' }] },
  ] },
  { id: 'hair', label: 'Hair', groups: [
    { h: 'Hairstyle', c: [{ t: 'chips', k: 'hair', o: L(['bald', 'buzz', 'crop', 'sidepart', 'slick', 'curlytop', 'afro', 'cornrows', 'locs', 'braids', 'ponytail', 'buns', 'topknot', 'bob', 'pixie', 'curtain', 'wolf', 'longstraight', 'longwavy', 'mohawk', 'undercut'], { curlytop: 'Curly top', sidepart: 'Side part', longstraight: 'Long straight', longwavy: 'Long wavy', topknot: 'Top knot', buns: 'Space buns', wolf: 'Wolf cut', curtain: 'Curtain bangs', slick: 'Slicked back' }) }, ['hairVol', 'Volume', .7, 1.3, .01], ['hairLen', 'Length', .5, 1.5, .01], ['hairline', 'Hairline height', -10, 14, 1]] },
    { h: 'Hair colour', c: [{ t: 'swatch', k: 'hairColor', l: 'Main colour', o: HAIRC }, { t: 'toggle', k: 'ombre', l: 'Two-tone ends' }, { t: 'swatch', k: 'hairColor2', l: 'Ends colour', o: HAIRC, if: 'ombre' }, { t: 'buttons', b: [['Match brows and beard to hair', 'matchHair']] }] },
    { h: 'Facial hair', c: [{ t: 'chips', k: 'beard', o: opt(['none', 'stubble', 'mustache', 'goatee', 'chinstrap', 'full']) }, ['beardLen', 'Beard length', 0, 1.5, .01], ['stubble', 'Shadow stubble', 0, 1, .05], { t: 'swatch', k: 'beardColor', l: 'Beard colour', o: HAIRC }] },
  ] },
  { id: 'marks', label: 'Marks', groups: [
    { h: 'Skin details', c: [['freckles', 'Freckles', 0, 1, .05], { t: 'toggle', k: 'glowFreckles', l: 'Freckles glow with power' }, { t: 'toggle', k: 'beautyMark', l: 'Beauty mark' }] },
    { h: 'Tattoos and scars', c: [{ t: 'chips', k: 'armTattoo', o: [['none', 'No arm marking'], ['sigil', 'House sigil'], ['meander', 'Greek key bands'], ['lightning', 'Lightning scar']] }, { t: 'chips', k: 'scar', o: L(['none', 'eye', 'brow', 'cheek', 'nose', 'lip'], { none: 'No face scar' }) }] },
    { h: 'Face paint', c: [{ t: 'chips', k: 'paint', o: opt(['none', 'stripes', 'band', 'tears', 'chin', 'rune']) }, { t: 'swatch', k: 'paintColor', l: 'Paint colour', o: ['#2b1b1e', '#ffffff', '#c23b32', '#e9b949', '#7cf3ff', '#3f9a4c', '#c58aff'] }] },
    { h: 'Piercings', c: [{ t: 'chips', k: 'earring', o: [['none', 'No earrings'], ['studs', 'Studs'], ['hoops', 'Hoops'], ['stack', 'Stacked'], ['drop', 'Crystal drop']] }, { t: 'chips', k: 'pierceNose', o: [['none', 'No nose piercing'], ['stud', 'Nose stud'], ['ring', 'Nose ring'], ['septum', 'Septum']] }, { t: 'chips', k: 'pierceLip', o: [['none', 'No lip piercing'], ['ring', 'Lip ring'], ['stud', 'Labret']] }, { t: 'toggle', k: 'pierceBrow', l: 'Brow ring' }] },
  ] },
  { id: 'outfit', label: 'Outfit', groups: [
    { h: 'Base layer', note: 'Off by default. Heroes under 18 always wear it.', c: [{ t: 'toggle', k: 'baseShorts', l: 'Athletic shorts' }, { t: 'toggle', k: 'baseTop', l: 'Sports top' }, { t: 'swatch', k: 'cBase', l: 'Base layer colour', o: ['#4a4550', '#1f1d24', '#f3eee4', '#2f4a6b', '#6b2f3a', '#3f5a3a', '#c2526a', '#e9b949'] }] },
    { h: 'Top', c: [{ t: 'chips', k: 'top', o: L(['none', 'camptee', 'tee', 'tank', 'crop', 'longsleeve', 'henley', 'shirt', 'turtleneck', 'hoodie', 'sweater', 'chiton'], { camptee: 'Camp tee', longsleeve: 'Long sleeve', chiton: 'Greek chiton', crop: 'Crop top' }) }, { t: 'swatch', k: 'cTop', l: 'Top colour', o: CLOTH }, { t: 'text', k: 'campName', l: 'Camp name on the camp tee' }] },
    { h: 'Jacket', c: [{ t: 'chips', k: 'jacket', o: L(['none', 'denim', 'leather', 'bomber', 'varsity', 'puffer', 'windbreaker', 'coat'], { coat: 'Long coat' }) }, { t: 'toggle', k: 'open', l: 'Wear it open' }, { t: 'swatch', k: 'cJacket', l: 'Jacket colour', o: CLOTH }] },
    { h: 'Bottoms', c: [{ t: 'chips', k: 'bottom', o: L(['none', 'jeans', 'cargo', 'joggers', 'leggings', 'shorts', 'bermuda', 'skirt', 'pleated', 'chitonskirt'], { chitonskirt: 'Long Greek skirt', pleated: 'Pleated skirt', bermuda: 'Long shorts' }) }, { t: 'toggle', k: 'rips', l: 'Ripped knees (jeans)' }, { t: 'swatch', k: 'cBottom', l: 'Bottoms colour', o: CLOTH.concat(['#3b5a86', '#22344f']) }] },
    { h: 'Footwear', c: [{ t: 'chips', k: 'shoes', o: L(['none', 'sneakers', 'hightops', 'boots', 'sandals', 'gladiator', 'winged'], { none: 'Barefoot', hightops: 'High-tops', gladiator: 'Gladiator sandals', winged: 'Winged sneakers' }) }, { t: 'swatch', k: 'cShoes', l: 'Shoe colour', o: CLOTH }] },
    { h: 'Accent colours', c: [{ t: 'swatch', k: 'cTrim', l: 'Trim and leather', o: CLOTH }] },
  ] },
  { id: 'armor', label: 'Armor', groups: [
    { h: 'Chest', c: [{ t: 'chips', k: 'cuirass', o: [['none', 'No breastplate'], ['bronze', 'Bronze muscle cuirass'], ['leather', 'Leather cuirass'], ['linothorax', 'Linen linothorax']] }, { t: 'toggle', k: 'emblem', l: 'House emblem on the breastplate' }, { t: 'toggle', k: 'pteruges', l: 'Pteruges (leather strip skirt)' }, { t: 'toggle', k: 'pauldrons', l: 'Shoulder guards' }] },
    { h: 'Arms and legs', c: [{ t: 'toggle', k: 'bracers', l: 'Bracers' }, { t: 'toggle', k: 'greaves', l: 'Greaves (shin guards)' }] },
    { h: 'Cloak', c: [{ t: 'chips', k: 'cloak', o: [['none', 'No cloak'], ['short', 'Short cloak'], ['long', 'Long cloak']] }, { t: 'swatch', k: 'cCloak', l: 'Cloak colour', o: CLOTH }] },
    { h: 'Metal', c: [{ t: 'swatch', k: 'metal', l: 'Metal', o: ['#c98a3e', '#d8b45a', '#c9ccd2', '#8a9099', '#2c2b35', '#b8743f', '#e8e0cf'] }] },
  ] },
  { id: 'gear', label: 'Weapons', groups: [
    { h: 'Right hand', c: [{ t: 'chips', k: 'handR', o: L(['none', 'xiphos', 'sword', 'spear', 'trident', 'javelin', 'dagger', 'staff', 'thyrsus', 'rod', 'caduceus', 'hammer', 'wrench', 'bolt', 'torch', 'scroll', 'mirror'], { xiphos: 'Short sword', rod: 'Healer\'s rod', bolt: 'Lightning bolt', thyrsus: 'Vine staff' }) }] },
    { h: 'Left hand', c: [{ t: 'chips', k: 'handL', o: L(['none', 'shield', 'bow', 'dagger', 'lyre', 'scroll', 'torch', 'wrench', 'mirror'], { shield: 'Round shield' }) }] },
    { h: 'Carried', c: [{ t: 'toggle', k: 'quiver', l: 'Quiver on the back' }, { t: 'chips', k: 'belt', o: [['none', 'No belt'], ['plain', 'Belt'], ['pouch', 'Belt and pouch'], ['tools', 'Tool belt']] }, { t: 'toggle', k: 'satchel', l: 'Satchel' }] },
  ] },
  { id: 'acc', label: 'Accessories', groups: [
    { h: 'Headwear', c: [{ t: 'chips', k: 'headwear', o: L(['none', 'laurel', 'olive', 'flowers', 'grapevine', 'diadem', 'moon', 'helmet', 'goggles', 'beanie', 'cap', 'headband', 'bandana', 'hood', 'headphones'], { laurel: 'Gold laurel', olive: 'Olive wreath', flowers: 'Flower crown', moon: 'Moon circlet', cap: 'Backwards cap', hood: 'Hood up', helmet: 'Crested helmet' }) }, { t: 'swatch', k: 'cHat', l: 'Hat colour', o: CLOTH }] },
    { h: 'Eyewear and mask', c: [{ t: 'chips', k: 'glasses', o: L(['none', 'round', 'rect', 'shades', 'visor'], { rect: 'Rectangle' }) }, { t: 'chips', k: 'mask', o: [['none', 'No mask'], ['bandana', 'Face bandana']] }] },
    { h: 'Necklace', c: [{ t: 'chips', k: 'necklace', o: L(['none', 'sigil', 'cord', 'shell', 'tooth', 'choker'], { sigil: 'House sigil', cord: 'Leather cord', tooth: 'Monster tooth' }) }] },
  ] },
  { id: 'power', label: 'Powers', groups: [
    { h: 'Aura', c: [{ t: 'chips', k: 'aura', o: L(['none', 'glow', 'electric', 'water', 'flames', 'embers', 'petals', 'sun', 'moon', 'wind', 'charm', 'vines'], { charm: 'Charm sparkles' }) }, ['auraAmt', 'Strength', 0, 1, .05], { t: 'swatch', k: 'magic', l: 'Power colour', o: ['#9fe6ff', '#5fe3ff', '#ffd25e', '#ff8a3d', '#ff5a3d', '#a6ff7a', '#c58aff', '#ff9ac8', '#dfe8ff', '#ffe08a'] }, { t: 'toggle', k: 'eyeGlow', l: 'Glowing eyes' }] },
    { h: 'House colours', c: [{ t: 'swatch', k: 'houseColor', l: 'Main house colour (shield, emblem)', o: Object.values(HOUSES).map(h => h.c) }] },
  ] },
  { id: 'story', label: 'Story', groups: [
    { h: 'Who they are', c: [{ t: 'text', k: 'name', l: 'Name' }, { t: 'chips', k: 'pronouns', o: [['she/her', 'she/her'], ['he/him', 'he/him'], ['they/them', 'they/them']] }, ['age', 'Age', 18, 30, 1], { t: 'select', k: 'city', l: 'Grew up in', o: Object.keys(CITIES).map(k => [k, CITIES[k][0]]) }] },
    { h: 'How they found out', c: [{ t: 'select', k: 'claimed', l: 'The day they learned what they are', o: CLAIMED.map((a, i) => [i, a]), num: true }] },
    { h: 'Personality', c: [{ t: 'multi', k: 'traits', o: TRAITS, max: 4 }, { t: 'select', k: 'flaw', l: 'Hamartia (fatal flaw)', o: FLAWS.map((a, i) => [i, a]), num: true }, { t: 'area', k: 'goal', l: 'What they want most' }] },
    { h: 'Storyteller prompt', note: 'Paste this into the AI storyteller to start the story with this demigod.', c: [{ t: 'prompt' }] },
  ] },
  { id: 'scene', label: 'Scene', groups: [
    { h: 'Camera', c: [{ t: 'chips', k: 'camera', o: [['full', 'Full body'], ['upper', 'Upper body'], ['face', 'Face close-up']] }] },
    { h: 'Background', c: [{ t: 'scenes' }] },
    { h: 'Art', c: [['inkW', 'Line weight', 1.4, 3.6, .05], ['rim', 'Rim light', 0, 1, .05], { t: 'swatch', k: 'rimColor', l: 'Rim light colour', o: ['#ffb347', '#7cf3ff', '#ff9ac8', '#ffe08a', '#ffffff', '#c58aff'] }, { t: 'toggle', k: 'animate', l: 'Idle animation (blink, breathe, sparkle)' }] },
    { h: 'Hero code', note: 'Copy a code to share this demigod, or paste one to load it.', c: [{ t: 'code' }] },
  ] },
];

/* ---------- state ---------- */
let S = JSON.parse(JSON.stringify(DEF)), hist = [], future = [], tab = 'origin';
const $ = s => document.querySelector(s);
function snap() { hist.push(JSON.stringify(S)); if (hist.length > 80) hist.shift(); future = []; updUndo(); }
function updUndo() { const u = $('#undo'), r = $('#redo'); if (u) u.disabled = !hist.length; if (r) r.disabled = !future.length; }
function undo() { if (!hist.length) return; future.push(JSON.stringify(S)); S = JSON.parse(hist.pop()); afterLoad(); }
function redo() { if (!future.length) return; hist.push(JSON.stringify(S)); S = JSON.parse(future.pop()); afterLoad(); }
function afterLoad() { S = Object.assign({}, DEF, S); S.age = Math.max(18, +S.age || 18); buildPanel(); draw(); updUndo(); }
let raf = 0;
function draw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawNow); }
function viewBox(B, cam) {
  if (cam === 'face') { const h = 560 * B.hs; return [-h * .3, -250 * B.hs, h * .6, h]; }
  if (cam === 'upper') { const top = -290, bot = B.yX + 60, h = bot - top; return [-h * .3, top, h * .6, h]; }
  const top = -300, bot = B.ySole + 190, h = bot - top; return [-h * .3, top, h * .6, h];
}
function drawNow() {
  if (!(S.age >= 18)) S.age = 18;
  const R = Object.assign({}, S, { outer: S.jacket, cOuter: S.jacket !== 'none' ? S.cJacket : S.cTop, hoodUp: S.headwear === 'hood' });
  try {
    const { svg, B } = renderFigure(R);
    const art = $('#art'); art.setAttribute('viewBox', viewBox(B, S.camera).map(v => v.toFixed(1)).join(' ')); art.innerHTML = svg;
    $('#scene').innerHTML = sceneSvg(R); $('#err').hidden = true;
  } catch (e) { console.error(e); $('#err').hidden = false; $('#err').textContent = 'Drawing error: ' + e.message; }
  $('#art').classList.toggle('anim', !!S.animate);
  const h = HOUSES[S.house], c = CLASSES[S.cls];
  $('#plate').innerHTML = `<b>${esc(S.name || 'Unnamed')}</b><span>Child of ${h.n} · ${c.n}</span><i>${symbolSvgTag(S.house, S.houseColor)}</i>`;
  const p = $('#promptOut'); if (p) p.value = storyPrompt();
  save('ie-demigod', S);
}
function symbolSvgTag(k, c) { return `<svg viewBox="-24 -24 48 48" width="34" height="34">${symbolSvg(k, c)}</svg>`; }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
function load(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }

/* ---------- presets ---------- */
function applyHouse(k) {
  const h = HOUSES[k]; S.house = k;
  Object.assign(S, { houseColor: h.c, houseColor2: h.c2, eyeColor: h.eye, aura: h.aura, magic: h.magic, liner: 0, shadowAmt: 0 });
  const look = Object.assign({}, HOUSE_LOOK[k]); if (!look.shoes) delete look.shoes; else if (S.shoes === 'gladiator' || S.shoes === 'sandals') delete look.shoes;
  if (S.cls === 'daedalean' && !look.headwear) look.headwear = 'goggles';
  Object.assign(S, look);
  S.rimColor = h.c2; S.cCloak = h.c;
}
function applyClass(k) { S.cls = k; const kit = CLASS_KIT[k]; Object.assign(S, { necklace: 'none' }, kit); if (S.house === 'hermes' && !['sandals', 'gladiator'].includes(S.shoes)) S.shoes = 'winged'; }
const pick = a => a[Math.floor(Math.random() * a.length)];
const rr = (a, b) => a + Math.random() * (b - a);
function randomFace() {
  Object.assign(S, { faceW: rr(.9, 1.08), cheek: rr(.92, 1.03), jaw: rr(.62, .95), chinW: rr(.18, .42), chinL: Math.round(rr(-8, 12)), forehead: Math.round(rr(-4, 8)), tilt: rr(-3, 3),
    eyeShape: pick(Object.keys(EYES)), eyeSize: rr(.95, 1.14), eyeSpace: rr(.94, 1.06), eyeTilt: rr(-2, 7), lashes: rr(.4, 1.6), browStyle: pick(['arched', 'straight', 'angled']), browThick: rr(3, 7.5), browArch: rr(1, 5),
    nose: pick(['button', 'straight', 'roman', 'wide', 'upturned', 'pointed']), noseSize: rr(.88, 1.12), mouthW: rr(.85, 1.15), lips: rr(.7, 1.5), freckles: Math.random() < .3 ? rr(.2, .8) : 0, skin: pick(SKINS), seed: Math.floor(Math.random() * 9999) });
  S.hair = pick(['buzz', 'crop', 'sidepart', 'slick', 'curlytop', 'afro', 'cornrows', 'locs', 'braids', 'ponytail', 'buns', 'topknot', 'bob', 'pixie', 'curtain', 'wolf', 'longstraight', 'longwavy', 'undercut']);
  S.hairColor = Math.random() < .85 ? pick(HAIRC.slice(0, 11)) : pick(HAIRC.slice(11)); S.ombre = Math.random() < .25; S.hairColor2 = pick(HAIRC);
  S.browColor = lum(S.hairColor) > .6 ? shadeC(S.hairColor, .4) : S.hairColor; S.beardColor = S.hairColor;
  S.beard = S.pronouns === 'he/him' && S.age >= 18 && Math.random() < .35 ? pick(['stubble', 'goatee', 'full', 'chinstrap']) : 'none';
}
function randomBody() { const p = pick(Object.keys(BODY_PRESETS)); Object.assign(S, { height: 7.6, headScale: 1, legLen: 1, armLen: 1, bust: S.pronouns === 'she/her' ? rr(.2, .8) : 0, neckW: 1 }, BODY_PRESETS[p]); S.height += rr(-.3, .3); S.stance = rr(0, .6); }
function randomFit() {
  applyClass(S.cls);
  S.cTop = pick(CLOTH); S.cBottom = pick(['#3b5a86', '#22344f', '#16151c', '#5a5a4a', '#6b4630', '#c9b28e', '#2c2b36']); S.cJacket = pick(CLOTH); S.cShoes = pick(CLOTH); S.cTrim = pick(['#6b4630', '#4b3022', '#7a2430', '#2c2b36']);
  if (Math.random() < .4) S.top = pick(['camptee', 'tee', 'hoodie', 'tank', 'longsleeve']); if (S.top === 'camptee') S.cTop = pick(['#e0703a', '#e9b949', '#5a77b8', '#7a2430', '#3e6b3f']);
  const k = pick(Object.keys(SCENES)); [S.scene, S.bgA, S.bgB] = SCENES[k];
}
function randomHero() {
  S.seed = Math.floor(Math.random() * 99999); S.pronouns = pick(['she/her', 'he/him', 'they/them']); S.age = Math.round(rr(18, 24));
  applyClass(pick(Object.keys(CLASSES))); applyHouse(pick(Object.keys(HOUSES)));
  S.frame = S.pronouns === 'he/him' ? 'masc' : S.pronouns === 'she/her' ? 'fem' : pick(['fem', 'masc']);
  randomBody(); randomFace(); randomFit(); applyHouse(S.house);
  if (S.frame === 'masc') Object.assign(S, { bust: 0, adam: true, jaw: Math.max(S.jaw, .8), chinW: Math.max(S.chinW, .3), lashes: .15, liner: 0, shadowAmt: 0, browThick: Math.max(S.browThick, 4.8), lips: Math.min(S.lips, 1), lipAmt: .08, blush: 0, shoulders: Math.max(S.shoulders, 1.04), hips: Math.min(S.hips, 1), neckW: Math.max(S.neckW, 1.1) });
  else S.adam = false;
  S.name = pick(NAMES); S.city = pick(Object.keys(CITIES)); S.claimed = Math.floor(Math.random() * CLAIMED.length); S.flaw = Math.floor(Math.random() * FLAWS.length);
  S.traits = [...TRAITS].sort(() => Math.random() - .5).slice(0, 3); Object.assign(S, MOODS[pick(['Confident', 'Happy', 'Fierce', 'Neutral', 'Soft'])]);
}

/* ---------- story ---------- */
function colorName(hex) {
  const [r, g, b] = hex2rgb(hex), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510;
  if (mx - mn < 24) return l < .2 ? 'black' : l < .45 ? 'charcoal' : l < .75 ? 'grey' : 'white';
  let h = 0; const d = mx - mn; if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h = (h * 60 + 360) % 360;
  const base = h < 15 ? 'red' : h < 40 ? (l < .45 ? 'brown' : 'orange') : h < 65 ? (l < .4 ? 'brown' : 'gold') : h < 160 ? 'green' : h < 200 ? 'teal' : h < 255 ? 'blue' : h < 290 ? 'purple' : h < 335 ? 'pink' : 'red';
  return (l < .25 ? 'dark ' : l > .72 ? 'light ' : '') + base;
}
const ITEM_N = { xiphos: 'a celestial bronze short sword', sword: 'a bronze sword', spear: 'a spear', trident: 'a trident', javelin: 'javelins', dagger: 'a dagger', staff: 'a staff with a glowing focus', thyrsus: 'a vine-wrapped staff', rod: 'a healer\'s rod with a coiled snake', caduceus: 'a winged staff', hammer: 'a forge hammer', wrench: 'a wrench', bolt: 'a crackling lightning bolt', torch: 'a torch', scroll: 'a prophecy scroll', mirror: 'a bronze mirror', shield: 'a round shield painted with the house emblem', bow: 'a bow', lyre: 'a lyre' };
function looks() {
  const hairN = { bald: 'a shaved head', buzz: 'a buzz cut', crop: 'a short textured crop', sidepart: 'a side part', slick: 'slicked-back hair', curlytop: 'a curly top', afro: 'an afro', cornrows: 'cornrows', locs: 'locs', braids: 'braids', ponytail: 'a high ponytail', buns: 'space buns', topknot: 'a top knot', bob: 'a bob', pixie: 'a pixie cut', curtain: 'curtain bangs', wolf: 'a shaggy wolf cut', longstraight: 'long straight hair', longwavy: 'long wavy hair', mohawk: 'a mohawk', undercut: 'an undercut' }[S.hair];
  const bodyN = S.muscle > .75 ? 'powerfully built' : S.hips > 1.15 && S.waist < .95 ? 'curvy' : S.waist > 1.2 ? 'broad and solid' : S.muscle > .45 ? 'athletic' : 'lean';
  const ht = S.height > 8 ? 'tall' : S.height < 7.1 ? 'short' : 'average height';
  const parts = [`${ht} and ${bodyN}`, S.hair === 'bald' ? hairN : `${hairN} in ${colorName(S.hairColor)}${S.ombre ? ` fading to ${colorName(S.hairColor2)}` : ''}`, `${S.eyeGlow ? 'glowing ' : ''}${colorName(S.eyeColor)} eyes`];
  if (S.beard !== 'none') parts.push(`a ${S.beard === 'full' ? 'full beard' : S.beard}`);
  if (S.scar !== 'none') parts.push(`a scar on the ${S.scar}`);
  if (S.freckles > .2) parts.push(S.glowFreckles ? 'freckles that glow faintly' : 'freckles');
  if (S.armTattoo !== 'none') parts.push({ sigil: 'the house sigil tattooed on the forearm', meander: 'Greek key bands tattooed on the arm', lightning: 'a fern-shaped lightning scar down one arm' }[S.armTattoo]);
  const fit = [];
  if (S.top !== 'none') fit.push(S.top === 'camptee' ? `a ${colorName(S.cTop)} ${S.campName || 'camp'} T-shirt` : `a ${colorName(S.cTop)} ${S.top === 'chiton' ? 'Greek chiton' : S.top}`);
  if (S.jacket !== 'none') fit.push(`a ${colorName(S.cJacket)} ${S.jacket === 'coat' ? 'long coat' : S.jacket + ' jacket'}`);
  if (S.bottom !== 'none') fit.push(`${colorName(S.cBottom)} ${S.bottom === 'chitonskirt' ? 'long Greek skirt' : S.bottom}`);
  if (S.shoes !== 'none') fit.push(S.shoes === 'winged' ? 'winged sneakers' : S.shoes); else fit.push('bare feet');
  const armor = [];
  if (S.cuirass !== 'none') armor.push(`a ${S.cuirass === 'linothorax' ? 'linen linothorax' : S.cuirass + ' breastplate'}`);
  if (S.pteruges) armor.push('a leather strip skirt'); if (S.greaves) armor.push('greaves'); if (S.bracers) armor.push('bracers'); if (S.pauldrons) armor.push('shoulder guards'); if (S.cloak !== 'none') armor.push(`a ${colorName(S.cCloak)} cloak`);
  const gear = [S.handR, S.handL].filter(k => k && k !== 'none').map(k => ITEM_N[k]);
  if (S.quiver) gear.push('a quiver of arrows');
  if (S.headwear !== 'none') gear.push({ laurel: 'a gold laurel wreath', olive: 'an olive wreath', flowers: 'a flower crown', grapevine: 'a grapevine wreath', diadem: 'a diadem', moon: 'a silver moon circlet', helmet: 'a crested helmet', goggles: 'forge goggles' }[S.headwear] || `a ${S.headwear}`);
  return `${parts.join(', ')}. Wears ${fit.join(', ')}${armor.length ? ', with ' + armor.join(', ') : ''}. Carries ${gear.length ? gear.join(' and ') : 'nothing in hand'}.`;
}
function storyPrompt() {
  const c = CITIES[S.city] || ['somewhere'], h = HOUSES[S.house], cl = CLASSES[S.cls], pr = S.pronouns.split('/');
  return `You are the storyteller for Interlinked Expectations, a single-player roleplaying story set in the present day. The gods of Greek myth are real, still meddle in the modern world, and their half-mortal children are hunted by monsters. Young demigods are trained at a hidden camp called ${S.campName || 'Camp Aegis'}, where each Olympian has a house for their children.

Player character: ${S.name || 'Unnamed'} (${S.pronouns}), ${S.age}, from ${c[0]}. Child of ${h.n} (${h.t.toLowerCase()}), trained as a ${cl.n}: ${cl.t.toLowerCase()}
Powers: ${pr[0] === 'he' ? 'he' : pr[0] === 'she' ? 'she' : 'they'} ${h.pow}.
Look: ${looks()}
How they found out: ${CLAIMED[S.claimed] || ''}.
Personality: ${S.traits.join(', ') || 'unknown'}.
Fatal flaw: ${FLAWS[S.flaw] || ''}.
Wants: ${S.goal}

Run every other character as an NPC with their own goals and secrets, including the gods, who are powerful, petty and rarely straightforward. Keep the mortal world mostly unaware of what is really happening. Give the player real choices and real danger, describe scenes vividly, and never decide what the player character says or does. All characters in this story are original. Open the first scene on an ordinary day in ${c[0].split(',')[0]} that is about to go very wrong.`;
}

/* ---------- panel ---------- */
function buildTabs() { $('#tabs').innerHTML = TABS.map(t => `<button role="tab" aria-selected="${t.id === tab}" data-tab="${t.id}">${t.label}</button>`).join(''); }
function buildPanel() {
  buildTabs();
  const T = TABS.find(t => t.id === tab), el = $('#controls');
  el.innerHTML = T.groups.map(g => `<section class="grp"><h3>${g.h}</h3>${g.note ? `<p class="note">${g.note}</p>` : ''}${g.c.map(ctl).join('')}</section>`).join('');
}
const fmt = v => typeof v === 'number' ? (Math.abs(v) >= 10 || Number.isInteger(v) ? Math.round(v) : v.toFixed(2)) : v;
function ctl(c) {
  if (Array.isArray(c)) { const [k, l, mn, mx, st] = c; return `<label class="sl"><span>${l}<b data-v="${k}">${k === 'height' ? fmtH(S[k]) : fmt(S[k])}</b></span><input type="range" min="${mn}" max="${mx}" step="${st}" value="${S[k]}" data-k="${k}"></label>`; }
  if (c.if && !S[c.if]) return '';
  switch (c.t) {
    case 'chips': return `<div class="chips" role="radiogroup">${c.o.map(([v, l]) => `<button role="radio" aria-checked="${String(S[c.k]) === String(v)}" data-k="${c.k}" data-v="${v}">${l}</button>`).join('')}</div>`;
    case 'house': return `<div class="cards">${Object.entries(HOUSES).map(([k, h]) => `<button class="card${S.house === k ? ' on' : ''}" role="radio" aria-checked="${S.house === k}" data-house="${k}" style="--hc:${h.c}"><i>${symbolSvgTag(k, h.c2)}</i><b>${h.n}</b><small>${h.t}</small></button>`).join('')}</div>`;
    case 'cls': return `<div class="cards wide">${Object.entries(CLASSES).map(([k, c]) => `<button class="card${S.cls === k ? ' on' : ''}" role="radio" aria-checked="${S.cls === k}" data-cls="${k}"><b>${c.n}</b><small>${c.t}</small></button>`).join('')}</div>`;
    case 'mood': return `<div class="chips">${Object.keys(MOODS).map(k => `<button data-mood="${k}">${k.replace('_', ' ')}</button>`).join('')}</div>`;
    case 'framepre': return `<div class="chips" role="radiogroup">${[['fem', 'Women\'s build'], ['masc', 'Men\'s build']].map(([k, l]) => `<button role="radio" aria-checked="${S.frame === k}" data-frame="${k}">${l}</button>`).join('')}</div>`;
    case 'bodypre': return `<div class="chips">${Object.keys(BODY_PRESETS).map(k => `<button data-body="${k}">${k}</button>`).join('')}</div>`;
    case 'scenes': return `<div class="btns pal">${Object.entries(SCENES).map(([n, [s, a, b]]) => `<button class="act${S.scene === s ? ' on' : ''}" data-scene="${n}"><i style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></i>${n}</button>`).join('')}</div>`;
    case 'toggle': return `<label class="tg"><input type="checkbox" data-k="${c.k}" ${S[c.k] ? 'checked' : ''}><span>${c.l}</span></label>`;
    case 'swatch': return `<div class="sw"><span class="lbl">${c.l}</span><div class="sws">${c.o.map(v => `<button class="dot${S[c.k] === v ? ' on' : ''}" style="--c:${v}" title="${colorName(v)}" aria-label="${colorName(v)}" data-k="${c.k}" data-v="${v}"></button>`).join('')}<label class="dot pick" title="Custom colour"><input type="color" data-k="${c.k}" value="${/^#[0-9a-f]{6}$/i.test(S[c.k]) ? S[c.k] : '#888888'}"></label></div></div>`;
    case 'buttons': return `<div class="btns">${c.b.map(([l, a]) => `<button class="act" data-act="${a}">${l}</button>`).join('')}</div>`;
    case 'text': return `<label class="tx"><span>${c.l}</span><input type="text" maxlength="28" data-k="${c.k}" value="${esc(S[c.k])}"></label>`;
    case 'area': return `<label class="tx"><span>${c.l}</span><textarea rows="2" maxlength="220" data-k="${c.k}">${esc(S[c.k])}</textarea></label>`;
    case 'select': return `<label class="tx"><span>${c.l}</span><select data-k="${c.k}"${c.num ? ' data-num="1"' : ''}>${c.o.map(([v, l]) => `<option value="${esc(v)}"${String(S[c.k]) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
    case 'multi': return `<p class="note">Pick up to ${c.max}.</p><div class="chips">${c.o.map(v => `<button role="checkbox" aria-checked="${S[c.k].includes(v)}" data-multi="${c.k}" data-v="${v}" data-max="${c.max}">${cap(v)}</button>`).join('')}</div>`;
    case 'prompt': return `<textarea id="promptOut" class="out" rows="14" readonly>${esc(storyPrompt())}</textarea><div class="btns"><button class="act primary" data-act="copyPrompt">Copy storyteller prompt</button><span class="ok" id="copied" hidden>Copied</span></div>`;
    case 'code': return `<textarea id="codeBox" class="out" rows="3" placeholder="Hero code"></textarea><div class="btns"><button class="act" data-act="makeCode">Copy this demigod's code</button><button class="act" data-act="loadCode">Load code</button><span class="ok" id="codeMsg" hidden></span></div>`;
  }
  return '';
}
const fmtH = v => { const cm = Math.round(150 + (v - 6.6) * 25); const inch = Math.round(cm / 2.54); return `${Math.floor(inch / 12)}'${inch % 12}" · ${cm} cm`; };
function copyText(t, okEl) {
  const done = () => { if (okEl) { okEl.hidden = false; setTimeout(() => okEl.hidden = true, 1600); } };
  const fallback = () => { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { } ta.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
}
function heroCode() { const d = {}; for (const k in S) if (JSON.stringify(S[k]) !== JSON.stringify(DEF[k])) d[k] = S[k]; return 'IED1.' + btoa(unescape(encodeURIComponent(JSON.stringify(d)))); }
function readCode(c) { c = c.trim(); if (!c.startsWith('IED1.')) throw new Error('bad'); return Object.assign(JSON.parse(JSON.stringify(DEF)), JSON.parse(decodeURIComponent(escape(atob(c.slice(5)))))); }

function onClick(e) {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.tab) { tab = d.tab; buildPanel(); return; }
  if (d.house) { snap(); applyHouse(d.house); buildPanel(); draw(); return; }
  if (d.cls) { snap(); applyClass(d.cls); buildPanel(); draw(); return; }
  if (d.k && d.v !== undefined) { snap(); S[d.k] = typeof DEF[d.k] === 'number' ? +d.v : d.v; buildPanel(); draw(); return; }
  if (d.multi) { snap(); const arr = S[d.multi], i = arr.indexOf(d.v); if (i >= 0) arr.splice(i, 1); else { arr.push(d.v); if (arr.length > +d.max) arr.shift(); } buildPanel(); draw(); return; }
  if (d.mood) { snap(); Object.assign(S, MOODS[d.mood]); draw(); return; }
  if (d.frame) { snap(); Object.assign(S, FRAMES[d.frame]); buildPanel(); draw(); return; }
  if (d.body) { snap(); Object.assign(S, { height: 7.6, headScale: 1, legLen: 1, armLen: 1, neckW: 1, bust: S.bust }, BODY_PRESETS[d.body]); buildPanel(); draw(); return; }
  if (d.scene) { snap(); [S.scene, S.bgA, S.bgB] = SCENES[d.scene]; buildPanel(); draw(); return; }
  const a = d.act; if (!a) return;
  if (a === 'random') { snap(); randomHero(); buildPanel(); draw(); }
  if (a === 'randomFace') { snap(); randomFace(); buildPanel(); draw(); }
  if (a === 'randomBody') { snap(); randomBody(); buildPanel(); draw(); }
  if (a === 'randomFit') { snap(); randomFit(); buildPanel(); draw(); }
  if (a === 'matchHair') { snap(); S.browColor = S.beardColor = S.hairColor; draw(); buildPanel(); }
  if (a === 'undo') undo(); if (a === 'redo') redo();
  if (a === 'copyPrompt') copyText(storyPrompt(), $('#copied'));
  if (a === 'makeCode') { const c = heroCode(); $('#codeBox').value = c; copyText(c, Object.assign($('#codeMsg'), { textContent: 'Copied' })); }
  if (a === 'loadCode') { try { const n = readCode($('#codeBox').value); snap(); S = n; afterLoad(); } catch (err) { const m = $('#codeMsg'); m.textContent = 'That code did not work'; m.hidden = false; setTimeout(() => m.hidden = true, 2000); } }
  if (a === 'save') saveSlot();
  if (a === 'loadSlot') { const h = (load('ie-demigods') || [])[+d.i]; if (h) { snap(); S = Object.assign(JSON.parse(JSON.stringify(DEF)), h); afterLoad(); } }
  if (a === 'delSlot') { const list = load('ie-demigods') || []; list.splice(+d.i, 1); save('ie-demigods', list); slots(); }
  if (a === 'cam') { snap(); S.camera = d.c; draw(); if (tab === 'scene') buildPanel(); document.querySelectorAll('.cam button').forEach(x => x.setAttribute('aria-pressed', x.dataset.c === S.camera)); }
}
function saveSlot() {
  const list = load('ie-demigods') || []; list.unshift(JSON.parse(JSON.stringify(S))); if (list.length > 8) list.pop();
  if (!save('ie-demigods', list)) { const m = $('#slotMsg'); m.textContent = 'Saving is not available here. Use Scene, then Hero code.'; m.hidden = false; return; }
  slots();
}
function slots() {
  const list = load('ie-demigods') || [], el = $('#slots');
  el.innerHTML = list.length ? list.map((h, i) => { let svg = '', vb = '-150 -260 300 360'; try { const r = renderFigure(Object.assign({}, DEF, h, { aura: 'none', animate: false })); svg = r.svg.replace(/id="/g, `id="s${i}_`).replace(/url\(#/g, `url(#s${i}_`); } catch (e) { } return `<div class="slot"><button class="thumb" data-act="loadSlot" data-i="${i}" title="Load ${esc(h.name)}"><svg viewBox="${vb}">${svg}</svg><span>${esc(h.name || 'Unnamed')}</span></button><button class="x" data-act="delSlot" data-i="${i}" aria-label="Delete ${esc(h.name)}">×</button></div>`; }).join('') : '<p class="note">Saved demigods show up here.</p>';
}
function onInput(e) {
  const t = e.target, k = t.dataset.k; if (!k) return;
  if (t.type === 'range') { S[k] = +t.value; const b = document.querySelector(`[data-v="${k}"]`); if (b) b.textContent = k === 'height' ? fmtH(S[k]) : fmt(S[k]); draw(); }
  else if (t.type === 'checkbox') { snap(); S[k] = t.checked; draw(); if (TABS.find(x => x.id === tab).groups.some(g => g.c.some(c => c.if === k))) buildPanel(); }
  else if (t.type === 'color') { S[k] = t.value; draw(); }
  else if (t.tagName === 'SELECT') { snap(); S[k] = t.dataset.num ? +t.value : t.value; draw(); }
  else { S[k] = t.value; draw(); }
}
function onStart(e) { const t = e.target; if (!t.dataset || !t.dataset.k) return; if (e.type === 'pointerdown' && (t.type === 'range' || t.type === 'color')) snap(); if (e.type === 'focusin' && (t.type === 'text' || t.tagName === 'TEXTAREA')) snap(); if (e.type === 'keydown' && t.type === 'range' && !e.repeat) snap(); }
function init() {
  const cur = load('ie-demigod'); if (cur) S = Object.assign(JSON.parse(JSON.stringify(DEF)), cur);
  document.addEventListener('click', onClick); document.addEventListener('input', onInput);
  document.addEventListener('pointerdown', onStart, true); document.addEventListener('focusin', onStart, true); document.addEventListener('keydown', onStart, true);
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); e.shiftKey ? redo() : undo(); } });
  buildPanel(); draw(); slots(); updUndo();
}
init();
