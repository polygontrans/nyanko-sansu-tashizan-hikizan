/* にゃんこ算数 本体 (index.html から分離 2026-12-31: 差分アップロード用) */
"use strict";
/* ================= original SVG art ================= */
/* ===== watercolor character art (transparent sprite cutouts) =====
   Hero + one rival per country in a running pose, cut from the approved
   character sheet. The boss is the same country's cat wearing a gold
   crown, shown bigger by the boss slots. catSVG/heroSVG keep their old
   names/signatures so every screen (race, intro, banner, clear, tour,
   result, cards, map, travel) shows the same painted characters. */
const CHAR_ART = {
  hero:    ["assets/char-hero.webp",    "あおいケープとパスポートの ねこ"],
  heroine: ["assets/char-heroine.webp", "ピンクのケープとレースとパスポートの しろねこ"],
  mofumaru:["assets/char-mofumaru.webp","ちゃいろのケープと たんていぼうしの マヌルネコ もふまる"],
  /* the sitting pose (2027-01-01): too cute to delete, so it stays
     as the waiting pose on the map menu while every other scene
     uses the standing char-mofumaru */
  "mofumaru-sit":["assets/char-mofumaru-sit.webp","おすわりして まっている マヌルネコ もふまる"],
  japan:   ["assets/char-japan.webp",   "さくらもようのきものの ライバルねこ むぎ"],
  china:   ["assets/char-china.webp",   "あかいふくとちょうちんの ライバルねこ ランラン"],
  thailand:["assets/char-thailand.webp","むらさきのふくの シャムのライバルねこ マリ"],
  india:   ["assets/char-india.webp",   "カラフルなターバンの ライバルねこ チャイ"],
  turkey:  ["assets/char-turkey.webp",  "まっしろでナザールボンジュウの ライバルねこ ナザル"],
  italy:   ["assets/char-italy.webp",   "オールをもった ライバルねこ オリーブ"],
  france:  ["assets/char-france.webp",  "ベレーぼうとバラの ライバルねこ ブリオッシュ"],
  spain:   ["assets/char-spain.webp?v=2",   "あかいフラメンコドレスの ライバルねこ ルナ"],
  america: ["assets/char-america.webp", "カウボーイハットの ライバルねこ ジャック"]
};
Object.values(CHAR_ART).forEach(a=>{ const i = new Image(); i.src = a[0]; });
/* three painted run poses per cat; preload the ones about to race
   so the cycle never pops in frame by frame */
const runPreloaded = new Set();
function preloadRun(id){
  if(runPreloaded.has(id)) return;
  runPreloaded.add(id);
  [1,2,3].forEach(n=>{ const i = new Image(); i.src = `assets/run-${id}-${n}.webp`; });
  [`assets/blink-${id}.webp${id==="mofumaru"?"?v=mofu3":id==="thailand"?"?v=mari1":(id==="heroine"||id==="italy")?"?v=blink5":"?v=blink4"}`,
   `assets/blink-run-${id}.webp${id==="mofumaru"?"?v=mofu3":id==="thailand"?"?v=mari1":(id==="heroine"||id==="italy")?"?v=blink5":"?v=blink4"}`]
    .forEach(src=>{ const i = new Image(); i.src = src; });
  if(id === "mofumaru")
    ["assets/char-mofumaru-sit.webp","assets/blink-mofumaru-sit.webp?v=mofu3"]
      .forEach(src=>{ const i = new Image(); i.src = src; });
  if(id === "hero" || id === "heroine" || id === "mofumaru")
    [`assets/${id}-eat-open.webp`,`assets/${id}-eat-chew.webp`,
     `assets/${id}-waa.webp`,`assets/${id}-lose.webp`]
      .forEach(src=>{ const i = new Image(); i.src = src; });
  else { ["open","chew"].forEach(k=>{ const i = new Image(); i.src = `assets/eat-${id}-${k}.webp`; });
    const w = new Image(); w.src = `assets/waa-${id}.webp`; }
}
["hero","heroine","mofumaru","japan","turkey"].forEach(preloadRun);
const COSTUME_CHAR = {kimono:"japan", kimono2:"japan", china:"china",
  thai:"thailand", thai2:"thailand", india:"india", turkey:"turkey",
  gondolier:"italy", chef:"italy", france:"france",
  flamenco:"spain", matador:"spain", cowboy:"america"};
/* face geometry measured on the painted cutouts (fractions of the
   image): eye centres for the blinking eyelids, fur colour around
   the eyes, and the head centre the crown sits on. Run poses have
   their own eye positions. Blink period/phase differ per cat so
   nobody blinks in unison. */
const CHAR_FACE = {
  hero:    {ar:1.062, eyes:[[0.630,0.225],[0.780,0.225]], fur:"#f89e1a",
            runAr:1.114, runEyes:[[0.655,0.200],[0.780,0.200]], bdur:3.1, bdelay:-0.7},
  /* みるくちゃん runs upright on her hind legs like everyone
     else (2027-01-01: she alone was on all fours); new run
     frames + waa pose, eyes re-measured on the paintings */
  heroine: {ar:.977,  eyes:[[0.360,0.260],[0.520,0.260]], fur:"#f8e7c8",
            runAr:1.052, runEyes:[[0.618,0.245],[0.772,0.248]], bdur:3.4, bdelay:-1.5},
  /* もふまる: hat sits over the crown line, so the crown lands on
     the hat. Eye centres re-measured on the paintings (2027-01-01:
     the old seated centres sat right of the real eyes, and the
     lid width derived from the wide manul eye spacing made huge
     grey ovals -- "瞬きした時に目が変"), so the lids get their
     own measured width and the warm grey fur around the eyes.
     The three run frames now share one 661x572 canvas aligned on
     the eyes, so runEyes fits every pose. */
  /* standing pose (2027-01-01): in the clear/celebration scenes
     every other cat stands, so the sitting cutout read as the odd
     one out; char-mofumaru is now standing on his hind legs, and
     the sitting painting lives on as mofumaru-sit (map menu) */
  mofumaru:{ar:.825,  eyes:[[0.321,0.263],[0.512,0.268]], fur:"#b3a08e", lidw:.110,
            runAr:1.156, runEyes:[[0.700,0.310],[0.820,0.310]], runLidw:.072,
            bdur:3.7, bdelay:-2.1},
  "mofumaru-sit":{ar:.884, eyes:[[0.360,0.300],[0.550,0.300]], fur:"#b3a08e", lidw:.105,
            runAr:1.156, runEyes:[[0.700,0.310],[0.820,0.310]], runLidw:.072,
            bdur:3.7, bdelay:-2.1},
  japan:   {ar:.886,  eyes:[[0.430,0.210],[0.605,0.210]], fur:"#f8c08d",
            runAr:1.053, runEyes:[[0.660,0.185],[0.790,0.185]], bdur:2.7, bdelay:-1.9},
  china:   {ar:.896,  eyes:[[0.310,0.190],[0.450,0.190]], fur:"#f7b274",
            runAr:1.131, runEyes:[[0.620,0.185],[0.745,0.185]], bdur:3.6, bdelay:-2.6},
  thailand:{ar:.873,  eyes:[[0.300,0.285],[0.450,0.285]], fur:"#814a29",
            runAr:1.142, runEyes:[[0.630,0.255],[0.750,0.255]], bdur:2.9, bdelay:-0.3},
  india:   {ar:.818,  eyes:[[0.320,0.360],[0.470,0.360]], fur:"#ee8f22",
            runAr:.962,  runEyes:[[0.680,0.325],[0.800,0.325]], bdur:3.9, bdelay:-3.1},
  turkey:  {ar:1.071,  eyes:[[0.520,0.305],[0.660,0.305]], fur:"#fdf0d8",
            runAr:1.034, runEyes:[[0.670,0.285],[0.810,0.285]], bdur:2.5, bdelay:-1.2},
  italy:   {ar:1.023, eyes:[[0.380,0.240],[0.520,0.240]], fur:"#f5ad55",
            runAr:1.082, runEyes:[[0.655,0.210],[0.780,0.210]], bdur:3.3, bdelay:-2.2},
  france:  {ar:.807,  eyes:[[0.360,0.240],[0.510,0.240]], fur:"#60809e",
            runAr:1.039, runEyes:[[0.655,0.215],[0.775,0.215]], bdur:3.8, bdelay:-0.9},
  spain:   {ar:.902,  eyes:[[0.360,0.200],[0.510,0.200]], fur:"#f49625",
            runAr:1.097, runEyes:[[0.670,0.185],[0.795,0.185]], bdur:2.8, bdelay:-1.6},
  america: {ar:.943,  eyes:[[0.275,0.255],[0.405,0.255]], fur:"#9c6332",
            runAr:1.048, runEyes:[[0.650,0.215],[0.770,0.215]], bdur:3.5, bdelay:-2.9}
};
/* RIGHT front paw (fractions of the static cutout): the kings face
   the viewer, so their right paw is the one on the viewer's LEFT.
   The stamp screen puts the wooden stamp's knob right under this
   paw — every king holds the stamp in the right hand. */
const CHAR_PAW = {japan:[.340,.550], china:[.160,.350], thailand:[.100,.300],
  india:[.070,.520], turkey:[.560,.650], italy:[.240,.520], france:[.080,.600],
  spain:[.240,.570], america:[.160,.680]};
function faceVars(f, run){
  const ar = run ? f.runAr : f.ar, eyes = run ? f.runEyes : f.eyes;
  const dx = Math.abs(eyes[1][0]-eyes[0][0]);
  const ccx = (eyes[0][0]+eyes[1][0])/2;
  const ey = (eyes[0][1]+eyes[1][1])/2;
  /* crown base sunk onto the head between the ears */
  const cbase = ey - .68*dx*ar;
  const lidw = (run ? f.runLidw : f.lidw) || dx*.72;
  return `--ar:${ar};--iar:${(1/ar).toFixed(4)};--fur:${f.fur}` +
    `;--ex1:${eyes[0][0]};--ey1:${eyes[0][1]};--ex2:${eyes[1][0]};--ey2:${eyes[1][1]}` +
    `;--eym:${ey.toFixed(4)}` +
    `;--lidw:${lidw.toFixed(4)};--ccx:${ccx.toFixed(4)};--cbase:${cbase.toFixed(4)}` +
    `--cw:${(dx*1.55).toFixed(4)};--bdur:${f.bdur}s;--bdelay:${f.bdelay}s` +
    `;--emx:${ccx.toFixed(4)};--emy:${(ey+dx*ar*.72).toFixed(4)}`;
}
/* gold crown with jewels, like the approved card proposal:
   five points with ball tips, faceted shading, jewelled band.
   Used on every boss/king cat (seated on the head by .char-crown
   geometry) and on the world card. */
const crownSVG = `<svg class="char-crown" viewBox="0 0 140 92" aria-hidden="true">
  <defs>
    <linearGradient id="crownGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFF0B3"/><stop offset=".38" stop-color="#F6C445"/>
      <stop offset=".72" stop-color="#E09A00"/><stop offset="1" stop-color="#B97E0E"/>
    </linearGradient>
    <linearGradient id="crownGoldSide" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#C98A12"/><stop offset=".5" stop-color="#FFE29A"/>
      <stop offset="1" stop-color="#C98A12"/>
    </linearGradient>
    <radialGradient id="crownRuby" cx=".38" cy=".32" r=".85">
      <stop offset="0" stop-color="#FFB3AB"/><stop offset=".45" stop-color="#E8483A"/>
      <stop offset="1" stop-color="#9E1B14"/>
    </radialGradient>
    <radialGradient id="crownTeal" cx=".38" cy=".32" r=".85">
      <stop offset="0" stop-color="#C8F4F2"/><stop offset=".45" stop-color="#2FA8B0"/>
      <stop offset="1" stop-color="#0B5563"/>
    </radialGradient>
    <radialGradient id="crownBall" cx=".35" cy=".3" r=".9">
      <stop offset="0" stop-color="#FFF8DC"/><stop offset=".55" stop-color="#F6C445"/>
      <stop offset="1" stop-color="#C98A12"/>
    </radialGradient>
  </defs>
  <path d="M16 78 L11 34 L36 52 L49 26 L63 48 L70 20 L77 48 L91 26 L104 52 L129 34 L124 78 Z"
    fill="url(#crownGold)" stroke="#8A5E08" stroke-width="3.4" stroke-linejoin="round"/>
  <path d="M16 78 L11 34 L36 52 L34 78 Z" fill="rgba(146,96,20,.34)"/>
  <path d="M124 78 L129 34 L104 52 L106 78 Z" fill="rgba(146,96,20,.34)"/>
  <path d="M49 26 L63 48 L61 78 L44 78 L42 44 Z" fill="rgba(255,240,179,.5)"/>
  <path d="M91 26 L77 48 L79 78 L96 78 L98 44 Z" fill="rgba(255,240,179,.5)"/>
  <path d="M70 20 L77 48 L79 78 L61 78 L63 48 Z" fill="rgba(255,248,220,.55)"/>
  <path d="M13 66 Q70 56 127 66 L124 82 Q70 90 16 82 Z"
    fill="url(#crownGoldSide)" stroke="#8A5E08" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M15 70 Q70 61 125 70" fill="none" stroke="#FFF0B3" stroke-width="2.6" opacity=".85"/>
  <circle cx="11" cy="30" r="6.4" fill="url(#crownBall)" stroke="#8A5E08" stroke-width="2.8"/>
  <circle cx="49" cy="22" r="6.8" fill="url(#crownBall)" stroke="#8A5E08" stroke-width="2.8"/>
  <circle cx="70" cy="15" r="7.6" fill="url(#crownBall)" stroke="#8A5E08" stroke-width="3"/>
  <circle cx="91" cy="22" r="6.8" fill="url(#crownBall)" stroke="#8A5E08" stroke-width="2.8"/>
  <circle cx="129" cy="30" r="6.4" fill="url(#crownBall)" stroke="#8A5E08" stroke-width="2.8"/>
  <path d="M70 58 l8.5 10.5 L70 80 L61.5 68.5 Z" fill="url(#crownRuby)" stroke="#8A5E08" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="38" cy="70" r="6" fill="url(#crownTeal)" stroke="#8A5E08" stroke-width="2.6"/>
  <circle cx="102" cy="70" r="6" fill="url(#crownTeal)" stroke="#8A5E08" stroke-width="2.6"/>
  <circle cx="22" cy="72" r="3.4" fill="url(#crownRuby)" stroke="#8A5E08" stroke-width="2"/>
  <circle cx="118" cy="72" r="3.4" fill="url(#crownRuby)" stroke="#8A5E08" stroke-width="2"/>
  <path d="M64 62 l3.4 4.4 M35 66.6 l2.6 3 M99 66.6 l2.6 3" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>
</svg>`;
/* blinking: a baked closed-eye copy of the same painting
   (assets/blink-<id>.webp / blink-run-<id>.webp, eyes painted shut
   with the surrounding fur) swept down over the open-eye art by
   clip-path, like a real eyelid. The old CSS fur-coloured ovals
   never matched the painted eyes ("瞬きのアニメーションが
   おかしい", 2027-01-01): they sat off the eyes on several cats
   and the iris peeked out around the soft oval edge. */
/* 2027-01-01: むぎ (japan) and もふまる blink art re-painted --
   the old むぎ eyelids were grey-brown ovals with a thick black
   line ("変な茶色が混じってる"), and もふまる's closed-eye line
   and dark eye edge were too thick. New art keeps the natural
   fur with one thin, soft line; cache-busted ?v=mugi2 / ?v=mofu3
   so devices holding the old paintings fetch the new ones. */
/* 2027-01-02 (blink4): every cat except もふまる (whose mofu3
   art was already approved and is byte-unchanged) repainted
   from its own open-eye painting -- the lid is cloned from the
   fur beside each eye, with fur strokes, and one thin tapered
   line that stays inside the measured eye shape. The blink3
   art still had thick/wide lines, grey lid patches and ghost
   muzzles on several cats. Cache-busted ?v=blink4 so devices
   holding blink3 fetch the new paintings. */
/* 2027-01-02 (mari1): マリ (thailand) blink art repainted again --
   her blink4 paintings had a shifted face with red marks and grey
   lid patches ("このライバル猫の瞬きがおかしい"). Standing and
   running blink art are now her own open-eye paintings with only
   the eyes changed: the brown mask fur is filled in with matching
   fur strokes and one thin tapered seam following each eye's
   shape. Everything outside the eyes is pixel-identical, so the
   face never jumps. Cache-busted ?v=mari1. */
/* 2027-01-02 (blink5): みるくちゃん (heroine) and オリーブ
   (italy) blink art repainted again -- their blink4 lids were
   pale smooth ovals that did not match the fur around the eyes
   or the shape of the eyes ("目の周りの毛になじんでません。
   目の形と違う形です"). Standing and running blink art are
   now each cat's own open-eye painting with only the eyes
   changed: the lid is filled with the fur from around that
   eye (みるくちゃん's cream fluff, オリーブ's orange tabby
   continuing down from the forehead, white blaze kept at the
   inner corner) with matching fur strokes, and one thin
   tapered seam following each eye's own width and tilt.
   Everything outside the eyes is the open-eye painting, so
   the face never jumps. Cache-busted ?v=blink5. */
const blinkImg = (id, run) =>
  `<img class="blink-img" src="assets/blink-${run ? "run-" : ""}${id}.webp${id.indexOf("mofumaru")===0?"?v=mofu3":id==="thailand"?"?v=mari1":(id==="heroine"||id==="italy")?"?v=blink5":"?v=blink4"}" alt="" aria-hidden="true" draggable="false">`;
const sadFaceHTML = `<span class="sad-face" aria-hidden="true"><i class="brow b1"></i><i class="brow b2"></i><i class="sad-mouth"></i><i class="sad-tear"></i></span>`;
/* rival "aa, taberarechatta!" painted sprites (assets/waa-<id>.webp):
   squeezed >< eyes, small round mouth, blush and sweat drops, leaning
   back while running right — the same treatment as the hero's waa.
   Geometry is the sprite aspect + where the boss crown sits. */
const WAA_FACE = {
  japan:   {ar:.945,  ccx:.635, cbase:.09, cw:.20},
  china:   {ar:.973,  ccx:.66,  cbase:.10, cw:.20},
  thailand:{ar:1.006, ccx:.72,  cbase:.11, cw:.19},
  india:   {ar:.921,  ccx:.615, cbase:.16, cw:.20},
  turkey:  {ar:1.123, ccx:.685, cbase:.17, cw:.19},
  italy:   {ar:.882,  ccx:.73,  cbase:.13, cw:.20},
  france:  {ar:.921,  ccx:.58,  cbase:.10, cw:.20},
  spain:   {ar:1.006, ccx:.65,  cbase:.10, cw:.19},
  america: {ar:.992,  ccx:.77,  cbase:.12, cw:.20}
};
function charImg(id, crown, surprised, run, sad, waa){
  const art = CHAR_ART[id] || CHAR_ART.hero;
  const f = CHAR_FACE[id] || CHAR_FACE.hero;
  /* run: the three painted poses stacked; CSS cycles 1-2-3-2 while
     the cat has .run, and pose 1 alone shows when it stops.
     Eyelids (and the boss crown) ride inside the sprite/wrap so
     they move with the head in every animation. */
  if(run && waa && WAA_FACE[id]){
    const wf = WAA_FACE[id];
    return `<span class="char-wrap" data-char="${id}" style="--ar:${wf.ar};--iar:${(1/wf.ar).toFixed(4)};--ccx:${wf.ccx};--cbase:${wf.cbase};--cw:${wf.cw}"><img class="char-img" src="assets/waa-${id}.webp" alt="＞＜の目で あちゃー！さきに たべられちゃった！と さけぶ ${art[1]}" draggable="false">${crown ? crownSVG : ""}</span>`;
  }
  if(run){
    return `<span class="char-wrap${surprised ? " surprised" : ""}" data-char="${id}"><span class="run-sprite" role="img" aria-label="${art[1]}" style="${faceVars(f,true)}">${[1,2,3].map(n=>
        `<img class="run-frame f${n}" src="assets/run-${id}-${n}.webp" alt="" draggable="false">`).join("")}${blinkImg(id,true)}${crown ? crownSVG : ""}</span></span>`;
  }
  return `<span class="char-wrap${surprised ? " surprised" : ""}${sad ? " sad" : ""}" data-char="${id}" style="${faceVars(f,false)}"><img class="char-img" src="${art[0]}" alt="${art[1]}" draggable="false">${blinkImg(id,false)}${sad ? sadFaceHTML : ""}${crown ? crownSVG : ""}</span>`;
}
function catSVG(body, stripe, accessory, opts){
  opts = opts || {};
  return charImg(COSTUME_CHAR[opts.costume] || "hero", !!opts.boss, !!opts.surprised, !!opts.run, false, !!opts.waa);
}
/* Playable protagonists. Character names are backstage settings
   only and never shown in the game: the player just enters a name
   and picks a user icon as before. Picking the white-cat (milk)
   icon swaps the protagonist to the pink-cape cat, picking the
   manul icon swaps to もふまる (brown detective cape + hat,
   2027-01-01, third player character); every other icon plays
   with the default blue-cape cat. Every hero slot below reads
   curHeroId(), so the whole game follows the icon. */
const HEROES = [
  {id:"hero",    alt:"あおいケープとパスポートの ねこ"},
  {id:"heroine", alt:"ピンクのケープとレースとパスポートの しろねこ"},
  {id:"mofumaru",alt:"ちゃいろのケープと たんていぼうしの マヌルネコ もふまる"}
];
const isHeroId = id => HEROES.some(h=>h.id===id);
const heroIdOf = u => (u && u.icon === "milk") ? "heroine"
  : (u && u.icon === "mofumaru") ? "mofumaru" : "hero";
const curHeroId = () => { try{ return heroIdOf(curUser()); }catch(e){ return "hero"; } };
const heroMeta = id => HEROES.find(h=>h.id===id) || HEROES[0];
function heroSVG(crown, cold, noPassport){ return charImg(curHeroId(), !!crown, false); }
const HERO = c => heroSVG(false);
/* map menu waiting pose: mofumaru sits there (his sitting painting
   is kept for this scene); every other scene stands */
const HERO_HOME = () => curHeroId() === "mofumaru"
  ? charImg("mofumaru-sit", false, false) : HERO();
const HERO_RUN = () => charImg(curHeroId(), false, false, true);
/* correct answer eating, two frames of the same pose: sample
   No.4 "aan!" mouth wide open, then mouth shut chewing */
const HERO_EAT = () => { const id = curHeroId();
  return `<span class="char-wrap" data-char="${id}"><img class="char-img" src="assets/${id}-eat-open.webp" alt="アーンと おおきく くちを あけて たべる ${heroMeta(id).alt}" draggable="false"></span>`; };
const HERO_CHEW = () => { const id = curHeroId();
  return `<span class="char-wrap" data-char="${id}"><img class="char-img" src="assets/${id}-eat-chew.webp" alt="くちを とじて ほっぺを ふくらませて もぐもぐ たべる ${heroMeta(id).alt}" draggable="false"></span>`; };
/* rival eating, all 9 countries, same two-frame trick: the
   approved right-facing "aan!" sheet (no food painted in, so it
   fits every dish) then the identical poses mouth-shut chewing.
   No crown on the stage-6 boss either (user, 2026-12-31). */
function rivalEatImg(id, boss, name, chew){
  const alt = chew ? `くちを とじて ほっぺを ふくらませて もぐもぐ たべる ${name}`
                   : `アーンと おおきく くちを あけて かぶりつく ${name}`;
  return `<span class="char-wrap" data-char="${id}"><img class="char-img" src="assets/eat-${id}-${chew ? "chew" : "open"}.webp${id==="spain"&&!chew?"?v=2":""}" alt="${alt}" draggable="false"></span>`;
}
const RIVAL_EAT = (id, boss, name) => rivalEatImg(id, boss, name, false);
const RIVAL_CHEW = (id, boss, name) => rivalEatImg(id, boss, name, true);
const HERO_SAD = () => charImg(curHeroId(), false, false, false, true);
/* approved sample faces: >< "waa!" while racing (right-facing),
   sample No.3 slump only when the stage is lost */
const HERO_WAA = () => { const id = curHeroId();
  return `<span class="char-wrap" data-char="${id}"><img class="char-img" src="assets/${id}-waa.webp" alt="＞＜の目で わあ！たべられちゃった！と さけぶ ${heroMeta(id).alt}" draggable="false"></span>`; };
const HERO_LOSE = () => { const id = curHeroId();
  return `<span class="char-wrap" data-char="${id}"><img class="char-img" src="assets/${id}-lose.webp" alt="かたを おとして ガッカリする ${heroMeta(id).alt}" draggable="false"></span>`; };
const RIVAL = () => charImg("japan", false, false);

function foodArtSrc(f){ return `assets/food-${f.cid}-${f.stage}.webp`; }
function preloadFoods(c){ if(c) c.foods.forEach(f=>{ const i=new Image(); i.src=foodArtSrc(f); }); }
function foodSVG(key){
  if(key && typeof key === "object" && key.cid)
    return `<img class="food-img" src="${foodArtSrc(key)}" alt="${key.name}" draggable="false">`;
  if(key && typeof key === "object") return foodIconSVG(key.icon, key.c1, key.c2);
  const F = {
    sushi:`<ellipse cx="50" cy="72" rx="34" ry="17" fill="#fff" stroke="#D8C9A8" stroke-width="2.6"/><ellipse cx="50" cy="67" rx="34" ry="16" fill="#fff7e0"/>
      <path d="M14 68 L16 45 q2-15 34-15 q32 0 34 15 L86 68 q-36 14-72 0z" fill="#C1272D"/>
      <path d="M30 40 q7 10 5 22 M50 35 q5 13 3 28 M70 40 q-7 10-5 22" stroke="#E85D5D" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="37" cy="42" rx="10" ry="5" fill="#E85D5D" opacity=".55" transform="rotate(-14 37 42)"/>`,
    gyoza:`<path d="M14 66 q4-30 36-30 q32 0 36 30 q-36 14-72 0z" fill="#ffd166"/>
      <path d="M24 52 q4-9 10-3 M38 44 q5-9 11-3 M53 42 q6-8 11-2 M67 47 q6-7 10 0" stroke="#e08a00" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M14 66 q36 14 72 0 l-4 9 q-32 11-64 0z" fill="#f59e0b"/>`,
    curry:`<path d="M12 52 h76 q-3 30-38 30 q-35 0-38-30z" fill="#0E7C8C"/><ellipse cx="50" cy="52" rx="38" ry="10" fill="#0B5563"/>
      <path d="M16 50 q10-16 30-13 l-2 15z" fill="#fff7e0"/><path d="M44 38 q30-4 40 12 q-18 7-38 2z" fill="#C1440E"/>
      <circle cx="62" cy="44" r="4.4" fill="#ffb300"/><circle cx="74" cy="48" r="4" fill="#2E9E5B"/><circle cx="54" cy="49" r="3.6" fill="#D93A2B"/>`,
    kebab:`<path d="M22 88 L78 16" stroke="#9c5a00" stroke-width="5" stroke-linecap="round"/>
      <rect x="30" y="62" width="19" height="15" rx="5" fill="#a63d00" transform="rotate(-48 39 69)"/>
      <rect x="43" y="47" width="19" height="15" rx="5" fill="#D93A2B" transform="rotate(-48 52 54)"/>
      <rect x="55" y="32" width="19" height="15" rx="5" fill="#2E9E5B" transform="rotate(-48 64 39)"/>
      <rect x="66" y="18" width="17" height="14" rx="5" fill="#a63d00" transform="rotate(-48 74 25)"/>`,
    pizza:`<path d="M16 22 h68 L50 88z" fill="#ffc400"/><path d="M14 20 q36-12 72 0 q2 10-6 12 q-30-9-60 0 q-8-2-6-12z" fill="#f59e0b"/>
      <circle cx="38" cy="40" r="8" fill="#D93A2B"/><circle cx="62" cy="40" r="8" fill="#D93A2B"/><circle cx="50" cy="62" r="8" fill="#D93A2B"/>
      <path d="M30 56 q6 5 12 0 M58 56 q6 5 12 0" stroke="#2E7D4F" stroke-width="4.4" fill="none" stroke-linecap="round"/>`,
    croissant:`<path d="M50 30 q26-8 36 14 q6 16-8 24 q-6-12-16-14 l-12 20-12-20 q-10 2-16 14 q-14-8-8-24 q10-22 36-14z" fill="#EE7B21"/>
      <path d="M38 34 q-4 12 2 20 M62 34 q4 12-2 20 M50 30 v44" stroke="#c65d00" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    burger:`<path d="M18 44 q4-24 32-24 q28 0 32 24z" fill="#ff9f1c"/>
      <circle cx="38" cy="32" r="2.6" fill="#fff0a6"/><circle cx="54" cy="28" r="2.6" fill="#fff0a6"/><circle cx="64" cy="36" r="2.6" fill="#fff0a6"/>
      <path d="M14 50 q9 9 18 0 q9 9 18 0 q9 9 18 0 q9 9 18 0 l-2 8 h-68z" fill="#2E9E5B"/>
      <rect x="18" y="58" width="64" height="11" rx="5.5" fill="#8d3b00"/>
      <path d="M18 72 h64 q-3 14-32 14 q-29 0-32-14z" fill="#ff9f1c"/>`,
    taco:`<path d="M12 74 a38 38 0 0 1 76 0z" fill="#ffc400"/>
      <circle cx="28" cy="44" r="9" fill="#2E9E5B"/><circle cx="46" cy="36" r="10" fill="#D93A2B"/>
      <circle cx="64" cy="38" r="9" fill="#2E9E5B"/><circle cx="76" cy="50" r="8" fill="#D93A2B"/>
      <path d="M20 66 a32 32 0 0 1 60 0" stroke="#f59e0b" stroke-width="4.4" fill="none" stroke-linecap="round"/>`
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${F[key]||""}</svg>`;
}

function foodIconSVG(icon, a, b){
  a = a || "#EE7B21"; b = b || "#D93A2B";
  const bowl = inner=>`<path d="M12 50 h76 q-3 32-38 32 q-35 0-38-32z" fill="${a}"/><ellipse cx="50" cy="50" rx="38" ry="10" fill="${b}"/>${inner}`;
  const plate = inner=>`<ellipse cx="50" cy="72" rx="38" ry="13" fill="#fff"/><ellipse cx="50" cy="69" rx="38" ry="13" fill="#DFF5F3"/>${inner}`;
  const I = {
    onigiri:`<path d="M50 16 L86 78 q-36 10-72 0z" fill="#fff7e0"/><path d="M36 62 h28 l4 16 q-18 5-36 0z" fill="#1F6F4A"/><circle cx="50" cy="44" r="6" fill="${b}"/>`,
    ramen:bowl(`<path d="M24 46 q8-8 16 0 q8 8 16 0 q8-8 16 0" stroke="#ffd166" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="36" cy="40" r="8" fill="#fff"/><circle cx="36" cy="40" r="3.6" fill="#F2B705"/><circle cx="64" cy="40" r="7" fill="${b}"/><path d="M62 18 L84 44 M74 14 L90 40" stroke="#7A3B00" stroke-width="4.4" stroke-linecap="round"/>`),
    tempura:plate(`<path d="M30 66 q-14-26 12-38 q20-9 30 8 q8 15-6 24 q-18 12-36 6z" fill="${a}"/><path d="M64 30 q14-14 24-10 q-4 12-16 16z" fill="${b}"/><path d="M36 58 q12-18 30-20" stroke="#fff3d6" stroke-width="5" fill="none" stroke-linecap="round"/>`),
    dango:`<path d="M50 88 V34" stroke="#9c5a00" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="26" r="14" fill="#E86A92"/><circle cx="50" cy="48" r="14" fill="#fff7e0"/><circle cx="50" cy="70" r="14" fill="#7FB069"/>`,
    taiyaki:`<path d="M18 50 q18-26 46-22 q22 3 24 22 q-2 19-24 22 q-28 4-46-22z" fill="${a}"/><path d="M20 50 L4 34 q-2 16 0 32z" fill="${b}"/><circle cx="72" cy="44" r="4" fill="#0F3D4D"/><path d="M38 36 q8 14 0 28 M54 34 q8 16 0 32" stroke="${b}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    shaomai:plate(`<path d="M24 70 l5-30 q21-10 42 0 l5 30z" fill="#ffd166"/><path d="M29 42 q21-12 42 0 q-6 10-21 10 q-15 0-21-10z" fill="${a}"/><circle cx="50" cy="38" r="7" fill="${b}"/>`),
    ricebowl:bowl(`<ellipse cx="50" cy="44" rx="30" ry="13" fill="#fff7e0"/><circle cx="36" cy="42" r="4.4" fill="#F2B705"/><circle cx="52" cy="38" r="4.4" fill="#2E9E5B"/><circle cx="66" cy="44" r="4.4" fill="${b}"/><circle cx="46" cy="48" r="4" fill="#EE7B21"/>`),
    mapo:bowl(`<rect x="28" y="34" width="16" height="14" rx="3" fill="#fff7e0"/><rect x="48" y="30" width="16" height="14" rx="3" fill="#fff7e0"/><rect x="62" y="40" width="14" height="13" rx="3" fill="#fff7e0"/><circle cx="40" cy="52" r="4" fill="#2E9E5B"/><circle cx="70" cy="32" r="4" fill="#2E9E5B"/>`),
    sesame:plate(`<circle cx="38" cy="56" r="17" fill="${a}"/><circle cx="64" cy="56" r="17" fill="${a}"/><g fill="#fff7e0"><circle cx="32" cy="50" r="2.2"/><circle cx="44" cy="60" r="2.2"/><circle cx="58" cy="50" r="2.2"/><circle cx="70" cy="60" r="2.2"/></g>`),
    pandabun:plate(`<circle cx="50" cy="54" r="26" fill="#fff"/><circle cx="30" cy="36" r="10" fill="#0F3D4D"/><circle cx="70" cy="36" r="10" fill="#0F3D4D"/><ellipse cx="41" cy="52" rx="6" ry="8" fill="#0F3D4D" transform="rotate(-18 41 52)"/><ellipse cx="59" cy="52" rx="6" ry="8" fill="#0F3D4D" transform="rotate(18 59 52)"/><circle cx="41" cy="50" r="2.2" fill="#fff"/><circle cx="59" cy="50" r="2.2" fill="#fff"/><ellipse cx="50" cy="63" rx="4.6" ry="3.4" fill="#0F3D4D"/>`),
    samosa:plate(`<path d="M50 18 L84 72 H16z" fill="${a}"/><path d="M50 18 L84 72 H50z" fill="${b}" opacity=".45"/><circle cx="44" cy="56" r="4" fill="#2E9E5B"/><circle cx="60" cy="62" r="4" fill="#D93A2B"/>`),
    naan:plate(`<path d="M28 24 q30-12 46 10 q12 20-6 34 q-22 14-42-2 q-16-22 2-42z" fill="${a}"/><circle cx="46" cy="42" r="5" fill="${b}" opacity=".6"/><circle cx="62" cy="56" r="5" fill="${b}" opacity=".6"/><circle cx="40" cy="60" r="4" fill="${b}" opacity=".6"/>`),
    chicken:plate(`<ellipse cx="44" cy="46" rx="24" ry="20" fill="${a}" transform="rotate(-24 44 46)"/><path d="M60 60 L80 80" stroke="#fff7e0" stroke-width="10" stroke-linecap="round"/><circle cx="84" cy="82" r="8" fill="#fff7e0"/><path d="M30 38 q10-8 22-4" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>`),
    lassi:`<path d="M30 22 h40 l-5 62 H35z" fill="${a}"/><path d="M30 22 h40 l-1.4 16 H31.4z" fill="#fff"/><path d="M58 8 L50 30" stroke="${b}" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="56" r="7" fill="${b}"/>`,
    gulab:bowl(`<circle cx="36" cy="42" r="12" fill="${a}"/><circle cx="58" cy="36" r="12" fill="${a}"/><circle cx="70" cy="50" r="11" fill="${b}"/><circle cx="32" cy="38" r="3" fill="#fff3d6"/><circle cx="54" cy="32" r="3" fill="#fff3d6"/>`),
    sandwich:`<path d="M14 38 q36-18 72 0 l-4 14 H18z" fill="${a}"/><path d="M16 54 q10 10 20 0 q10 10 20 0 q10 10 20 0 q6 6 10 2 l-2 10 H18z" fill="#2E9E5B"/><path d="M18 68 h64 q-4 14-32 14 q-28 0-32-14z" fill="${a}"/><path d="M34 34 q16-8 32 0" stroke="${b}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    lokum:plate(`<rect x="24" y="44" width="24" height="24" rx="6" fill="${a}"/><rect x="52" y="44" width="24" height="24" rx="6" fill="${b}"/><rect x="38" y="24" width="24" height="24" rx="6" fill="#E86A92"/><g fill="#fff"><circle cx="34" cy="54" r="2.4"/><circle cx="62" cy="54" r="2.4"/><circle cx="50" cy="34" r="2.4"/></g>`),
    baklava:plate(`<path d="M50 20 L82 50 L50 74 L18 50z" fill="${a}"/><path d="M50 30 L72 50 L50 66 L28 50z" fill="${b}"/><path d="M50 40 L62 50 L50 58 L38 50z" fill="#7FB069"/><circle cx="50" cy="50" r="4" fill="#1F6F4A"/>`),
    pide:plate(`<path d="M10 56 q40-30 80 0 q-40 26-80 0z" fill="${a}"/><path d="M22 56 q28-18 56 0 q-28 16-56 0z" fill="${b}"/><circle cx="50" cy="54" r="8" fill="#F2B705"/><circle cx="36" cy="58" r="3.4" fill="#2E9E5B"/><circle cx="64" cy="58" r="3.4" fill="#2E9E5B"/>`),
    dondurma:`<path d="M32 52 h36 L50 90z" fill="#e8a33d"/><path d="M36 62 l14 10 M64 62 L50 72" stroke="#c97b12" stroke-width="3.4"/><circle cx="50" cy="38" r="20" fill="${a}"/><circle cx="42" cy="30" r="4" fill="#fff" opacity=".8"/><circle cx="58" cy="44" r="3.4" fill="${b}"/>`,
    pasta:plate(`<path d="M24 62 q6-24 26-24 q20 0 26 24z" fill="#ffd166"/><path d="M30 52 q10-10 20 0 q10 10 20 0 M34 42 q8-8 16 0 q8 8 16 0" stroke="#f59e0b" stroke-width="4.4" fill="none" stroke-linecap="round"/><circle cx="40" cy="40" r="6" fill="${b}"/><circle cx="62" cy="44" r="6" fill="${b}"/><path d="M50 30 q4-8 12-8" stroke="#2E9E5B" stroke-width="4.4" fill="none" stroke-linecap="round"/>`),
    lasagna:plate(`<rect x="22" y="34" width="56" height="34" rx="6" fill="${a}"/><path d="M22 46 h56 M22 58 h56" stroke="${b}" stroke-width="6"/><path d="M28 34 q8 8 16 0 q8-8 16 0 q8 8 12 2" stroke="#fff3d6" stroke-width="5" fill="none" stroke-linecap="round"/>`),
    tiramisu:plate(`<path d="M24 70 V40 h52 v30z" fill="#fff7e0"/><path d="M24 40 h52 l-6-12 H30z" fill="${a}"/><path d="M24 55 h52" stroke="${b}" stroke-width="6"/><circle cx="50" cy="30" r="5" fill="#5a3200"/>`),
    gelato:`<path d="M34 54 h32 L50 90z" fill="#e8a33d"/><circle cx="40" cy="42" r="15" fill="${a}"/><circle cx="62" cy="42" r="15" fill="${b}"/><circle cx="51" cy="28" r="14" fill="#fff7e0"/><circle cx="51" cy="12" r="6" fill="#D93A2B"/>`,
    cannoli:plate(`<rect x="18" y="42" width="52" height="20" rx="10" fill="${a}" transform="rotate(-14 44 52)"/><rect x="34" y="56" width="52" height="20" rx="10" fill="${a}" transform="rotate(-14 60 66)"/><circle cx="24" cy="58" r="8" fill="#fff7e0"/><circle cx="82" cy="56" r="8" fill="#fff7e0"/><circle cx="24" cy="58" r="3" fill="${b}"/><circle cx="82" cy="56" r="3" fill="${b}"/>`),
    baguette:`<rect x="10" y="40" width="80" height="24" rx="12" fill="${a}" transform="rotate(-16 50 52)"/><path d="M30 38 l8 10 M48 34 l8 10 M66 30 l8 10" stroke="${b}" stroke-width="4.4" stroke-linecap="round"/>`,
    macaron:plate(`<ellipse cx="36" cy="50" rx="18" ry="13" fill="${a}"/><rect x="19" y="50" width="34" height="7" rx="3.5" fill="#fff"/><ellipse cx="66" cy="58" rx="18" ry="13" fill="${b}"/><rect x="49" y="58" width="34" height="7" rx="3.5" fill="#fff"/>`),
    crepe:plate(`<path d="M50 16 L82 72 H18z" fill="${a}"/><path d="M50 16 L82 72 H50z" fill="${b}" opacity=".35"/><circle cx="50" cy="34" r="9" fill="#fff"/><circle cx="50" cy="30" r="5" fill="#D93A2B"/>`),
    eclair:plate(`<rect x="16" y="42" width="68" height="24" rx="12" fill="${a}"/><path d="M20 50 q30-12 60 0 q-4 10-16 8 q-8 6-16 0 q-10 6-18-2 q-8 2-10-6z" fill="${b}"/>`),
    mille:plate(`<rect x="24" y="30" width="52" height="40" rx="5" fill="#fff7e0"/><path d="M24 43 h52 M24 57 h52" stroke="${a}" stroke-width="6"/><path d="M24 30 h52 v8 H24z" fill="#fff"/><circle cx="38" cy="26" r="6" fill="${b}"/><circle cx="58" cy="26" r="6" fill="#D93A2B"/>`),
    hotdog:`<path d="M14 44 q36-20 72 0 q4 22-10 30 H24 q-14-8-10-30z" fill="${a}"/><rect x="20" y="42" width="60" height="15" rx="7.5" fill="${b}"/><path d="M26 49 q8-7 16 0 q8 7 16 0 q8-7 16 0" stroke="#F2B705" stroke-width="4.4" fill="none" stroke-linecap="round"/>`,
    fries:`<path d="M28 44 h44 l-6 44 H34z" fill="${b}"/><g fill="${a}"><rect x="30" y="16" width="9" height="36" rx="4" transform="rotate(-10 34 34)"/><rect x="44" y="10" width="9" height="42" rx="4"/><rect x="58" y="16" width="9" height="36" rx="4" transform="rotate(10 62 34)"/></g><circle cx="50" cy="64" r="8" fill="#fff"/><path d="M50 58 l2 4 4.4.5-3.2 3 .8 4.4-4-2.2-4 2.2.8-4.4-3.2-3 4.4-.5z" fill="${b}"/>`,
    pancake:plate(`<ellipse cx="50" cy="64" rx="32" ry="12" fill="${a}"/><ellipse cx="50" cy="52" rx="30" ry="12" fill="#ffd166"/><ellipse cx="50" cy="40" rx="27" ry="11" fill="${a}"/><rect x="42" y="24" width="16" height="12" rx="3" fill="#fff3a6"/><path d="M34 36 q16 10 32 0" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>`),
    donut:`<circle cx="50" cy="52" r="34" fill="${a}"/><path d="M22 44 q10-18 30-16 q24 2 26 20 q-10 8-18 0 q-8 8-18 0 q-12 6-20-4z" fill="${b}"/><circle cx="50" cy="52" r="13" fill="#FFF9EE"/><g fill="#fff"><circle cx="36" cy="36" r="2.4"/><circle cx="62" cy="34" r="2.4"/><circle cx="70" cy="52" r="2.4"/><circle cx="32" cy="60" r="2.4"/></g>`,
    pie:plate(`<path d="M18 66 a34 34 0 0 1 64 0z" fill="${a}"/><path d="M30 50 l40 12 M70 50 L30 62 M50 36 v28" stroke="${b}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="32" r="7" fill="${b}"/>`),
    burrito:plate(`<rect x="16" y="40" width="68" height="28" rx="14" fill="${a}" transform="rotate(-12 50 54)"/><ellipse cx="76" cy="44" rx="11" ry="13" fill="#fff7e0" transform="rotate(-12 76 44)"/><circle cx="76" cy="44" r="4.4" fill="${b}"/><path d="M30 44 q10 10 22 8" stroke="${b}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`),
    nachos:plate(`<path d="M28 66 L44 34 L58 66z" fill="${a}"/><path d="M44 66 L62 30 L78 66z" fill="#ffd166"/><path d="M16 66 L32 40 L46 66z" fill="#f59e0b"/><circle cx="50" cy="52" r="6" fill="${b}"/><circle cx="66" cy="58" r="5" fill="#2E9E5B"/>`),
    churros:plate(`<g stroke="${a}" stroke-width="11" stroke-linecap="round"><path d="M34 72 L44 28"/><path d="M52 74 L58 26"/><path d="M68 72 L72 32"/></g><g stroke="${b}" stroke-width="3" stroke-linecap="round"><path d="M38 56 l8-3 M54 58 l8-3 M68 58 l7-3"/></g>`),
    flan:plate(`<path d="M28 70 l6-34 h32 l6 34z" fill="${a}"/><ellipse cx="50" cy="36" rx="17" ry="7" fill="${b}"/><circle cx="50" cy="26" r="7" fill="#D93A2B"/><path d="M50 20 q4-8 12-8" stroke="#2E7D4F" stroke-width="3.6" fill="none" stroke-linecap="round"/>`),

    sushiboat:`<path d="M4 64 q-3-15 8-19 q2 10 4 19z" fill="#8A4F22"/><path d="M96 64 q3-15-8-19 q-2 10-4 19z" fill="#8A4F22"/>
      <ellipse cx="50" cy="64" rx="46" ry="8.5" fill="#E3B878"/>
      <path d="M14 48 q-6-14 6-20 q8 10 2 20z" fill="#2E9E5B"/><path d="M86 48 q6-14-6-20 q-8 10-2 20z" fill="#2E9E5B"/>
      <g transform="translate(24 42) scale(.82)"><ellipse cx="0" cy="7" rx="11" ry="6" fill="#fff"/><path d="M-12 5 q2-12 12-12 q10 0 12 12 q-12 5-24 0z" fill="#EE7B21"/><path d="M-5 -4 q3 4 2 8 M4 -5 q2 5 1 10" stroke="#ffd1a8" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
      <g transform="translate(50 38) scale(.85)"><ellipse cx="0" cy="7" rx="11" ry="6" fill="#fff"/><rect x="-12" y="-11" width="24" height="14" rx="4" fill="#F2B705"/><rect x="-3" y="-11" width="6" height="20" fill="#1F3D2B"/></g>
      <g transform="translate(76 42) scale(.82)"><ellipse cx="0" cy="7" rx="11" ry="6" fill="#fff"/><path d="M-12 5 q2-12 12-12 q10 0 12 12 q-12 5-24 0z" fill="#F6A8B8"/><path d="M-6 -4 q3 4 2 8 M3 -5 q2 5 1 10" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
      <g transform="translate(35 52) scale(.92)"><ellipse cx="0" cy="7" rx="11" ry="6" fill="#fff"/><path d="M-12 5 q2-12 12-12 q10 0 12 12 q-12 5-24 0z" fill="#D93A2B"/><path d="M-4 -4 q3 4 2 8" stroke="#F08A8A" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
      <g transform="translate(65 52) scale(.92)"><ellipse cx="0" cy="7" rx="11" ry="6" fill="#fff"/><path d="M-12 5 q2-12 12-12 q10 0 12 12 q-12 5-24 0z" fill="#EE7B21"/><path d="M-4 -4 q3 4 2 8" stroke="#ffd1a8" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
      <g transform="translate(17 58)"><ellipse cx="0" cy="7" rx="11" ry="6" fill="#fff"/><path d="M-12 5 q2-12 12-12 q10 0 12 12 q-12 5-24 0z" fill="#FFF3D6"/><path d="M-5 -3 q5 3 10 0" stroke="#E8C98A" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
      <g transform="translate(50 57) scale(1.18)"><ellipse cx="0" cy="7" rx="11" ry="6" fill="#fff"/><path d="M-12 5 q2-12 12-12 q10 0 12 12 q-12 5-24 0z" fill="#C1272D"/><path d="M-5 -4 q3 4 2 8 M4 -5 q2 5 1 10" stroke="#E85D5D" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
      <g transform="translate(83 58)"><rect x="-11" y="-7" width="22" height="17" rx="4" fill="#1F3D2B"/><g fill="#F28C28"><circle cx="-6" cy="-8" r="4"/><circle cx="1" cy="-10" r="4.2"/><circle cx="7" cy="-7" r="3.8"/></g><g fill="#ffd1a8"><circle cx="-7" cy="-9" r="1.3"/><circle cx="0" cy="-11" r="1.3"/><circle cx="6" cy="-8" r="1.2"/></g></g>
      <path d="M4 64 L96 64 L84 87 q-34 9-68 0z" fill="#A8642F"/>
      <path d="M4 64 q46 11 92 0 l-2.6 7.4 q-43.4 10-86.8 0z" fill="#C97B3D"/>
      <path d="M14 78 q36 8 72 0 M20 85 q30 6 60 0" stroke="#7A4B21" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M12 22 l1.8 4.6 4.6 1.8-4.6 1.8L12 35l-1.8-4.8-4.6-1.8 4.6-1.8z" fill="#F2B705"/>
      <path d="M90 16 l1.5 3.8 3.8 1.5-3.8 1.5L90 26.6l-1.5-3.8-3.8-1.5 3.8-1.5z" fill="#F2B705"/>`,
    takoyaki:plate(`<circle cx="34" cy="56" r="15" fill="${a}"/><circle cx="58" cy="48" r="15" fill="${a}"/><circle cx="66" cy="66" r="14" fill="${a}"/><path d="M24 50 q10 7 20 0 M48 42 q10 7 20 0 M56 60 q10 7 20 0" stroke="${b}" stroke-width="4.4" fill="none" stroke-linecap="round"/><circle cx="40" cy="44" r="3" fill="#2E9E5B"/><circle cx="64" cy="38" r="3" fill="#2E9E5B"/>`),
    dorayaki:plate(`<ellipse cx="50" cy="58" rx="30" ry="17" fill="${a}"/><ellipse cx="50" cy="48" rx="30" ry="17" fill="#e8a33d"/><path d="M22 52 q28 12 56 0" stroke="${b}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="40" cy="42" r="3" fill="#fff3d6"/><circle cx="60" cy="40" r="3" fill="#fff3d6"/>`),
    parfait:`<path d="M30 34 h40 l-7 44 q-13 8-26 0z" fill="#DFF5F3"/><path d="M33 52 h34 l-3 18 q-14 6-28 0z" fill="${a}"/><circle cx="50" cy="30" r="17" fill="#7FB069"/><circle cx="38" cy="38" r="11" fill="#a8d08d"/><circle cx="62" cy="38" r="11" fill="#fff7e0"/><path d="M62 10 l8 22" stroke="${b}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="16" r="6" fill="#D93A2B"/>`,
    xiaolongbao:plate(`<path d="M18 70 a16 16 0 0 1 32 0z" fill="#fff7e0"/><path d="M50 70 a16 16 0 0 1 32 0z" fill="#fff7e0"/><path d="M34 48 a16 16 0 0 1 32 0z" fill="#fff"/><path d="M50 32 q3-6 8-6 M30 54 q2-5 6-6 M66 54 q2-5 6-6" stroke="${a}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="50" cy="40" r="3.4" fill="${b}"/>`),
    duck:plate(`<ellipse cx="48" cy="56" rx="30" ry="18" fill="${a}"/><circle cx="76" cy="38" r="11" fill="${a}"/><path d="M85 38 l13 4-13 5z" fill="#F2B705"/><circle cx="79" cy="35" r="2.6" fill="#0F3D4D"/><path d="M28 50 q18-12 38-4" stroke="${b}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="34" cy="70" r="5" fill="#2E9E5B"/><circle cx="48" cy="73" r="5" fill="#2E9E5B"/>`),
    mooncake:plate(`<circle cx="50" cy="54" r="27" fill="${a}"/><circle cx="50" cy="54" r="19" fill="none" stroke="${b}" stroke-width="4"/><path d="M50 40 l3.4 7 7.6 1-5.5 5.3 1.4 7.5-6.9-3.7-6.9 3.7 1.4-7.5L39 48l7.6-1z" fill="${b}"/>`),
    padthai:plate(`<path d="M24 62 q6-22 26-22 q20 0 26 22z" fill="#ffd166"/><path d="M30 54 q10-9 20 0 q10 9 20 0 M36 44 q7-7 14 0 q7 7 14 0" stroke="#f59e0b" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M66 34 q12-8 18 2 q-8 8-18 4z" fill="#EE7B21"/><circle cx="38" cy="40" r="4" fill="#2E9E5B"/><circle cx="56" cy="36" r="4" fill="#D93A2B"/><path d="M20 66 a16 10 0 0 1 14-8" stroke="#7FB069" stroke-width="5" fill="none" stroke-linecap="round"/>`),
    tomyum:bowl(`<ellipse cx="50" cy="46" rx="30" ry="11" fill="#EE7B21"/><path d="M60 34 q14-10 20 0 q-8 10-20 6z" fill="#F28C28"/><circle cx="38" cy="44" r="5" fill="#D93A2B"/><circle cx="52" cy="50" r="5" fill="#fff7e0"/><path d="M30 40 q6-8 14-6" stroke="#2E9E5B" stroke-width="4.4" fill="none" stroke-linecap="round"/>`),
    greencurry:bowl(`<ellipse cx="50" cy="46" rx="30" ry="11" fill="#7FB069"/><circle cx="38" cy="44" r="5.4" fill="#2E7D4F"/><circle cx="56" cy="40" r="5.4" fill="#D93A2B"/><circle cx="66" cy="48" r="5" fill="#fff7e0"/><path d="M30 38 q8-8 18-6" stroke="#1F6F4A" stroke-width="4.4" fill="none" stroke-linecap="round"/>`),
    satay:plate(`<path d="M26 84 L52 30 M46 86 L68 34 M64 84 L82 40" stroke="#9c5a00" stroke-width="4.4" stroke-linecap="round"/><g fill="${a}"><rect x="38" y="34" width="17" height="14" rx="5" transform="rotate(24 46 41)"/><rect x="56" y="38" width="17" height="14" rx="5" transform="rotate(24 64 45)"/><rect x="70" y="44" width="16" height="13" rx="5" transform="rotate(24 78 50)"/></g><ellipse cx="32" cy="70" rx="13" ry="9" fill="${b}"/>`),
    mangorice:plate(`<ellipse cx="38" cy="60" rx="20" ry="13" fill="#fff"/><path d="M56 44 q20-6 26 10 q-14 14-30 6z" fill="#F2B705"/><path d="M62 50 l14 6 M70 44 l6 12" stroke="#EE7B21" stroke-width="3.6" stroke-linecap="round"/><circle cx="36" cy="52" r="3" fill="#2E9E5B"/>`),
    coconut:`<path d="M34 54 h32 L50 90z" fill="#e8a33d"/><circle cx="50" cy="40" r="21" fill="#fff"/><path d="M32 34 q18-14 36 0 q-4 10-18 10 q-14 0-18-10z" fill="#7A4B21"/><circle cx="50" cy="24" r="6" fill="#D93A2B"/><path d="M66 16 l6 18" stroke="${b}" stroke-width="5" stroke-linecap="round"/>`,
    biryani:bowl(`<ellipse cx="50" cy="44" rx="30" ry="13" fill="#ffd166"/><circle cx="36" cy="42" r="4.4" fill="#EE7B21"/><circle cx="52" cy="38" r="4.4" fill="#D93A2B"/><circle cx="66" cy="44" r="4.4" fill="#2E9E5B"/><ellipse cx="50" cy="34" rx="9" ry="7" fill="#fff"/><circle cx="50" cy="34" r="3.4" fill="#F2B705"/>`),
    risotto:plate(`<ellipse cx="50" cy="60" rx="30" ry="15" fill="#fff7e0"/><circle cx="38" cy="54" r="4.4" fill="${a}"/><circle cx="56" cy="50" r="4.4" fill="#2E9E5B"/><circle cx="64" cy="60" r="4.4" fill="${b}"/><path d="M44 44 q6-8 14-6" stroke="#2E9E5B" stroke-width="4.4" fill="none" stroke-linecap="round"/>`),
    quiche:plate(`<path d="M18 66 a34 34 0 0 1 64 0z" fill="#ffd166"/><path d="M18 66 h64" stroke="#e08a00" stroke-width="7" stroke-linecap="round"/><circle cx="38" cy="52" r="5" fill="${b}"/><circle cx="58" cy="46" r="5" fill="#2E9E5B"/><circle cx="66" cy="58" r="5" fill="#EE7B21"/>`),
    ratatouille:bowl(`<ellipse cx="50" cy="46" rx="30" ry="11" fill="#C1272D"/><circle cx="34" cy="44" r="7" fill="#7B5EA7"/><circle cx="50" cy="40" r="7" fill="#EE7B21"/><circle cx="66" cy="44" r="7" fill="#2E9E5B"/><circle cx="42" cy="52" r="6" fill="#F2B705"/><circle cx="60" cy="52" r="6" fill="#D93A2B"/>`),
    paella:`<ellipse cx="50" cy="58" rx="38" ry="20" fill="#1c1c28"/><ellipse cx="50" cy="54" rx="34" ry="17" fill="#F2B705"/><path d="M8 54 h-4 M92 54 h4" stroke="#1c1c28" stroke-width="6" stroke-linecap="round"/><path d="M62 42 q12-8 18 2 q-8 8-18 4z" fill="#EE7B21"/><circle cx="36" cy="50" r="5" fill="#D93A2B"/><circle cx="50" cy="60" r="5" fill="#2E9E5B"/><path d="M28 60 q8-6 16-2" stroke="#EE7B21" stroke-width="4.4" fill="none" stroke-linecap="round"/>`,
    omelette:plate(`<path d="M18 68 a34 30 0 0 1 64 0z" fill="#F2B705"/><circle cx="38" cy="52" r="5" fill="#ffd166"/><circle cx="58" cy="46" r="5" fill="#ffd166"/><circle cx="66" cy="60" r="4.4" fill="#EE7B21"/><path d="M26 62 q24-10 48 0" stroke="#e08a00" stroke-width="4.4" fill="none" stroke-linecap="round"/>`),
    croqueta:plate(`<ellipse cx="36" cy="58" rx="16" ry="12" fill="${a}" transform="rotate(-18 36 58)"/><ellipse cx="62" cy="52" rx="16" ry="12" fill="${a}" transform="rotate(14 62 52)"/><ellipse cx="52" cy="70" rx="16" ry="11" fill="#e8a33d"/><g fill="#fff3d6"><circle cx="32" cy="54" r="2.4"/><circle cx="60" cy="48" r="2.4"/><circle cx="50" cy="66" r="2.4"/></g>`),
    gazpacho:bowl(`<ellipse cx="50" cy="46" rx="30" ry="11" fill="#D93A2B"/><circle cx="38" cy="44" r="5" fill="#2E9E5B"/><circle cx="56" cy="42" r="5" fill="#fff7e0"/><circle cx="66" cy="50" r="4.4" fill="#F2B705"/><path d="M64 30 l10-14" stroke="#2E7D4F" stroke-width="5" stroke-linecap="round"/>`),
    popcorn:`<path d="M28 40 h44 l-6 48 H34z" fill="#fff"/><path d="M38 40 l3 48 M62 40 l-3 48" stroke="${b}" stroke-width="7"/><g fill="#fff7e0"><circle cx="34" cy="34" r="11"/><circle cx="50" cy="26" r="13"/><circle cx="66" cy="34" r="11"/><circle cx="42" cy="38" r="10"/><circle cx="60" cy="38" r="10"/></g><circle cx="50" cy="30" r="3.4" fill="#F2B705"/>`,
    quesadilla:plate(`<path d="M14 68 a38 38 0 0 1 72 0z" fill="${a}"/><path d="M24 62 a28 28 0 0 1 52 0" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="40" cy="52" r="4.4" fill="${b}"/><circle cx="60" cy="46" r="4.4" fill="#2E9E5B"/>`)
  };
  const legacy = {sushi:"sushi",gyoza:"gyoza",curry:"curry",kebab:"kebab",pizza:"pizza",croissant:"croissant",burger:"burger",taco:"taco"};
  if(legacy[icon]) return foodSVG(legacy[icon]);
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${I[icon]||I.donut}</svg>`;
}
function flagSVG(id){
  /* National flags drawn to their real construction (2026-12-31):
     official colours, stripe ratios, star counts/positions, and for
     Spain the coat of arms (crown, Pillars of Hercules, quartered
     shield) offset toward the hoist -- not a plain red square.
     This one function feeds every flag in the app: map pins, cards,
     passport, route, HUD, badges, world card. */
  const star=(cx,cy,r,rot)=>{let d="";for(let i=0;i<10;i++){const a=(rot||-90)*Math.PI/180+i*Math.PI/5,rr=i%2?r*0.382:r;d+=(i?"L":"M")+(cx+rr*Math.cos(a)).toFixed(2)+" "+(cy+rr*Math.sin(a)).toFixed(2);}return d+"Z";};
  const toward=(cx,cy)=>Math.atan2(10-cy,10-cx)*180/Math.PI; /* China small stars point at the big star */
  let usStars="";for(let row=0;row<9;row++){const n=row%2?5:6;for(let i=0;i<n;i++){const x=row%2?4.8+i*3.85:2.9+i*3.85,y=2.4+row*2.1;usStars+=`<path d="${star(x,y,1.05)}" fill="#fff"/>`;}}
  let usStripes="";for(let i=0;i<13;i+=2)usStripes+=`<rect y="${(i*40/13).toFixed(2)}" width="60" height="${(40/13).toFixed(2)}" fill="#B22234"/>`;
  let spokes="";for(let i=0;i<24;i++){const a=i*Math.PI/12;spokes+=`<line x1="30" y1="20" x2="${(30+5.4*Math.cos(a)).toFixed(2)}" y2="${(20+5.4*Math.sin(a)).toFixed(2)}"/>`;}
  const spainCoat=`
    <g>
      <rect x="11.6" y="14.6" width="2.3" height="12.6" fill="#E8E4DA" stroke="#8A6D2F" stroke-width=".45"/>
      <rect x="26.1" y="14.6" width="2.3" height="12.6" fill="#E8E4DA" stroke="#8A6D2F" stroke-width=".45"/>
      <rect x="11.2" y="13.4" width="3.1" height="1.5" fill="#F1BF00" stroke="#8A6D2F" stroke-width=".4"/>
      <rect x="25.7" y="13.4" width="3.1" height="1.5" fill="#F1BF00" stroke="#8A6D2F" stroke-width=".4"/>
      <path d="M11 17.5 q2.6 1.6 3.4 4.2 l-1.7.8 q-.8-2.4-2.6-3.6z" fill="#AA151B"/>
      <path d="M29 17.5 q-2.6 1.6-3.4 4.2 l1.7.8 q.8-2.4 2.6-3.6z" fill="#AA151B"/>
      <path d="M15.4 15.6 h9.2 v7.6 q0 4.6-4.6 5.9 q-4.6-1.3-4.6-5.9z" fill="#fff" stroke="#8A6D2F" stroke-width=".55"/>
      <path d="M15.4 15.6 h4.6 v5.6 h-4.6z" fill="#AA151B"/>
      <path d="M16.4 20.4 v-3.2 h.9 v-1h.9 v1h.9v-1h.9v1h.9v3.2z" fill="#F1BF00"/>
      <path d="M22.1 16.6 q1.9-.4 2 1.3 q.9.5.2 1.6 l-.8.4 q.7 1-.1 1.9 l-1 .1 q-.2-1.1-1-1.5 q-.9.3-1.1-.7 q.8-.6.5-1.5 q-.6-1.2 1.3-1.6z" fill="#C65B8F"/>
      <path d="M15.4 21.2 h4.6 v2 q0 4.2 0 4.2 q-2.3-.7-3.4-2.4 q-1.2-1.6-1.2-3.8z" fill="#F1BF00"/>
      <path d="M16.7 21.2 h1.1 v5.2 h-1.1zM18.9 21.2 h1.1 v4.6 h-1.1z" fill="#AA151B"/>
      <path d="M20 21.2 h4.6 v2 q0 3.2-2.2 4.8 q-1.4.9-2.4 1.1z" fill="#AA151B"/>
      <path d="M20.5 21.7 l3.6 4.4 M24.1 21.7 l-3.6 4.4 M22.3 21.4 v5.6 M20.3 24 h4" stroke="#F1BF00" stroke-width=".55" fill="none"/>
      <ellipse cx="20" cy="21.2" rx="1.75" ry="2.1" fill="#1B3A8C" stroke="#F1BF00" stroke-width=".4"/>
      <circle cx="20" cy="20.3" r=".55" fill="#F1BF00"/><circle cx="19.1" cy="21.8" r=".5" fill="#F1BF00"/><circle cx="20.9" cy="21.8" r=".5" fill="#F1BF00"/>
      <circle cx="20" cy="28.6" r=".85" fill="#C65B8F"/><path d="M19.4 27.9 q.6-.8 1.2 0" stroke="#2E7D4F" stroke-width=".6" fill="none"/>
      <path d="M15.9 15.4 l.5-3.1 1.6 1.9 2-2.7 2 2.7 1.6-1.9.5 3.1z" fill="#F1BF00" stroke="#8A6D2F" stroke-width=".45"/>
      <path d="M16.6 14.6 q3.4-2.3 6.8 0 l-.5 1 q-2.9-1.7-5.8 0z" fill="#AA151B"/>
      <circle cx="20" cy="11" r=".7" fill="#F1BF00" stroke="#8A6D2F" stroke-width=".35"/>
    </g>`;
  const F = {
    japan:`<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#BC002D"/>`,
    china:`<rect width="60" height="40" fill="#DE2910"/><path d="${star(10,10,6)}" fill="#FFDE00"/>`+
      [[20,4],[24,8],[24,14],[20,18]].map(([x,y])=>`<path d="${star(x,y,2,toward(x,y))}" fill="#FFDE00"/>`).join(""),
    thailand:`<rect width="60" height="40" fill="#fff"/><rect width="60" height="6.67" fill="#A51931"/><rect y="13.33" width="60" height="13.33" fill="#2D2A4A"/><rect y="33.33" width="60" height="6.67" fill="#A51931"/>`,
    india:`<rect width="60" height="40" fill="#fff"/><rect width="60" height="13.33" fill="#FF9932"/><rect y="26.67" width="60" height="13.33" fill="#138808"/><circle cx="30" cy="20" r="5.7" fill="none" stroke="#000080" stroke-width="1.5"/><g stroke="#000080" stroke-width=".5">${spokes}</g><circle cx="30" cy="20" r="1.25" fill="#000080"/>`,
    turkey:`<rect width="60" height="40" fill="#E30A17"/><circle cx="21.5" cy="20" r="10" fill="#fff"/><circle cx="24" cy="20" r="8" fill="#E30A17"/><path d="${star(35.5,20,5,180)}" fill="#fff"/>`,
    italy:`<rect width="60" height="40" fill="#F4F5F0"/><rect width="20" height="40" fill="#008C45"/><rect x="40" width="20" height="40" fill="#CD212A"/>`,
    france:`<rect width="60" height="40" fill="#fff"/><rect width="20" height="40" fill="#0055A4"/><rect x="40" width="20" height="40" fill="#EF4135"/>`,
    spain:`<rect width="60" height="40" fill="#F1BF00"/><rect width="60" height="10" fill="#AA151B"/><rect y="30" width="60" height="10" fill="#AA151B"/>${spainCoat}`,
    america:`<rect width="60" height="40" fill="#fff"/>${usStripes}<rect width="24" height="21.54" fill="#3C3B6E"/>${usStars}`
  };
  return `<span class="flag" aria-hidden="true"><svg viewBox="0 0 60 40">${F[id]||""}<rect width="60" height="40" rx="6" fill="none" stroke="#0F3D4D" stroke-width="2.4"/></svg></span>`;
}
function countryBadgeHTML(c, cls){
  return `<span class="country-badge ${cls||""}">${flagSVG(c.id)}<span>${c.name}</span>${c.localName[0]===c.name?"":`<small>${c.localName[0]}</small>`}</span>`;
}
function landmarkSVG(key){
  const L = {
    fuji:`<circle cx="78" cy="24" r="11" fill="#F6C445"/>
      <path d="M8 84 L40 30 q10-8 20 0 L92 84z" fill="#7EC8E3"/>
      <path d="M40 30 q10-8 20 0 l7 12 q-7-5-12 1 q-5-6-10 0 q-5-6-12-1z" fill="#fff"/>
      <path d="M14 84 h72" stroke="#2E9E5B" stroke-width="7" stroke-linecap="round"/>
      <path d="M76 84 V62 M90 84 V62 M70 60 h26 M73 70 h20" stroke="#D93A2B" stroke-width="5" stroke-linecap="round"/>`,
    wall:`<path d="M4 78 q24-16 46-8 q24 8 46-6 v20 H4z" fill="#2E9E5B"/>
      <path d="M6 66 q22-14 44-7 q22 7 44-5 l0 12 q-22 11-44 4 q-22-6-44 8z" fill="#d99a4e"/>
      <path d="M14 44 h16 v26 H14z M70 34 h16 v28 H70z" fill="#c98d54"/>
      <path d="M12 44 h20 M68 34 h20" stroke="#8a6a3b" stroke-width="6"/>
      <rect x="19" y="52" width="6" height="10" fill="#5a3200"/><rect x="75" y="42" width="6" height="10" fill="#5a3200"/>`,
    taj:`<path d="M50 12 q16 14 13 30 H37 q-3-16 13-30z" fill="#fff7e0"/><path d="M50 12 V5" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="5" r="3" fill="#f59e0b"/>
      <rect x="32" y="42" width="36" height="34" fill="#F6C445"/>
      <path d="M43 76 V58 q7-9 14 0 v18z" fill="#5b7fff"/>
      <rect x="14" y="34" width="7" height="42" fill="#F6C445"/><rect x="79" y="34" width="7" height="42" fill="#F6C445"/>
      <path d="M11 34 q6-10 13 0z M76 34 q6-10 13 0z" fill="#fff7e0"/>
      <path d="M8 82 h84" stroke="#2E9E5B" stroke-width="7" stroke-linecap="round"/>`,
    mosque:`<path d="M50 20 q20 12 18 30 H32 q-2-18 18-30z" fill="#0E7C8C"/>
      <path d="M50 20 v-9" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
      <path d="M56 6 a7 7 0 1 0 4 12 a9 9 0 1 1-4-12z" fill="#F4B400"/>
      <rect x="28" y="50" width="44" height="28" fill="#ffe0a3"/>
      <path d="M42 78 V64 q8-9 16 0 v14z" fill="#0E7C8C"/>
      <rect x="10" y="26" width="6" height="52" fill="#ffe0a3"/><rect x="84" y="26" width="6" height="52" fill="#ffe0a3"/>
      <path d="M8 26 L13 12 l5 14z M82 26 l5-14 5 14z" fill="#0E7C8C"/>
      <path d="M6 84 h88" stroke="#2E9E5B" stroke-width="7" stroke-linecap="round"/>`,
    colosseum:`<path d="M14 84 V38 q36-16 72 0 v46z" fill="#e8a33d"/>
      <path d="M14 52 q36-14 72 0 M14 68 q36-13 72 0" stroke="#c97b12" stroke-width="4" fill="none"/>
      <path d="M24 84 V62 q6-7 12 0 v22z M44 84 V58 q6-7 12 0 v26z M64 84 V62 q6-7 12 0 v22z" fill="#7a3b00"/>
      <path d="M26 48 v-6 q5-5 10 0 v6z M45 44 v-6 q5-5 10 0 v6z M64 48 v-6 q5-5 10 0 v6z" fill="#7a3b00"/>
      <path d="M8 88 h84" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,
    eiffel:`<path d="M50 6 L72 86 H60 L54 62 H46 L40 86 H28z" fill="#6a4a8a"/>
      <path d="M40 86 q10-14 20 0z" fill="#CDEEEC"/>
      <path d="M38 58 h24 M43 40 h14 M46 26 h8" stroke="#0B5563" stroke-width="5"/>
      <path d="M44 40 L58 58 M56 40 L42 58" stroke="#0B5563" stroke-width="3.4"/>
      <circle cx="50" cy="6" r="3.6" fill="#F4B400"/>
      <path d="M10 88 h80" stroke="#2E9E5B" stroke-width="7" stroke-linecap="round"/>`,
    liberty:`<path d="M50 26 q14 4 16 22 l4 34 H30 l4-34 q2-18 16-22z" fill="#2FA8B0"/>
      <circle cx="50" cy="20" r="9" fill="#2FA8B0"/>
      <path d="M42 14 l-4-9 M47 12 l-1-10 M53 12 l2-10 M58 14 l5-8" stroke="#2FA8B0" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M62 34 L80 16" stroke="#2FA8B0" stroke-width="8" stroke-linecap="round"/>
      <path d="M80 4 q7 8 0 14 q-7-6 0-14z" fill="#EE7B21"/>
      <rect x="26" y="82" width="48" height="9" rx="3" fill="#d99a4e"/>`,

    thaitemple:`<path d="M50 6 L62 44 H38z" fill="#F2B705"/><path d="M50 6 L62 44 H50z" fill="#D96C00"/>
      <path d="M26 84 V52 L50 38 L74 52 V84z" fill="#FFF3D6"/>
      <path d="M18 54 L50 34 L82 54 l-6 6 L50 44 L24 60z" fill="#C1272D"/>
      <path d="M42 84 V64 q8-9 16 0 v20z" fill="#0E7C8C"/>
      <path d="M8 88 h84" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,
    elephant:`<ellipse cx="46" cy="56" rx="30" ry="24" fill="#8FA3BF"/>
      <circle cx="74" cy="44" r="17" fill="#8FA3BF"/><ellipse cx="66" cy="42" rx="10" ry="13" fill="#B8C6DB"/>
      <path d="M86 52 q10 16 2 28" stroke="#8FA3BF" stroke-width="10" fill="none" stroke-linecap="round"/>
      <circle cx="78" cy="40" r="3" fill="#0F3D4D"/>
      <path d="M30 76 v12 M58 76 v12" stroke="#8FA3BF" stroke-width="11" stroke-linecap="round"/>
      <path d="M28 40 q18-14 36-2 l-4 12 q-14-8-28 0z" fill="#D93A2B"/><circle cx="46" cy="38" r="4.4" fill="#F2B705"/>
      <path d="M6 92 h88" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,
    tropical:`<path d="M50 92 q-2-34 4-52" stroke="#7A3B00" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M54 42 q-26-20-42-8 q16 16 42 8z M54 42 q26-20 42-8 q-16 16-42 8z M54 40 q-6-26 8-36 q10 18-8 36z" fill="#2E9E5B"/>
      <g fill="#E86A92"><circle cx="26" cy="80" r="7"/><circle cx="38" cy="86" r="7"/><circle cx="70" cy="82" r="7"/></g>
      <circle cx="26" cy="80" r="2.6" fill="#F2B705"/><circle cx="70" cy="82" r="2.6" fill="#F2B705"/>
      <path d="M6 94 h88" stroke="#2E7D4F" stroke-width="6" stroke-linecap="round"/>`,
    sagrada:`<path d="M22 88 V34 q6-16 12 0 v54z M42 88 V20 q8-18 16 0 v68z M64 88 V34 q6-16 12 0 v54z" fill="#e8a33d"/>
      <path d="M28 18 l6-12 6 12z M50 4 l8-4 2 12z M70 18 l6-12 6 12z" fill="#C1440E"/>
      <circle cx="50" cy="40" r="8" fill="#FFF3D6"/><path d="M50 32 v16 M42 40 h16" stroke="#C1440E" stroke-width="3"/>
      <path d="M44 88 V68 q6-8 12 0 v20z" fill="#7A3B00"/>
      <path d="M8 92 h84" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,
    windmill:`<path d="M38 90 L46 40 h12 l6 50z" fill="#FFF3D6"/>
      <path d="M52 38 L52 8 M52 38 L82 38 M52 38 L52 68 M52 38 L22 38" stroke="#7A3B00" stroke-width="6" stroke-linecap="round"/>
      <path d="M52 10 h14 v12 H52z M80 38 v14 H68 V38z M52 66 H38 V54 h14z M24 38 V24 h14v14z" fill="#fff" stroke="#c9a86a" stroke-width="2.4"/>
      <circle cx="52" cy="38" r="6" fill="#C1272D"/>
      <path d="M46 90 V74 q6-7 12 0 v16z" fill="#7A3B00"/>
      <path d="M6 94 h88" stroke="#7FB069" stroke-width="7" stroke-linecap="round"/>`,
    flamenco:`<rect x="12" y="40" width="30" height="48" fill="#F6C445"/><rect x="46" y="30" width="34" height="58" fill="#FFF3D6"/>
      <path d="M8 42 L27 26 L46 42z M42 32 L63 14 L84 32z" fill="#C1272D"/>
      <rect x="20" y="58" width="13" height="30" rx="6" fill="#7A3B00"/><rect x="56" y="50" width="14" height="38" rx="7" fill="#7A3B00"/>
      <g fill="#E86A92"><circle cx="18" cy="50" r="4.4"/><circle cx="36" cy="50" r="4.4"/><circle cx="52" cy="42" r="4.4"/><circle cx="74" cy="42" r="4.4"/></g>
      <path d="M6 92 h88" stroke="#C97B12" stroke-width="6" stroke-linecap="round"/>`,
    pisa:`<g transform="rotate(9 50 60)"><rect x="36" y="22" width="28" height="66" rx="6" fill="#FFF3D6"/>
      <path d="M36 38 h28 M36 54 h28 M36 70 h28" stroke="#c9a86a" stroke-width="4"/>
      <path d="M44 88 V74 q6-7 12 0 v14z" fill="#7A3B00"/><circle cx="50" cy="30" r="5" fill="#8FD8DC"/></g>
      <path d="M34 22 q16-14 32 0z" fill="#C1272D"/>
      <path d="M8 92 h84" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,
    venice:`<rect x="10" y="26" width="26" height="44" fill="#F0A6BC"/><rect x="62" y="20" width="28" height="50" fill="#F6C445"/>
      <path d="M6 28 L23 14 L40 28z M58 22 L76 8 L94 22z" fill="#C1272D"/>
      <rect x="19" y="44" width="9" height="26" rx="4.5" fill="#0E7C8C"/><rect x="71" y="40" width="10" height="30" rx="5" fill="#0E7C8C"/>
      <path d="M4 78 q46-14 92 0 v14 H4z" fill="#2FA8B0"/>
      <path d="M30 72 q20 10 40 0 l-6 8 H38z" fill="#1c1c28"/><path d="M50 72 V54" stroke="#7A3B00" stroke-width="4.4" stroke-linecap="round"/>
      <circle cx="50" cy="50" r="5" fill="#F2C6D8"/><path d="M42 58 h16 l3 12 H39z" fill="#D93A2B"/>`,
    arc:`<path d="M22 88 V26 h56 v62 H62 V56 q-12-14-24 0 v32z" fill="#e8c98a"/>
      <rect x="16" y="16" width="68" height="12" rx="3" fill="#d99a4e"/>
      <circle cx="50" cy="38" r="7" fill="#FFF3D6"/><path d="M28 66 h8 M64 66 h8" stroke="#c97b12" stroke-width="5" stroke-linecap="round"/>
      <path d="M8 92 h84" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,
    mont:`<path d="M14 90 L36 52 h28 l22 38z" fill="#8FA3BF"/>
      <path d="M34 54 V34 l16-22 16 22 v20z" fill="#FFF3D6"/>
      <path d="M50 12 V4" stroke="#F2B705" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="4" r="3.4" fill="#F2B705"/>
      <path d="M43 54 V42 q7-8 14 0 v12z" fill="#0E7C8C"/>
      <path d="M4 92 q24-10 46 0 q24 10 46 0" stroke="#2FA8B0" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    lavender:`<path d="M6 92 q44-30 88 0z" fill="#7FB069"/>
      <g stroke="#7B5EA7" stroke-width="6" stroke-linecap="round"><path d="M24 84 V58 M40 80 V50 M56 80 V50 M72 84 V58"/></g>
      <g fill="#9B7ED9"><circle cx="24" cy="52" r="8"/><circle cx="40" cy="44" r="9"/><circle cx="56" cy="44" r="9"/><circle cx="72" cy="52" r="8"/></g>
      <circle cx="84" cy="18" r="10" fill="#F2B705"/>`,
    pyramid:`<path d="M50 14 L88 84 H12z" fill="#e08a00"/>
      <path d="M50 14 L88 84 H50z" fill="#c97b12"/>
      <path d="M40 34 h20 M32 50 h36 M24 66 h52" stroke="#9c6500" stroke-width="4.4"/>
      <rect x="43" y="8" width="14" height="12" fill="#c97b12"/>
      <path d="M45 84 V68 h10 v16z" fill="#5a3200"/>
      <circle cx="84" cy="20" r="9" fill="#EE7B21"/>`,
    pagoda:`<path d="M50 4 v10" stroke="#7A3B00" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="4" r="3.4" fill="#F2B705"/>
      <path d="M28 24 q22-12 44 0 l-6 7 H34z M24 42 q26-13 52 0 l-7 7 H31z M20 61 q30-14 60 0 l-8 7 H28z" fill="#0F3D4D"/>
      <rect x="38" y="24" width="24" height="12" fill="#C1272D"/><rect x="35" y="42" width="30" height="13" fill="#FFF3D6"/><rect x="32" y="61" width="36" height="27" fill="#C1272D"/>
      <path d="M44 88 V74 q6-7 12 0 v14z" fill="#5a3200"/>
      <path d="M6 92 h88" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,
    sakura:`<path d="M48 94 q-2-30 6-48" stroke="#7A3B00" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M52 58 Q34 48 24 34 M54 50 Q70 42 78 28" stroke="#7A3B00" stroke-width="6" fill="none" stroke-linecap="round"/>
      <g fill="#F2A0C0"><circle cx="24" cy="30" r="15"/><circle cx="44" cy="20" r="17"/><circle cx="66" cy="24" r="16"/><circle cx="80" cy="38" r="13"/><circle cx="54" cy="38" r="15"/></g>
      <g fill="#FBD3E2"><circle cx="36" cy="24" r="6"/><circle cx="62" cy="20" r="6"/><circle cx="74" cy="34" r="5"/></g>
      <g fill="#F2A0C0"><circle cx="18" cy="62" r="4"/><circle cx="84" cy="66" r="4"/><circle cx="66" cy="78" r="3.4"/><circle cx="30" cy="80" r="3.4"/></g>
      <path d="M6 94 h88" stroke="#7FB069" stroke-width="6" stroke-linecap="round"/>`,
    lantern:`<path d="M50 2 v10" stroke="#7A3B00" stroke-width="4" stroke-linecap="round"/>
      <rect x="38" y="12" width="24" height="8" rx="3" fill="#F2B705"/>
      <ellipse cx="50" cy="46" rx="30" ry="27" fill="#D93A2B"/>
      <path d="M50 19 v54 M32 26 q-8 20 0 40 M68 26 q8 20 0 40" stroke="#A81F14" stroke-width="3.4" fill="none"/>
      <circle cx="50" cy="46" r="10" fill="#F2B705"/><path d="M50 39 l2.2 4.6 5 .6-3.7 3.4 1 4.9-4.5-2.5-4.5 2.5 1-4.9-3.7-3.4 5-.6z" fill="#C1272D"/>
      <rect x="38" y="72" width="24" height="8" rx="3" fill="#F2B705"/>
      <path d="M42 80 v12 M50 80 v15 M58 80 v12" stroke="#D96C00" stroke-width="4" stroke-linecap="round"/>`,
    dragon:`<path d="M14 76 q22-34 44-26 q20 7 14-16" stroke="#2E9E5B" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M14 76 q22-34 44-26" stroke="#F2B705" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="2 9"/>
      <circle cx="76" cy="28" r="15" fill="#2E9E5B"/>
      <path d="M66 18 l-8-12 M80 15 l2-14" stroke="#F2B705" stroke-width="5" stroke-linecap="round"/>
      <circle cx="80" cy="25" r="3.6" fill="#fff"/><circle cx="81" cy="25" r="1.9" fill="#0F3D4D"/>
      <path d="M86 34 q10 2 8 9 q-8 3-14-2z" fill="#D93A2B"/>
      <path d="M30 62 l-10 12 M52 56 l-6 14" stroke="#2E7D4F" stroke-width="7" stroke-linecap="round"/>
      <g fill="#F28C28"><circle cx="22" cy="34" r="6"/><circle cx="44" cy="24" r="5"/></g>`,
    gate:`<path d="M8 30 q42-16 84 0 l-6 10 q-36-12-72 0z" fill="#0E7C8C"/>
      <path d="M18 46 q32-11 64 0 l-5 8 q-27-9-54 0z" fill="#C1272D"/>
      <rect x="18" y="38" width="9" height="50" fill="#C1272D"/><rect x="73" y="38" width="9" height="50" fill="#C1272D"/>
      <rect x="34" y="52" width="32" height="15" rx="4" fill="#F2B705"/><circle cx="50" cy="59.5" r="5" fill="#C1272D"/>
      <circle cx="22" cy="58" r="6" fill="#D93A2B"/><circle cx="78" cy="58" r="6" fill="#D93A2B"/>
      <path d="M6 92 h88" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,
    peacock:`<g fill="#0E7C8C"><ellipse cx="50" cy="34" rx="11" ry="26"/><ellipse cx="28" cy="44" rx="10" ry="23" transform="rotate(-32 28 44)"/><ellipse cx="72" cy="44" rx="10" ry="23" transform="rotate(32 72 44)"/><ellipse cx="14" cy="62" rx="9" ry="19" transform="rotate(-58 14 62)"/><ellipse cx="86" cy="62" rx="9" ry="19" transform="rotate(58 86 62)"/></g>
      <g fill="#F2B705"><circle cx="50" cy="18" r="6"/><circle cx="24" cy="30" r="5.4"/><circle cx="76" cy="30" r="5.4"/><circle cx="10" cy="52" r="4.6"/><circle cx="90" cy="52" r="4.6"/></g>
      <g fill="#1B2A6B"><circle cx="50" cy="18" r="3"/><circle cx="24" cy="30" r="2.6"/><circle cx="76" cy="30" r="2.6"/></g>
      <ellipse cx="50" cy="72" rx="13" ry="17" fill="#1B6FB8"/><circle cx="50" cy="50" r="8" fill="#1B6FB8"/>
      <path d="M57 50 l9 3-9 4z" fill="#F2B705"/><circle cx="52" cy="48" r="2" fill="#fff"/>
      <path d="M46 42 v-8 M50 41 V32 M54 42 l4-7" stroke="#1B6FB8" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="32" r="3" fill="#F2B705"/><circle cx="50" cy="30" r="3" fill="#F2B705"/><circle cx="59" cy="33" r="3" fill="#F2B705"/>
      <path d="M8 94 h84" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,
    palace:`<rect x="16" y="52" width="68" height="36" fill="#F0A6BC"/>
      <path d="M50 14 q15 12 13 26 H37 q-2-14 13-26z" fill="#C1272D"/>
      <path d="M24 52 q-2-16 10-22 q12 6 10 22z M56 52 q-2-16 10-22 q12 6 10 22z" fill="#E86A92"/>
      <path d="M28 88 V70 q6-8 12 0 v18z M60 88 V70 q6-8 12 0 v18z" fill="#7A2E4A"/>
      <path d="M43 88 V64 q7-9 14 0 v24z" fill="#5b2a86"/>
      <g fill="#FFF3D6"><circle cx="26" cy="60" r="3.4"/><circle cx="74" cy="60" r="3.4"/><circle cx="50" cy="48" r="3.4"/></g>
      <path d="M6 92 h88" stroke="#D96C00" stroke-width="6" stroke-linecap="round"/>`,
    balloon:`<path d="M50 6 q30 0 30 28 q0 24-18 34 H38 Q20 58 20 34 q0-28 30-28z" fill="#D93A2B"/>
      <path d="M50 6 q12 14 10 62 H40 Q38 20 50 6z" fill="#F2B705"/>
      <path d="M28 16 q-6 26 6 50 M72 16 q6 26-6 50" stroke="#FFF3D6" stroke-width="4" fill="none"/>
      <path d="M40 68 L44 80 M60 68 L56 80" stroke="#7A3B00" stroke-width="3.4"/>
      <rect x="40" y="80" width="20" height="14" rx="3" fill="#a63d00"/><path d="M40 86 h20" stroke="#7A3B00" stroke-width="3"/>`,
    bazaar:`<path d="M14 88 V44 q18-20 36 0 v44z" fill="#F6C445"/>
      <path d="M56 88 V36 q18-18 34 0 v52z" fill="#0E7C8C"/>
      <path d="M24 88 V58 q8-10 16 0 v30z" fill="#7A3B00"/><path d="M66 88 V52 q8-10 16 0 v36z" fill="#FFF3D6"/>
      <g><circle cx="32" cy="34" r="7" fill="#2FA8B0"/><circle cx="32" cy="34" r="3.4" fill="#fff"/><circle cx="32" cy="34" r="1.7" fill="#1B2A6B"/></g>
      <g><circle cx="74" cy="26" r="6" fill="#D93A2B"/><circle cx="74" cy="26" r="2.8" fill="#F2B705"/></g>
      <path d="M6 92 h88" stroke="#C97B12" stroke-width="6" stroke-linecap="round"/>`,
    skyline:`<rect x="8" y="38" width="20" height="52" fill="#5A6B84"/><rect x="32" y="18" width="24" height="72" fill="#0E4D8C"/><rect x="60" y="30" width="18" height="60" fill="#7B93B8"/><rect x="80" y="48" width="14" height="42" fill="#5A6B84"/>
      <path d="M44 18 V6" stroke="#0E4D8C" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="5" r="3" fill="#D93A2B"/>
      <g fill="#FFE9A8"><rect x="13" y="46" width="4.6" height="6"/><rect x="21" y="58" width="4.6" height="6"/><rect x="38" y="28" width="5" height="7"/><rect x="48" y="42" width="5" height="7"/><rect x="38" y="58" width="5" height="7"/><rect x="65" y="40" width="4.6" height="6"/><rect x="65" y="56" width="4.6" height="6"/><rect x="84" y="58" width="4.4" height="6"/></g>
      <path d="M4 92 h92" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,
    mesa:`<circle cx="82" cy="18" r="10" fill="#EE7B21"/>
      <path d="M6 90 L18 44 h34 l8 18 h22 l12 28z" fill="#C1440E"/>
      <path d="M18 44 h34 l4 9 H15z M60 62 h22 l5 12 H56z" fill="#E86A3B"/>
      <path d="M24 66 h52" stroke="#8F2F08" stroke-width="5" stroke-linecap="round"/>
      <path d="M6 93 h88" stroke="#D96C00" stroke-width="6" stroke-linecap="round"/>`,
    cactus:`<path d="M46 92 V34 q0-10 8-10 q8 0 8 10 v58z" fill="#2E7D4F"/>
      <path d="M46 56 H34 q-8 0-8-10 V36" stroke="#2E7D4F" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M62 64 h10 q8 0 8-10 V44" stroke="#2E7D4F" stroke-width="11" fill="none" stroke-linecap="round"/>
      <circle cx="54" cy="20" r="6" fill="#E86A92"/><circle cx="54" cy="20" r="2.6" fill="#F2B705"/>
      <g stroke="#BFE8C8" stroke-width="2.4" stroke-linecap="round"><path d="M50 40 v8 M58 54 v8 M50 70 v8"/></g>
      <path d="M10 94 h80" stroke="#D96C00" stroke-width="6" stroke-linecap="round"/>`,
    tree:`<path d="M50 94 V58" stroke="#7A3B00" stroke-width="8" stroke-linecap="round"/>
      <circle cx="50" cy="38" r="26" fill="#2E9E5B"/><circle cx="30" cy="52" r="16" fill="#2E7D4F"/><circle cx="70" cy="52" r="16" fill="#35B56B"/>
      <g fill="#D93A2B"><circle cx="40" cy="32" r="4.4"/><circle cx="60" cy="44" r="4.4"/><circle cx="50" cy="54" r="4.4"/></g>
      <path d="M14 94 h72" stroke="#2E7D4F" stroke-width="6" stroke-linecap="round"/>`,
    house:`<path d="M16 48 L50 18 L84 48z" fill="#C1272D"/>
      <rect x="24" y="48" width="52" height="42" fill="#FFF3D6"/>
      <path d="M42 90 V68 q8-9 16 0 v22z" fill="#7A3B00"/>
      <rect x="29" y="56" width="10" height="10" fill="#8FD8DC"/><rect x="62" y="56" width="10" height="10" fill="#8FD8DC"/>
      <g fill="#E86A92"><circle cx="20" cy="86" r="5"/><circle cx="82" cy="86" r="5"/></g>
      <path d="M8 93 h84" stroke="#2E9E5B" stroke-width="6" stroke-linecap="round"/>`,

    torii:`<path d="M6 22 q44-14 88 0 l-5 11 q-39-11-78 0z" fill="#C1272D"/><path d="M6 22 q44-14 88 0" stroke="#7A1A12" stroke-width="4" fill="none"/>
      <rect x="20" y="30" width="10" height="62" fill="#D93A2B"/><rect x="70" y="30" width="10" height="62" fill="#D93A2B"/>
      <rect x="14" y="48" width="72" height="8" fill="#C1272D"/><rect x="45" y="33" width="10" height="15" fill="#C1272D"/>
      <path d="M20 92 h10 M70 92 h10" stroke="#7A1A12" stroke-width="5" stroke-linecap="round"/>
      <g fill="#F6A8C0"><circle cx="12" cy="70" r="4"/><circle cx="90" cy="62" r="4.4"/><circle cx="84" cy="82" r="3.4"/></g>
      <path d="M4 94 h92" stroke="#7FB069" stroke-width="6" stroke-linecap="round"/>`,
    machiya:`<path d="M4 34 L50 12 L96 34 l-6 8 H10z" fill="#3A3A4A"/><path d="M14 30 q36-12 72 0" stroke="#5A5A72" stroke-width="3.4" fill="none"/>
      <rect x="12" y="42" width="76" height="50" fill="#8A5A33"/>
      <rect x="18" y="50" width="18" height="20" fill="#FFE9A8"/><rect x="64" y="50" width="18" height="20" fill="#FFE9A8"/>
      <path d="M18 60 h18 M27 50 v20 M64 60 h18 M73 50 v20" stroke="#7A3B00" stroke-width="2.6"/>
      <rect x="42" y="62" width="16" height="30" fill="#5C2E14"/>
      <path d="M12 42 h76" stroke="#F2E3C9" stroke-width="7"/>
      <ellipse cx="10" cy="52" rx="7" ry="10" fill="#D93A2B"/><ellipse cx="90" cy="52" rx="7" ry="10" fill="#D93A2B"/>
      <path d="M10 42 v-6 M90 42 v-6" stroke="#7A3B00" stroke-width="3"/>
      <path d="M4 94 h92" stroke="#B98A5E" stroke-width="6" stroke-linecap="round"/>`,
    chinatown:`<path d="M2 30 q48-20 96 0 l-8 12 q-40-14-80 0z" fill="#0E7C8C"/><path d="M14 46 q36-12 72 0 l-6 10 q-30-10-60 0z" fill="#C1272D"/>
      <rect x="14" y="40" width="10" height="52" fill="#C1272D"/><rect x="76" y="40" width="10" height="52" fill="#C1272D"/>
      <rect x="30" y="52" width="40" height="17" rx="4" fill="#F2B705"/><circle cx="50" cy="60.5" r="6" fill="#C1272D"/>
      <ellipse cx="19" cy="62" rx="8" ry="11" fill="#D93A2B"/><ellipse cx="81" cy="62" rx="8" ry="11" fill="#D93A2B"/>
      <circle cx="19" cy="62" r="3.4" fill="#F2B705"/><circle cx="81" cy="62" r="3.4" fill="#F2B705"/>
      <path d="M4 94 h92" stroke="#A87B4F" stroke-width="6" stroke-linecap="round"/>`,
    indiamarket:`<rect x="8" y="38" width="36" height="54" fill="#F0A6BC"/><rect x="56" y="30" width="36" height="62" fill="#F6C445"/>
      <path d="M4 40 L26 22 L48 40z M52 32 L74 14 L96 32z" fill="#C2185B"/>
      <path d="M8 58 h36 M56 52 h36" stroke="#FFF3D6" stroke-width="6"/>
      <path d="M16 92 V72 q10-10 20 0 v20z M64 92 V66 q10-10 20 0 v26z" fill="#5B2A86"/>
      <g><circle cx="26" cy="48" r="4" fill="#EE7B21"/><circle cx="74" cy="42" r="4" fill="#0E7C8C"/></g>
      <path d="M10 66 q16 10 32 0 M58 60 q16 10 32 0" stroke="#F2B705" stroke-width="3.4" fill="none" stroke-dasharray="1 7" stroke-linecap="round"/>
      <path d="M4 94 h92" stroke="#C97B3D" stroke-width="6" stroke-linecap="round"/>`,
    bosphorus:`<path d="M2 78 q48-12 96 0 v18 H2z" fill="#1B9AAA"/>
      <path d="M6 84 q12-6 24 0 q12 6 24 0 q12-6 24 0 q12 6 18 2" stroke="#BFEFFF" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <rect x="12" y="22" width="7" height="52" fill="#8FA3BF"/><rect x="81" y="22" width="7" height="52" fill="#8FA3BF"/>
      <path d="M8 34 q42 16 84 0" stroke="#5A6B84" stroke-width="4.4" fill="none"/>
      <path d="M24 40 v22 M38 45 v17 M50 47 v15 M62 45 v17 M76 40 v22" stroke="#8FA3BF" stroke-width="2.8"/>
      <path d="M34 74 h32 l-6 9 H40z" fill="#FFF9EE"/><rect x="44" y="62" width="14" height="12" rx="2.4" fill="#C1272D"/>
      <path d="M51 62 V50" stroke="#7A3B00" stroke-width="3.4"/><path d="M51 50 l12 5-12 4z" fill="#D93A2B"/>`,
    bull:`<ellipse cx="46" cy="58" rx="32" ry="22" fill="#2B2B3A"/>
      <circle cx="78" cy="48" r="16" fill="#2B2B3A"/><ellipse cx="84" cy="56" rx="10" ry="8" fill="#4A4A5E"/>
      <path d="M66 36 q-12-14-24-8 M88 34 q10-14 22-9" stroke="#FFF3D6" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="80" cy="44" r="3.2" fill="#F2B705"/><circle cx="80" cy="57" r="2" fill="#1c1c28"/><circle cx="89" cy="57" r="2" fill="#1c1c28"/>
      <path d="M26 74 v16 M62 74 v16" stroke="#2B2B3A" stroke-width="11" stroke-linecap="round"/>
      <path d="M16 44 q-10 18-2 34" stroke="#2B2B3A" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M34 40 q14-8 28-2" stroke="#C1272D" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M4 94 h92" stroke="#C97B3D" stroke-width="6" stroke-linecap="round"/>`,
    usstreet:`<rect x="6" y="34" width="34" height="58" fill="#B07A4F"/><rect x="60" y="26" width="34" height="66" fill="#8FA3BF"/>
      <path d="M2 36 h42 M56 28 h42" stroke="#5C2E14" stroke-width="7" stroke-linecap="round"/>
      <g fill="#FFE9A8"><rect x="13" y="46" width="8" height="10"/><rect x="26" y="46" width="8" height="10"/><rect x="13" y="64" width="8" height="10"/><rect x="68" y="40" width="8" height="10"/><rect x="81" y="40" width="8" height="10"/><rect x="68" y="58" width="8" height="10"/><rect x="81" y="58" width="8" height="10"/></g>
      <path d="M44 92 V40" stroke="#5A6B84" stroke-width="4.4"/>
      <path d="M44 40 h24 v15 H44z" fill="#fff"/><path d="M44 40 h24 M44 45 h24 M44 50 h24" stroke="#C1272D" stroke-width="3"/><rect x="44" y="40" width="11" height="8" fill="#27407C"/>
      <path d="M4 94 h92" stroke="#6B8B5E" stroke-width="6" stroke-linecap="round"/>`,
    flowers:`<g stroke="#2E7D4F" stroke-width="4.4" stroke-linecap="round"><path d="M24 92 V58 M50 92 V48 M76 92 V60"/></g>
      <g fill="#E86A92"><circle cx="24" cy="50" r="11"/><circle cx="76" cy="52" r="11"/></g>
      <circle cx="50" cy="40" r="13" fill="#F2B705"/>
      <circle cx="24" cy="50" r="4.4" fill="#FFF3D6"/><circle cx="76" cy="52" r="4.4" fill="#FFF3D6"/><circle cx="50" cy="40" r="5" fill="#D96C00"/>
      <path d="M24 78 q-12 0-14-10 q12 0 14 10z M76 80 q12 0 14-10 q-12 0-14 10z" fill="#2E9E5B"/>
      <path d="M8 94 h84" stroke="#2E7D4F" stroke-width="6" stroke-linecap="round"/>`
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${L[key]||""}</svg>`;
}
function pawSVG(color){
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="66" rx="24" ry="19" fill="${color}"/>
    <ellipse cx="20" cy="44" rx="10" ry="13" fill="${color}" transform="rotate(-18 20 44)"/>
    <ellipse cx="40" cy="30" rx="10.5" ry="14" fill="${color}" transform="rotate(-6 40 30)"/>
    <ellipse cx="61" cy="30" rx="10.5" ry="14" fill="${color}" transform="rotate(6 61 30)"/>
    <ellipse cx="81" cy="44" rx="10" ry="13" fill="${color}" transform="rotate(18 81 44)"/></svg>`;
}

/* Passport stamp for each country: the designed stamp artwork
   (assets/stamp-<id>.webp, cut from the 3x3 stamp sheet: double ring,
   country name, landmark, signature food, paw mark), shown as ink on
   the page via mix-blend-mode:multiply. The flag stays beside it. */
const STAMP_INK = {japan:"#D93A2B",china:"#C81F26",thailand:"#7B2CBF",india:"#E86A00",
  turkey:"#0E8C9E",italy:"#2E8B4F",france:"#1D6FB8",spain:"#B7791F",america:"#1B3A7B"};
function stampImg(c){
  return `<img class="stamp-img" src="assets/stamp-${c.id}.webp" alt="${c.name}の ハンコ" draggable="false">`;
}
/* Memorial (きねん) card art: the country's sightseeing illustration
   (assets/place-<id>.webp), NOT the passport stamp — the stamp stays
   on the passport / stamp ceremony only. */
function placeImg(c){
  return `<img class="place-img" src="assets/place-${c.id}.webp" alt="${c.place}の イラスト" draggable="false">`;
}

/* ===== king + entry stamp (country clear ceremony) ===== */
const COUNTRY_EN = {japan:"JAPAN",china:"CHINA",thailand:"THAILAND",india:"INDIA",
  turkey:"TURKIYE",italy:"ITALY",france:"FRANCE",spain:"SPAIN",america:"AMERICA"};
/* royal title per country (2026-12-30): every country has its own
   male king cat on a throne — Turkey's Sultan is a famous male
   king — except Spain, whose lovely red flamenco queen Luna
   stays queen. Every display, card and line goes through
   royalTitle/kingName. The throne portrait (assets/king-<id>.webp)
   is the greeting, feast host, stamp presser and royal-card art. */
const royalTitle = c => c.royal || "王様";
const kingName = c => c.royalName || c.boss.replace(
  /^(ボスねこ|おやぶんねこ|シェフねこ)\s*/, royalTitle(c)+"ねこ ");
const kingCat = c => catSVG(c.bossBody,c.bossStripe,c.acc,c.bossOpts);
const kingImg = (c, cls) =>
  `<img class="king-portrait ${cls||""}" src="assets/king-${c.id}.webp" ` +
  `alt="${c.name}の ${kingName(c)}が 玉座に すわって ごあいさつ" draggable="false">`;
function todayISO(){
  const d = new Date();
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function fmtDateJP(iso){
  if(!iso) return "";
  const [y,m,d] = iso.split("-").map(Number);
  return y+"ねん "+m+"がつ "+d+"にち";
}
const fmtDateShort = iso => iso ? iso.replaceAll("-",".") : "";
const stampDateOf = c => (curUser() && curUser().stampDates && curUser().stampDates[c.id]) || "";
const hasKingCard = c => !!cleared[c.id] || !!(curUser() && curUser().kingCards && curUser().kingCards[c.id]);
const hasSouvenir = c => !!cleared[c.id] || !!(curUser() && curUser().souvenirs && curUser().souvenirs[c.id]);
const souvenirCount = () => COUNTRIES.filter(c=>hasSouvenir(c)).length;
/* oval immigration-style stamp: country, plane marks, the real date */
function entryStampSVG(c, iso){
  const ink = STAMP_INK[c.id] || c.color;
  const mon = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  let dateTxt = "ついたよ！";
  if(iso){ const [y,m,d] = iso.split("-").map(Number);
    dateTxt = String(d).padStart(2,"0")+"-"+mon[m-1]+"-"+y; }
  /* mockup style: ★ COUNTRY ★ / rule / date / rule / plane + stars */
  return `<svg viewBox="0 0 260 152" role="img" aria-label="${c.name}の にゅうこくスタンプ ${dateTxt}">
    <ellipse cx="130" cy="76" rx="124" ry="70" fill="rgba(255,253,246,.55)" stroke="${ink}" stroke-width="5.5"/>
    <ellipse cx="130" cy="76" rx="113" ry="59" fill="none" stroke="${ink}" stroke-width="2"/>
    <text x="130" y="47" text-anchor="middle" font-size="25" font-weight="800" letter-spacing="4" fill="${ink}" font-family="inherit">★ ${COUNTRY_EN[c.id]||c.name} ★</text>
    <path d="M52 58 H208" stroke="${ink}" stroke-width="2.6"/>
    <text x="130" y="92" text-anchor="middle" font-size="29" font-weight="800" letter-spacing="1" fill="${ink}" font-family="inherit">${dateTxt}</text>
    <path d="M52 102 H208" stroke="${ink}" stroke-width="2.6"/>
    <path d="M78 128 q14 10 30 4" fill="none" stroke="${ink}" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round"/>
    <g transform="translate(138 118) rotate(38) scale(1.05)"><path d="M0-11 L3.2-1 L12 5.5 L12 9.5 L3.2 6.5 L3.2 12.5 L6.2 15.5 L6.2 18.5 L0 16.5 L-6.2 18.5 L-6.2 15.5 L-3.2 12.5 L-3.2 6.5 L-12 9.5 L-12 5.5 L-3.2-1 Z" fill="${ink}"/></g>
    <text x="172" y="130" font-size="14" font-weight="800" letter-spacing="3" fill="${ink}">★★</text>
  </svg>`;
}

function starSVG(color){
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6 L62 38 L96 40 L69 61 L78 94 L50 74 L22 94 L31 61 L4 40 L38 38 Z" fill="${color}" stroke="#D96C00" stroke-width="4" stroke-linejoin="round"/></svg>`;
}
function heartSVG(){
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 86 Q10 58 14 32 Q17 13 35 14 Q47 15 50 28 Q53 15 65 14 Q83 13 86 32 Q90 58 50 86Z" fill="#ff2e88" stroke="#C1272D" stroke-width="4" stroke-linejoin="round"/></svg>`;
}

/* original Nordic-style motif band: fruit, house, forest, flower (drawn for this app) */
function nordicBandHTML(){
  const pear = x=>`<g transform="translate(${x} 4)"><path d="M14 6 q3-5 8-6" stroke="#2E7D4F" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M16 8 q10 8 8 18 q-2 9-12 9 q-10 0-12-9 q-2-10 8-18 q4-3 8 0z" fill="#7FB069"/><circle cx="9" cy="24" r="2.4" fill="#FFF9EE"/></g>`;
  const apple = x=>`<g transform="translate(${x} 4)"><path d="M13 8 q1-6 7-8" stroke="#7A3B00" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M20 2 q8-3 10 4 q-7 4-10-4z" fill="#2E9E5B"/><path d="M13 10 q-12-6-14 8 q-1 14 9 18 q3 1 5-1 q2 2 5 1 q10-4 9-18 q-2-14-14-8z" fill="#D93A2B"/><circle cx="6" cy="18" r="2.6" fill="#FFF9EE"/></g>`;
  const house = x=>`<g transform="translate(${x} 2)"><path d="M2 18 L15 4 L28 18z" fill="#D93A2B"/><rect x="5" y="18" width="20" height="17" fill="#F2B705"/><rect x="12" y="24" width="6" height="11" fill="#0F3D4D"/><rect x="7" y="21" width="4" height="4" fill="#FFF9EE"/><rect x="20" y="21" width="4" height="4" fill="#FFF9EE"/></g>`;
  const pine = x=>`<g transform="translate(${x} 0)"><path d="M13 0 L24 18 H17 L27 34 H-1 L9 18 H2z" fill="#1F6F4A"/><rect x="10" y="34" width="6" height="5" fill="#7A3B00"/><circle cx="13" cy="14" r="2.4" fill="#D93A2B"/><circle cx="8" cy="26" r="2.4" fill="#F2B705"/><circle cx="19" cy="26" r="2.4" fill="#FFF9EE"/></g>`;
  const flower = x=>`<g transform="translate(${x} 4)"><path d="M13 20 v16" stroke="#2E7D4F" stroke-width="3.4" stroke-linecap="round"/><path d="M13 30 q-9 0-10-8 q8 0 10 8z M13 33 q9 0 10-8 q-8 0-10 8z" fill="#2E9E5B"/><g fill="#D93A2B"><circle cx="13" cy="4" r="6"/><circle cx="4" cy="11" r="6"/><circle cx="22" cy="11" r="6"/><circle cx="7" cy="19" r="6"/><circle cx="19" cy="19" r="6"/></g><circle cx="13" cy="12" r="4.6" fill="#F2B705"/></g>`;
  const leaf = x=>`<g transform="translate(${x} 4)"><path d="M14 34 q-14-6-13-24 q16-2 24 8 q-2 15-11 16z" fill="#2FA8B0"/><path d="M4 30 Q14 18 24 10" stroke="#FFF9EE" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
  const berry = x=>`<g transform="translate(${x} 4)"><path d="M13 14 q0-10 9-13 M13 14 q-2-9-10-11" stroke="#2E7D4F" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="6" cy="20" r="6.4" fill="#C1272D"/><circle cx="20" cy="20" r="6.4" fill="#D93A2B"/><circle cx="13" cy="30" r="6.4" fill="#C1272D"/><circle cx="4" cy="18" r="1.8" fill="#FFF9EE"/><circle cx="18" cy="18" r="1.8" fill="#FFF9EE"/></g>`;
  const motifs = [pear,house,flower,pine,apple,leaf,berry,house,flower,pine,pear,apple];
  const items = motifs.map((m,i)=>m(14+i*50)).join("");
  return `<svg viewBox="0 0 620 42" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="620" height="42" fill="#FFF9EE"/>${items}</svg>`;
}

function planeSVG(){
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    <path d="M14 58 q-8-16 6-24 l10 14z" fill="#D93A2B"/>
    <path d="M10 62 q40-22 84-18 q18 2 16 12 q-2 11-24 14 q-46 6-76-8z" fill="#ffffff"/>
    <path d="M10 62 q40-22 84-18 q10 1 14 5 q-44 4-92 16z" fill="#CDEEEC"/>
    <path d="M48 66 L34 92 q16 2 30-8 l6-14z" fill="#0E7C8C"/>
    <path d="M52 50 L44 30 q14-2 24 6 l2 12z" fill="#35B5C0"/>
    <circle cx="40" cy="56" r="4.6" fill="#2FA8B0"/><circle cx="56" cy="53" r="4.6" fill="#2FA8B0"/>
    <circle cx="72" cy="51" r="4.6" fill="#2FA8B0"/><circle cx="88" cy="51" r="4.6" fill="#2FA8B0"/>
    <path d="M22 66 q8 6 20 7" stroke="#D93A2B" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`;
}
/* painted plane icon: hero / みるくちゃん riding on top of the
   plane (assets/plane-hero.webp / plane-heroine.webp); follows
   the chosen protagonist, same as the running cat */
function catPlaneHTML(){
  const hid = curHeroId();
  const who = hid === "heroine" ? "みるくちゃん" : hid === "mofumaru" ? "もふまる" : "主人公";
  return `<img class="plane-icon" src="assets/plane-${hid}.webp" alt="${who}が 飛行機に 乗っている" draggable="false">`;
}
/* cat riding a little plane: sits left of the しゅっぱつ！ button;
   follows the chosen protagonist (girl: cream fur, pink cape + lace
   dots, ear ribbon, no stripes) */
function catPlaneSVG(){
  const girl = curHeroId() === "heroine";
  const manu = curHeroId() === "mofumaru";
  const fur = manu ? "#B9B0A2" : girl ? "#FBEFD8" : "#F59A3C",
        cape = manu ? "#A66A2E" : girl ? "#F28BA8" : "#2456A6";
  return `<svg viewBox="0 0 150 104" aria-hidden="true">
    <path d="M4 52h18M0 66h16" stroke="#FFF9EE" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <path d="M20 64 L9 38 q15-5 24 8 l6 18z" fill="#0E7C8C" stroke="#0F3D4D" stroke-width="3" stroke-linejoin="round"/>
    <path d="M42 46 q-20 0-30 13 q16 5 32-3z" fill="${cape}" stroke="#0F3D4D" stroke-width="3" stroke-linejoin="round"/>
    ${girl ? `<circle cx="18" cy="57" r="2.6" fill="#fff"/><circle cx="26" cy="53" r="2.6" fill="#fff"/><circle cx="34" cy="50" r="2.6" fill="#fff"/>` : ""}
    <path d="M42 24 L38 6 l17 9zM74 24 L78 6 L61 15z" fill="${fur}" stroke="#0F3D4D" stroke-width="3" stroke-linejoin="round"/>
    <path d="M44 20 l-2-8 8 4zM72 20 l2-8-8 4z" fill="#FFB7C5"/>
    <circle cx="58" cy="37" r="19" fill="${fur}" stroke="#0F3D4D" stroke-width="3"/>
    ${girl ? `<path d="M74 12 l10-6 q3 8-2 12zM74 12 l-2-11 q9 1 10 9z" fill="#F28BA8" stroke="#0F3D4D" stroke-width="2.6" stroke-linejoin="round"/><circle cx="74" cy="12" r="3.4" fill="#D93A2B" stroke="#0F3D4D" stroke-width="2.4"/>`
           : `<path d="M50 21v6M58 19v7M66 21v6" stroke="#D96C00" stroke-width="3.4" stroke-linecap="round"/>`}
    <circle cx="50" cy="37" r="3" fill="#0F3D4D"/><circle cx="66" cy="37" r="3" fill="#0F3D4D"/>
    <circle cx="51" cy="36" r="1" fill="#fff"/><circle cx="67" cy="36" r="1" fill="#fff"/>
    <path d="M55 43h6l-3 3.4z" fill="#D93A2B"/>
    <path d="M58 46.4q-1 3-5 2.4M58 46.4q1 3 5 2.4" stroke="#0F3D4D" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="43" cy="44" r="3.6" fill="#FFB7C5" opacity=".8"/><circle cx="73" cy="44" r="3.6" fill="#FFB7C5" opacity=".8"/>
    <path d="M14 72 q46-25 98-21 q25 2 23 15 q-2 13-32 16 q-60 7-89-10z" fill="#ffffff" stroke="#0F3D4D" stroke-width="3" stroke-linejoin="round"/>
    <path d="M20 76 q42 12 84 4" stroke="#D93A2B" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M64 78 L48 101 q21 2 37-11 l7-15z" fill="#35B5C0" stroke="#0F3D4D" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="94" cy="64" r="5" fill="#2FA8B0"/><circle cx="110" cy="63" r="5" fill="#2FA8B0"/>
    <circle cx="132" cy="66" r="6.5" fill="#D93A2B" stroke="#0F3D4D" stroke-width="3"/>
    <ellipse cx="84" cy="34" rx="7.5" ry="10.5" transform="rotate(18 84 34)" fill="${fur}" stroke="#0F3D4D" stroke-width="3"/>
    ${girl ? "" : `<path d="M81 27v5M86 26v5" stroke="#D96C00" stroke-width="2.4" stroke-linecap="round"/>`}
  </svg>`;
}
function pinSVG(color){
  return `<svg viewBox="0 0 100 112" aria-hidden="true">
    <path d="M50 108 Q12 66 12 40 a38 38 0 1 1 76 0 q0 26-38 68z" fill="${color}"/>
    <circle cx="50" cy="40" r="27" fill="#ffffff"/></svg>`;
}
function passportIcon(){
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><g>
    <rect x="37" y="17" width="58" height="90" rx="10" fill="#FFF3D6" stroke="#0F3D4D" stroke-width="4"/>
    <rect x="26" y="10" width="58" height="92" rx="10" fill="#0E7C8C" stroke="#0F3D4D" stroke-width="4"/>
    <path d="M37 15v82" stroke="#0B5563" stroke-width="5" stroke-linecap="round"/>
    <rect x="43" y="19" width="33" height="74" rx="7" fill="none" stroke="#F6C445" stroke-width="3"/>
    <path d="M48 35l-3.5-11 11.5 6.5M72 35l3.5-11L64 30.5" fill="#F6C445" stroke="#0F3D4D" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="60" cy="51" r="16" fill="#2FA8B0" stroke="#F6C445" stroke-width="4"/>
    <path d="M44 51h32M60 35q9 16 0 32M60 35q-9 16 0 32" stroke="#FFF9EE" stroke-width="2.6" fill="none"/>
    <circle cx="54" cy="49" r="2.1" fill="#0F3D4D"/><circle cx="66" cy="49" r="2.1" fill="#0F3D4D"/>
    <path d="M56.5 55q3.5 3 7 0" stroke="#0F3D4D" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <rect x="48" y="75" width="24" height="5" rx="2.5" fill="#F6C445"/>
    <rect x="52" y="85" width="16" height="5" rx="2.5" fill="#F6C445"/>
    <g><circle cx="88" cy="89" r="13" fill="#FFF9EE" stroke="#D93A2B" stroke-width="4" stroke-dasharray="4.5 3.5"/>
    <path d="M88 82l2.2 4.6 5 .6-3.7 3.4 1 4.9-4.5-2.5-4.5 2.5 1-4.9-3.7-3.4 5-.6z" fill="#D93A2B"/></g>
    <path d="M97 24l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2z" fill="#F6C445" stroke="#0F3D4D" stroke-width="2" stroke-linejoin="round"/>
  </g></svg>`;
}
function cardIcon(){
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <rect x="10" y="28" width="52" height="76" rx="10" fill="#2FA8B0" stroke="#0F3D4D" stroke-width="4"/>
    <rect x="58" y="28" width="52" height="76" rx="10" fill="#F2B705" stroke="#0F3D4D" stroke-width="4"/>
    <circle cx="22" cy="42" r="4" fill="#FFF9EE"/><circle cx="98" cy="42" r="4" fill="#FFF9EE"/>
    <rect x="34" y="14" width="52" height="84" rx="10" fill="#FFF9EE" stroke="#D93A2B" stroke-width="5"/>
    <rect x="42" y="23" width="36" height="42" rx="7" fill="#DFF5F3" stroke="#0F3D4D" stroke-width="3"/>
    <path d="M60 27l5.2 11 12 1.4-8.9 8.2 2.4 11.8L60 53.4l-10.7 6 2.4-11.8-8.9-8.2 12-1.4z" fill="#F2B705" stroke="#D96C00" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="55" cy="43" r="2" fill="#0F3D4D"/><circle cx="65" cy="43" r="2" fill="#0F3D4D"/>
    <path d="M57 48q3 2.6 6 0" stroke="#0F3D4D" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="60" cy="81" rx="7.5" ry="5.8" fill="#D93A2B"/>
    <circle cx="48.5" cy="74.5" r="3.4" fill="#D93A2B"/><circle cx="55" cy="71" r="3.4" fill="#D93A2B"/>
    <circle cx="65" cy="71" r="3.4" fill="#D93A2B"/><circle cx="71.5" cy="74.5" r="3.4" fill="#D93A2B"/>
    <path d="M96 66l1.8 4.8 4.8 1.8-4.8 1.8L96 79.2l-1.8-4.8-4.8-1.8 4.8-1.8z" fill="#D93A2B"/>
    <path d="M23 78l1.6 4.2 4.2 1.6-4.2 1.6L23 89.6l-1.6-4.2-4.2-1.6 4.2-1.6z" fill="#F6C445" stroke="#0F3D4D" stroke-width="1.8" stroke-linejoin="round"/>
  </svg>`;
}
function mapIcon(){
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 26 l24-9 28 9 24-9 v57 l-24 9-28-9-24 9z" fill="#2FA8B0"/>
    <path d="M36 17 v57 M64 26 v57" stroke="#fff" stroke-width="4"/>
    <path d="M50 62 q-13-14-13-24 a13 13 0 1 1 26 0 q0 10-13 24z" fill="#D93A2B"/><circle cx="50" cy="38" r="6" fill="#fff"/></svg>`;
}
function speakerSVG(on){
  return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>
    ${on?'<path d="M16 9q2.4 3 0 6M18.5 6.5q4 5.5 0 11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
        :'<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
}
/* Stylised but geographically faithful world map, Japan-centred
   (the layout Japanese atlases use): longitude 138E -- Japan -- is
   the middle of the stage, Europe / Africa fall to the left, the
   Pacific and America to the right, and the seam runs through the
   Atlantic. Coastlines are simplified [longitude, latitude]
   outlines projected equirectangularly, so continent shapes, sizes
   and relative positions match a real world map: Greenland, Arabia,
   India's triangle, SE-Asia peninsula + islands, Japan's arc,
   Italy's boot and Iberia are all kept. Polygons that cross the
   Atlantic seam (South America, Greenland) are unwrapped so they
   stay continuous, then drawn again one stage-width to each side
   under a clip, so the part past the edge reappears on the other. */
const MAP_CENTER_LON = 138;
function projPt(p){
  const d = ((p[0]-MAP_CENTER_LON+540)%360)-180;
  return [500+d*1000/360, 40+(84-p[1])*4.6];
}
function polyPath(pts){
  let prev = null;
  return pts.map((p,i)=>{
    let lon = p[0];
    if(prev===null){
      lon = MAP_CENTER_LON + (((lon-MAP_CENTER_LON+540)%360)-180);
    } else {
      while(lon-prev > 180) lon -= 360;
      while(lon-prev < -180) lon += 360;
    }
    prev = lon;
    const x = 500+(lon-MAP_CENTER_LON)*1000/360;
    const y = 40+(84-p[1])*4.6;
    return (i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);
  }).join(" ")+" Z";
}
let __mapUid = 0;
function worldMapSVG(home){
  /* unique defs ids per instance: with several maps in the DOM
     (home / travel / world card) iOS Safari resolves url(#id) to
     the first, possibly hidden, copy and paints the land black */
  const u = ++__mapUid;
  const NORTH_AMERICA=[[-168,66],[-160,71],[-145,70],[-135,69],[-125,70],[-115,68],[-105,68],[-95,69],[-90,69],[-85,66],[-82,66],[-78,62],[-79,55],[-77,52],[-65,50],[-60,46],[-68,44],[-70,42],[-74,40],[-76,37],[-80,32],[-81,26],[-80,25],[-82,28],[-85,30],[-89,30],[-94,29],[-97,26],[-97,22],[-94,18],[-91,19],[-90,21.5],[-88,21],[-87,16],[-83,15],[-79,9],[-77,8],[-80,8],[-83,9],[-87,13],[-92,15],[-97,16],[-102,18],[-105,20],[-110,23],[-114,29],[-117,33],[-122,37],[-124,46],[-128,51],[-133,56],[-140,60],[-150,60],[-158,58],[-162,55],[-165,60]];
  const SOUTH_AMERICA=[[-77,8],[-75,10],[-72,12],[-68,11],[-62,10],[-55,6],[-50,0],[-44,-3],[-35,-8],[-39,-15],[-40,-22],[-48,-28],[-52,-33],[-58,-35],[-62,-39],[-65,-41],[-65,-45],[-67,-50],[-68,-54],[-71,-54],[-74,-50],[-73,-44],[-72,-37],[-70,-30],[-70,-20],[-75,-15],[-80,-5],[-80,1],[-77,4]];
  const AFRICA=[[-6,35],[-10,31],[-16,24],[-17,15],[-13,8],[-8,5],[-3,5],[2,6],[6,4],[9,-1],[13,-12],[12,-18],[14,-23],[16,-29],[19,-34],[26,-34],[31,-29],[35,-24],[40,-15],[40,-11],[39,-7],[41,-2],[48,5],[51,12],[44,11],[40,15],[38,22],[35,28],[32,31],[22,33],[11,34],[10,37],[0,36]];
  const EURASIA=[[-9,37],[-9,43],[-2,44],[-1,46],[-5,48],[0,49],[2,51],[5,53],[8,55],[8,57],[10,59],[5,60],[5,62],[10,65],[13,68],[18,69],[25,71],[31,70],[40,68],[45,68],[55,69],[68,70],[75,72],[85,73],[100,77],[110,74],[125,72],[140,72],[155,70],[170,67],[178,65],[178,62],[162,60],[160,54],[156,50],[154,56],[150,59],[142,54],[141,48],[135,44],[130,42],[129,38],[126,35],[122,37],[120,34],[122,31],[120,27],[114,22],[108,18],[109,13],[107,9],[104,8],[101,6],[100,2],[98,7],[97,10],[94,16],[92,21],[89,22],[86,20],[80,15],[77,8],[72,19],[66,25],[61,25],[57,27],[59,22],[55,17],[45,12],[43,12],[39,20],[35,28],[34,31],[36,36],[30,36],[27,37],[23,36],[22,37],[21,39],[19,42],[15,44],[13,45],[12,44],[14,42],[16,40],[18,40],[16,38],[15.7,37.8],[15,40],[13,41.5],[10,44],[7,44],[3,43],[3,42],[0,39],[-2,37],[-5,36]];
  const AUSTRALIA=[[113,-22],[114,-28],[115,-34],[118,-35],[124,-33],[130,-32],[135,-35],[138,-36],[140,-38],[147,-38],[150,-37],[153,-27],[153,-22],[150,-22],[146,-19],[143,-15],[142,-11],[142,-17],[136,-15],[135,-12],[132,-11],[126,-14],[122,-17],[118,-20]];
  const ISLANDS=[
    [[-58,80],[-45,83],[-30,82],[-20,76],[-22,70],[-32,68],[-40,63],[-45,60],[-50,61],[-53,66],[-55,72]], /* Greenland */
    [[-22,66.5],[-14,66.5],[-14,64],[-22,64]], /* Iceland */
    [[-5,50],[-3,53],[-5,56],[-3,58.5],[-1,57],[0,54],[1.5,51.5],[-1,50.8]], /* Britain */
    [[-10,51.5],[-6,52],[-6,55],[-8,55],[-10,54]], /* Ireland */
    [[-117,33],[-114,29],[-110,23],[-109,23],[-113,30],[-116,34]], /* Baja */
    [[-85,23],[-74,20],[-74,21.5],[-85,24]], /* Cuba */
    [[44,-16],[49,-14],[50,-20],[47,-24],[45,-25],[44,-20]], /* Madagascar */
    [[80,6],[82,8],[81,10],[80,9]], /* Sri Lanka */
    [[120,22],[122,25],[121,22]], /* Taiwan */
    [[109,18],[111,20],[110,18]], /* Hainan */
    [[142,46],[143,50],[142,54],[141,50]], /* Sakhalin */
    [[95,5],[100,0],[104,-3],[106,-6],[102,-4],[98,2],[96,5]], /* Sumatra */
    [[105,-6],[114,-7],[114,-9],[106,-8]], /* Java */
    [[109,1],[113,4],[117,6],[119,1],[117,-3],[110,-3]], /* Borneo */
    [[119,0],[123,1],[120,-3],[119,-5],[118,-2]], /* Sulawesi */
    [[131,-1],[138,-2],[146,-6],[150,-9],[147,-9],[140,-8],[133,-4]], /* New Guinea */
    [[120,18],[122,18],[121,14],[120,13]], /* Luzon */
    [[122,8],[126,9],[126,6],[122,6]], /* Mindanao */
    [[145,-41],[148,-41],[147,-44],[145,-43]], /* Tasmania */
    [[173,-35],[178,-37],[176,-40],[174,-41],[173,-39]], /* NZ north */
    [[167,-46],[171,-42],[174,-41],[172,-44],[169,-47]]  /* NZ south */
  ];
  /* the 9 game countries, highlighted in their real territory shape */
  const HIGHLIGHTS=[
    ["#F2B705",[[-124,48],[-117,49],[-104,49],[-97,49],[-95,49],[-89,48],[-84,46],[-79,43],[-76,43],[-71,45],[-67,45],[-70,42],[-74,40],[-76,37],[-80,32],[-81,26],[-82,28],[-85,30],[-89,30],[-94,29],[-97,26],[-99,27],[-104,29],[-106,32],[-108,32],[-114,33],[-117,33],[-122,37],[-124,42]]], /* USA */
    ["#F2B705",[[-168,66],[-160,71],[-145,70],[-141,70],[-141,60],[-150,60],[-158,58],[-162,55],[-165,60]]], /* Alaska */
    ["#F2B705",[[-7,37],[-7,43],[-2,44],[3,42],[0,39],[-2,37]],1.55], /* Spain / Iberia */
    ["#4A90C2",[[-5,48],[-2,50],[2,51],[6,50],[8,49],[7,44],[3,43],[0,43],[-2,44],[-1,46]],1.5], /* France */
    ["#E86A92",[[8,44],[12,46],[14,42],[16,40],[18,40],[16,38],[15.7,37.8],[15,40],[13,41],[10,44]],1.7], /* Italy boot */
    ["#E86A92",[[12.5,37.8],[15,38],[15,36.8],[12.5,37.5]],1.4], /* Sicily */
    ["#E86A92",[[8.5,41],[9.5,41],[9,39],[8.5,39]],1.3], /* Sardinia */
    ["#D93A2B",[[26,41],[30,42],[36,42],[42,41],[44,39],[42,37],[36,36],[30,36],[27,37],[26,39]],1.25], /* Turkey */
    ["#EE7B21",[[68,24],[72,20],[77,8],[80,13],[86,20],[89,22],[88,28],[80,30],[75,34],[70,35],[68,28]]], /* India */
    ["#F6C445",[[98,16],[98,10],[99,7],[101,6],[100,9],[101,13],[103,13],[105,15],[102,18],[100,20],[98,18]],1.35], /* Thailand */
    ["#D93A2B",[[75,39],[80,42],[88,47],[97,50],[105,50],[115,50],[122,53],[130,48],[132,43],[127,40],[122,38],[120,34],[122,31],[120,27],[114,22],[108,21],[100,22],[97,28],[92,28],[85,28],[78,32],[73,36]]], /* China */
    /* Japan: detailed arc, a little enlarged and outlined hard so
       the shape reads at a glance in the middle of the map */
    ["#FF5A76",[[130.9,33.9],[132.5,34.3],[133.9,34.6],[135.2,34.7],[135.8,33.5],[136.9,34.6],[136.9,35.1],[138.4,34.7],[138.9,34.6],[139.6,35.4],[140.4,35.0],[140.3,35.7],[140.6,36.3],[141.0,37.8],[141.3,38.3],[141.9,39.6],[141.5,41.3],[140.9,41.2],[140.0,39.9],[139.8,38.9],[139.0,37.9],[137.3,37.5],[137.2,36.8],[136.0,35.7],[135.7,35.5],[134.2,35.5],[133.0,35.5],[131.7,34.6]],1.75,[138,37],"japan"], /* Honshu */
    ["#FF5A76",[[140.4,42.6],[141.7,42.4],[143.7,42.0],[145.8,43.3],[145.0,44.0],[143.8,44.1],[142.0,45.4],[141.8,43.9],[140.4,43.3],[140.0,42.6]],1.75,[138,37],"japan"], /* Hokkaido */
    ["#FF5A76",[[129.8,32.6],[130.2,33.9],[131.7,33.9],[132.0,32.8],[131.9,31.4],[130.7,31.0],[129.9,32.0]],1.75,[138,37],"japan"], /* Kyushu */
    ["#FF5A76",[[132.0,33.4],[133.0,34.0],[134.7,34.2],[134.8,33.5],[133.6,33.4],[132.8,33.0]],1.75,[138,37],"japan"] /* Shikoku */
  ];
  /* which game country each highlight belongs to, same order:
     on the home map the coloured country shape itself is tappable
     (single tap selects, double-tap departs, 2027-01-01) */
  const HIGHLIGHT_IDS=["america","america","spain","france","italy",
    "italy","italy","turkey","india","thailand","china",
    "japan","japan","japan","japan"];
  const scaledPath=h=>{
    const pts=h[1], k=h[2]||1;
    if(k===1) return polyPath(pts);
    const c=h[3]||[pts.reduce((a,p)=>a+p[0],0)/pts.length,
                   pts.reduce((a,p)=>a+p[1],0)/pts.length];
    return polyPath(pts.map(p=>[c[0]+(p[0]-c[0])*k, c[1]+(p[1]-c[1])*k]));
  };
  /* inland seas carved back out of the land */
  const SEAS=[
    [[28,41],[33,42],[38,41],[42,42],[41,46],[36,47],[31,46],[28,44]], /* Black Sea */
    [[47,37],[50,37],[54,40],[53,46],[50,47],[47,44]], /* Caspian */
    [[18,55],[21,59],[24,60],[25,65],[22,65],[19,60],[17,57]], /* Baltic */
    [[48,30],[51,28],[56,27],[54,24],[50,26],[48,28]], /* Persian Gulf */
    [[-94,63],[-85,66],[-78,62],[-79,55],[-82,52],[-88,55],[-93,58]] /* Hudson Bay */
  ];
  const land=[NORTH_AMERICA,SOUTH_AMERICA,AFRICA,EURASIA,AUSTRALIA].concat(ISLANDS);
  const landPaths=land.map(p=>`<path d="${polyPath(p)}"/>`).join("");
  /* top-down picture-map decorations: trees, clouds, waves, a
     sailboat and the opening's food plates on the sea. No
     snow-capped mountain icons outside Japan (2026-12-31: they
     read as extra Mt Fujis) -- the one blue Fuji below stays. */
  const pine=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k||1})">
    <rect x="-1.6" y="6" width="3.2" height="6" fill="#8A5A33"/>
    <path d="M0-16 L8 2 L3.5 2 L10 12 L-10 12 L-3.5 2 L-8 2Z" fill="#1E7A46" stroke="#14532D" stroke-width="1.4" stroke-linejoin="round"/></g>`;
  const roundTree=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k||1})">
    <rect x="-1.6" y="4" width="3.2" height="8" fill="#8A5A33"/>
    <circle cx="-6" cy="-2" r="7.5" fill="#2E9E5B"/><circle cx="6" cy="-2" r="7.5" fill="#35B558"/>
    <circle cx="0" cy="-9" r="8.5" fill="#43C465"/></g>`;
  const cloud=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k||1})">
    <g fill="rgba(11,85,99,.20)"><ellipse cx="4" cy="13" rx="46" ry="13"/><ellipse cx="-26" cy="10" rx="28" ry="10"/><ellipse cx="32" cy="10" rx="30" ry="11"/></g>
    <g fill="#ffffff" opacity=".94"><ellipse cx="0" cy="4" rx="46" ry="16"/><ellipse cx="-30" cy="0" rx="29" ry="14"/>
    <ellipse cx="30" cy="0" rx="31" ry="15"/><ellipse cx="2" cy="-9" rx="30" ry="16"/></g></g>`;
  const wave=(x,y)=>`<path d="M${x} ${y} q11-9 22 0 q11 9 22 0" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity=".55"/>`;
  const star=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k||1})" d="M0-13 L3.2-3.2 L13 0 L3.2 3.2 L0 13 L-3.2 3.2 L-13 0 L-3.2-3.2Z" fill="#F6C445" opacity=".9"/>`;
  const plate=(x,y,src)=>`<g><ellipse cx="${x}" cy="${y+16}" rx="50" ry="30" fill="#FFF9EE" stroke="#0F3D4D" stroke-width="2.6"/>
    <ellipse cx="${x}" cy="${y+15}" rx="40" ry="22" fill="none" stroke="#D9A441" stroke-width="2.4" stroke-dasharray="5 5"/>
    <image href="${src}" x="${x-39}" y="${y-54}" width="78" height="78" preserveAspectRatio="xMidYMid meet"/></g>`;
  /* trees only on land -- none standing in the sea
     (2026-12-31: Pacific / Gulf of Guinea / Okhotsk ones removed) */
  const trees=[[790,200],[850,225],[925,455],[945,535],
    [175,475],[145,545],[165,225],[235,220],[320,175],[455,185],
    [325,365],[400,405],[455,520],[510,545]].map((t,i)=>
    i%3===1 ? roundTree(t[0],t[1],.95) : pine(t[0],t[1],.95)).join("");
  /* Mt Fuji on Honshu + sakura dots in the sea around Japan */
  const fuji=`<g transform="translate(503 270) scale(.7)">
    <path d="M-22 14 L0-18 L22 14Z" fill="#4A90C2" stroke="#0F3D4D" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-8-6 L0-18 L8-6 L3.5-3 L0-6.5 L-3.5-3Z" fill="#FFF9EE"/></g>`;
  const sakura=[[565,235],[582,300],[455,225],[558,358]].map(s=>
    `<g transform="translate(${s[0]} ${s[1]})"><circle r="7" fill="#F6A8C0" stroke="#FFF9EE" stroke-width="2.4"/><circle cx="-6" cy="5" r="5" fill="#FBD3E2" stroke="#FFF9EE" stroke-width="2"/><circle cx="6" cy="5" r="5" fill="#F28BB4" stroke="#FFF9EE" stroke-width="2"/></g>`).join("");
  const SAY_LABEL={"南アメリカ":"say-south-america","アフリカ":"say-africa",
    "オーストラリア":"say-australia","太平洋":"say-pacific","大西洋":"say-atlantic",
    "インド洋":"say-indian-ocean"};
  const label=(x,y,t,s,sea)=>`<text x="${x}" y="${y}" font-size="${s||17}" font-weight="800" fill="${sea?"#ffffff":"#0F3D4D"}" opacity="${sea?".8":".42"}" text-anchor="middle" style="font-family:inherit"${SAY_LABEL[t]?` data-say="${SAY_LABEL[t]}"`:""}>${t}</text>`;
  return `<svg viewBox="${home?"0 25 1000 670":"0 0 1000 821"}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>
      <linearGradient id="oceanGrad-${u}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="821">
        <stop offset="0" stop-color="#3FA9E0"/><stop offset=".34" stop-color="#2E9BD8"/>
        <stop offset=".72" stop-color="#25B2C4"/><stop offset="1" stop-color="#35B5C0"/>
      </linearGradient>
      <linearGradient id="landGrad-${u}" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="700">
        <stop offset="0" stop-color="#A8D84E"/><stop offset=".55" stop-color="#6FBF4A"/>
        <stop offset="1" stop-color="#3E9B4F"/>
      </linearGradient>
      <pattern id="seaPat-${u}" width="56" height="56" patternUnits="userSpaceOnUse">
        <rect width="56" height="56" fill="#2FA8B0"/>
        <path d="M28 6 L50 28 L28 50 L6 28Z" fill="rgba(255,249,238,.07)" stroke="rgba(255,249,238,.52)" stroke-width="2.3" stroke-linejoin="round"/>
        <circle cx="28" cy="28" r="2.3" fill="rgba(255,249,238,.6)"/>
      </pattern>
      <pattern id="leafPat-${u}" width="27" height="27" patternUnits="userSpaceOnUse">
        <circle cx="7" cy="8" r="3.1" fill="#ffffff" opacity=".20"/>
        <circle cx="20" cy="20" r="2.5" fill="#1E6B3A" opacity=".18"/>
        <circle cx="21" cy="5" r="1.8" fill="#FFF3B0" opacity=".35"/>
      </pattern>
      <clipPath id="mapClip-${u}"><rect width="1000" height="821"/></clipPath>
    </defs>
    ${home?"":'<rect width="1000" height="821" fill="url(#oceanGrad-${u}) #2FA8B0"/>'}
    ${wave(620,455)}${wave(690,545)}${wave(600,625)}${wave(35,610)}${wave(285,640)}
    ${wave(455,665)}${wave(860,620)}${wave(965,430)}
    <g clip-path="url(#mapClip-${u})">
      ${[-1000,0,1000].map(dx=>`<g transform="translate(${dx} 0)">
        <g transform="translate(0 7)" fill="rgba(11,85,99,.35)">${landPaths}</g>
        <g fill="url(#landGrad-${u}) #6FBF4A" stroke="#FFF3D6" stroke-width="7" stroke-linejoin="round">${landPaths}</g>
        <g fill="url(#landGrad-${u}) #6FBF4A" stroke="#2E7D4F" stroke-width="2.4" stroke-linejoin="round">${landPaths}</g>
        <path d="${polyPath(AFRICA)}" fill="#EAD27A" opacity=".48"/>
        <path d="${polyPath(AUSTRALIA)}" fill="#EAD27A" opacity=".42"/>
        <path d="${polyPath(ISLANDS[0])}" fill="#FFF9EE" opacity=".92"/>
        <g fill="url(#leafPat-${u})">${landPaths}</g>
        <g stroke="#FFF9EE" stroke-width="3" stroke-linejoin="round">
          ${HIGHLIGHTS.map((h,i)=>h[4]==="japan"?"":`<path d="${scaledPath(h)}" fill="${h[0]}"${home?` data-country="${HIGHLIGHT_IDS[i]}" class="country-shape"`:""}/>`).join("")}
        </g>
        <g fill="none" stroke="#FFF9EE" stroke-width="9" stroke-linejoin="round">
          ${HIGHLIGHTS.filter(h=>h[4]==="japan").map(h=>`<path d="${scaledPath(h)}"/>`).join("")}
        </g>
        <g stroke="#0F3D4D" stroke-width="3.2" stroke-linejoin="round">
          ${HIGHLIGHTS.map((h,i)=>h[4]==="japan"?`<path d="${scaledPath(h)}" fill="${h[0]}"${home?` data-country="japan" class="country-shape"`:""}/>`:"").join("")}
        </g>
        <g fill="${home?"url(#seaPat-${u})":"url(#oceanGrad-${u})"}">${SEAS.map(p=>`<path d="${polyPath(p)}"/>`).join("")}
          <ellipse cx="875" cy="219" rx="13" ry="9"/><ellipse cx="897" cy="226" rx="10" ry="7"/>
        </g>
      </g>`).join("")}
    </g>
    ${trees}${sakura}${fuji}
    ${label(930,485,"南アメリカ")}${label(175,505,"アフリカ")}${label(480,600,"オーストラリア")}
    ${label(645,390,"太平洋",16,1)}${label(38,380,"大西洋",16,1)}${label(315,568,"インド洋",16,1)}
    <g transform="translate(670 480)">
      <path d="M0-34 L0 12 L26 12Z" fill="#FFF9EE" stroke="#0F3D4D" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-4-24 L-4 12 L-22 12Z" fill="#F6C445" stroke="#0F3D4D" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-26 16 L30 16 L20 30 L-16 30Z" fill="#B5651D" stroke="#0F3D4D" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M0-34 L14-29 L0-24Z" fill="#D93A2B"/>
    </g>
    ${home?"":plate(760,560,"assets/food-america-1.webp")+plate(585,430,"assets/food-japan-1.webp")}
    <g transform="translate(${home?78:720} ${home?500:665})" opacity=".92">
      <circle r="25" fill="#FFF9EE" stroke="#0F3D4D" stroke-width="2.6"/>
      <path d="M0-21 L5.5 0 L0 21 L-5.5 0Z" fill="#D93A2B"/>
      <path d="M-21 0 L0-5.5 L21 0 L0 5.5Z" fill="#2FA8B0"/>
      <circle r="3.8" fill="#F2B705" stroke="#0F3D4D" stroke-width="2"/>
      <text y="-30" font-size="13" font-weight="800" fill="#FFF9EE" text-anchor="middle" style="font-family:inherit" data-say="say-north">N</text>
    </g>
    ${star(255,625,1)}${star(760,105,.8)}${home?star(962,545,.85):star(905,655,.85)}
    ${cloud(85,55,1.05)}${cloud(925,52,1.15)}${cloud(700,80,.8)}${home?"":cloud(75,690,.8)+cloud(945,700,.75)}
  </svg>`;
}
/* Enlarged Europe for the magnifier inset. Same lon/lat idea as the
   world map, cropped to lon -24..50 / lat 58..28 so Iberia, France,
   Italy's boot and Turkey (between Europe and Asia) read clearly.
   Flag pills sit in the sea (Atlantic / Mediterranean / Black Sea)
   with leader lines to a dot on each country, so no coastline is hidden. */
const EUROPE_IDS = ["spain","france","italy","turkey"];
const INSET_POS = { /* pill centre, % of inset */
  spain:{x:11,y:68}, france:{x:11,y:34}, italy:{x:66,y:70}, turkey:{x:80,y:33}
};
function europeInsetSVG(){
  const P = p => [((p[0]+24)*500/74).toFixed(1),
    (p[1]>=40 ? (58-p[1])*8.5 : 153+(40-p[1])*13).toFixed(1)];
  const path = pts => pts.map((p,i)=>{ const q=P(p);
    return (i?"L":"M")+q[0]+" "+q[1]; }).join(" ")+" Z";
  const LAND = [
    /* northern / eastern Europe + Balkans + Greece */
    [[2,51],[6,53],[8,55],[10,57],[18,56],[24,59],[30,60],[42,60],[50,58],[50,45],
     [44,43],[41,41],[36,46],[31,46],[28,44],[24,41],[22,40],[21,37],[20,39],
     [19,42],[16,44],[13,45],[12,46],[8,49],[6,50]],
    [[5,58],[5,62],[13,62],[20,60],[24,60],[18,56],[10,57],[8,55]], /* Scandinavia (top edge) */
    [[-5,50],[-3,53],[-5,56],[-3,58.5],[-1,57],[0,54],[1.5,51.5],[-1,50.8]], /* Britain */
    [[-10,51.5],[-6,52],[-6,55],[-8,55],[-10,54]], /* Ireland */
    [[36,36],[42,37],[44,39],[50,38],[50,28],[38,28],[34,31]], /* Asia east of Turkey */
    [[23,35.5],[26,35.5],[26,35],[23,35]], /* Crete */
    [[32,35.7],[34,35.7],[33,35],[32,35.3]], /* Cyprus */
    [[8.5,43],[9.5,43],[9,41.5],[8.5,41.8]] /* Corsica */
  ];
  const AFRICA = [[-10,23],[-10,26],[-6,30],[0,31],[10,32],[11,29],[20,27],[32,26],[36,23]]; /* shifted south: wider Mediterranean */
  const HIGHLIGHTS = [
    ["#7FB069",[[-9,37],[-9,43],[-7.8,43],[-7.8,37]]], /* Portugal strip */
    ["#F2B705",[[-7.8,37],[-7.8,43],[-2,44],[3,42],[3,39],[0,38],[-2,37],[-6,36]],1.12,[-3,40]], /* Spain / Iberia */
    ["#4A90C2",[[-5,48],[-2,50],[2,51],[6,50],[8,49],[7,44],[3,43],[0,43],[-2,44],[-1,46]],1.12,[2,47]], /* France */
    ["#E86A92",[[7.5,43.5],[10,44],[12,46.5],[13.5,45.5],[12.5,44],[14,42],[15,41],
                 [18.5,40.2],[17.2,39.6],[16.2,38.8],[15.5,37.7],[15.8,39],[14.8,40],[12.8,41],
                 [10.2,42.5],[8.5,44]],1.35,[12.5,42]], /* Italy boot: heel east, toe south-west */
    ["#E86A92",[[12.5,37.8],[15,38],[15,36.8],[12.5,37.5]]], /* Sicily */
    ["#E86A92",[[8.5,41],[9.5,41],[9,39],[8.5,39]]], /* Sardinia */
    ["#D93A2B",[[26,41],[30,42],[36,42],[42,41],[44,39],[42,37],[36,36],[30,36],[27,37],[26,39]],1.12,[35,39]] /* Turkey */
  ];
  const DOTS = {spain:[-3.5,40], france:[2.5,47], italy:[12.5,42.5], turkey:[33,39]};
  const leaders = EUROPE_IDS.map(id=>{
    const a=[INSET_POS[id].x*5, INSET_POS[id].y*3.2], b=P(DOTS[id]);
    return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"
      stroke="#FFF9EE" stroke-width="3.4" stroke-linecap="round"
      style="filter:drop-shadow(0 1px 1px rgba(15,61,77,.5))"/>
      <circle cx="${b[0]}" cy="${b[1]}" r="5.5" fill="#D93A2B" stroke="#FFF9EE" stroke-width="2.4"/>`;
  }).join("");
  const sea = (lon,lat,t,s)=>{ const q=P([lon,lat]);
    return `<text x="${q[0]}" y="${q[1]}" font-size="${s||15}" font-weight="800"
      fill="#ffffff" opacity=".85" text-anchor="middle" style="font-family:inherit">${t}</text>`; };
  const landLabel = (lon,lat,t)=>{ const q=P([lon,lat]);
    return `<text x="${q[0]}" y="${q[1]}" font-size="14" font-weight="800"
      fill="#0F3D4D" opacity=".55" text-anchor="middle" style="font-family:inherit">${t}</text>`; };
  return `<svg viewBox="0 0 500 320" preserveAspectRatio="none" aria-hidden="true">
    <defs><pattern id="insetSea" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M18 3 L33 18 L18 33 L3 18Z" fill="none" stroke="#ffffff" stroke-width="2" opacity=".5"/>
      <circle cx="18" cy="18" r="2.2" fill="#ffffff" opacity=".55"/>
    </pattern></defs>
    <rect width="500" height="320" fill="var(--ocean)"/>
    <rect width="500" height="320" fill="url(#insetSea)" opacity=".4"/>
    <g fill="#57A773" stroke="#0F3D4D" stroke-width="2" stroke-linejoin="round">
      ${LAND.map(p=>`<path d="${path(p)}"/>`).join("")}
      <path d="${path(AFRICA)}" fill="#8FCB9B"/>
    </g>
    <path d="${path([[28,41],[33,42],[38,41],[42,42],[41,46],[36,47],[31,46],[28,44]])}" fill="var(--ocean)"/>
    <g stroke="#0F3D4D" stroke-width="2.2" stroke-linejoin="round">
      ${HIGHLIGHTS.map(h=>`<path d="${path(h[2]?h[1].map(p=>[h[3][0]+(p[0]-h[3][0])*h[2],h[3][1]+(p[1]-h[3][1])*h[2]]):h[1])}" fill="${h[0]}"/>`).join("")}
    </g>
    ${sea(12.5,34,"地中海")}${sea(27,44,"黒海",13)}
    ${landLabel(8,29.3,"アフリカ")}${landLabel(18,52,"ヨーロッパ")}${landLabel(45,52,"アジア")}
    ${leaders}
  </svg>`;
}
/* ================= data ================= */
const COUNTRIES = [
  {id:"japan", name:"日本", place:"ふじさん", food:"sushi", foodName:"おすし",
   royal:"王様", royalName:"ノブニャガ王", boss:"ノブニャガ王", bossBody:"#FFF7E0", bossStripe:"#C1272D", acc:"headband",
   bossOpts:{boss:true,shortTail:true,patch:"#EE7B21",patch2:"#1c1c28",eye:"#2E7D4F",costume:"kimono2"},
   color:"#D93A2B", bg:"#ffcf00", x:50, y:31.2, fx:13, fy:-8, dx:1.6, dy:-2.7, greet:"いらっしゃい！"}, /* dx/dy: dot shifted NE to northern Honshu so it no longer covers Mt Fuji (2026-12-31) */
  {id:"china", name:"中国", place:"ばんりの ちょうじょう", food:"gyoza", foodName:"ぎょうざ",
   royal:"王様", royalName:"シコウテイ王", boss:"シコウテイ王", bossBody:"#F0B27A", bossStripe:"#B85C1E", acc:"lantern",
   bossOpts:{boss:true,eye:"#2E7D4F",costume:"china"},
   color:"#D93A2B", bg:"#F28C28", x:40.8, y:32.3, fx:1, fy:-14, greet:"ニーハオ！"},
  {id:"thailand", name:"タイ", place:"ワット・アルン", food:"padthai", foodName:"パッタイ",
   royal:"王様", royalName:"ラーマニャン5世", boss:"ラーマニャン5世", bossBody:"#F2E3C9", bossStripe:"#4A2E1B", acc:"thaicrown",
   bossOpts:{boss:true,mask:"#4A2E1B",ears:"#4A2E1B",tail:"#4A2E1B",eye:"#1E7FB8",costume:"thai2"},
   color:"#1B2A6B", bg:"#F6C445", x:39.7, y:43.5, fx:11, fy:9, greet:"サワッディー！"},
  {id:"india", name:"インド", place:"タージマハル", food:"curry", foodName:"カレー",
   royal:"王様", royalName:"アクバルニャン大帝", boss:"アクバルニャン大帝", bossBody:"#EE7B21", bossStripe:"#C1440E", acc:"turban",
   bossOpts:{boss:true,eye:"#2E7D4F",costume:"india"},
   color:"#2FA8B0", bg:"#8FCB9B", x:33.3, y:40.2, fx:2, fy:15, greet:"ナマステ！"},
  {id:"turkey", name:"トルコ", place:"ブルーモスク", food:"sandwich", foodName:"サバサンド",
   royal:"王様", royalName:"スルタンニャン", boss:"スルタンニャン", bossBody:"#FFF7E0", bossStripe:"#EE7B21", acc:"fez",
   bossOpts:{boss:true,patch:"#EE7B21",tail:"#EE7B21",eyeL:"#1E7FB8",eyeR:"#EAC400",nazar:true,fluffy:true,costume:"turkey"},
   color:"#0E7C8C", bg:"#8FD8DC", x:21.4, y:30.1, fx:8, fy:-11, greet:"メルハバ！"},
  {id:"italy", name:"イタリア", place:"コロッセオ", food:"pizza", foodName:"ピザ",
   royal:"王様", royalName:"メディチニャン", boss:"メディチニャン", bossBody:"#F2C6D8", bossStripe:"#C1272D", acc:"chef",
   bossOpts:{boss:true,eye:"#2E7D4F",costume:"chef"},
   color:"#EE7B21", bg:"#F2B705", x:15.1, y:28.1, fx:4.5, fy:17, greet:"チャオ！" /* fx/fy shifted right/down 2026-12-31: flag hid under Spain label */},
  {id:"france", cold:true, name:"フランス", place:"エッフェルとう", food:"croissant", foodName:"フランスパン盛り合わせ",
   royal:"王様", royalName:"ルイニャン14世", boss:"ルイニャン14世", bossBody:"#8FA3BF", bossStripe:"#5A6B84", acc:"beret",
   bossOpts:{boss:true,eye:"#D96C00",costume:"france"},
   color:"#0E4D8C", bg:"#F0A6BC", x:12.4, y:25.6, fx:-1.5, fy:-12, greet:"ボンジュール！"},
  {id:"spain", name:"スペイン", place:"サグラダ・ファミリア", food:"paella", foodName:"パエリア",
   royal:"女王様", royalName:"イサベルニャ女王", boss:"イサベルニャ女王", bossBody:"#2B2B3A", bossStripe:"#0F0F18", acc:"matador",
   bossOpts:{boss:true,eye:"#F2B705",costume:"matador"},
   color:"#C1272D", bg:"#F6C445", x:10.7, y:29.5, fx:-2, fy:2.5, greet:"オラ！"},
  {id:"america", cold:true, name:"アメリカ", place:"じゆうの めがみ", food:"burger", foodName:"ハンバーガー",
   royal:"大統領", royalName:"ワシントンニャン大統領", boss:"ワシントンニャン大統領", bossBody:"#B07A4F", bossStripe:"#6B3F1D", acc:"cowboy",
   bossOpts:{boss:true,tufts:true,eye:"#1E7FB8",costume:"cowboy"},
   color:"#0E7C8C", bg:"#BFE8E6", x:84.4, y:30.1, fx:0, fy:-11, greet:"ハロー！"}
];

/* ===== per-country extras: rival, language, culture, tour, 6 stage foods =====
   foods: [name, local name, kana, icon, color1, color2] */
const EXTRA = {
 japan:{ rival:["ライバルねこ むぎ","#FFF7E0","#C98D54","flower",{shortTail:true,patch:"#EE7B21",patch2:"#1c1c28",eye:"#2E7D4F",costume:"kimono"}],
  hello:["ご機嫌いかがでござる！",""], thanks:["かたじけない！",""], delicious:["うまい！","うまい"], congrats:["天晴れ！","あっぱれ"],
  culture:"さくらの はなと おまつりが だいすきな くに。ライバルは しっぽの みじかい ジャパニーズボブテイルだよ。",
  tour:[["ふじさん","にっぽんで いちばん たかい やまだよ。あたまに ゆきの ぼうし！"],
        ["さくらの まち","はるに なると ピンクの はなが いっぱい さくよ。"],
        ["おまつり","たいこの おとと やたいの いい におい！"]],
  /* voice note (2026-12-31): すし clips (food/foodget/result-japan)
     are recorded from kana 「すしの舟盛り」 -- from kanji 寿司 the
     narrator starts す high (wrong accent); kana gives す low -> し high */
  foods:[["寿司の舟盛り","寿司の舟盛り","すしのふなもり","sushiboat","#C1272D","#F2B705"],
         ["ラーメン","ラーメン","らーめん","ramen","#D93A2B","#F2B705"],
         ["天ぷら","てんぷら","てんぷら","tempura","#F2B705","#EE7B21"],
         ["たこ焼き","たこやき","たこやき","takoyaki","#e8a33d","#7A3B00"],
         ["団子とどら焼きセット","団子とどら焼きセット","だんごとどらやきセット","dorayaki","#e8a33d","#7A3B00"],
         ["おにぎりとお味噌汁セット","おにぎりとお味噌汁セット","おにぎりとおみそしるセット","ricebowl","#7FB069","#D93A2B"]]},
 china:{ rival:["ライバルねこ ランラン","#F0B27A","#B85C1E","bow",{eye:"#2E7D4F",costume:"china"}],
  hello:["你好","ニーハオ"], thanks:["谢谢","シエシエ"], delicious:["好吃！","ハオチー"], congrats:["恭喜！","ゴンシー"],
  culture:"パンダの くに。ライバルは しましま もようの ドラゴンリーだよ。",
  tour:[["ばんりの ちょうじょう","やまの うえを ずーっと つづく ながい かべだよ。"],
        ["パンダの もり","まるくて かわいい パンダが ささを たべてるよ。"],
        ["ちょうちんの まち","あかい あかりが たくさん ともって きれいだね。"]],
  foods:[["餃子","饺子","ジャオズ","gyoza","#ffd166","#e08a00"],
         ["小籠包","小笼包","シャオロンバオ","xiaolongbao","#F2B705","#D93A2B"],
         ["チャーハン","炒饭","チャオファン","ricebowl","#0E7C8C","#F2B705"],
         ["麻婆豆腐","麻婆豆腐","マーポードウフ","mapo","#C1272D","#EE7B21"],
         ["北京ダック","北京烤鸭","ペキンダック","duck","#C1440E","#7A3B00"],
         ["月餅","月饼","ユエビン","mooncake","#e8a33d","#C1440E"]]},
 thailand:{ rival:["ライバルねこ マリ","#F2E3C9","#4A2E1B","flower",{mask:"#4A2E1B",ears:"#4A2E1B",tail:"#4A2E1B",eye:"#1E7FB8",costume:"thai"}],
  hello:["สวัสดี","サワッディー"], thanks:["ขอบคุณ","コップン"], delicious:["อร่อย！","アロイ"], congrats:["ยินดีด้วย！","インディー・ドゥアイ"],
  culture:"おてらと ぞうと なんごくの はなの くに。ライバルは かおと みみが こげちゃいろの シャムねこだよ。",
  /* order (2027-01-02, user request): elephant forest first, then
     Wat Arun, where the souvenir Erawan statue stands -- shown
     with a close-up painting beside the usual view */
  tour:[["ぞうさんの もり","おおきな ぞうが ゆっくり あるいてるよ。"],
        ["ワット・アルン","かわの そばに たつ きらきら かざりの おてら。エラワンの 像も あるよ。"],
        ["なんごくのはなの いちば","カラフルな はなと マンゴーが いっぱい！"]],
  foods:[["パッタイ","ผัดไทย","パッタイ","padthai","#ffd166","#EE7B21"],
         ["トムヤムクン","ต้มยำกุ้ง","トムヤムクン","tomyum","#EE7B21","#C1272D"],
         ["グリーンカレー","แกงเขียวหวาน","ゲーンキアオワーン","greencurry","#2E7D4F","#7FB069"],
         ["ガパオライス","ผัดกะเพรา","ガパオライス","ricebowl","#C1440E","#F2B705"],
         ["マンゴーともち米","ข้าวเหนียวมะม่วง","カオニャオマムアン","mangorice","#F2B705","#EE7B21"],
         ["ココナッツアイス","ไอศกรีมกะทิ","アイスクリームガティ","coconut","#fff","#D93A2B"]]},
 india:{ rival:["ライバルねこ チャイ","#E8A33D","#A85B12","flower",{eye:"#2E7D4F",costume:"india"}],
  hello:["नमस्ते","ナマステ"], thanks:["धन्यवाद","ダンニャワード"], delicious:["स्वादिष्ट！","スワーディシュト"], congrats:["बधाई हो！","バダーイ・ホー"],
  culture:"スパイスの いい においの くに。カラフルな ふくと おどりが すてきだよ。",
  tour:[["タージマハル","まっしろで まるい やねの おしろみたいな たてものだよ。"],
        ["スパイスいちば","あか・きいろ・みどりの こなが やまもり！"],
        ["ぞうさんの まち","おおきな ぞうが ゆっくり あるいてるよ。"]],
  foods:[["カレー","करी","カリー","curry","#0E7C8C","#C1440E"],
         ["ナン","नान","ナーン","naan","#ffd166","#e08a00"],
         ["サモサ","समोसा","サモサ","samosa","#F2B705","#D96C00"],
         ["タンドリーチキン","तंदूरी चिकन","タンドゥーリー・チカン","chicken","#C1440E","#7A3B00"],
         ["ビリヤニ","बिरयानी","ビリヤーニー","biryani","#F2B705","#EE7B21"],
         ["マンゴーラッシー","आम लस्सी","アーム・ラッシー","lassi","#F6C445","#E86A92"]]},
 turkey:{ rival:["ライバルねこ ナザル","#FFF7E0","#EE7B21",null,{patch:"#EE7B21",tail:"#EE7B21",eyeL:"#1E7FB8",eyeR:"#EAC400",nazar:true,fluffy:true,costume:"turkey"}],
  hello:["Merhaba","メルハバ"], thanks:["Teşekkürler","テシェッキュルレル"], delicious:["Çok lezzetli！","チョック・レゼットリ"], congrats:["Tebrikler！","テブリクレル"],
  culture:"あおい モスクと バザールの くに。ライバルは まっしろで しっぽが ちゃいろの ターキッシュバンだよ。",
  tour:[["ブルーモスク","あおい タイルが きらきら ひかる モスクだよ。"],
        ["グランドバザール","おみせが たくさん！ カラフルな ランプが ならんでるよ。"],
        ["ボスポラスかいきょう","ふねに のって うみを わたる まちだよ。"]],
  foods:[["サバサンド","Balık Ekmek","バルク・エキメキ","sandwich","#F2B705","#2FA8B0"],
         ["ロクム","Lokum","ロクム","lokum","#E86A92","#F2B705"],
         ["バクラバ","Baklava","バクラヴァ","baklava","#F2B705","#EE7B21"],
         ["ケバブ盛り合わせ","Kebap","ケバブもりあわせ","kebab","#a63d00","#D93A2B"],
         ["ピデ","Pide","ピデ","pide","#F2B705","#C1440E"],
         ["マントゥ","Mantı","マントゥ","dondurma","#FFF3D6","#E86A92"]]},
 italy:{ rival:["ライバルねこ オリーブ","#F0B27A","#B85C1E","strawhat",{eye:"#2E7D4F",costume:"gondolier"}],
  hello:["Ciao","チャオ"], thanks:["Grazie","グラッツィエ"], delicious:["Buonissimo！","ブオニッシモ"], congrats:["Congratulazioni！","コングラトゥラツィオーニ"],
  culture:"ピザと パスタの くに。うたうように おはなしするよ。",
  tour:[["コロッセオ","むかしの ひとが あつまった おおきな まるい たてものだよ。"],
        ["ピサの しゃとう","かたむいて たってる ふしぎな とうだよ。"],
        ["ヴェネツィアの うんが","みちの かわりに うんがを ゴンドラで いく まちだよ。"]],
  foods:[["ピザ","Pizza","ピッツァ","pizza","#ffc400","#D93A2B"],
         ["パスタ","Pasta","パスタ","pasta","#ffd166","#D93A2B"],
         ["ラザニア","Lasagna","ラザーニャ","lasagna","#EE7B21","#C1272D"],
         ["リゾット","Risotto","リゾット","risotto","#F2B705","#2E9E5B"],
         ["ティラミス","Tiramisù","ティラミス","tiramisu","#7A3B00","#C98D54"],
         ["カプレーゼ","Caprese","カプレーゼ","gelato","#E86A92","#2FA8B0"]]},
 france:{ rival:["ライバルねこ ブリオッシュ","#8FA3BF","#5A6B84","beret",{eye:"#D96C00",costume:"france"}],
  hello:["Bonjour","ボンジュール"], thanks:["Merci","メルシー"], delicious:["Délicieux！","デリシュー"], congrats:["Félicitations！","フェリシタシオン"],
  culture:"パンと おかしの くに。ライバルは あおい グレーの シャルトリューだよ。",
  tour:[["エッフェルとう","てつで できた たかーい とう。よるは きらきら ひかるよ。"],
        ["がいせんもん","まちの まんなかに たつ おおきな もんだよ。"],
        ["モン・サン・ミシェルと ラベンダー","うみに うかぶ おしろと、むらさきの はなばたけだよ。"]],
  foods:[["フランスパン盛り合わせ","Pain","フランスパンもりあわせ","croissant","#EE7B21","#c65d00"],
         ["バゲットサンド","Sandwich Baguette","サンドイッチ・バゲット","sandwich","#e8a33d","#2E9E5B"],
         ["キッシュ","Quiche","キッシュ","quiche","#ffd166","#C1272D"],
         ["ラタトゥイユ","Ratatouille","ラタトゥイユ","ratatouille","#C1272D","#7B5EA7"],
         ["クレープ","Crêpe","クレープ","crepe","#ffd166","#E86A92"],
         ["マカロン","Macaron","マカロン","macaron","#E86A92","#2FA8B0"]]},
 spain:{ rival:["ライバルねこ ルナ","#E8A33D","#A85B12","flower",{eye:"#2E7D4F",costume:"flamenco"}],
  hello:["¡Hola!","オラ"], thanks:["Gracias","グラシアス"], delicious:["¡Qué rico!","ケ・リコ"], congrats:["¡Felicidades！","フェリシダーデス"],
  culture:"フラメンコと たいようの くに。ライバルは あかいてんてんの ドレスの くろねこだよ。",
  tour:[["サグラダ・ファミリア","とがった とうが たくさん ある ふしぎな たてものだよ。"],
        ["かぜの おかの ふうしゃ","しろい ふうしゃが ならんで まわってるよ。"],
        ["フラメンコの まち","あかい ドレスで くるくる おどるよ！"]],
  foods:[["パエリア","Paella","パエリア","paella","#F2B705","#EE7B21"],
         ["スペインオムレツ","Tortilla Española","トルティーヤ・エスパニョーラ","omelette","#F2B705","#e08a00"],
         ["クロケッタ","Croquetas","クロケッタ","croqueta","#e8a33d","#C1440E"],
         ["ガスパチョ","Gazpacho","ガスパチョ","gazpacho","#D93A2B","#2E9E5B"],
         ["チュロス","Churros","チュロス","churros","#e8a33d","#7A3B00"],
         ["フラン","Flan","フラン","flan","#ffd166","#C1440E"]]},
 america:{ rival:["ライバルねこ ジャック","#B07A4F","#6B3F1D","cowboy",{tufts:true,eye:"#1E7FB8",costume:"cowboy"}],
  hello:["Hello","ハロー"], thanks:["Thank you","サンキュー"], delicious:["Yummy！","ヤミー"], congrats:["Congratulations！","コングラチュレーションズ"],
  culture:"おおきな まちと ひろい くに。ライバルは みみの さきに ふさふさの メインクーンだよ。",
  tour:[["じゆうの めがみ","うみに たつ おおきな みどりの ぞうだよ。"],
        ["たかい ビルの まち","くもに とどきそうな ビルが ならんでるよ。"],
        ["グランドキャニオン","あかい いわの おおきな たにだよ。"]],
  foods:[["ハンバーガー","Hamburger","ハンバーガー","burger","#ff9f1c","#D93A2B"],
         ["ホットドッグ","Hot Dog","ホットドッグ","hotdog","#ffd166","#C1440E"],
         ["パンケーキ","Pancakes","パンケーキ","pancake","#ffd166","#C1440E"],
         ["フライドチキン","Fried Chicken","フライドチキン","chicken","#e8a33d","#C1272D"],
         ["マカロニ＆チーズ","Macaroni & Cheese","マカロニ＆チーズ","donut","#e8a33d","#E86A92"],
         ["ポップコーン","Popcorn","ポップコーン","popcorn","#fff7e0","#D93A2B"]]}
};
/* sightseeing talk (2027-01-02, user-approved texts): the long
   explanation shown in the tour caption and read aloud word for
   word by tourtalk-<id>-<step> (spot name first, then this text;
   numbers are spelled in kana in the recording so they sound as
   displayed). The short tour[] line above stays on the memorial
   card, read by the short tour-<id>-<step> clips. */
const TOUR_TALK_TEXT = {
 japan:[
  "高さは3776メートルで、日本でいちばん高い山だよ。実は火山で、最後に噴火したのは1707年。昔から神さまの山として大切にされ、絵にもたくさん描かれてきたんだ。",
  "日本のお花見は、奈良時代には梅を見ることが多かったんだ。平安時代に桜が主役になり、江戸時代には将軍が桜を植えさせたことで、町のみんなも楽しめるようになったよ。桜は短い間だけ咲くから、みんなで集まって春を祝うんだ。",
  "お神輿は神さまの乗り物と考えられ、町を回ってみんなの暮らしを見守るよ。山車や山鉾は、神さまを迎えたり楽しませたりするための飾りとして発達したんだ。屋台や太鼓は、そのお祭りに人々の楽しみが加わったものだよ。"],
 china:[
  "敵が入ってこないように、長い年月をかけて作られた城壁だよ。枝分かれした部分まで全部合わせると、2万キロメートル以上もあるんだ。今見られる立派な部分の多くは明の時代に作られたよ。",
  "野生のジャイアントパンダは、中国の山の竹林にしか住んでいないよ。食べ物のほとんどが竹で、1日に9キロから14キロも食べるんだ。",
  "赤い提灯は、中国のお正月を祝う春節や、その最後の元宵節でよく飾られるよ。赤は幸運や喜びを表す色とされ、丸い湯圓を食べるのは家族が仲良く集まる願いからなんだ。"],
 thailand:[
  "お土産のエラワン、覚えているかな？タイでは象は国の象徴で、お寺の飾りにもよく使われるよ。本物の象は家族で暮らし、長い鼻でにおいをかいで食べ物を探すんだ。次は、エラワンの姿が見えるお寺へ行ってみよう。",
  "アルンは『暁』、つまり夜明けという意味だよ。大きな塔は、近くで見ると色とりどりの陶器のかけらで飾られているんだ。ほら、ここにお土産にあったエラワンの像があるよ。三つの頭の象、見つけられたかな？",
  "バンコクのパーククローン市場はタイ最大の花市場で、夜明け前から全国の花が集まってくるよ。ジャスミンやマリーゴールドを糸でつないだプアンマーライは、お寺や祠にお供えしたり、大切な人へ贈ったりするんだ。"],
 india:[
  "これはお城ではなく、皇帝シャー・ジャハーンが亡くなった皇后のために建てたお墓だよ。白い大理石でできていて、朝や夕方には光の色でピンクや金色にも見えるんだ。完成まで約20年かかったよ。",
  "インド南西部のケーララでは、昔から黒こしょうが育ち、船で遠い国へ運ばれていたよ。こしょうは金と交換されるほど貴重だった時代もあるんだ。今インド料理でよく使う唐辛子は、後にアメリカ大陸から伝わったものだよ。",
  "インドでは象は知恵や幸運の象徴で、象の頭を持つ神さまガネーシャが広く親しまれているよ。新しいことを始めるときに、邪魔を取り除いてくれる神さまとして祈る人も多いんだ。南インドのお祭りでは、きれいに飾られた象が太鼓の音と一緒に行列するよ。"],
 turkey:[
  "正式な名前はスルタンアフメト・モスクだよ。中には青いイズニックタイルが2万枚以上使われているから、ブルーモスクと呼ばれるんだ。細い塔のミナレットが6本あるのも珍しいよ。",
  "1455年に始まった、屋根のある大きな市場だよ。今では約60本の通りと4000以上のお店があるんだ。絨毯や陶器、ランプ、スパイスなど、トルコらしい品物がたくさん並んでいるよ。",
  "この海峡の向こう側とこちら側で、アジアとヨーロッパに分かれているよ。黒海とマルマラ海をつないでいて、船に乗ると両側の町を一度に見られるんだ。"],
 italy:[
  "約2000年前の西暦80年に完成した、古代ローマの円形闘技場だよ。5万人以上の人が入れたと考えられていて、剣闘士の試合などが行われていたんだ。",
  "これは大聖堂の鐘楼で、1173年に作り始めたよ。地面が柔らかかったため、作っている途中で傾き始めたんだ。今は倒れないように補強されて、約4度傾いたまま立っているよ。",
  "ヴェネツィアは118の島と、たくさんの運河や橋でできている町だよ。建物の下には、干潟に打ち込まれた木の杭が何百万本もあるんだ。ゴンドラは、漕ぎやすいように左右が少し違う形をしているよ。"],
 france:[
  "1889年のパリ万国博覧会のために建てられた鉄の塔だよ。最初は一時的な建物の予定だったけれど、今ではパリの象徴になったんだ。高さは約330メートルあるよ。",
  "ナポレオンが軍隊をたたえるために作るよう命じ、1836年に完成したよ。門の周りからは12本の大通りが星のように広がっているんだ。下には無名戦士のお墓もあるよ。",
  "モン・サン・ミシェルは、海の島の上に修道院が建っている場所だよ。潮の満ち引きの差がとても大きく、満潮では海に囲まれるんだ。南のプロヴァンスでは、夏になると紫のラベンダー畑が広がるよ。"],
 spain:[
  "1882年に作り始めた教会で、建築家ガウディが設計を引き継いだよ。柱は木の幹のように枝分かれしていて、森の中にいるみたいなんだ。100年以上たった今も、まだ建設が続いているよ。",
  "白い風車は、風の力で小麦などの穀物を粉にするために使われていたよ。物語『ドン・キホーテ』では、主人公が風車を巨人だと思って戦いを挑む場面が有名なんだ。",
  "フラメンコは南スペインのアンダルシアで育った芸能だよ。歌、ギター、手拍子、踊りが一緒になって心の気持ちを表すんだ。2010年にはユネスコの無形文化遺産に登録されたよ。"],
 america:[
  "1886年に、アメリカ独立100年を祝ってフランスから贈られた像だよ。右手のたいまつは希望、左手の板には独立の日付が書かれているんだ。緑色なのは、銅の表面が空気と反応して色が変わったためだよ。",
  "昔は階段で登れる高さが限界だったけれど、鉄の骨組みとエレベーターが発達して、空へ伸びるビルが建てられるようになったよ。ニューヨークのエンパイア・ステート・ビルは1931年に完成し、高さ381メートルもあるんだ。",
  "コロラド川が長い年月をかけて岩を削り、大きな谷を作ったよ。長さは約445キロメートル、深さは約1500メートルもあるんだ。岩のしま模様は、地球の昔の姿を教えてくれるよ。"]
};
/* food-culture trivia per dish (54, two sentences: origin / famous
   place / custom), shown on the clear card and in the card
   collection, read aloud on tap (fooddesc) and on card-get
   (foodget) */
const FOOD_DESC = {"japan": ["にぎりずしは、むかしの東京・江戸の屋台から広まったよ。舟の形のお皿に盛るのは、お祝いの席でよく見る豪華な盛りつけだよ。", "中国のめん料理が日本に来て、日本流に育ったよ。札幌のみそ、博多のとんこつなど、土地ごとに味がちがうのも楽しいね。", "ポルトガルから伝わった揚げ物がもとで、江戸で天ぷらになったと言われているよ。屋台で揚げたてを食べるのが、江戸っ子の楽しみだったんだ。", "大阪で生まれた屋台の味だよ。丸い鉄板のくぼみで、くるくる回しながら焼くから、まん丸になるんだ。", "どら焼きの名前は、楽器の銅鑼（どら）に形が似ているからと言われているよ。花見団子のピンク・白・緑は、桜と雪と新芽を表すと言われているよ。", "おにぎりは、むかしから旅や仕事に持っていく携帯ごはんだよ。お味噌汁の味噌は大豆を発酵させて作る、日本の知恵の味だよ。"], "china": ["中国の北の地方では、お正月に家族みんなで餃子を包むよ。形がむかしのお金に似ているので、幸せを呼ぶと言われているよ。", "上海で生まれた、蒸籠（せいろ）で蒸す小さな包子だよ。中にスープを閉じ込めるのが職人さんの技で、熱いから少し冷まして食べよう。", "残ったごはんをおいしく食べる知恵から生まれたと言われているよ。大きな中華鍋を強火で振って、パラパラに仕上げるのがコツだよ。", "四川省の成都で生まれた、辛い豆腐料理だよ。山椒（さんしょう）のしびれる辛さと唐辛子の辛さが合わさるのが特徴だよ。", "北京で皇帝の宮廷でも食べられた、ごちそうだよ。パリパリの皮を薄い餅で巻いて、甘い味噌と一緒に食べるのが北京流だよ。", "秋の満月を祝う中秋節に食べるお菓子だよ。丸い形は満月と、家族が丸く集まる幸せを表しているよ。"], "thailand": ["タイの屋台で大人気の、米のめんの焼きそばだよ。甘い・酸っぱい・辛い味のバランスを楽しむのがタイ料理の特徴だよ。", "「クン」はタイ語でえびのことだよ。レモングラスなどのハーブの香りが効いた、世界でも有名な酸っぱ辛いスープだよ。", "緑色は、青唐辛子とバジルの色だよ。ココナッツミルクの甘さのあとに辛さが来る、タイらしい味の重なりだよ。", "「ガパオ」はタイのバジルの名前だよ。屋台では目玉焼きをのせて、スプーンとフォークで食べるのが定番だよ。", "マンゴーがおいしい暑い季節のデザートだよ。甘いもち米にココナッツミルクをかけ、少しの塩味が甘さを引き立てるよ。", "タイの屋台で人気の冷たいおやつだよ。ココナッツの殻を器にして、ピーナッツをのせて食べることもあるよ。"], "india": ["インドでは家ごとにスパイスの混ぜ方がちがうよ。黄色い色はターメリックというスパイスで、ナンやごはんと一緒に食べるよ。", "タンドールという熱い窯の壁に貼りつけて焼くパンだよ。しずくのような形になることが多いよ。", "三角の皮にじゃがいもなどを包んで揚げたおやつだよ。インドでは甘いチャイと一緒に、おやつの時間によく食べるよ。", "インドの首都デリーで広まったと言われるよ。ヨーグルトとスパイスに漬けた鶏肉を窯で焼くから、赤く香ばしくなるよ。", "ハイデラバードのものが特に有名な、スパイスごはんだよ。ごはんと具を層に重ねて蒸すので、場所ごとに味が変わるよ。", "ラッシーはヨーグルトの飲み物で、暑いインドの夏にぴったりだよ。マンゴーはインドの国の果物とされているよ。"], "turkey": ["イスタンブールの海のそばで人気の、焼きサバのサンドイッチだよ。名前の「バルク・エキメキ」は、トルコ語で魚とパンという意味だよ。", "むかしのトルコの宮廷でも食べられた、ぷるぷるのお菓子だよ。粉砂糖をまぶして、バラの香りのものもあるよ。", "ガズィアンテプという町のものが特に有名だよ。紙みたいに薄い皮を何十枚も重ね、ピスタチオとシロップで甘くするよ。", "「ケバブ」はトルコ語で焼いた肉のことだよ。串に刺したり、くるくる回しながら焼いたり、いろいろな焼き方があるよ。", "船の形をしたトルコのパン料理だよ。両端をねじって船の先みたいに作り、チーズや卵をのせて焼くよ。", "カイセリという町のものが有名な、小さな餃子だよ。小さく作るのが上手な証拠で、ヨーグルトソースをかけて食べるよ。"], "italy": ["ナポリで生まれた料理だよ。マルゲリータは赤がトマト、白がモッツァレラチーズ、緑がバジルで、イタリア国旗の色だよ。", "イタリアには何百種類もの形のパスタがあるよ。細長いもの、ねじれたものなど、ソースに合わせて形を選ぶんだ。", "ボローニャ地方のものが有名だよ。平たいパスタとミートソースを何層にも重ねて焼く、ごちそうだよ。", "北イタリアでよく食べられる、スープで煮たごはんだよ。ミラノのものはサフランで黄色く色づけるのが有名だよ。", "名前はイタリア語で「私を元気にして」という意味だよ。コーヒーをしみ込ませた生地とマスカルポーネチーズのケーキだよ。", "カプリ島の名前がついたサラダだよ。赤いトマト、白いモッツァレラ、緑のバジルで、イタリア国旗の色になるよ。"], "france": ["フランスの朝はパン屋さんで焼きたてを買うのが楽しみだよ。クロワッサンはフランス語で三日月という意味だよ。", "細長いバゲットに具をはさんだサンドイッチだよ。パリではハムをはさんだものを「パリジャン」とも呼ぶよ。", "ロレーヌ地方で生まれた、卵とクリームのパイだよ。本場のキッシュ・ロレーヌにはベーコンとチーズが入るよ。", "南フランスのプロヴァンス地方の夏野菜の煮込みだよ。太陽をいっぱい浴びたトマトやズッキーニを使うよ。", "ブルターニュ地方で生まれた、薄いパンケーキだよ。そば粉で作るしょっぱいものは「ガレット」と呼ぶよ。", "パリのお菓子屋さんで人気の、色とりどりのお菓子だよ。アーモンドの粉で作るので、外はさくっと中はしっとりだよ。"], "spain": ["バレンシア地方で生まれた、大きな平たい鍋で炊くごはんだよ。黄色はサフランという花のめしべの色だよ。", "スペインでは「トルティージャ」と呼ぶ、じゃがいも入りの分厚いオムレツだよ。バルというお店の定番おかずだよ。", "中がとろとろのクリームコロッケだよ。小さなおかずを少しずつ食べる「タパス」の人気者だよ。", "南のアンダルシア地方の、トマトの冷たいスープだよ。暑い夏に飲むと体が涼しくなるよ。", "星の形の細長いお菓子だよ。温かいチョコレートにつけて食べるのがスペイン流の朝ごはんだよ。", "スペインのプリンで、カラメルソースがかかっているよ。卵とミルクで作る、なめらかなお菓子だよ。"], "america": ["ドイツのハンブルクの肉料理がもとで、アメリカでパンにはさむ形になったと言われているよ。今では世界中で食べられているよ。", "アメリカの野球場で大人気の食べ物だよ。細長いパンにソーセージをはさみ、ケチャップやマスタードをかけるよ。", "アメリカの朝ごはんの定番だよ。かけるメープルシロップは、カエデの木の樹液を煮詰めて作るよ。", "アメリカ南部の家庭料理として広まったよ。スパイス入りの衣で揚げるから、さくさくで香ばしいよ。", "アメリカの子どもたちに大人気の、マカロニのチーズ焼きだよ。家庭でもお店でもよく出る、定番の味だよ。", "とうもろこしを熱すると、ぽんっとはじけて白くなるよ。アメリカでは映画館のおやつの定番だよ。"]};
/* country name in its own language [script, kana], read aloud
   (localname-<id>) right after the Japanese name wherever a country
   is picked, and shown next to it on the map chip / intro / badges */
const LOCAL_NAME = {
  japan:["Nippon","にっぽん"], china:["中国","ヂョングオ"],
  thailand:["ประเทศไทย","プラテートタイ"], india:["भारत","バーラト"],
  turkey:["Türkiye","テュルキエ"], italy:["Italia","イターリア"],
  france:["France","フラーンス"], spain:["España","エスパーニャ"],
  america:["America","アメーリカ"]
};
/* 「さあ出発！よい旅を！」 in each destination's own language
   [script, kana], spoken right after the Japanese line
   (depart-call, then bonvoyage-<id>) when しゅっぱつ！ is
   pressed, and shown on the flight screen */
const LOCAL_DEPARTURE = {
  japan:["さあ、出発！よい旅を！","さあ、しゅっぱつ！よい たびを！"],
  china:["出发啦！旅途愉快！","チューファーラ！リュートゥー・ユークァイ！"],
  thailand:["ไปกันเลย! เดินทางสนุกนะ!","パイ・ガン・ルイ！ドゥーンターン・サヌック・ナ！"],
  india:["चलो चलें! यात्रा शुभ हो!","チャロ・チャレーン！ヤートラー・シュブ・ホー！"],
  turkey:["Haydi gidelim! İyi yolculuklar!","ハイディ・ギデリム！イイ・ヨルジュルクラル！"],
  italy:["Si parte! Buon viaggio!","スィ・パルテ！ブオン・ヴィアッジョ！"],
  france:["C'est parti ! Bon voyage !","セ・パルティ！ボン・ヴォワヤージュ！"],
  spain:["¡Nos vamos! ¡Buen viaje!","ノス・バモス！ブエン・ビアヘ！"],
  america:["Off we go! Have a great trip!","オフ・ウィー・ゴー！ハヴ・ア・グレート・トリップ！"]
};
COUNTRIES.forEach(c=>{
  const e = EXTRA[c.id];
  c.rivalName=e.rival[0]; c.rivalBody=e.rival[1]; c.rivalStripe=e.rival[2]; c.rivalAcc=e.rival[3]; c.rivalOpts=e.rival[4]||{};
  c.hello=e.hello; c.thanks=e.thanks; c.delicious=e.delicious; c.congrats=e.congrats;
  c.localName=LOCAL_NAME[c.id]; c.departure=LOCAL_DEPARTURE[c.id];
  c.culture=e.culture; c.tour=e.tour;
  c.foods=e.foods.map((f,i)=>({name:f[0],local:f[1],kana:f[2],icon:f[3],c1:f[4],c2:f[5],cid:c.id,stage:i+1,desc:(FOOD_DESC[c.id]||[])[i]||""}));
});
/* 「おなかいっぱい」 in each country's own language [script, kana],
   said by the royal after the feast and repeated by the child
   with the もういちど きく button (full-<id> clip) */
const FULL_PHRASE = {
  japan:["おなかいっぱい！",""], china:["我吃饱了！","ウォー・チー・バオ・ラ"],
  thailand:["อิ่มแล้ว!","イム・レーオ"], india:["पेट भर गया!","ペート・バル・ガヤー"],
  turkey:["Doydum!","ドイドゥム"], italy:["Sono pieno!","ソーノ・ピエーノ"],
  france:["Je suis rassasié !","ジュ・スュイ・ラサズィエ"],
  spain:["¡Estoy lleno!","エストイ・ジェーノ"], america:["I'm full!","アイム・フル"]
};
/* one lasting souvenir per country (not food): given by the royal
   in the gift box together with the royal card, collected on the
   おみやげ screen. Art: assets/souvenir-<id>.webp */
const SOUVENIR = {
  japan:{name:"まねきねこ", desc:"手を上げて、幸せを招くと言われている、日本の縁起物だよ。"},
  china:{name:"パンダの置物", desc:"中国に住むパンダは、竹の葉っぱをたくさん食べるよ。白と黒の模様が目印だね。"},
  thailand:{name:"エラワンの像", desc:"エラワンの像だよ。エラワンは、神さまインドラが乗る三つの頭の象として、タイのお寺の飾りにも使われているんだ。普通の象とは違う、神さまの世界の象だよ。"},
  india:{name:"サリー人形", desc:"サリーはインドの女性が着る、長い布を体に巻く服だよ。色がとってもきれいだね。"},
  turkey:{name:"ナザールボンジュウ", desc:"ナザールボンジュウは、悪いものから守ってくれると言われている、青いガラスのお守りだよ。"},
  italy:{name:"ピサの斜塔", desc:"ピサの斜塔は、イタリアで本当に斜めに立っている塔だよ。倒れないように工夫されているんだ。"},
  france:{name:"エッフェル塔", desc:"エッフェル塔はパリにある鉄の塔で、夜になるとキラキラ光るよ。"},
  spain:{name:"闘牛の置物", desc:"スペインでは闘牛が有名で、大きな角の牛が力強い姿を見せるよ。"},
  america:{name:"自由の女神像", desc:"自由の女神は、フランスからアメリカへ贈られた大きな像だよ。たいまつを高く掲げているね。"}
};
COUNTRIES.forEach(c=>{ c.full = FULL_PHRASE[c.id]; c.souvenir = SOUVENIR[c.id]; });
/* 2027-01-02: Thailand's souvenir changed from the plain elephant
   figurine to the three-headed Erawan statue (user-approved
   sample, green-screen cutout cleaned of fringe). The query
   strings stop phones that cached the old elephant art / voice
   from showing or playing it. souvenirtalk-thailand reads the
   desc word for word; souvenirget-thailand announces the get
   then the same explanation; tourtalk-thailand-2 (ぞうさんの
   もり) now links back to the souvenir Erawan. */
const souvenirImgSrc = c => "assets/souvenir-" + c.id + ".webp" +
  (c.id === "thailand" ? "?v=erawan1" : "");
const souvenirCutSrc = c => "assets/souvenir-" + c.id + "-cut.webp" +
  (c.id === "thailand" ? "?v=erawan1" : "?v=clean3");
const STAGES = 6;
const stageFood = (c,stage)=>c.foods[Math.min(stage,STAGES)-1];
let stageProgress = {};   // id -> cleared stages 0..6 (session only)
let attemptFlaws = {};    // id -> mistakes+timeouts this country run
let rareCards = {};       // id -> bitmask of stages cleared with no mistakes
const progressOf = c=>stageProgress[c.id]||0;
/* 「レア！」は、そのステージをノーミスでクリアした食べ物カードだけ。
   普通クリア（ミスあり）やデモの1問クリアでは付かない。
   cleared===3（国ぜんぶノーミスで3つ星）の旧記録もレアとして扱う。 */
const rareBit = stage => 1 << (stage-1);
function hasRareCard(c, stage){
  return !!((rareCards[c.id]||0) & rareBit(stage)) || cleared[c.id]===3;
}
const nextStageOf = c=>Math.min(progressOf(c)+1, STAGES);
/* ===== つづきから (2027-01-01) =====
   A stage left half-way -- the child tapped ‹マップ by mistake,
   switched user, or closed the app -- is remembered per user:
   country, stage, how many questions are done, plates won/lost
   and hearts lost. The map then selects that country, its pin
   wears a 「つづき」 ribbon, and the big button reads
   「つづきから！」 with the stage and questions left, so one tap
   resumes the very same stage where it stopped (a fresh
   question, full clock) instead of restarting it. Saved after
   every answer, so even closing the app mid-question keeps the
   place. Clearing a stage moves the bookmark to the next stage,
   losing keeps it on the same stage, clearing the country
   removes it. */
function cleanResume(o){
  if(!o || typeof o!=="object") return null;
  if(!COUNTRIES.some(c=>c.id===o.country)) return null;
  const stage = Math.floor(Number(o.stage));
  if(!(stage>=1 && stage<=STAGES)) return null;
  const total = demoMode ? 1 : stage+2;
  const num = (v,max)=>Math.max(0, Math.min(max, Math.floor(Number(v))||0));
  const qIndex = num(o.qIndex, total-1);
  const plates = num(o.plates, qIndex);
  return {country:o.country, stage:stage, qIndex:qIndex, plates:plates,
    rivalPlates:num(o.rivalPlates, qIndex-plates),
    mistakes:num(o.mistakes, 2), /* hearts: 3 lost ends the stage */
    timeouts:num(o.timeouts, 99), combo:num(o.combo, 99),
    bestCombo:num(o.bestCombo, 99)};
}
function resumeOf(c){
  const u = curUser();
  if(!u || !u.resume) return null;
  const r = cleanResume(u.resume);
  if(!r){ u.resume = null; return null; }
  return (!c || r.country===c.id) ? r : null;
}
function setResume(r){
  const u = curUser(); if(!u) return;
  u.resume = r ? cleanResume(r) : null;
  saveState();
}
/* snapshot the live run; a run that is already decided (last
   question answered / third heart gone, celebration still
   playing) keeps the previous bookmark, so closing the app in
   that second replays just the last question */
function saveResume(){
  if(!game || game.forceLose) return;
  if(game.qIndex >= questionsForStage(game.stage)) return;
  setResume({country:game.country.id, stage:game.stage,
    qIndex:game.qIndex, plates:game.plates,
    rivalPlates:game.rivalPlates||0, mistakes:game.mistakes,
    timeouts:game.timeouts||0, combo:game.combo||0,
    bestCombo:game.bestCombo||0});
}
function selectResumeCountry(){
  const r = resumeOf(null);
  if(r) selected = COUNTRIES.find(c=>c.id===r.country) || selected;
}

const LANDMARK = {japan:"fuji",china:"wall",thailand:"thaitemple",india:"taj",turkey:"mosque",italy:"colosseum",france:"eiffel",spain:"sagrada",america:"liberty"};
const SCENERY = {
  japan:["fuji","fuji","fuji","fuji"], china:["wall","wall","wall","wall"],
  thailand:["thaitemple","elephant","tropical","thaitemple"],
  india:["taj","taj","elephant","taj"], turkey:["mosque","mosque","mosque","mosque"],
  italy:["colosseum","pisa","venice","colosseum"],
  france:["eiffel","arc","mont","lavender"],
  spain:["sagrada","windmill","flamenco","sagrada"],
  america:["liberty","liberty","liberty","liberty"]
};
/* race background parallax: far landmarks / mid sights / near props (original art) */
const RACE_BG = {
  japan:  {far:["fuji","pagoda","fuji","torii"],          mid:["machiya","torii","sakura","pagoda","machiya"], near:["sakura","lantern","machiya","flowers","sakura","lantern","tree","flowers"]},
  china:  {far:["wall","gate","wall","dragon"],           mid:["chinatown","lantern","gate","dragon","chinatown"], near:["lantern","tree","lantern","flowers","lantern","chinatown","flowers","lantern"]},
  thailand:{far:["thaitemple","elephant","tropical","thaitemple"], mid:["elephant","thaitemple","tropical","house","elephant"], near:["tropical","flowers","elephant","flowers","tropical","tree","flowers","tropical"]},
  india:  {far:["taj","palace","taj","peacock"],          mid:["indiamarket","palace","elephant","taj","indiamarket"], near:["flowers","peacock","tree","flowers","lantern","indiamarket","flowers","peacock"]},
  turkey: {far:["mosque","bosphorus","mosque","balloon"], mid:["bazaar","bosphorus","mosque","bazaar","house"], near:["lantern","tree","flowers","lantern","bazaar","flowers","lantern","tree"]},
  italy:  {far:["colosseum","pisa","venice","colosseum"], mid:["venice","pisa","house","colosseum","venice"],  near:["tree","flowers","house","flowers","tree","venice","house","flowers"]},
  france: {far:["eiffel","arc","mont","eiffel"],          mid:["arc","lavender","mont","house","arc"],         near:["lavender","flowers","tree","flowers","lavender","house","flowers","tree"]},
  spain:  {far:["sagrada","windmill","flamenco","sagrada"],mid:["flamenco","windmill","bull","sagrada","flamenco"],near:["flowers","tree","flowers","house","flowers","bull","flowers","windmill"]},
  america:{far:["liberty","skyline","liberty","skyline"], mid:["usstreet","skyline","mesa","liberty","usstreet"],near:["cactus","tree","flowers","usstreet","house","flowers","cactus","tree"]}
};
const PETALS = {japan:["#F6A8C0","#FBD3E2","#F28BB4"],china:["#D93A2B","#F2B705","#F6A8C0"],thailand:["#E86A92","#F2B705","#B388E8"],india:["#EE7B21","#F2B705","#E86A92"],turkey:["#4FC3E8","#FFF3D6","#F6A8C0"],italy:["#7FB069","#FFF3D6","#E86A92"],france:["#9B7ED9","#F6A8C0","#FFF3D6"],spain:["#D93A2B","#F2B705","#E86A92"],america:["#4FC3E8","#FFF3D6","#E86A92"]};
const PRAISES = ["すごい！","やったね！","ピンポーン！","さきに たべた！","にゃんとも すごい！"];
const READINGS = ["れい","いち","に","さん","よん","ご","ろく","なな","はち","きゅう","じゅう",
  "じゅういち","じゅうに","じゅうさん","じゅうよん","じゅうご","じゅうろく","じゅうなな","じゅうはち","じゅうきゅう","にじゅう",
  "にじゅういち","にじゅうに","にじゅうさん","にじゅうよん","にじゅうご"];
function numberReading(n){
  if(READINGS[n]) return READINGS[n];
  if(n===100) return "ひゃく";
  const t = Math.floor(n/10), o = n%10;
  return READINGS[t]+"じゅう"+(o?READINGS[o]:"");
}
const RACE_Q = 4;

let level = "lv10";
let soundOn = true;
let demoMode = false;   /* demo: 1 correct answer clears any stage */
let cleared = {};          // id -> best stars (session only)
let planeAt = {x:50, y:31.2};
let planeCountry = null; /* null = home beside the しゅっぱつ！ button (the
   default); a country only once departure is decided and the plane
   parks there. Returning to the map menu resets it to null. */
let travelFrom = COUNTRIES[0]; /* flight departure: starts at Japan */
let departureInProgress = false; /* true from the first しゅっぱつ！
   tap until the stage actually starts: children spam-tap the
   button when departure is not instant, and every extra tap used
   to restart the departure lines from the top, so the plane
   never left (2027-01-02 report). While set, the button is
   disabled in its pressed "going!" look and map taps / lettering
   taps / narration replay are ignored. */
let game = null;           // active run state
let timerId = null;

/* ================= users & settings =================
   Up to 4 registered profiles. Each keeps its own difficulty,
   stamps (cleared), stage progress, gourmet cards and flaw count, saved
   on this device so they survive closing the app. The globals cleared /
   stageProgress / attemptFlaws / level always point at the current user. */
/* Series 1: addition/subtraction only (multiplication/division are
   planned as separate series apps, so they never appear here). */
const LEVELS = [
  {id:"lv5",   name:"かんたん",     guide:"5まで",   desc:"たしざん・ひきざん<br>こたえは 5まで"},
  {id:"lv10",  name:"ふつう",       guide:"10まで",  desc:"たしざん・ひきざん<br>こたえは 10まで"},
  {id:"lv20",  name:"むずかしい",   guide:"20まで",  desc:"たしざん・ひきざん<br>くりあがり・くりさがりも"},
  {id:"lv100", name:"超むずかしい", guide:"100まで", desc:"2けたの たしざん・ひきざん<br>こたえは 100まで"}
];
/* 超むずかしい unlocks per user only by clearing all 9 countries
   (world tour) while playing on むずかしい. */
const isSuperUnlocked = u => !!(u && u.superUnlocked);
function lockSVG(){
  return `<svg class="level-lock" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M32 46 V32 a18 18 0 0 1 36 0 V46" fill="none" stroke="#7a8fb5" stroke-width="9"/>
    <rect x="24" y="44" width="52" height="40" rx="9" fill="#7a8fb5"/>
    <circle cx="50" cy="60" r="6.5" fill="#E8EEF2"/><rect x="47" y="60" width="6" height="13" rx="3" fill="#E8EEF2"/></svg>`;
}
const levelInfo = id => LEVELS.find(l=>l.id===id) || (id==="challenge" ? LEVELS[2] : LEVELS[1]);
/* User icons: the approved cute animal sheet, cut into one asset per
   animal (assets/user-icon-<id>.webp). Order matches the sheet.
   2026-12-31: every asset re-baked as a square full-bleed round crop
   (the sheet's stickers were ovals except みるく, so the oval edge and
   cream crescents showed inside the round frame); cache-busted as
   ?v=round so devices holding the old oval files fetch the new ones.
   2027-01-01: the icon background itself is recoloured per character
   (みるく pink / もふまる vivid flat yellow, hero cat unchanged turquoise) so
   whose icon it is reads from across the room; ?v=vividyellow.
   The yellow もふまる icon still showed the old background on the
   family's device even with the query bump, so it now lives under
   a NEW filename (user-icon-mofumaru-yellow.webp): a URL the device
   has never cached, so the old picture cannot linger. */
const USER_ICONS = ["cat","milk","mofumaru","rabbit","fox","owl","panda","penguin","bear","frog"];
const USER_ICON_LABELS = {cat:"ねこ", milk:"しろねこ", mofumaru:"マヌルネコのもふまる", rabbit:"うさぎ", fox:"キツネ",
  owl:"フクロウ", panda:"パンダ", penguin:"ペンギン", bear:"くま", frog:"かえる"};
/* saved profiles from the old SVG set keep their animal; the two
   non-animal old icons (star / plane) move to the new animals */
const LEGACY_ICON_MAP = {star:"owl", plane:"frog"};
function normalizeUserIcon(id){
  if(USER_ICONS.includes(id)) return id;
  return LEGACY_ICON_MAP[id] || "cat";
}
const userIconLabel = id => USER_ICON_LABELS[normalizeUserIcon(id)];
function userIconHTML(id){
  const ic = normalizeUserIcon(id);
  if(ic === "mofumaru")
    return `<img src="assets/user-icon-mofumaru-yellow.webp?v=vividyellow2" alt="" draggable="false">`;
  return `<img src="assets/user-icon-${ic}.webp?v=vividyellow" alt="" draggable="false">`;
}
/* First run starts with NO users: register on the opening screen.
   v2 key: earlier test records (はやと etc.) are intentionally not carried. */
const SAVE_KEY = "nyanko-sansu-v2";
const MAX_USERS = 4;
let users = [];
let currentUserId = null;
const curUser = () => users.find(u=>u.id===currentUserId) || users[0] || null;
function newUserId(){ return "u"+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36); }
function cleanDates(o){
  const r = {};
  if(o && typeof o==="object") for(const k in o){
    if(COUNTRIES.some(c=>c.id===k) && /^\d{4}-\d{2}-\d{2}$/.test(o[k])) r[k] = o[k];
  }
  return r;
}
function cleanLevelCleared(o, hard){
  const r = {lv5:{},lv10:{},lv20:cleanMap(hard,1),lv100:{}};
  if(o && typeof o==="object") for(const lv in r) r[lv] = cleanMap(o[lv],1);
  return r;
}
function cleanMap(o, max){
  const r = {};
  if(o && typeof o==="object") for(const k in o){
    const v = Math.floor(Number(o[k]));
    if(COUNTRIES.some(c=>c.id===k) && v>0) r[k] = Math.min(v, max);
  }
  return r;
}
function loadProfiles(){
  try{
    const raw = localStorage.getItem(SAVE_KEY); if(!raw) return;
    const data = JSON.parse(raw);
    if(!data) return;
    demoMode = data.demoMode===true;
    if(data.sound===false) soundOn = false;
    if(!Array.isArray(data.users)) return;
    const seen = new Set();
    users = data.users.filter(sv=>sv && typeof sv.name==="string" && sv.name.trim())
      .slice(0,MAX_USERS).map((sv,i)=>{
        const unlocked = sv.superUnlocked===true;
        let id = (typeof sv.id==="string" && sv.id) ? sv.id : "u"+i;
        while(seen.has(id)) id += "x";
        seen.add(id);
        const lv = sv.level==="challenge" ? "lv20"
          : (sv.level==="lv100" && !unlocked) ? "lv10"
          : LEVELS.some(l=>l.id===sv.level) ? sv.level : "lv10";
        return {id:id,
          name:sv.name.trim().slice(0,8),
          icon:normalizeUserIcon(sv.icon),
          hero:heroIdOf({icon:normalizeUserIcon(sv.icon)}),
          level:lv,
          startLevel:LEVELS.slice(0,3).some(l=>l.id===sv.startLevel) ? sv.startLevel : (lv==="lv100" ? "lv20" : lv),
          sound:sv.sound!==false,
          superUnlocked:unlocked,
          hardCleared:cleanMap(sv.hardCleared,1),
          stampDates:cleanDates(sv.stampDates),
          kingCards:cleanMap(sv.kingCards,1),
          souvenirs:cleanMap(sv.souvenirs,1),
          levelCleared:cleanLevelCleared(sv.levelCleared, sv.hardCleared),
          levelUpDone:(sv.levelUpDone && typeof sv.levelUpDone==="object") ? sv.levelUpDone : {},
          cleared:cleanMap(sv.cleared,3),
          stageProgress:cleanMap(sv.stageProgress,STAGES),
          attemptFlaws:cleanMap(sv.attemptFlaws,99),
          rareCards:cleanMap(sv.rareCards,63),
          resume:cleanResume(sv.resume)};
      });
    currentUserId = users.some(u=>u.id===data.currentUserId)
      ? data.currentUserId : (users[0] ? users[0].id : null);
  }catch(e){}
}
function applyUser(){
  const u = curUser();
  if(!u) return;
  level = u.level; soundOn = u.sound!==false; cleared = u.cleared;
  stageProgress = u.stageProgress; attemptFlaws = u.attemptFlaws;
  rareCards = u.rareCards || (u.rareCards = {});
}
function saveState(){
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify({currentUserId:currentUserId, users:users, demoMode:demoMode, sound:soundOn})); }catch(e){}
}
loadProfiles(); applyUser(); saveState(); /* persist challenge -> 20まで migration */


/* ================= sound & voice ================= */
let audioCtx = null;
function tone(freq, t0, dur, type, vol){
  if(!soundOn) return;
  /* never create the context before the first gesture (iOS would
     leave it suspended and the BGM silent -- see audioGestureSeen) */
  if(!audioCtx && !audioGestureSeen) return;
  try{
    if(!ensureAudioCtx()) return;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    const t = audioCtx.currentTime + t0;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol||0.2, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }catch(e){}
}
const sCorrect = combo => {
  const lift = Math.min(combo||1,6)*36;
  [523,659,784,1047].forEach((f,i)=>tone(f+lift,i*0.065,0.32,"triangle",0.19));
};
const sWrong   = () => { tone(392,0,0.16,"sine",0.11); tone(330,0.1,0.22,"sine",0.09); }; /* soft "poyon", never a buzzer */
const sTap     = () => tone(784,0,0.16,"triangle",0.14);
const sJump    = () => { tone(440,0,0.14,"sine",0.1); tone(880,0.08,0.2,"sine",0.1); };
const sCombo   = combo => [784,988,1175,1568].slice(0,Math.min(4,combo)).forEach((f,i)=>tone(f,i*0.07,0.3,"triangle",0.15));
const sLast    = () => [659,784,1047].forEach((f,i)=>tone(f,i*0.09,0.3,"triangle",0.16));
const sCard    = () => { tone(587,0,0.18,"triangle",0.14); tone(880,0.13,0.24,"triangle",0.15); tone(1175,0.27,0.4,"triangle",0.16); };
const sClear   = () => [523,659,784,1047,1319].forEach((f,i)=>tone(f,i*0.1,0.42,"triangle",0.17));
const sStamp   = () => { tone(98,0,0.28,"sine",0.32); tone(196,0.02,0.2,"triangle",0.18);
  tone(880,0.14,0.3,"triangle",0.15); tone(1175,0.26,0.42,"triangle",0.16); };
function sApplause(){
  if(!soundOn || (!audioCtx && !audioGestureSeen)) return;
  try{
    if(!ensureAudioCtx()) return;
    const dur = 0.09, buf = audioCtx.createBuffer(1, audioCtx.sampleRate*dur, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i] = (Math.random()*2-1) * (1-i/data.length);
    for(let i=0;i<14;i++){
      const src = audioCtx.createBufferSource(), g = audioCtx.createGain(), f = audioCtx.createBiquadFilter();
      src.buffer = buf; f.type = "bandpass"; f.frequency.value = 1400 + Math.random()*900; f.Q.value = 0.8;
      const t = audioCtx.currentTime + i*0.085 + Math.random()*0.035;
      g.gain.setValueAtTime(0.0001,t);
      g.gain.exponentialRampToValueAtTime(0.11,t+0.012);
      g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
      src.connect(f).connect(g).connect(audioCtx.destination);
      src.start(t);
    }
  }catch(e){}
}
/* Country BGM (2027-01-01): original loopable tracks per country,
   composed for this game, tails wrapped into the head so the loop
   has no seam. Played through WebAudio with loop points trimmed
   to the exact musical length (mp3 encoder padding would
   otherwise leave a hiccup each loop). Countries without a track
   yet keep the short synth loop below. BGM ducks under narration
   so the voice stays clear.
   japan:  festival style (shinobue flute, shamisen/koto plucks,
           taiko), 16 bars at 112 BPM = 34.2857 s.
   turkey: the user's own track "Istanbul Sprint", made in
           another app and supplied 2027-01-01 as a 30 s mp3
           (replaces the in-house versions she did not approve).
   thailand: the user's own track "Tai Canal Dash (Gamelan
           Kids) v2", made in another app and supplied
           2027-01-02 as a 30 s mp3.
   france: the user's own track "Paris Pursuit", made in
           another app and supplied 2027-01-02 as a 30 s mp3.
   italy:  the user's own track "Vespa Run", made in another
           app and supplied 2027-01-02 as a 30 s mp3.
   india:  the user's own track "Jaipur Rush", made in another
           app and supplied 2027-01-02 as a 30 s mp3.
   america: the user's own track "Prairie Dash (Kids) v2",
           made in another app and supplied 2027-01-02 as a
           30 s mp3.
   spain:  the user's own track "Sevilla Sprint", made in
           another app and supplied 2027-01-02 as a 30 s mp3.
   china:  the user's own track "Lantern Sprint (Kids) v3",
           made in another app and supplied 2027-01-02 as a
           30 s mp3. With this, all 9 countries have a track.
   menu:   the user's own track "Whistle Ticket"
           (opning2-Whistle-Ticket.mp3), supplied 2027-01-02
           as a 30 s mp3. "Paw Hop" briefly replaced it the
           same day, but the user asked to go back to this
           one, so it is restored as the opening / menu / map
           track with the same 40 ms wrap crossfade as the
           country tracks; loudness left as supplied and the
           lowered BGM_VOL below kept as-is, per the user's
           "BGM was too loud" report.
   The supplied tracks already loop on the beat (30 s = exact
   bars, phrase returns to the head, no fade or silence), but
   the waveform was hard-cut mid-swing at the seam, which can
   click each loop. Checked 2027-01-02 and fixed with a 40 ms
   equal-power wrap crossfade (tail blended into head), so
   each file is now 29.96 s with a continuous seam; the music
   itself is unchanged. Originals stay in user/files. */
const BGM_TRACKS = {
  menu:     {src:"assets/bgm-menu.mp3?v=loop4", seconds:29.96},
  japan:    {src:"assets/bgm-japan.mp3",  seconds:34.2857},
  thailand: {src:"assets/bgm-thailand.mp3?v=loop1", seconds:29.96},
  turkey:   {src:"assets/bgm-turkey.mp3?v=loop1", seconds:29.96},
  france:   {src:"assets/bgm-france.mp3?v=loop1", seconds:29.96},
  italy:    {src:"assets/bgm-italy.mp3?v=loop1", seconds:29.96},
  india:    {src:"assets/bgm-india.mp3?v=loop1", seconds:29.96},
  america:  {src:"assets/bgm-america.mp3?v=loop1", seconds:29.96},
  spain:    {src:"assets/bgm-spain.mp3?v=loop1", seconds:29.96},
  china:    {src:"assets/bgm-china.mp3?v=loop1", seconds:29.96}
};
/* 2027-01-02 user reports: BGM was first too loud to hear the
   narration over, so the menu level was halved; then the country
   tracks during a stage were too quiet to hear. Keep the opening /
   menu track at 0.18 (ducked 0.06 under narration), but play each
   country's stage track a little louder at 0.28. Its ducked level
   rises in the same proportion to 0.09, keeping the music at about
   a third of its normal level while narration is speaking. */
const BGM_VOL = 0.18, BGM_DUCK_VOL = 0.06;
const COUNTRY_BGM_VOL = 0.28, COUNTRY_BGM_DUCK_VOL = 0.09;
function bgmLevel(id, ducked){
  if(id === "menu") return ducked ? BGM_DUCK_VOL : BGM_VOL;
  return ducked ? COUNTRY_BGM_DUCK_VOL : COUNTRY_BGM_VOL;
}
let bgmTimer = null, bgmStep = 0;
let bgmSource = null, bgmGain = null, bgmPlayingId = null, bgmWantedId = null;
let bgmDucked = false;
const bgmBuffers = {}, bgmLoading = {}, bgmData = {}, bgmDecoding = {};
/* iOS only lets an AudioContext actually run when it is created /
   resumed inside a user gesture, so on iPhone the opening music
   cannot sound before the first tap no matter what (2027-01-02:
   user asked for music from app-open; this is the browser's
   autoplay restriction, not something the page can override).
   What the page can do: fetch + decode the track ahead of time
   and try to start it at open (browsers that allow autoplay do
   play from the first screen), never mark a track "playing"
   while the context is suspended (the old bug: source started on
   a suspended context, bgmPlayingId set, every later startBGM
   no-opped, music never sounded), and start it inside the very
   first tap gesture. */
let audioGestureSeen = false;
const BGM_MELODY = [523,0,587,659, 0,784,659,587, 523,0,587,523, 440,0,392,0,
                    440,0,523,587, 659,0,587,523, 587,659,784,659, 587,0,523,0];
const BGM_BASS = [131,98,110,98];
function playBgmStep(){
  if(!soundOn) return;
  const i = bgmStep % BGM_MELODY.length;
  const note = BGM_MELODY[i];
  if(note) tone(note,0,0.24,"triangle",0.085);
  if(i%8===0) tone(BGM_BASS[(i/8)|0],0,0.7,"sine",0.065);
  if(game && game.combo>=3 && i%4===2) tone(1568,0,0.16,"sine",0.018);
  bgmStep++;
}
function ensureAudioCtx(){
  /* Never create the context before the first tap (2027-01-02
     fix): a context created at page-open on iPhone Safari can
     stay suspended/interrupted for good -- resume() inside the
     later tap does not reliably revive it, so the opening music
     stayed silent until the user-select tap and country tracks
     never sounded in a stage. The mp3 bytes are still fetched
     ahead; only the context (and decoding) waits for the tap,
     which creates it inside the gesture where iOS lets it run.
     Returns null while no gesture has happened yet. */
  if(!audioCtx && !audioGestureSeen) return null;
  if(!audioCtx){
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    /* if iOS interrupts the context (voice element, backgrounding)
       and it later runs again, restart the wanted track instead
       of staying silent with bgmPlayingId stuck */
    audioCtx.onstatechange = ()=>{
      if(audioCtx.state === "running" && soundOn && bgmWantedId &&
         bgmPlayingId !== bgmWantedId) startFileBGM(bgmWantedId);
    };
  }
  if(audioCtx.state !== "running"){
    const pr = audioCtx.resume();
    if(pr && pr.catch) pr.catch(()=>{});
  }
  return audioCtx;
}
function preloadBgmData(id){
  if(bgmData[id] || bgmBuffers[id] || bgmLoading[id]) return;
  bgmLoading[id] = true;
  fetch(BGM_TRACKS[id].src)
    .then(r=>{ if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(ab=>{ bgmData[id] = ab; bgmLoading[id] = false;
      /* decode ahead of the tap (offline, see decodeBgm) so the
         はじめる tap can start the source synchronously inside
         the gesture instead of after an async decode */
      decodeBgm(id);
      if(bgmWantedId === id) armBgmWatchdog(); })
    .catch(()=>{ bgmLoading[id] = false;
      if(audioGestureSeen && bgmWantedId === id && soundOn) startSynthBGM(); });
}
function decodeBgm(id){
  if(bgmBuffers[id] || !bgmData[id] || bgmDecoding[id]) return;
  /* Before the first tap there is deliberately no realtime
     AudioContext (see ensureAudioCtx), but an OfflineAudioContext
     may decode without a gesture. Having the buffer ready means
     the はじめる tap creates + resumes the context and starts
     the source in the same gesture; decoding only after the tap
     left the start to an async callback, and on iPhone the
     opening track then stayed silent until the user-select tap
     (2027-01-02 report). A buffer decoded offline plays fine on
     the realtime context (the source resamples). */
  let ctx = audioCtx;
  if(!ctx){
    try{
      const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if(!Offline) return;
      ctx = new Offline(2, 48000, 48000);
    }catch(e){ return; }
  }
  bgmDecoding[id] = true;
  ctx.decodeAudioData(bgmData[id].slice(0))
    .then(buf=>{ bgmDecoding[id] = false; bgmBuffers[id] = buf;
      if(bgmWantedId === id && soundOn && bgmPlayingId !== id &&
         audioGestureSeen)
        startFileBGM(id); })
    .catch(()=>{ bgmDecoding[id] = false;
      if(audioGestureSeen && bgmWantedId === id && soundOn)
        startSynthBGM(); });
}
function duckBGM(on){
  bgmDucked = !!on;
  if(bgmGain && audioCtx)
    bgmGain.gain.setTargetAtTime(
      bgmLevel(bgmPlayingId || bgmWantedId, bgmDucked),
      audioCtx.currentTime, 0.12);
}
/* Watchdog (2027-01-02): while a track is wanted but not yet
   sounding, keep nudging -- resume the context, decode, start.
   Covers the first tap landing before the fetch/decode finished
   and iOS interrupting the context mid-stage (narration element,
   backgrounding); the next tap (audioGesture) also restarts it.
   Stops by itself once the wanted track is playing. */
let bgmWatchdog = null;
function armBgmWatchdog(){
  if(bgmWatchdog) return;
  bgmWatchdog = setInterval(()=>{
    if(!soundOn || !bgmWantedId ||
       (bgmPlayingId === bgmWantedId && audioCtx &&
        audioCtx.state === "running")){
      clearInterval(bgmWatchdog); bgmWatchdog = null; return;
    }
    if(!audioGestureSeen) return; /* wait for the first tap */
    startFileBGM(bgmWantedId);
  }, 400);
}
function startFileBGM(id){
  bgmWantedId = id;
  /* Before the first tap there is deliberately no AudioContext
     (see ensureAudioCtx): just fetch the bytes so the はじめる
     tap can decode + start at once. iPhone Safari cannot sound
     anything before that tap anyway; the tap itself (audioGesture
     + startFromOpening) starts the opening track. */
  if(!audioCtx && !audioGestureSeen){ preloadBgmData(id); return; }
  if(bgmPlayingId === id && bgmSource){
    /* already scheduled (possibly on a still-suspended context):
       just nudge the context -- restarting the source on every
       retry tap / watchdog tick kept the opening track silent */
    try{ ensureAudioCtx(); }catch(e){}
    return;
  }
  stopFileBGM();
  let ctx;
  try{ ctx = ensureAudioCtx(); }catch(e){ startSynthBGM(); return; }
  if(!ctx){ preloadBgmData(id); return; }
  armBgmWatchdog();
  const begin = buf=>{
    if(bgmWantedId !== id || !soundOn || bgmPlayingId === id) return;
    /* Start the source right away, even if the context is still
       suspended, and resume in the same breath: the source is
       then scheduled inside the tap gesture and sounds the
       moment the context runs. Waiting for state==="running"
       first (the previous fix) meant the start happened in an
       async resume/decode callback; on iPhone that callback
       could be left with an interrupted context -- the muted
       voice-unlock clip grabbing the audio session -- and the
       opening track stayed silent until the next tap, while
       the watchdog's resume() calls outside a gesture could
       not revive it (2027-01-02 report). The watchdog and the
       next tap now only resume; they never restart a scheduled
       source (see the bgmPlayingId check above). */
    if(bgmTimer){ clearInterval(bgmTimer); bgmTimer = null; }
    /* trim mp3 encoder-delay silence at the head */
    let trim = 0;
    try{
      const ch0 = buf.getChannelData(0);
      const ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : ch0;
      const limit = Math.min(ch0.length, Math.floor(buf.sampleRate * 0.2));
      for(let i=0;i<limit;i++){
        if(Math.abs(ch0[i]) > 0.002 || Math.abs(ch1[i]) > 0.002){
          trim = i / buf.sampleRate; break;
        }
      }
    }catch(e){}
    bgmGain = ctx.createGain();
    bgmGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    bgmGain.gain.exponentialRampToValueAtTime(
      bgmLevel(id, bgmDucked), ctx.currentTime + 0.5);
    bgmGain.connect(ctx.destination);
    bgmSource = ctx.createBufferSource();
    bgmSource.buffer = buf;
    bgmSource.loop = true;
    bgmSource.loopStart = trim;
    bgmSource.loopEnd = Math.min(buf.duration, trim + BGM_TRACKS[id].seconds);
    bgmSource.connect(bgmGain);
    bgmSource.start(0, trim);
    bgmPlayingId = id;
    if(ctx.state !== "running"){
      const pr = ctx.resume();
      if(pr && pr.catch) pr.catch(()=>{});
      armBgmWatchdog();
    }
  };
  if(bgmBuffers[id]){ begin(bgmBuffers[id]); return; }
  if(bgmData[id]){ decodeBgm(id); return; }
  preloadBgmData(id);
}
function stopFileBGM(){
  if(bgmSource){
    const src = bgmSource, gain = bgmGain;
    bgmSource = null; bgmGain = null; bgmPlayingId = null;
    try{
      if(gain && audioCtx){
        gain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
        src.stop(audioCtx.currentTime + 0.35);
      }else src.stop();
    }catch(e){}
  }
}
function startSynthBGM(){
  if(!soundOn || bgmTimer) return;
  playBgmStep();
  bgmTimer = setInterval(playBgmStep, 285);
}
/* opening / menu screens play the supplied "Whistle Ticket"
   track (assets/bgm-menu.mp3, same 40 ms wrap-crossfade loop
   fix as the country tracks, restored 2027-01-02); a stage
   plays its country's track. Ceremony overlays (castle, tour,
   gift) and the result screen stay music-free as before:
   finishStage/finishCountry stopBGM and showScreen only starts
   music on menu screens. */
const MENU_BGM_SCREENS = ["opening","userselect","register","home",
  "passportScreen","cardsScreen","souvenirScreen","wordsScreen"];
function startBGM(){
  if(!soundOn) return;
  /* menu screens -- opening, user select and the map included --
     always play the menu track, even right after a stage when
     game.country still holds the country just played */
  let onMenu = false;
  try{ onMenu = MENU_BGM_SCREENS.includes(currentScreen); }catch(e){}
  const id = onMenu ? "menu"
    : (game && game.country ? game.country.id : "menu");
  if(BGM_TRACKS[id]){ startFileBGM(id); return; }
  bgmWantedId = null;
  startSynthBGM();
}
function stopBGM(){
  bgmWantedId = null;
  if(bgmWatchdog){ clearInterval(bgmWatchdog); bgmWatchdog = null; }
  if(bgmTimer){ clearInterval(bgmTimer); bgmTimer = null; }
  stopFileBGM();
}
/* settings preview for the BGM samples (adult check as each
   country's track is made): plain looping <audio>, explicit tap
   so it plays even when the per-user sound setting is off.
   One shared element; tapping another country's button switches
   the track, tapping the playing one stops it. */
let bgmPreviewEl = null, bgmPreviewId = null;
const bgmPreviewPlaying = id =>
  !!(bgmPreviewEl && bgmPreviewId === id && !bgmPreviewEl.paused);
function toggleBgmPreview(id){
  if(!BGM_TRACKS[id]) return false;
  if(bgmPreviewPlaying(id)){ stopBgmPreview(); return false; }
  if(!bgmPreviewEl){
    bgmPreviewEl = new Audio();
    bgmPreviewEl.loop = true;
    bgmPreviewEl.volume = 0.35;
  }
  if(bgmPreviewId !== id){
    bgmPreviewEl.src = BGM_TRACKS[id].src;
    bgmPreviewId = id;
  }
  bgmPreviewEl.currentTime = 0;
  const pr = bgmPreviewEl.play();
  if(pr && pr.catch) pr.catch(()=>{});
  return true;
}
function stopBgmPreview(){
  if(bgmPreviewEl){ bgmPreviewEl.pause(); bgmPreviewEl.currentTime = 0; }
}
/* Recorded narration (assets/voice/<id>.mp3): fluent native Japanese
   female voice recorded at build time for every fixed phrase. Lines
   spoken BY a royal (castle greeting incl. the feast invitation,
   the local-language welcome, feast call, and calling the child's
   name there) are recorded separately in a dignified, calm voice
   that fits that character (2026-12-30 re-record: the kings all
   sound clearly male, never female-ish): low gravelly warlord
   Nobunyaga, low resonant emperor, earnest Rama-nyan, deep smooth
   Akbar, low cool Sultan, mid-low gravelly Medici, deep calm
   French Louis, low warm Queen Isabel (female, as a queen should
   be), low friendly Washington. Numbers
   and operators are short recorded parts joined in sequence for each
   equation. No device speech synthesis is used anywhere. A typed-in
   user name is called with recorded parts only (whole-name clips for
   the family names, kana-mora clips joined for other kana names);
   a name that cannot be read from kana is shown big on screen and
   only the fixed phrase is spoken. The sound on/off setting gates
   voice exactly as before. */
let voiceEl = null, voiceToken = 0, voiceQueue = [], voiceGapTimer = null, voiceGapMs = 70;
let voiceDoneCb = null;
let voiceUnlocked = false;
const voicePreloaded = new Set();
const voicePreloadQueue = [];
let voicePreloadActive = 0;
/* 月餅 is read げっぺい (dictionary reading; checked 2026-12-31).
   food-china-6 / foodget-china-6 were re-recorded from kana
   「げっぺい」 so the ぺ is a clear p, not へ. tour-india-3
   (ぞうさんの まち) and tour-thailand-2 (ぞうさんの もり) were
   likewise re-recorded from kana so ぞう is a clear zo, not
   じょう. 天晴れ is あっぱれ, not あまれ. 2026-12-31 evening the
   user reported every line in the Japan stage sounded wrong, so
   ALL Japan-stage character lines were checked by transcription
   and re-recorded from kana at a slower speed in clearer voices
   (Nobunyaga: mid-low gravelly, rival Mugi: young playful):
   ごきげんいかがでござる / かたじけない (was slurred toward
   かたづけない) / あっぱれ / うまい / おなかいっぱい, the king's
   greeting, feast, full and gift lines, his name calls, the
   rival's congrats / praise / invite / stamp lines, plus the
   narrator clips that misheard (intro ノブニャガ, やたい,
   しんめ, えんぎもの, にっぽん). Each new take was transcribed
   back and only takes heard correctly were kept.
   The query strings stop phones that cached the old clips
   from replaying them. Later that evening the user flagged
   おみやげ in gift-japan: the slow kana take peaked hard on
   や and fell away, so the line was re-recorded from kanji
   「最後に、お土産があるんだ。開けてみてごらん！」 at normal
   speed in the same Nobunyaga voice (gentle rise, no sharp
   fall after や; checked by pitch track + transcription).
   say-omiyage (narrator) already had the flat, natural accent
   and was left as is. The user then flagged 会いたいって in
   rival-invite-japan the same way, so that line was likewise
   re-recorded from kanji at normal speed in Mugi's voice
   (「ノブニャガ王が会いたいって！お城に案内するね！」,
   transcription-checked). Later that night 会いたい still
   sounded wrong to the user, so it was re-recorded again in
   Mugi's voice from kana with a pause and slightly slower
   (「ノブニャガ王が、あいたいって！お城に案内するね！」).
   That take still sounded wrong: pitch tracking showed
   あいたいって spiking from ~240Hz to ~590Hz, a steep
   exclamatory rise. It was re-recorded a third time in
   Mugi's voice as 「ノブニャガ王が会いたいって。お城に
   案内するね！」 (period after って, no pause before
   あいたい); of several takes the one kept peaks at
   ~400Hz on あいたい and falls smoothly through って,
   matching the natural あいたい accent without the spike.
   Sample sent to the user as
   your_files/にゃんこ算数_サンプル_会いたいって_v3.mp3
   (identical file to the game clip). 2027-01-01 the user
   said that take still had the accent on あ, which is wrong:
   pitch tracking agreed (あ jumped straight to ~400Hz after
   the pause). Re-recorded a fourth time in Mugi's voice as
   「ノブニャガ王が会いたいって。お城に案内するね！」 at
   speed 90 with NO pause before あいたい, so あ starts low
   (~210Hz), rises through い, and peaks on たい (~444Hz)
   before falling through って -- the natural あいた＼い
   accent, with no accent on あ. Samples:
   your_files/にゃんこ算数_サンプル_会いたいって_v4.mp3
   (identical to the game clip) and _v4b.mp3 (same line at
   speed 95, あ ~246Hz rising to たい ~457Hz) as an
   alternative for the user to compare. The other eight
   countries' invite clips were pitch-checked the same day:
   あ starts low and rises to たい in every one, so only
   Japan was re-recorded. The user then said v4/v4b were
   still wrong -- speed fine as is, but the accent belongs
   on た. Pitch tracking showed why: in every straight take
   the pitch keeps rising through たい and peaks on って
   (~460Hz), so the accent lands late. Re-recorded a fifth
   time in Mugi's voice at the same speed 90 as
   「ノブニャガ王が会いたいってさ。お城に案内するね！」
   (the ってさ take peaks on たい and falls through って
   instead of rising into it), removed the さ, and
   pitch-lowered the final い+って by 2.5 semitones with a
   crossfade over い, level-matched. Result: あ ~220Hz
   rising through い to a ~375Hz peak on た, dropping to
   ~329Hz on い and falling through って (~296->188Hz) --
   accent on た, same voice and speed. Sample:
   your_files/にゃんこ算数_サンプル_会いたいって_v5.mp3
   (identical to the game clip).
   The same night ピサの斜塔 (ぴさのしゃとう -- Pisa the place,
   not ピザ the food) sounded wrong in every clip that says it:
   souvenirget-italy, souvenirtalk-italy and tour-italy-2 were
   all re-recorded in the narrator's voice from
   「ぴさのシャトウ」 (katakana シャトウ keeps the しゃ clear;
   plain kana/kanji takes slurred toward さとう/なとう in
   transcription), slower, and only takes transcribed back as
   ピサのシャトウ were kept. All other Italy clips were
   transcribed and none of them says ピサの斜塔.
   2027-01-01 the user flagged かった on the race-win screen
   before the おめでとう scene: in every country the boss-clear
   praise (the one clip that says かった) sounded like 買った
   (pitch rising into た, transcribed back as 買った？すごい),
   and the screen named the king (メディチニャンにかった！)
   although the race opponent is the rival cat. Every other
   clip that could say 勝った was transcribed and checked
   (intro / praise / king-praise / rival-praise / result /
   congrats / farewell / gift / stamp / depart / stage /
   levelup / howto and friends, 210 clips): none of them says
   勝った -- intro says 勝負, the praises say
   きみ、なかなかやるね (rival-stamp says 楽しかったね, a
   different word). The line is now per country in the
   narrator's voice from kanji, naming the rival:
   praise-boss-<id> 「むぎに勝った！すごい！」...
   「オリーブに勝った！すごい！」 (か high, た falling; all
   nine transcribed back as ○○に勝った！すごい！). Samples in
   your_files: にゃんこ算数_勝った発音サンプル1-4.mp3 (1 勝った！
   すごい！ / 2 やった！勝った！すごい！ / 3 オリーブに勝った！
   すごい！ / 4 勝った！すごい！ at speed 95) plus one file per
   country (にゃんこ算数_オリーブに勝った_イタリア.mp3 etc). */
const VOICE_RERECORDED_JAPAN = new Set([
  "congrats-explain-japan","congrats-japan","delicious-japan",
  "explain-japan","farewell-japan","feast-call-japan",
  "feast-explain-japan","fooddesc-japan-4","fooddesc-japan-5",
  "foodget-japan-4","foodget-japan-5","full-japan","fullask-japan",
  "fullexplain-japan","gift-japan","greet-japan","intro-japan",
  "king-praise-japan","kingintro-a-japan","kingintro-b-japan",
  "kingname-japan-hayato","kingname-japan-mama","kingname-japan-mirei",
  "kingwelcome-ja-japan","localhello-japan","localname-japan",
  "localthanks-japan","rival-congrats-japan","rival-invite-japan",
  "rival-praise-japan","rival-stamp-japan","rival-stamp-unlock-japan",
  "souvenirget-japan","souvenirtalk-japan","thanksword-japan",
  "umai-japan","welcome-japan"]);
/* 2027-01-02: 会いたいって -- the user picked sample No.4 of the
   Turkey (Nazar) samples and asked for that reading in all nine
   countries. No.4 is the line cut with a period at normal speed:
   「○○が会いたいって。お城に案内するね！」 (America: ホワイト
   ハウス). Turkey uses the approved sample file itself; the other
   eight were re-recorded the same way in each rival's own voice
   (voice identified by acoustic match against the old clips:
   むぎ/ランラン Impish Jellybean, マリ Tender Chime, チャイ
   Breezy Bicycle, ナザル Eloquent Lamp, オリーブ Contented
   Charm, ブリオッシュ Diligent Inkwell, ルナ Twinkling Quilt,
   ジャック Kindly Bookend). */
function voiceSrc(id){
  return "assets/voice/" + id + ".mp3" +
    ((id === "tourtalk-thailand-1" || id === "tourtalk-thailand-2" ||
      id === "tour-thailand-1" || id === "tour-thailand-2")
       ? "?v=erawan2"
     : (id === "souvenirget-thailand" ||
     id === "souvenirtalk-thailand") ? "?v=erawan1"
     : id.indexOf("tourtalk-") === 0 ? "?v=talk2"
     : id === "gift-japan" ? "?v=omiyage"
     : id.indexOf("rival-invite-") === 0 ? "?v=aitai4"
     : (id === "souvenirget-italy" || id === "souvenirtalk-italy" ||
        id === "tour-italy-2") ? "?v=pisa"
     : (id === "food-china-6" || id === "foodget-china-6") ? "?v=geppei"
     : (id === "tour-india-3" || id === "tour-thailand-2") ? "?v=zou"
     : VOICE_RERECORDED_JAPAN.has(id) ? "?v=japan2" : "");
}
function voiceAudio(){
  if(!voiceEl){
    voiceEl = document.getElementById("voiceAudio") || new Audio();
    voiceEl.preload = "auto";
  }
  return voiceEl;
}
/* Warm the HTTP cache for narration clips a couple at a time.
   Creating a hundred <audio> elements at once (the old way) could
   stall the phone webview for seconds -- the "frozen" screen.
   Priority clips (the card-get line for the stage being played)
   jump to the front so the explanation starts the instant the
   card appears. */
function preloadVoice(ids, front){
  const fresh = (ids||[]).filter(id=>id && !voicePreloaded.has(id));
  fresh.forEach(id=>voicePreloaded.add(id));
  if(front) voicePreloadQueue.unshift.apply(voicePreloadQueue, fresh);
  else voicePreloadQueue.push.apply(voicePreloadQueue, fresh);
  pumpVoicePreload();
}
function pumpVoicePreload(){
  while(voicePreloadActive < 2 && voicePreloadQueue.length){
    const id = voicePreloadQueue.shift();
    voicePreloadActive++;
    let released = false;
    const release = ()=>{ if(released) return; released = true;
      voicePreloadActive--; pumpVoicePreload(); };
    try{
      const a = new Audio(); a.preload = "auto";
      a.addEventListener("canplaythrough", release, {once:true});
      a.addEventListener("error", release, {once:true});
      a.src = voiceSrc(id);
      a.load();
      setTimeout(release, 6000);
    }catch(e){ release(); }
  }
}
function preloadCountryVoice(c){
  if(!c) return;
  const ids = ["country","localname","depart","bonvoyage","intro","localhello","localthanks",
    "explain","greet","thanksword","congrats","congrats-explain","delicious","feast","stamp",
    "stamp-unlock","kingcard","royaltitle","countrydesc"].map(k=>k+"-"+c.id)
    .filter(id=>id!=="bonvoyage-japan");
  ids.push("depart-call", "next-country", "result-clear", "world-card",
    "rival-congrats-"+c.id, "rival-praise-"+c.id, "rival-invite-"+c.id,
    "castle-"+c.id,
    "feast-call-"+c.id,
    "feast-explain-"+c.id, "kingintro-a-"+c.id, "kingwelcome-ja-"+c.id,
    "fullask-"+c.id, "full-"+c.id, "fullexplain-"+c.id, "gift-"+c.id,
    "souvenirget-"+c.id, "souvenirtalk-"+c.id, "farewell-"+c.id,
    "kingintro-b-"+c.id, ...(c.id==="japan" ? ["umai-japan"] : []),
    "kingname-"+c.id+"-hayato", "kingname-"+c.id+"-mirei",
    "kingname-"+c.id+"-mama");
  for(let i=1;i<=3;i++) ids.push("tour-"+c.id+"-"+i,
                                 "tourtalk-"+c.id+"-"+i);
  for(let i=1;i<=STAGES;i++) ids.push("food-"+c.id+"-"+i, "fooddesc-"+c.id+"-"+i,
                                      "foodget-"+c.id+"-"+i);
  preloadVoice(ids);
  /* fetch the country's BGM bytes now too, so the stage tap can
     decode + start it without a network wait */
  preloadBgmData(c.id);
  /* race background panels for the chosen country only (decoding all
     9 countries' backgrounds at startup stalled/crashed phones) */
  const bgNames = c.id==="america" ? ["bg-america","bg-america-2","bg-america-3"]
    : ["bg-"+c.id];
  bgNames.forEach(n=>{ const i = new Image();
    i.src = `assets/${n}.webp${n==="bg-japan"?"?v=noroof":""}`;
    if(i.decode) i.decode().catch(()=>{}); });
}
let voiceWatchdog = null;
function stopVoice(){
  duckBGM(false);
  voiceToken++; voiceQueue = []; voiceDoneCb = null;
  if(voiceGapTimer){ clearTimeout(voiceGapTimer); voiceGapTimer = null; }
  if(voiceWatchdog){ clearTimeout(voiceWatchdog); voiceWatchdog = null; }
  if(voiceEl){ try{ voiceEl.pause(); }catch(e){} }
}
function playVoiceQueue(token){
  if(token !== voiceToken || !soundOn) return;
  const id = voiceQueue.shift();
  if(!id){ duckBGM(false);
    const cb = voiceDoneCb; voiceDoneCb = null; if(cb) cb(); return; }
  const el = voiceAudio();
  el.muted = false;
  let advanced = false;
  const advance = delay=>{
    if(advanced || token !== voiceToken) return;
    advanced = true;
    if(voiceWatchdog){ clearTimeout(voiceWatchdog); voiceWatchdog = null; }
    voiceGapTimer = setTimeout(()=>playVoiceQueue(token), delay);
  };
  el.onended = ()=>advance(voiceQueue.length ? voiceGapMs : 0);
  el.onerror = ()=>advance(30);
  /* if the clip never starts or never ends (slow network, iOS
     refusing playback), move on instead of sitting silent */
  voiceWatchdog = setTimeout(()=>advance(30), 14000);
  el.addEventListener("loadedmetadata", ()=>{
    if(advanced || token !== voiceToken || !isFinite(el.duration)) return;
    if(voiceWatchdog) clearTimeout(voiceWatchdog);
    voiceWatchdog = setTimeout(()=>advance(30), el.duration*1000 + 4000);
  }, {once:true});
  el.src = voiceSrc(id);
  const pr = el.play();
  if(pr && pr.catch) pr.catch(()=>advance(30));
}
/* ---- tap-to-repeat narration (2026-12-31) ----
   User request: on every screen except the game itself, tapping
   the screen (or a character) after the narration has finished
   replays the narration that screen just spoke, so a missed line
   can be heard again. The last narration sequence is remembered
   together with the screen it belongs to; a tap only repeats it
   while that same screen is showing, nothing is playing, and the
   tap did not land on a button / card / dish / other control with
   its own action. Game questions, praise and hints never become
   the remembered narration (game screen + count-help overlay are
   excluded); single-word replay buttons do not replace it either. */
let lastNarration = null;
const REPEAT_OVERLAYS = ["intro-screen","clear-screen","tour-screen",
  "king-screen","feast-screen","stamp-screen","kingcard-screen","gift-climax",
  "levelup-screen","travel"];
function narrationContext(){
  const ov = document.getElementById("overlayRoot");
  const first = ov && ov.firstElementChild;
  const cls = first ? (first.className || "").split(" ")[0] : "";
  return cls + "|" + (typeof currentScreen === "string" ? currentScreen : "");
}
function isRepeatableNarration(){
  /* every screen, game included: tapping a cat replays the
     question. Only the counting-help overlay is excluded, so a
     hint line never replaces the question as the remembered
     narration. */
  const ov = document.getElementById("overlayRoot");
  const first = ov && ov.firstElementChild;
  if(first && first.classList.contains("count-screen")) return false;
  return true;
}
function voiceIsPlaying(){
  return voiceQueue.length > 0 || !!voiceGapTimer ||
    !!(voiceEl && !voiceEl.paused && !voiceEl.ended);
}
function speakClips(ids, gapMs, onDone, opts){
  const clips = (ids||[]).filter(Boolean);
  if(clips.length && (!opts || opts.repeat !== false) && isRepeatableNarration())
    lastNarration = {ids: clips, gap: gapMs==null ? 70 : gapMs,
                     ctx: narrationContext()};
  if(!soundOn) return;
  stopVoice();
  if(clips.length) duckBGM(true);
  voiceGapMs = gapMs==null ? 70 : gapMs;
  voiceDoneCb = onDone || null;
  const token = voiceToken;
  voiceQueue = clips;
  playVoiceQueue(token);
}
const speakClip = (id, opts) => speakClips([id], null, null, opts);
/* explicit tap-to-replay on the character / speech itself
   (2026-12-31, asked screen by screen: the country-clear
   おめでとう celebration, the king's greeting, the king's
   feast, the king's おなかいっぱい): the global handler below
   depends on the remembered narration still matching the
   screen, so these screens also
   bind the replay directly to their actors and speech frames.
   Tapping either restarts the screen's WHOLE talk from the
   first line, even mid-line, in every country; buttons inside
   the frame (もういちど きく, つぎへ) keep their own action. */
function bindTapReplay(selector, clips, gapMs){
  document.querySelectorAll(selector).forEach(el=>
    el.addEventListener("click", e=>{
      if(e.target.closest("button")) return;
      e.stopPropagation();
      speakClips(clips, gapMs);
    }));
}
/* every character on every non-game screen (2026-12-31): hero,
   rival, royal (portrait AND the throne-room painting the royal
   sits in), castle king on the route map, stamp actors, result
   and level-up cats -- tapping any of them replays the line that
   screen just spoke, even mid-line */
const CHAR_TAP = ".cat,.hero-cat,.king-portrait,.king-room,.feast-king,.actor," +
  ".celebration-actors,.invite-actors,.castle-actors,.tour-actors,.result-cats," +
  ".levelup-cat,.retry-cat,.intro-vs,.king-wrap,.stamp-actor," +
  ".rival-stamp-actor,.stamp-hero-cat,.cm-hero,.cm-castle,.cm-king,.rcat," +
  ".boss-cat,.rival-cat,.hero-result,.rival-result";
/* the character's speech bubble counts as the character: tapping
   the words themselves replays the line from the start, even
   while it is still playing (2026-12-31). Every square text
   frame works the same way (2026-12-31): title frames, the
   feast king's words, route/result/clear headings, the formula
   board in the game, nameplates and badges -- tap the frame,
   hear the narration again from the start. Buttons inside a
   frame keep their own action (excluded above). The card /
   souvenir detail caption frame replays in its own handler,
   since tapping outside it closes the detail. */
const BUBBLE_TAP = ".king-praise,.invite-bubble,.castle-bubble,.castle-plate,.speech,.tour-caption," +
  ".depart-bubble,.full-panel,.souvenir-reward-panel,.kingcard-farewell," +
  ".celebration-title,.cardget-title,.climax-head,.feast-title," +
  ".feast-king,.levelup-title,.levelup-text,.vs-text,.intro-head," +
  ".clear-side,.result-side,.howto,.king-nameplate,.country-badge," +
  ".next-country-banner,.souvenir-caption,.formula-board";
document.getElementById("app").addEventListener("click", e=>{
  if(departureInProgress) return; /* departing: taps never replay lines */
  if(!soundOn || !lastNarration) return;
  if(lastNarration.ctx !== narrationContext()) return;
  if(e.target.closest('button,a,input,select,textarea,label,[role="button"],' +
      '.feast-dish,.pp-slot,#cardDetailBox,#souvDetailBox,#settingsRoot,' +
      '.stamp-screen:not(.done),#opening,' +
      '#suitcaseZone:not(.open)')) return;
  const onChar = !!e.target.closest(CHAR_TAP + "," + BUBBLE_TAP);
  /* never during the game itself (2026-12-31): character taps
     replay the narration on every other screen -- the clear
     ceremony overlays above the game screen included -- and a
     character tap restarts it even mid-line, while a plain
     screen tap still waits for it to finish */
  if(currentScreen === "game" &&
     !document.querySelector("#overlayRoot > *")) return;
  if(voiceIsPlaying() && !onChar) return;
  speakClips(lastNarration.ids, lastNarration.gap);
});
/* ---- tap the lettering to hear it (2026-12-31) ----
   On the map screen every piece of lettering reads itself aloud
   when tapped: title, country names, クリア！, the bottom bar,
   badges, user chip, how-to lines, menu words, ocean/continent
   names and the compass N. Only the words speak -- tapping the
   flag, icon or rest of a button still does its usual job, so
   navigation never breaks. Recorded narrator clips (say-*),
   joined with the recorded number parts for counts; the user's
   own name uses the recorded name call. These one-off readings
   never replace the screen narration remembered above. */
document.getElementById("app").addEventListener("click", e=>{
  if(currentScreen !== "home" || departureInProgress) return;
  const t = e.target.closest && e.target.closest("[data-say],[data-say-name],[data-clear-ribbon]");
  if(!t) return;
  const home = document.getElementById("home");
  if(!home.contains(t) && t.id !== "demoBadge") return;
  e.preventDefault(); e.stopPropagation();
  if(t.hasAttribute("data-say-name")){
    const call = nameCall((curUser()||{}).name);
    speakClips(call.clips.length ? call.clips : ["say-ima-user"],
               call.gap, null, {repeat:false});
    return;
  }
  /* a country pin's name / クリア！ ribbon is part of the country
     button: tapping it selects that country and speaks the name in
     Japanese then in its own language (2026-12-31 -- reading only
     the Japanese name left Italy and others half-silent, and the
     tapped country was never chosen). Tapping the already-chosen
     country's name just reads it again, both languages. */
  const pinEl = t.closest && t.closest(".pin");
  if(pinEl && t.classList.contains("pin-clear-ribbon")){
    /* pressing クリア！ makes no sound at all (2026-12-31): it only
       chooses that country, silently -- no voice, no tap sound.
       A second tap within 1.5s still departs (pinTap). */
    const c = countryById(pinEl.dataset.id);
    if(c) pinTap(c, {silent:true});
    return;
  }
  if(pinEl && t.classList.contains("pin-label")){
    const c = countryById(pinEl.dataset.id);
    if(c){ pinTap(c, {readName:true}); return; }
  }
  speakClips(String(t.dataset.say||"").split(" ").filter(Boolean),
             60, null, {repeat:false});
}, true);

/* ---- calling the registered name, recorded voice only ----
   Whole-name clips for the family names (natural intonation);
   any other kana name is joined from recorded kana-mora parts in
   the same voice. Kanji/alphabet names cannot be read reliably,
   so no name clip is made for them (never device synthesis for
   just the name) — the name is shown big on screen instead. */
/* はやとは「はやとくん」、みれいは「みれいちゃん」と呼ぶ。
   The はやとくん clip is pronunciation sample 1, chosen by the
   user on 2027-01-01 (「1でおねがいします」). */
const NAME_WHOLE = {"はやと":"name-hayato-kun","はやとくん":"name-hayato-kun",
  "みれい":"name-mirei-chan","みれいちゃん":"name-mirei-chan","まま":"name-mama",
  "駿斗":"name-hayato-kun","美怜":"name-mirei-chan"};
const CALL_NAME = {"はやと":"はやとくん","駿斗":"はやとくん",
  "みれい":"みれいちゃん","美怜":"みれいちゃん"};
const callName = name => {
  const raw = String(name==null ? (curUser()||{}).name||"" : name).trim();
  return CALL_NAME[raw] || raw;
};
const MORA = {"あ":"a","い":"i","う":"u","え":"e","お":"o","か":"ka","き":"ki","く":"ku",
"け":"ke","こ":"ko","さ":"sa","し":"shi","す":"su","せ":"se","そ":"so","た":"ta",
"ち":"chi","つ":"tsu","て":"te","と":"to","な":"na","に":"ni","ぬ":"nu","ね":"ne",
"の":"no","は":"ha","ひ":"hi","ふ":"fu","へ":"he","ほ":"ho","ま":"ma","み":"mi",
"む":"mu","め":"me","も":"mo","や":"ya","ゆ":"yu","よ":"yo","ら":"ra","り":"ri",
"る":"ru","れ":"re","ろ":"ro","わ":"wa","を":"wo","ん":"n","が":"ga","ぎ":"gi",
"ぐ":"gu","げ":"ge","ご":"go","ざ":"za","じ":"ji","ず":"zu","ぜ":"ze","ぞ":"zo",
"だ":"da","ぢ":"ji2","づ":"zu2","で":"de","ど":"do","ば":"ba","び":"bi","ぶ":"bu",
"べ":"be","ぼ":"bo","ぱ":"pa","ぴ":"pi","ぷ":"pu","ぺ":"pe","ぽ":"po","ぁ":"xa",
"ぃ":"xi","ぅ":"xu","ぇ":"xe","ぉ":"xo","ゃ":"xya","ゅ":"xyu","ょ":"xyo","きゃ":"kya",
"きゅ":"kyu","きょ":"kyo","しゃ":"sha","しゅ":"shu","しょ":"sho","ちゃ":"cha","ちゅ":"chu","ちょ":"cho",
"にゃ":"nya","にゅ":"nyu","にょ":"nyo","ひゃ":"hya","ひゅ":"hyu","ひょ":"hyo","みゃ":"mya","みゅ":"myu",
"みょ":"myo","りゃ":"rya","りゅ":"ryu","りょ":"ryo","ぎゃ":"gya","ぎゅ":"gyu","ぎょ":"gyo","じゃ":"ja",
"じゅ":"ju","じょ":"jo","びゃ":"bya","びゅ":"byu","びょ":"byo","ぴゃ":"pya","ぴゅ":"pyu","ぴょ":"pyo",
"しぇ":"she","ちぇ":"che","じぇ":"je","てぃ":"ti","でぃ":"di","とぅ":"tu","ふぁ":"fa","ふぃ":"fi",
"ふぇ":"fe","ふぉ":"fo","うぃ":"wi","うぇ":"we","うぉ":"wo2","つぁ":"tsa","ゔぁ":"va","ゔぉ":"vo"};
function nameCall(name){
  const raw = String(name==null ? (curUser()||{}).name||"" : name).trim();
  if(!raw) return {clips:[], gap:70};
  if(NAME_WHOLE[raw]) return {clips:[NAME_WHOLE[raw]], gap:70};
  const kana = raw.replace(/[\s　・]/g,"")
    .replace(/[ァ-ヶ]/g, ch=>String.fromCharCode(ch.charCodeAt(0)-0x60));
  if(NAME_WHOLE[kana]) return {clips:[NAME_WHOLE[kana]], gap:70};
  const clips = [];
  for(let i=0;i<kana.length;){
    const ch = kana[i];
    if(ch === "っ"){ clips.push("mora-tsu-pause"); i++; continue; }
    if(ch === "ー"){
      const prev = clips.length ? clips[clips.length-1].replace("mora-","") : "";
      const v = prev.slice(-1);
      if(!"aiueo".includes(v)) return {clips:[], gap:70};
      clips.push("mora-"+v); i++; continue;
    }
    const two = kana.slice(i,i+2);
    if(MORA[two]){ clips.push("mora-"+MORA[two]); i+=2; continue; }
    if(MORA[ch]){ clips.push("mora-"+MORA[ch]); i++; continue; }
    return {clips:[], gap:70};   /* kanji/alphabet: shown, not spoken */
  }
  if(!clips.length) return {clips:[], gap:70};
  return {clips:clips.concat("name-pause"), gap:25};
}
/* the royal calls the child by name in the royal's own voice:
   whole-name clips recorded per character (kingname-<id>-<who>);
   any other kana name falls back to the narrator mora parts */
const KING_NAME_WHO = {"はやと":"hayato","はやとくん":"hayato","駿斗":"hayato",
  "みれい":"mirei","みれいちゃん":"mirei","美怜":"mirei","まま":"mama"};
function kingNameCall(c){
  return {clips:[], gap:70};
}
const userName = () => (curUser()||{}).name || "";
/* 「○○、いってらっしゃい！」 narrator calls the name on the map,
   then announces how to pick a country for the gourmet trip */
function speakItterasshai(opts){
  const u = curUser(); if(!u) return;
  const call = nameCall(u.name);
  /* skipName: the name was just read aloud on the user-select
     screen (chooseUser), so the map only adds the send-off */
  const clips = (opts && opts.skipName)
    ? ["itterasshai","map-guide"]
    : call.clips.concat("itterasshai","map-guide");
  preloadVoice(clips);
  const app = document.getElementById("app");
  const old = app.querySelector(".name-banner"); if(old) old.remove();
  const banner = document.createElement("div");
  banner.className = "name-banner";
  banner.innerHTML = `<b>${escapeHTML(callName(u.name))}</b>、いってらっしゃい！`;
  app.appendChild(banner);
  setTimeout(()=>{ if(banner.parentNode) banner.remove(); }, 3000);
  speakClips(clips, call.gap);
}
/* after a country clear the child comes back to the map and is
   asked where to go next, instead of being flown automatically
   to the next uncleared country: a pause to choose (or stop) */
function askNextCountryOnMap(){
  stopVoice();
  $("overlayRoot").innerHTML = "";
  renderHome(); showScreen("home");
  const area = $("mapArea");
  const old = area.querySelector(".next-country-banner");
  if(old) old.remove();
  const banner = document.createElement("div");
  banner.className = "name-banner next-country-banner";
  banner.setAttribute("role", "status");
  banner.innerHTML = "次は<b>どこの国</b>に行く？";
  area.appendChild(banner);
  setTimeout(()=>{ if(banner.parentNode) banner.remove(); }, 3600);
  preloadVoice(["next-country"], true);
  speakClip("next-country");
}
/* unlock the shared audio element inside the first user gesture so
   later narration (after answers, timers, animations) can play */
function unlockVoice(){
  if(voiceUnlocked || !soundOn) return;
  voiceUnlocked = true;
  try{
    const el = voiceAudio();
    const tokenAtUnlock = voiceToken;
    el.muted = true;
    el.src = "assets/voice/next.mp3";
    const srcAtUnlock = el.src;
    const pr = el.play();
    /* only tidy up if nothing else took the element over in the
       meantime (a name call on the same tap changes src/token;
       pausing then would cut the narration off) */
    const done = ()=>{
      if(el.src !== srcAtUnlock || voiceToken !== tokenAtUnlock) return;
      try{ el.pause(); el.currentTime = 0; }catch(e){}
      el.muted = false;
    };
    if(pr && pr.then) pr.then(done).catch(()=>{ el.muted = false; });
    else done();
  }catch(e){}
}
const questionClips = q => ["num-"+q.a, q.op==="+" ? "op-add" : "op-sub",
                            "num-"+q.b, "op-wa"];

/* ================= helpers ================= */
const $ = id => document.getElementById(id);
const rand = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const countryById = id => COUNTRIES.find(c=>c.id===id);
const clearedCount = () => Object.keys(cleared).length;
const totalStars = () => Object.values(cleared).reduce((s,n)=>s+n,0);
function show(id){
  ["home","game","result"].forEach(s=>$(s).classList.toggle("hidden", s!==id));
  window.scrollTo(0,0);
}
function confetti(n){
  const colors = ["#ff1e1e","#EE7B21","#2E9E5B","#D93A2B","#F4B400","#35B5C0","#0B5563"];
  for(let i=0;i<(n||36);i++){
    const s = document.createElement("span");
    s.className = "confetti";
    const size = rand(12,24);
    s.innerHTML = i%3===0 ? pawSVG(colors[i%colors.length]) : starSVG("#F4B400");
    s.style.cssText = `left:${rand(0,96)}cqw;width:${size}px;height:${size}px;animation-duration:${rand(16,30)/10}s;animation-delay:${rand(0,35)/100}s`;
    $("app").appendChild(s);
    setTimeout(()=>s.remove(), 3800);
  }
}
/* party crackers from both edges, celebrating a no-miss rare card */
function crackerConfetti(){
  const colors = ["#ff1e1e","#EE7B21","#2E9E5B","#D93A2B","#F4B400","#35B5C0","#F28BB4"];
  [0,1].forEach(side=>{
    for(let i=0;i<26;i++){
      const s = document.createElement("span");
      s.className = "cracker-piece";
      const w = rand(7,13), h = rand(12,22);
      const dx = (side ? -1 : 1) * rand(18,52);          /* cqw inward */
      const dy = rand(-46,26);                            /* cqh, up then settle */
      s.style.cssText = `${side?"right":"left"}:-2cqw;width:${w}px;height:${h}px;`+
        `background:${colors[i%colors.length]};--dx:${dx}cqw;--dy:${dy}cqh;`+
        `--rot:${rand(-540,540)}deg;animation-delay:${rand(0,22)/100}s;`+
        `animation-duration:${rand(19,27)/10}s`;
      $("app").appendChild(s);
      setTimeout(()=>s.remove(), 3200);
    }
  });
  [880,1175,1568].forEach((f,i)=>tone(f,i*0.07,0.22,"triangle",0.12));
}
/* 世界一周の花火＋飛行機演出 (2026-12-31): when the world card is
   awarded, fireworks burst across the sky in waves and the hero's
   plane flies a big arc over the card with a dotted trail. Pure
   DOM/CSS, removes itself, respects reduced motion via CSS. */
function worldFireworks(){
  const colors = ["#FFD66B","#F28BB4","#35B5C0","#EE7B21","#7FB069","#B388E8","#FFF3C4"];
  const burst = (x, y, delay)=>{
    setTimeout(()=>{
      const b = document.createElement("span");
      b.className = "fw-burst";
      b.style.cssText = `left:${x}cqw;top:${y}cqh`;
      let sparks = "";
      for(let i=0;i<22;i++){
        const ang = i/22*Math.PI*2, dist = rand(11,19);
        sparks += `<i class="fw-spark" style="background:${colors[i%colors.length]};`+
          `--dx:${(Math.cos(ang)*dist).toFixed(1)}cqh;--dy:${(Math.sin(ang)*dist).toFixed(1)}cqh;`+
          `animation-delay:${(i%5)*0.02}s"></i>`;
      }
      b.innerHTML = sparks;
      $("app").appendChild(b);
      tone(196,0,0.3,"sine",0.16);
      [1047,1319,1568].forEach((f,i)=>tone(f,0.05+i*0.06,0.28,"triangle",0.1));
      setTimeout(()=>b.remove(), 1900);
    }, delay);
  };
  burst(18, 22, 0); burst(82, 18, 420); burst(50, 14, 850);
  burst(28, 34, 1300); burst(72, 32, 1750); burst(50, 24, 2250);
  const plane = document.createElement("div");
  plane.className = "world-plane-fly";
  plane.setAttribute("aria-hidden","true");
  plane.innerHTML = catPlaneHTML();
  $("app").appendChild(plane);
  setTimeout(()=>plane.remove(), 5600);
}



/* ================= landscape game logic ================= */
/* Questions grow by one per stage within a country, then reset:
   stage 1 = 3, 2 = 4, 3 = 5, 4 = 6, 5 = 7, 6 (boss) = 8.
   Demo mode (settings, bottom) makes every stage 1 question, so one
   correct answer clears it -- the boss goes straight to the king
   welcome / tour / feast / stamp / king-card flow. Records (stage
   progress, stamps, cards) are saved exactly as in normal play. */
const questionsForStage = stage => demoMode ? 1
  : Math.max(1, Math.min(STAGES, stage|0 || 1)) + 2;
const totalQ = ()=> questionsForStage(game ? game.stage : 1);
const isBossStage = ()=> !!(game && game.stage===STAGES);
const DESC = {
  japan:"ふじさんの ふもとで たべた 寿司の舟盛りは さいこう！",
  china:"ながーい かべの うえで あつあつ 餃子！",
  thailand:"きらきら おてらの まちで パッタイ！ ぞうさんも いたよ。",
  india:"まっしろな たてものの まえで スパイシーな カレー！",
  turkey:"あおい モスクの まちで サバサンド！",
  italy:"コロッセオと ヴェネツィアの うんがで ピザ！",
  france:"エッフェルとうを みながら フランスパン盛り合わせ！",
  spain:"サグラダ・ファミリアの まちで パエリア！",
  america:"じゆうの めがみの まちで おおきな ハンバーガー！"
};
const SKY = {
  japan:["#2E9BD8","#CDEFFF","#B98A5E"], china:["#2E9BD8","#FFE3B3","#A87B4F"],
  thailand:["#25B2C4","#FFF3D6","#2E8B57"],
  india:["#3FA9E0","#FFE9C9","#C97B3D"], turkey:["#2E9BD8","#D8F3FF","#7A9B76"],
  italy:["#2E9BD8","#FFF3D6","#9B8B6B"], france:["#5BB8E8","#FBE3EC","#5E9B6B"],
  spain:["#3FA9E0","#FFE9C9","#C97B3D"],
  america:["#2E9BD8","#D8F3FF","#6B8B5E"]
};
let selected = COUNTRIES[0];
let cardKind = "place";

let currentScreen = "opening";
function showScreen(id){
  currentScreen = id;
  /* the map greeting banner must not linger over other screens */
  if(id !== "home") document.querySelectorAll("#app > .name-banner").forEach(b=>b.remove());
  $("app").dataset.screen = id;
  ["opening","userselect","register","home","passportScreen","cardsScreen","souvenirScreen","wordsScreen","game","result"].forEach(s=>
    $(s).classList.toggle("hidden", s!==id));
  /* gear: always at the right edge of the start screen; on user
     select / map / passport / cards once a user exists */
  $("gearBtn").classList.toggle("hidden",
    !(id==="opening" || (users.length &&
      (id==="userselect" || id==="home" || id==="passportScreen" || id==="cardsScreen" || id==="souvenirScreen" || id==="wordsScreen"))));
  /* speaker button beside the gear on every menu screen (opening,
     user select, map, collections) so the music/voice can be
     muted right there, not only deep in settings or in a stage;
     the game screen has its own sound button */
  const msb = $("menuSoundBtn");
  if(msb){
    msb.classList.toggle("hidden", !MENU_BGM_SCREENS.includes(id));
    msb.innerHTML = speakerSVG(soundOn);
    msb.classList.toggle("off", !soundOn);
    msb.setAttribute("aria-pressed", String(soundOn));
    msb.setAttribute("aria-label", soundOn ? "おとを けす" : "おとを だす");
  }
  /* menu music: fetched + decoded ahead and started at open
     where autoplay is allowed; on iPhone the first tap starts
     it (see audioGestureSeen) */
  if(MENU_BGM_SCREENS.includes(id)) startBGM();
}
function isRare(c, kind, stage){ return kind==="food" && hasRareCard(c, stage||STAGES); }
function sparklesHTML(n){
  return Array.from({length:n||6},(_,i)=>{
    const x=8+((i*37)%84), y=6+((i*53)%82), s=3.4+(i%3)*1.4;
    return `<span class="sparkle" style="left:${x}%;top:${y}%;width:${s}cqh;height:${s}cqh;animation-delay:${i*0.27}s">${starSVG("#F4B400")}</span>`;
  }).join("");
}

/* ---------- home ---------- */
function renderBadges(){
  $("badgeStars").innerHTML = starSVG("#F4B400") +
    `<span data-say="say-hoshi num-${totalStars()} say-ko">ほし ${totalStars()}こ</span>`;
  $("badgeStamps").innerHTML = passportIcon() +
    `<span data-say="say-hanko num-${clearedCount()} say-kyuukakoku">ハンコ ${clearedCount()} / ${COUNTRIES.length}か国</span>`;
  const sc = $("souvBtnCount");
  if(sc){ sc.textContent = souvenirCount() + " / " + COUNTRIES.length;
    const lbl = sc.closest("[data-say]");
    if(lbl) lbl.dataset.say = "say-omiyage num-" + souvenirCount() + " say-kyuukakoku"; }
}
/* dotted flight route between two map points (percent coords), arcing north */
function mapRouteD(a,b){
  const x1=a.x*10, y1=a.y*8.21, x2=b.x*10, y2=b.y*8.21;
  const cx=(x1+x2)/2, cy=Math.max(64, Math.min(y1,y2)-Math.max(58, Math.abs(x2-x1)*0.24));
  return {d:`M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
          p0:[x1,y1], p1:[cx,cy], p2:[x2,y2]};
}
/* plane parking spot beside each country dot (cqh offsets), kept
   clear of the country's own shape -- Japan's sits in the Pacific */
const PLANE_OFF = {japan:[7,2], china:[5,-5], thailand:[5,2], india:[5,2],
  turkey:[5,-5], italy:[5,2], france:[5,-4], spain:[4,-6], america:[-9,-1]};
/* home map crops the empty ocean (viewBox y 25..695), so pin and
   plane tops are remapped from full-map % into the cropped stage */
function homeTop(y){ return ((y*8.21-25)/670*100).toFixed(2); }
function planeStyle(c){
  const o = PLANE_OFF[c.id] || [3.5,-1.5];
  /* PLANE_OFF is measured from the dot, so a shifted dot
     (Japan's, off Mt Fuji) carries the parking spot with it */
  return `left:calc(${c.x}% + ${o[0]+(c.dx||0)}cqh);top:calc(${homeTop(c.y)}% + ${o[1]+(c.dy||0)}cqh)`;
}
/* One tap on a country (flag, name label, dot, クリア！ ribbon or
   the coloured country shape) selects it; a second tap on the same
   country within 1.5s departs straight away. Every tap target must
   go through here: the name label and ribbon are intercepted by the
   tap-the-lettering handler, which used to swallow the tap without
   recording it, so double-tapping the flag/name never departed
   (2027-01-01 user report). opts.silent = クリア！ ribbon (no sound
   on a single tap); opts.readName = name label (already-chosen
   country just reads its name again instead of re-selecting). */
function pinTap(c, opts){
  if(departureInProgress) return; /* spam taps while departing: ignore */
  const o = opts || {}, now = performance.now();
  if(lastPinTap.id === c.id && now - lastPinTap.at < 1500){
    lastPinTap = {id:null, at:0};
    travelTo(c); return;
  }
  lastPinTap = {id:c.id, at:now};
  if(o.silent){
    if(c.id !== selected.id) selectCountry(c, null, {silent:true});
  } else if(c.id !== selected.id || !o.readName){
    selectCountry(c);
  } else {
    speakClips(["country-"+c.id, "localname-"+c.id],
               60, null, {repeat:false});
  }
}
function renderMap(){
  const area = $("mapArea");
  area.querySelectorAll("svg.world").forEach(e=>e.remove());
  const holder = document.createElement("div");
  holder.innerHTML = worldMapSVG(true).replace("<svg",'<svg class="world"');
  $("mapStage").insertBefore(holder.firstChild, $("mapPins"));
  /* the plane's home is beside the しゅっぱつ！ button; it is only
     parked on the map after departure is decided (planeCountry) */
  $("mapPins").innerHTML = COUNTRIES.map(c=>{
    const leaderX=50+c.fx/15*100, leaderY=50+c.fy/15*100;
    /* optional dx/dy shifts only the dot (Japan: off Mt Fuji);
       the flag unit and leader target stay where they were */
    const dotX=50+(c.dx||0)/15*100, dotY=50+(c.dy||0)/15*100;
    return `
    <button class="pin ${c.id===selected.id?"sel":""}${cleared[c.id]?" cleared":""}" data-id="${c.id}"
      style="left:${c.x}%;top:${homeTop(c.y)}%;--fx:${c.fx}cqh;--fy:${c.fy}cqh;--dx:${c.dx||0}cqh;--dy:${c.dy||0}cqh"
      aria-label="${c.name}${cleared[c.id]?" クリアずみ":""}${resumeOf(c)?" つづきから あそべる":""}の 国旗を えらぶ">
      <svg class="pin-leader" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line x1="${dotX.toFixed(1)}" y1="${dotY.toFixed(1)}" x2="${leaderX.toFixed(1)}" y2="${leaderY.toFixed(1)}"/></svg>
      <span class="pin-unit">
        <span class="pin-flag ${c.fx<0?"pole-r":""}">${flagSVG(c.id)}</span>
        <span class="pin-label" data-say="country-${c.id} localname-${c.id}">${c.name}</span>
        ${cleared[c.id] ? `<span class="pin-clear-ribbon" data-clear-ribbon>クリア！</span>` : ""}
        ${resumeOf(c) ? `<span class="pin-resume-ribbon">つづき</span>` : ""}
      </span>
      <span class="pin-dot"></span>
    </button>`;
  }).join("") +
    `<div class="map-plane parked" id="parkedPlane" style="${planeStyle(planeCountry||selected)};visibility:${planeCountry?"visible":"hidden"}" aria-hidden="true">${catPlaneHTML()}</div>`;
  document.querySelectorAll(".pin").forEach(p=>
    p.addEventListener("click", ()=>pinTap(countryById(p.dataset.id))));
  /* the coloured country shape on the map is a tap target too */
  document.querySelectorAll("#mapStage .country-shape").forEach(p=>
    p.addEventListener("click", ()=>pinTap(countryById(p.dataset.country))));
  renderChip();
}
function renderChip(){
  const c = selected, prog = progressOf(c);
  const res = resumeOf(c);
  const dots = Array.from({length:STAGES},(_,i)=>
    `<i class="${i<prog?"done":i===prog&&prog<STAGES?"now":""}"></i>`).join("");
  const resLeft = res ? questionsForStage(res.stage)-res.qIndex : 0;
  $("countryChip").classList.toggle("has-resume", !!res);
  $("countryChip").innerHTML = `
    <span class="cc-flag">${flagSVG(c.id)}</span>
    <span class="cc-main"><b><span data-say="country-${c.id} localname-${c.id}">${c.name}</span>${cleared[c.id]?`<span class="cc-clear">★ クリアずみ</span>`:""}</b>
    <span class="stage-row"><span class="stage-dots">${dots}</span>${res ? `<span class="cc-resume">ステージ${res.stage}・のこり${resLeft}もん</span>` : ""}</span></span>
    <button class="cc-plane-guide" id="planeGuideBtn" style="visibility:${planeCountry?"hidden":"visible"}" aria-label="アナウンスを もういちど きく">${catPlaneHTML()}</button>
    <button class="start-btn shuppatsu${res?" resume":""}${departureInProgress?" departing":""}" id="startBtn"${departureInProgress?' disabled aria-disabled="true"':""} aria-label="${res ? c.name+" ステージ"+res.stage+"の つづきから！ のこり"+resLeft+"もん" : c.name+"へ しゅっぱつ！"}"><span class="shup-paw">${pawSVG("#FFFFFF")}</span><span>${res ? "つづきから！" : "しゅっぱつ！"}</span></button>`;
  $("planeGuideBtn").addEventListener("click", ()=>{
    if(!departureInProgress) speakClip("map-guide"); });
  $("startBtn").addEventListener("click", ()=>travelTo(c));
}
/* ---------- the one plane: beside しゅっぱつ！, flies to the country ----------
   Coordinates are measured inside .map-area (the game is rotated
   90deg on portrait phones, so screen rects are converted back
   into map-local pixels). */
let planeFlightCancel = null;
let lastPinTap = {id:null, at:0};
function centerInMap(el, root){
  const r = el.getBoundingClientRect(), rr = root.getBoundingClientRect();
  const cx = r.left + r.width/2, cy = r.top + r.height/2;
  if(window.matchMedia("(orientation: portrait)").matches){
    /* #app is rotate(90deg): screen dx = -local dy, screen dy = local dx */
    const s = rr.height / root.offsetWidth;
    return {x: root.offsetWidth/2 + (cy-(rr.top+rr.height/2))/s,
            y: root.offsetHeight/2 - (cx-(rr.left+rr.width/2))/s};
  }
  const s = rr.width / root.offsetWidth;
  return {x: (cx-rr.left)/s, y: (cy-rr.top)/s};
}
/* Fly the one plane to country c's dot on this map.
   - Selecting a country (roundTrip): from beside the しゅっぱつ！
     button (its home) to the country, land, then fly back home.
   - Departure decided (departing): one-way, and the plane parks
     at that country and stays there.
   Returning to the map menu (renderHome) puts it back home.
   The flight layer sits on #home at the top z-index so the plane
   is never hidden behind a flag. Returns false when the map is
   not on screen. */
function flyPlaneTo(c, opts){
  const o = opts || {};
  const root = $("mapArea"), guide = $("planeGuideBtn");
  const pin = document.querySelector('.pin[data-id="'+c.id+'"] .pin-dot');
  if(!root || !guide || !pin || !root.offsetWidth || $("home").classList.contains("hidden"))
    return false;
  /* start from wherever the plane visibly is: mid-flight (a quick
     second tap / double-tap decision), parked at a country, or
     home beside the button. Home is always beside the button. */
  const prevPlane = document.querySelector(".plane-flight .depart-plane");
  const prevSize = prevPlane ? {w:prevPlane.offsetWidth, h:prevPlane.offsetHeight} : null;
  const start = prevPlane ? centerInMap(prevPlane, root) : null;
  if(planeFlightCancel) planeFlightCancel();
  const parked = $("parkedPlane");
  const home = centerInMap(guide, root), dest = centerInMap(pin, root);
  const from = start || ((planeCountry && parked) ? centerInMap(parked, root) : home);
  const W = root.offsetWidth, H = root.offsetHeight;
  const arc = (a,b)=>{ const d = Math.hypot(b.x-a.x, b.y-a.y);
    return {x:(a.x+b.x)/2,
            y:Math.max(H*0.07, Math.min(a.y,b.y) - Math.max(H*0.16, d*0.30))}; };
  const ctrl = arc(from, dest), backCtrl = arc(dest, home);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const total = reduced ? 450 : (o.duration || 2100);
  const layer = document.createElement("div");
  layer.className = "plane-flight" + (o.departing ? " departing" : "");
  layer.setAttribute("aria-hidden", "true");
  const routeD = "M"+from.x.toFixed(1)+" "+from.y.toFixed(1)+
    " Q"+ctrl.x.toFixed(1)+" "+ctrl.y.toFixed(1)+
    " "+dest.x.toFixed(1)+" "+dest.y.toFixed(1);
  const backD = "M"+dest.x.toFixed(1)+" "+dest.y.toFixed(1)+
    " Q"+backCtrl.x.toFixed(1)+" "+backCtrl.y.toFixed(1)+
    " "+home.x.toFixed(1)+" "+home.y.toFixed(1);
  const routePaths = d =>
    '<path d="'+d+'" fill="none" stroke="#0F3D4D" stroke-width="6" stroke-dasharray="0.1 17" stroke-linecap="round" opacity=".35"/>' +
    '<path d="'+d+'" fill="none" stroke="#FFF9EE" stroke-width="5.2" stroke-dasharray="0.1 17" stroke-linecap="round"/>';
  layer.innerHTML =
    '<svg class="flight-route" viewBox="0 0 '+W+" "+H+'" preserveAspectRatio="none">' +
      routePaths(routeD) + (o.roundTrip ? routePaths(backD) : "") +
    "</svg>" +
    (o.bubble || "") +
    '<div class="depart-plane" id="departPlane">'+catPlaneHTML()+"</div>";
  /* on #home (top layer, above flags / title / bar / もどる), sized
     to the map area so map-local coordinates still line up */
  layer.style.width = W+"px"; layer.style.height = H+"px";
  $("home").appendChild(layer);
  const plane = layer.querySelector(".depart-plane");
  const pw = (prevSize && prevSize.w) || guide.offsetWidth || 90,
        ph = (prevSize && prevSize.h) || guide.offsetHeight || 85;
  plane.style.width = pw+"px"; plane.style.height = ph+"px";
  guide.style.visibility = "hidden";
  if(parked) parked.style.visibility = "hidden";
  if(o.departing) $("home").classList.add("plane-departing");
  let raf = 0, done = false, rang = false;
  const t0 = performance.now();
  const ease = t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
  const curveAt = (a,c,b,e) => ({
    x:(1-e)*(1-e)*a.x + 2*(1-e)*e*c.x + e*e*b.x,
    y:(1-e)*(1-e)*a.y + 2*(1-e)*e*c.y + e*e*b.y,
    dx:2*(1-e)*(c.x-a.x) + 2*e*(b.x-c.x),
    dy:2*(1-e)*(c.y-a.y) + 2*e*(b.y-c.y)});
  const pointAt = e => curveAt(from, ctrl, dest, e);
  const backAt = e => curveAt(dest, backCtrl, home, e);
  const place = (p, scale, flip)=>{
    let ang = Math.atan2(p.dy, Math.abs(p.dx)) * 180/Math.PI;
    ang = Math.max(-30, Math.min(30, ang)) * (flip ? -1 : 1);
    plane.style.left = p.x+"px"; plane.style.top = p.y+"px";
    plane.style.transform = "translate(-50%,-58%) rotate("+ang.toFixed(1)+"deg)"+
      (flip ? " scaleX(-1)" : "")+" scale("+scale.toFixed(3)+")";
  };
  const ring = ()=>{
    if(rang) return; rang = true;
    const r = document.createElement("div");
    r.className = "flight-ring";
    r.style.left = dest.x+"px"; r.style.top = dest.y+"px";
    layer.appendChild(r);
    if(!o.quiet) [880,1175].forEach((f,i)=>tone(f,i*0.09,0.22,"triangle",0.10));
  };
  const park = ()=>{
    planeCountry = c; planeAt = {x:c.x, y:c.y};
    const pp = $("parkedPlane");
    if(pp){ pp.setAttribute("style", planeStyle(c)); pp.style.visibility = "visible"; }
    guide.style.visibility = "hidden";
  };
  const goHome = ()=>{
    planeCountry = null;
    const pp = $("parkedPlane");
    if(pp) pp.style.visibility = "hidden";
    guide.style.visibility = "visible";
  };
  const finish = ()=>{
    if(done) return; done = true;
    cancelAnimationFrame(raf);
    layer.remove();
    if(o.roundTrip) goHome(); else park();
    $("home").classList.remove("plane-departing");
    if(planeFlightCancel === cancel) planeFlightCancel = null;
    if(o.onDone) o.onDone();
  };
  const cancel = ()=>{
    if(done) return; done = true;
    cancelAnimationFrame(raf);
    layer.remove();
    /* restore whichever resting place the state says (a following
       flight hides it again in the same tick) */
    const pp = $("parkedPlane");
    if(pp) pp.style.visibility = planeCountry ? "visible" : "hidden";
    guide.style.visibility = planeCountry ? "hidden" : "visible";
    $("home").classList.remove("plane-departing");
    if(planeFlightCancel === cancel) planeFlightCancel = null;
  };
  planeFlightCancel = cancel;
  if(o.departing) layer.addEventListener("click", finish);
  const frame = now=>{
    if(done) return;
    const t = Math.min(1, (now-t0)/total);
    if(o.roundTrip){
      /* out 0-.42, land .42-.58, back .58-1 */
      if(t < .42){
        const e = ease(t/.42), p = pointAt(e);
        place(p, 1 + .14*Math.sin(e*Math.PI) - .26*e, p.dx<0);
      } else if(t < .58){
        ring();
        const p = pointAt(1);
        p.y -= Math.sin((t-.42)/.16*Math.PI) * H*0.012;
        place(p, .74, dest.x<from.x);
      } else {
        const e = ease((t-.58)/.42), p = backAt(e);
        place(p, .74 + .26*e + .12*Math.sin(e*Math.PI), p.dx<0);
      }
    } else {
      /* arrive by 62%, then bob over the country while the
         departure lines finish, and settle at the end */
      const ft = Math.min(1, t/.62), e = ease(ft), p = pointAt(e);
      if(ft >= 1){
        ring();
        const settle = Math.min(1, (t-.62)/.38);
        p.y -= Math.abs(Math.sin((now-t0)/260)) * H*0.016 * (1-settle*.6);
        place(p, .78, dest.x<from.x);
      } else {
        place(p, 1 + .14*Math.sin(e*Math.PI) - .22*e, p.dx<0);
      }
    }
    if(t < 1) raf = requestAnimationFrame(frame);
    else finish();
  };
  place(pointAt(0), 1, dest.x<from.x);
  raf = requestAnimationFrame(frame);
  return true;
}
function selectCountry(c, extraClips, opts){
  const silent = !!(opts && opts.silent);
  selected = c; if(!silent) sTap();
  const prompt = document.querySelector(".next-country-banner");
  if(prompt) prompt.remove();
  $("heroCat").innerHTML = HERO_HOME();
  planeAt = {x:c.x, y:c.y};
  document.querySelectorAll(".pin").forEach(p=>p.classList.toggle("sel", p.dataset.id===c.id));
  /* selecting is not deciding: the plane flies from beside the
     しゅっぱつ！ button to the tapped country and back home to
     the button (2026-12-31). It only parks at a country once
     departure is decided. Silent (クリア！ ribbon) stays silent.
     (planeCountry is cleared when the round trip lands back home,
     so a plane parked from an earlier departure takes off from
     where it visibly is instead of jumping to the button.) */
  renderChip();
  flyPlaneTo(c, {roundTrip:true, duration:2000, quiet:silent});
  /* Japanese country name, then the name in its own language */
  if(!silent) speakClips(["country-"+c.id, "localname-"+c.id].concat(extraClips||[]));
  preloadCountryVoice(c);
}
function renderHome(){
  /* back on the map menu: the plane is home beside the しゅっぱつ！
     button again, wherever it had parked for a departure */
  if(planeFlightCancel) planeFlightCancel();
  planeCountry = null;
  departureInProgress = false; /* safety: never leave the button locked */
  $("heroCat").innerHTML = HERO_HOME(); renderBadges(); renderMap(); renderUserChip();
}

/* ---------- settings screen (gear) ---------- */
function escapeHTML(str){
  return String(str).replace(/[&<>"']/g, ch =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function renderUserChip(){
  const u = curUser();
  if(!u){ $("userChip").innerHTML = ""; return; }
  $("userChip").innerHTML = `<span class="u-icon">${userIconHTML(u.icon)}</span>
    <span class="u-main"><small data-say="say-ima-user">いまの ユーザー</small><b data-say-name>${escapeHTML(u.name)}</b><br>
    <span class="u-level" data-say="say-level-${levelInfo(u.level).id}">むずかしさ：${levelInfo(u.level).name}</span></span>
    <span class="u-sound" aria-hidden="true">${speakerSVG(u.sound!==false)}</span>
    <span class="u-gear" aria-hidden="true">⚙</span>`;
}
/* ---------- opening user select ---------- */
function userStamps(u){ return Object.keys(u.cleared||{}).length; }
function userStars(u){ return Object.values(u.cleared||{}).reduce((s,n)=>s+n,0); }
function renderOpening(){
  const panel = $("openingUsers").parentElement;
  if(!users.length){
    $("openingTitle").innerHTML = "はじめての ユーザーを <b>つくろう</b>！";
    panel.style.width = "min(56cqw,92cqh)";
    $("openingUsers").style.gridTemplateColumns = "1fr";
    $("openingUsers").innerHTML =
      `<button class="opening-begin" id="openingBegin">${pawSVG("#FFF9EE")}はじめる！</button>`;
    $("openingBegin").addEventListener("click", ()=>{ sTap(); openRegister(); });
    return;
  }
  $("openingTitle").innerHTML = "だれが <b>あそぶ</b>？";
  const canAdd = users.length < MAX_USERS;
  const cols = users.length + (canAdd ? 1 : 0);
  panel.style.width = `min(94cqw,${cols*31+6}cqh)`;
  $("openingUsers").style.gridTemplateColumns = `repeat(${cols},1fr)`;
  $("openingUsers").innerHTML = users.map(u=>`
    <button class="opening-user ${u.id===currentUserId?"on":""}" data-open-user="${u.id}"
      aria-label="${escapeHTML(u.name)}で あそぶ">
      ${u.id===currentUserId?`<span class="ou-badge">まえの つづき</span>`:""}
      <span class="u-icon">${userIconHTML(u.icon)}</span>
      <span class="ou-main"><b>${escapeHTML(u.name)}</b>
        <small><span class="ou-stamp">ハンコ ${userStamps(u)} / ${COUNTRIES.length}か国</span></small>
        <small>ほし ${userStars(u)}こ</small>
        <small>むずかしさ：${levelInfo(u.level).name}</small></span>
    </button>`).join("")
    + (canAdd ? `<button class="opening-user opening-add" id="openingAdd" aria-label="あたらしい ユーザーを ふやす">
        <span class="oa-plus">＋</span><b>ユーザーを<br>ふやす</b><small>きょうだい用</small>
      </button>` : "");
  document.querySelectorAll("[data-open-user]").forEach(b=>
    b.addEventListener("click", ()=>chooseUser(b.dataset.openUser)));
  const add = $("openingAdd");
  if(add) add.addEventListener("click", ()=>{
    if(choosingUser) return;
    sTap(); openRegister(); });
  /* warm every user's name clip so tapping a card reads the name
     at once, with no network wait (2027-01-01) */
  preloadVoice(users.reduce((ids,u)=>ids.concat(nameCall(u.name).clips), []), true);
}
/* ---------- registration (first run / add user, max 4) ---------- */
let regIcon = "cat", regLevel = "lv10";
function renderRegister(){
  $("regIcons").innerHTML = USER_ICONS.map(ic=>`
    <button class="reg-icon ${ic===regIcon?"on":""}" data-reg-icon="${ic}"
      aria-label="アイコンを えらぶ：${userIconLabel(ic)}" aria-pressed="${ic===regIcon}">${userIconHTML(ic)}</button>`).join("");
  $("regDiffs").innerHTML = LEVELS.slice(0,3).map(l=>`
    <button class="reg-diff ${l.id===regLevel?"on":""}" data-reg-level="${l.id}" aria-pressed="${l.id===regLevel}">
      <b>${l.name}</b><span class="level-guide">${l.guide}</span><small>${l.desc}</small>
    </button>`).join("");
  document.querySelectorAll("[data-reg-icon]").forEach(b=>
    b.addEventListener("click", ()=>{ regIcon = b.dataset.regIcon; sTap(); renderRegister(); }));
  document.querySelectorAll("[data-reg-level]").forEach(b=>
    b.addEventListener("click", ()=>{ regLevel = b.dataset.regLevel; sTap(); renderRegister(); }));
  updateRegStart();
}
function updateRegStart(){
  $("regStart").disabled = !$("regName").value.trim() || users.length>=MAX_USERS;
}
function openRegister(){
  if(users.length>=MAX_USERS) return;
  regIcon = USER_ICONS[users.length % USER_ICONS.length];
  regLevel = "lv10";
  $("regName").value = "";
  renderRegister();
  showScreen("register");
  setTimeout(()=>{ try{ $("regName").focus(); }catch(e){} }, 350);
}
function createUser(){
  const name = $("regName").value.trim().slice(0,8);
  if(!name || users.length>=MAX_USERS) return;
  const u = {id:newUserId(), name:name, icon:regIcon, hero:heroIdOf({icon:regIcon}), level:regLevel, startLevel:regLevel,
    sound:soundOn, superUnlocked:false, hardCleared:{}, stampDates:{}, kingCards:{}, souvenirs:{}, levelCleared:{lv5:{},lv10:{},lv20:{},lv100:{}}, levelUpDone:{}, cleared:{}, stageProgress:{}, attemptFlaws:{}, rareCards:{}, resume:null};
  users.push(u);
  currentUserId = u.id; applyUser(); saveState();
  sTap(); sJump(); confetti(36);
  renderHome(); renderOpening(); showScreen("home");
  speakItterasshai();
}
let choosingUser = false;
function chooseUser(id){
  if(choosingUser) return;
  const u = users.find(x=>x.id===id);
  if(!u) return;
  choosingUser = true;
  currentUserId = id; applyUser(); saveState();
  selectResumeCountry();
  sTap();
  /* the protagonist follows the user's icon */
  preloadRun(curHeroId());
  /* read the chosen name aloud HERE, on the user-select screen
     (2027-01-01): the card lights up while the name is called,
     then the map opens with 「いってらっしゃい！」. A name with
     no recorded reading (kanji/alphabet) or sound off goes
     straight to the map as before. */
  document.querySelectorAll("[data-open-user]").forEach(b=>{
    const picked = b.dataset.openUser===id;
    b.classList.toggle("on", picked);
    b.classList.toggle("speaking", picked);
  });
  const call = nameCall(u.name);
  const nameSpoken = soundOn && call.clips.length > 0;
  const goHome = ()=>{
    if(!choosingUser) return;
    choosingUser = false;
    renderHome(); showScreen("home");
    speakItterasshai({skipName:nameSpoken});
  };
  if(!nameSpoken){ goHome(); return; }
  preloadVoice(call.clips.concat("itterasshai","map-guide"), true);
  speakClips(call.clips, call.gap, goHome, {repeat:false});
  /* never strand the child on this screen if the clip stalls */
  setTimeout(()=>{
    if(choosingUser && currentScreen==="userselect") goHome();
  }, 5000);
}
let resetConfirm = null;   /* null | "one" | "all" | "delete" — two-step guard */
let resetDone = "";
/* parent gate: the reset/delete buttons stay hidden until a
   grown-up answers an addition question, so a child tapping
   around settings can never reach them */
let resetGate = null;      /* null | {a,b,choices,wrong} */
let resetUnlocked = false;
let resetScrollOnce = false;
function lockReset(){ resetConfirm = null; resetGate = null; resetUnlocked = false; }
function newResetGate(wrong){
  const a = 6 + Math.floor(Math.random()*4);        /* 6..9 */
  const b = 5 + Math.floor(Math.random()*5);        /* 5..9, sum 11..18 */
  const ans = a + b;
  const offs = [-2,-1,1,2].sort(()=>Math.random()-.5).slice(0,2);
  const choices = [ans, ans+offs[0], ans+offs[1]].sort(()=>Math.random()-.5);
  resetGate = {a:a, b:b, choices:choices, wrong:!!wrong};
}
function openSettings(){
  if(choosingUser) return;   /* name is being read on user-select */
  lockReset(); resetDone = ""; sTap(); renderSettings(); }
function closeSettings(){ lockReset(); resetDone = ""; stopBgmPreview();
  $("settingsRoot").innerHTML = ""; }
function renderDemoBadge(){ $("demoBadge").classList.toggle("hidden", !demoMode); }
/* saved-data reset: records + difficulty back to the start
   (name, icon and sound stay). Always two steps so a stray tap
   can never wipe a child's stamps and cards. */
function resetBoxHTML(u){
  if(resetConfirm){
    const title = resetConfirm==="all" ? "本当にみんなのデータをリセットしますか？"
      : resetConfirm==="delete" ? `本当に${escapeHTML(u.name)}をさくじょしますか？`
      : `本当に${escapeHTML(u.name)}のデータをリセットしますか？`;
    const note = resetConfirm==="all"
      ? "ユーザーも きろくも ぜんぶ なくなって、初回登録画面に もどるよ。もとには もどせないよ。"
      : resetConfirm==="delete"
      ? `${escapeHTML(u.name)}の ハンコ・カード・きろくも いっしょに なくなるよ。もとには もどせないよ。`
      : "ハンコ・カード・すすみぐあいが なくなって、むずかしさも はじめに もどるよ。もとには もどせないよ。";
    return `<div class="rb-text"><b>${title}</b><small>${note}</small></div>
      <div class="reset-btns">
        <button class="reset-btn keep" id="resetCancel">やめる</button>
        <button class="reset-btn danger" id="resetExec">はい</button>
      </div>`;
  }
  if(resetGate){
    return `<div class="rb-text"><b>おうちのひとへ</b>
        <small>${resetGate.wrong ? "ちがうよ。もういちど こたえてね。" : "きろくの リセットは おうちのひとだけ。こたえを えらんでね。"}</small>
        <b class="gate-q">${resetGate.a} ＋ ${resetGate.b} ＝ ？</b></div>
      <div class="gate-btns" role="group" aria-label="こたえを えらぶ">
        ${resetGate.choices.map(n=>`<button class="gate-btn" data-gate="${n}">${n}</button>`).join("")}
        <button class="reset-btn keep" id="gateCancel">やめる</button>
      </div>`;
  }
  if(resetUnlocked){
    return `<div class="rb-text"><b>保存情報リセット</b>
        <small>「${escapeHTML(u.name)}」は きろくだけ はじめに もどるよ。「みんな」は ユーザーも けして 初回登録画面に もどるよ。</small></div>
      <div class="reset-btns">
        <button class="reset-btn" data-reset="one">${escapeHTML(u.name)}の きろくを リセット</button>
        <button class="reset-btn" data-reset="all">みんなを リセット</button>
        <button class="reset-btn" data-reset="delete">${escapeHTML(u.name)}を さくじょする</button>
        <button class="reset-btn keep" id="gateLock">とじる</button>
      </div>`;
  }
  /* collapsed: one quiet row at the very bottom */
  return `<div class="rb-text"><b class="${resetDone?"reset-done":""}">${resetDone || "おうちのひとへ"}</b></div>
    <button class="reset-open" id="resetGateOpen">きろくの リセット…</button>`;
}
function resetUserRecords(u){
  u.level = u.startLevel || "lv10";
  u.superUnlocked = false;
  u.hardCleared = {}; u.stampDates = {}; u.kingCards = {}; u.souvenirs = {};
  u.levelCleared = {lv5:{},lv10:{},lv20:{},lv100:{}}; u.levelUpDone = {};
  u.cleared = {}; u.stageProgress = {}; u.attemptFlaws = {}; u.rareCards = {};
  u.resume = null;
}
function backToFirstRun(){
  /* no users left: opening shows はじめる -> first registration */
  currentUserId = null;
  game = null; clearInterval(timerId); stopVoice(); stopBGM();
  $("overlayRoot").innerHTML = ""; $("cardDetail").innerHTML = "";
  closeSettings(); renderOpening(); showScreen("opening");
}
function doReset(scope){
  lockReset();
  if(scope==="all"){
    users = []; saveState(); sTap(); backToFirstRun(); return;
  }
  if(scope==="delete"){
    const gone = curUser();
    users = users.filter(x=>x.id!==gone.id);
    if(!users.length){ saveState(); sTap(); backToFirstRun(); return; }
    currentUserId = users[0].id; applyUser(); saveState();
    resetDone = `${gone.name}を さくじょしたよ`;
    sTap(); renderHome(); renderOpening(); renderSettings(); return;
  }
  resetUserRecords(curUser());
  applyUser(); saveState();
  resetDone = `${curUser().name}の きろくを リセットしたよ`;
  sTap();
  renderHome(); renderOpening();
  if(currentScreen==="passportScreen") renderPassport();
  if(currentScreen==="cardsScreen") renderCards();
  renderSettings();
}
function demoBoxHTML(){
  return `<div class="demo-box ${demoMode?"on":""}">
        <div class="rb-text"><b>デモモード</b>
          <small>オンで どのステージも 1もん せいかいで クリア（ステージ6も 1もんで 王様の ところへ）。きろくは そのまま のこるよ。</small></div>
        <div class="demo-btns" role="group" aria-label="デモモードの オン・オフ">
          <button class="demo-btn ${demoMode?"on":""}" data-demo="on" aria-pressed="${demoMode}">オン</button>
          <button class="demo-btn ${demoMode?"":"on"}" data-demo="off" aria-pressed="${!demoMode}">オフ</button>
        </div>
      </div>`;
}
function wireDemoBtns(){
  document.querySelectorAll(".demo-btn").forEach(b=>
    b.addEventListener("click", ()=>{
      demoMode = b.dataset.demo==="on";
      saveState(); sTap(); renderDemoBadge();
      renderSettings(); selectResumeCountry();
      if(users.length) renderHome(); /* refresh the もん count labels */
    }));
}
function renderSettings(){
  const u = curUser();
  if(!u){
    /* start-screen gear before the first user exists: demo toggle only,
       per-user settings appear after registering */
    $("settingsRoot").innerHTML = `
  <div class="settings-overlay" id="settingsOverlay">
    <div class="settings-card" role="dialog" aria-modal="true" aria-label="せってい">
      <div class="set-head">${pawBackHTML().replace('class="paw-back"','class="paw-back inline"')}<h2>⚙ せってい</h2>
        <button class="set-close" id="settingsClose">とじる ✕</button></div>
      <p class="set-note" style="display:block;font-size:2.9cqh">ユーザーを つくると、なまえ・むずかしさ・おとの せっていが できるよ。</p>
      ${demoBoxHTML()}
    </div>
  </div>`;
    $("settingsClose").addEventListener("click", ()=>{ sTap(); closeSettings(); });
    bindPawBack(()=>closeSettings());
    $("settingsOverlay").addEventListener("click", e=>{
      if(e.target.id==="settingsOverlay"){ sTap(); closeSettings(); }
    });
    wireDemoBtns();
    return;
  }
  $("settingsRoot").innerHTML = `
  <div class="settings-overlay" id="settingsOverlay">
    <div class="settings-card" role="dialog" aria-modal="true" aria-label="せってい">
      <div class="set-head">${pawBackHTML().replace('class="paw-back"','class="paw-back inline"')}<h2>⚙ せってい</h2>
        <span class="set-now"><span class="u-icon">${userIconHTML(u.icon)}</span>いまは <b id="setNowName">${escapeHTML(u.name)}</b>・${levelInfo(u.level).name}</span>
        <button class="set-close" id="settingsClose">とじる ✕</button></div>
      <div class="set-body">
        <div class="set-col">
          <h3>ユーザー</h3>
          <div class="user-list" style="grid-template-columns:repeat(${Math.min(MAX_USERS,users.length+(users.length<MAX_USERS?1:0))},1fr)">${users.map(x=>`
            <button class="user-btn ${x.id===u.id?"on":""}" data-user="${x.id}" aria-pressed="${x.id===u.id}">
              ${x.id===u.id?`<span class="u-check">✓</span>`:""}
              <span class="u-icon">${userIconHTML(x.icon)}</span>
              <b>${escapeHTML(x.name)}</b><small>${levelInfo(x.level).name}</small>
            </button>`).join("")}${users.length<MAX_USERS ? `
            <button class="user-btn add-user" id="settingsAddUser" aria-label="あたらしい ユーザーを ふやす">
              <span class="oa-plus">＋</span><b>ふやす</b><small>最大${MAX_USERS}人</small>
            </button>` : ""}</div>
          <div class="set-edit">
            <label>なまえ <input id="userNameInput" maxlength="8" value="${escapeHTML(u.name)}" aria-label="いまの ユーザーの なまえ"></label>
            <div class="icon-row" role="group" aria-label="アイコンを えらぶ">${USER_ICONS.map(ic=>`
              <button class="icon-pick ${ic===u.icon?"on":""}" data-icon="${ic}" aria-label="アイコンを かえる：${userIconLabel(ic)}" aria-pressed="${ic===u.icon}">${userIconHTML(ic)}</button>`).join("")}</div>
          </div>
        </div>
        <div class="set-col">
          <h3><b id="levelForName">${escapeHTML(u.name)}</b>の むずかしさ</h3>
          <div class="level-list">${LEVELS.map(l=>{
            const locked = l.id==="lv100" && !isSuperUnlocked(u);
            return `
            <button class="level-btn ${l.id==="lv100"?"super":""} ${locked?"locked":""} ${l.id===u.level?"on":""}" data-level="${l.id}" ${locked?"disabled":""} aria-pressed="${l.id===u.level}">
              ${l.id===u.level?`<span class="u-check">✓</span>`:""}
              <b>${locked?lockSVG():""}${l.name}</b><span class="level-guide">${l.guide}</span>
              <small>${locked ? `むずかしいで世界一周すると出てくるよ<br>むずかしいクリア ${Object.keys(u.hardCleared||{}).length} / ${COUNTRIES.length}か国` : l.desc}</small>
            </button>`;}).join("")}</div>
          <div class="sound-row">
            <div><b>おと</b><small>${escapeHTML(u.name)}の せってい</small></div>
            <div class="sound-btns" role="group" aria-label="おとの オン・オフ">
              <button class="sound-btn ${u.sound!==false?"on":""}" data-sound="on" aria-pressed="${u.sound!==false}">♪ オン</button>
              <button class="sound-btn ${u.sound===false?"on":""}" data-sound="off" aria-pressed="${u.sound===false}">オフ</button>
            </div>
          </div>
          <div class="sound-row bgm-sample-row">
            <div><b>BGMサンプル</b><small>オープニング・メニューの 曲（ループ）</small></div>
            <div class="sound-btns">
              <button class="sound-btn ${bgmPreviewPlaying("menu")?"on":""}" data-bgm-sample="menu" aria-pressed="${bgmPreviewPlaying("menu")}">${bgmPreviewPlaying("menu")?"■ とめる":"▶ きいてみる"}</button>
            </div>
          </div>
          <div class="sound-row bgm-sample-row">
            <div><b>BGMサンプル</b><small>日本ステージの 曲（ループ）</small></div>
            <div class="sound-btns">
              <button class="sound-btn ${bgmPreviewPlaying("japan")?"on":""}" data-bgm-sample="japan" aria-pressed="${bgmPreviewPlaying("japan")}">${bgmPreviewPlaying("japan")?"■ とめる":"▶ きいてみる"}</button>
            </div>
          </div>
          <div class="sound-row bgm-sample-row">
            <div><b>BGMサンプル</b><small>タイステージの 曲（ループ）</small></div>
            <div class="sound-btns">
              <button class="sound-btn ${bgmPreviewPlaying("thailand")?"on":""}" data-bgm-sample="thailand" aria-pressed="${bgmPreviewPlaying("thailand")}">${bgmPreviewPlaying("thailand")?"■ とめる":"▶ きいてみる"}</button>
            </div>
          </div>
          <div class="sound-row bgm-sample-row">
            <div><b>BGMサンプル</b><small>トルコステージの 曲（ループ）</small></div>
            <div class="sound-btns">
              <button class="sound-btn ${bgmPreviewPlaying("turkey")?"on":""}" data-bgm-sample="turkey" aria-pressed="${bgmPreviewPlaying("turkey")}">${bgmPreviewPlaying("turkey")?"■ とめる":"▶ きいてみる"}</button>
            </div>
          </div>
          <div class="sound-row bgm-sample-row">
            <div><b>BGMサンプル</b><small>フランスステージの 曲（ループ）</small></div>
            <div class="sound-btns">
              <button class="sound-btn ${bgmPreviewPlaying("france")?"on":""}" data-bgm-sample="france" aria-pressed="${bgmPreviewPlaying("france")}">${bgmPreviewPlaying("france")?"■ とめる":"▶ きいてみる"}</button>
            </div>
          </div>
          <div class="sound-row bgm-sample-row">
            <div><b>BGMサンプル</b><small>イタリアステージの 曲（ループ）</small></div>
            <div class="sound-btns">
              <button class="sound-btn ${bgmPreviewPlaying("italy")?"on":""}" data-bgm-sample="italy" aria-pressed="${bgmPreviewPlaying("italy")}">${bgmPreviewPlaying("italy")?"■ とめる":"▶ きいてみる"}</button>
            </div>
          </div>
          <div class="sound-row bgm-sample-row">
            <div><b>BGMサンプル</b><small>インドステージの 曲（ループ）</small></div>
            <div class="sound-btns">
              <button class="sound-btn ${bgmPreviewPlaying("india")?"on":""}" data-bgm-sample="india" aria-pressed="${bgmPreviewPlaying("india")}">${bgmPreviewPlaying("india")?"■ とめる":"▶ きいてみる"}</button>
            </div>
          </div>
          <div class="sound-row bgm-sample-row">
            <div><b>BGMサンプル</b><small>アメリカステージの 曲（ループ）</small></div>
            <div class="sound-btns">
              <button class="sound-btn ${bgmPreviewPlaying("america")?"on":""}" data-bgm-sample="america" aria-pressed="${bgmPreviewPlaying("america")}">${bgmPreviewPlaying("america")?"■ とめる":"▶ きいてみる"}</button>
            </div>
          </div>
          <div class="sound-row bgm-sample-row">
            <div><b>BGMサンプル</b><small>スペインステージの 曲（ループ）</small></div>
            <div class="sound-btns">
              <button class="sound-btn ${bgmPreviewPlaying("spain")?"on":""}" data-bgm-sample="spain" aria-pressed="${bgmPreviewPlaying("spain")}">${bgmPreviewPlaying("spain")?"■ とめる":"▶ きいてみる"}</button>
            </div>
          </div>
          <div class="sound-row bgm-sample-row">
            <div><b>BGMサンプル</b><small>中国ステージの 曲（ループ）</small></div>
            <div class="sound-btns">
              <button class="sound-btn ${bgmPreviewPlaying("china")?"on":""}" data-bgm-sample="china" aria-pressed="${bgmPreviewPlaying("china")}">${bgmPreviewPlaying("china")?"■ とめる":"▶ きいてみる"}</button>
            </div>
          </div>
          <p class="set-note">たしざん・ひきざんの もんだいだよ。かえた むずかしさは つぎの もんだいから つかわれるよ。</p>
        </div>
      </div>
      ${demoBoxHTML()}
      <div class="reset-box ${resetConfirm?"confirm":resetGate?"gate":resetUnlocked?"unlocked":""}">${resetBoxHTML(u)}</div>
    </div>
  </div>`;
  $("settingsClose").addEventListener("click", ()=>{ sTap(); closeSettings(); });
    bindPawBack(()=>closeSettings());
  $("settingsOverlay").addEventListener("click", e=>{
    if(e.target.id==="settingsOverlay"){ sTap(); closeSettings(); }
  });
  document.querySelectorAll("[data-reset]").forEach(b=>
    b.addEventListener("click", ()=>{
      resetConfirm = b.dataset.reset; resetDone = ""; resetScrollOnce = true;
      sTap(); renderSettings();
    }));
  const rc = $("resetCancel"), rx = $("resetExec");
  if(rc) rc.addEventListener("click", ()=>{ resetConfirm = null; resetScrollOnce = true; sTap(); renderSettings(); });
  if(rx) rx.addEventListener("click", ()=>doReset(resetConfirm));
  const rgo = $("resetGateOpen");
  if(rgo) rgo.addEventListener("click", ()=>{
    newResetGate(false); resetDone = ""; resetScrollOnce = true; sTap(); renderSettings();
  });
  document.querySelectorAll("[data-gate]").forEach(b=>
    b.addEventListener("click", ()=>{
      resetScrollOnce = true;
      if(Number(b.dataset.gate) === resetGate.a + resetGate.b){
        resetGate = null; resetUnlocked = true; sTap();
      } else {
        newResetGate(true); sWrong();   /* fresh question, buttons stay hidden */
      }
      renderSettings();
    }));
  const gc = $("gateCancel"), gl = $("gateLock");
  if(gc) gc.addEventListener("click", ()=>{ lockReset(); sTap(); renderSettings(); });
  if(gl) gl.addEventListener("click", ()=>{ lockReset(); sTap(); renderSettings(); });
  if(resetScrollOnce){
    resetScrollOnce = false;
    const card = document.querySelector(".settings-card");
    if(card) card.scrollTop = card.scrollHeight;
  }
  document.querySelectorAll(".user-btn[data-user]").forEach(b=>
    b.addEventListener("click", ()=>switchUser(b.dataset.user)));
  /* warm every user's name clip so tapping a user here reads the
     name at once, same as the user-select screen (2027-01-01) */
  preloadVoice(users.reduce((ids,x)=>ids.concat(nameCall(x.name).clips), []), true);
  const sau = $("settingsAddUser");
  if(sau) sau.addEventListener("click", ()=>{ sTap(); closeSettings(); openRegister(); });
  document.querySelectorAll(".level-btn").forEach(b=>
    b.addEventListener("click", ()=>{
      const x = curUser(); x.level = b.dataset.level; level = x.level;
      saveState(); sTap(); renderSettings(); renderUserChip(); renderOpening();
    }));
  document.querySelectorAll(".sound-btn[data-sound]").forEach(b=>
    b.addEventListener("click", ()=>{
      const x = curUser();
      x.sound = b.dataset.sound==="on";
      soundOn = x.sound;
      saveState();
      if(soundOn){ sTap(); startBGM(); }
      else { stopBGM(); stopVoice(); stopBgmPreview(); }
      renderSettings(); renderUserChip();
      const sb = $("soundBtn");
      if(sb){ sb.innerHTML = speakerSVG(soundOn); sb.classList.toggle("off", !soundOn); }
      const msb = $("menuSoundBtn");
      if(msb){ msb.innerHTML = speakerSVG(soundOn);
        msb.classList.toggle("off", !soundOn);
        msb.setAttribute("aria-pressed", String(soundOn)); }
    }));
  document.querySelectorAll("[data-bgm-sample]").forEach(bgmBtn=>{
    bgmBtn.addEventListener("click", ()=>{
      toggleBgmPreview(bgmBtn.dataset.bgmSample);
      /* sync every sample button: switching tracks turns the
         other country's button back to きいてみる */
      document.querySelectorAll("[data-bgm-sample]").forEach(b=>{
        const playing = bgmPreviewPlaying(b.dataset.bgmSample) ||
          (b === bgmBtn && bgmPreviewId === b.dataset.bgmSample &&
           bgmPreviewEl && !bgmPreviewEl.paused);
        b.textContent = playing ? "■ とめる" : "▶ きいてみる";
        b.classList.toggle("on", playing);
        b.setAttribute("aria-pressed", String(playing));
      });
    });
  });
  wireDemoBtns();
  document.querySelectorAll(".icon-pick").forEach(b=>
    b.addEventListener("click", ()=>{
      const x = curUser();
      x.icon = b.dataset.icon;
      x.hero = heroIdOf(x);
      saveState(); preloadRun(x.hero); sTap();
      renderSettings(); renderUserChip(); renderOpening(); renderHome();
      if(currentScreen==="passportScreen") renderPassport();
    }));
  $("userNameInput").addEventListener("change", e=>{
    const x = curUser(), v = e.target.value.trim().slice(0,8);
    if(v) x.name = v; else e.target.value = x.name;
    saveState(); renderUserChip(); renderOpening();
    /* update name spots in place: re-rendering here would eat the
       tap on とじる that caused the blur */
    $("setNowName").textContent = x.name;
    $("levelForName").textContent = x.name;
    const ub = document.querySelector(`.user-btn[data-user="${x.id}"] b`);
    if(ub) ub.textContent = x.name;
    if(currentScreen==="passportScreen") renderPassport();
  });
}
/* tapping a user on the settings screen reads that user's name
   aloud, same recorded call as the user-select screen
   (2027-01-01) -- including the already-selected user, so the
   name can be heard again without switching. The button pulses
   while the name plays; sound off / a name with no recorded
   reading stays silent, as on the user-select screen. */
function speakSettingsUserName(u){
  if(!u || !soundOn) return;
  const call = nameCall(u.name);
  if(!call.clips.length) return;
  const btn = document.querySelector(`.user-btn[data-user="${u.id}"]`);
  if(btn) btn.classList.add("speaking");
  const done = ()=>{ if(btn) btn.classList.remove("speaking"); };
  preloadVoice(call.clips, true);
  speakClips(call.clips, call.gap, done, {repeat:false});
  /* never leave the button pulsing if the clip stalls */
  setTimeout(done, 6000);
}
function switchUser(id){
  const u = users.find(x=>x.id===id);
  if(!u) return;
  if(id===currentUserId){ sTap(); speakSettingsUserName(u); return; }
  stopBGM();
  lockReset(); resetDone = "";
  currentUserId = id; applyUser(); saveState(); sTap();
  selectResumeCountry();
  if(currentScreen==="opening"){
    /* stay on the opening: the select row just re-highlights */
    renderHome(); renderOpening(); renderSettings();
    startBGM();
    speakSettingsUserName(u);
    return;
  }
  /* back to the map as the new user: their stamps, cards and level */
  $("overlayRoot").innerHTML = ""; $("cardDetail").innerHTML = "";
  game = null; clearInterval(timerId); stopVoice();
  renderHome(); showScreen("home");
  renderSettings();
  speakSettingsUserName(u);
}


/* ---------- passport ---------- */
/* Simple, stylish passport booklet drawn for this app: dark cover,
   pages peeking out at the top, gold globe mark and PASSPORT lettering. */
function passportBookletSVG(){
  /* original drawing: navy cover, white globe, PASSPORT lettering,
     booklet slightly open — the pages behind the cover peek out
     above its top edge, their top edges slanting up from the spine
     (left) to a rounded corner at the right, like a real passport
     just beginning to open (2026-12-31, user's reference drawing) */
  return `<svg viewBox="0 0 240 330" role="img" aria-label="パスポートの イラスト">
    <defs><linearGradient id="ppCoverGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1D4E79"/><stop offset=".55" stop-color="#143A5E"/>
      <stop offset="1" stop-color="#0C2B47"/></linearGradient></defs>
    <path d="M34 60 L180 34 Q194 31 194 46 L194 304 L34 304 Z" fill="#FFF3D6" stroke="#0F3D4D" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M38 63 L186 42 Q198 40 198 54 L198 310 L38 310 Z" fill="#FFFDF6" stroke="#0F3D4D" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="30" y="62" width="182" height="252" rx="17" fill="url(#ppCoverGrad)"
      stroke="#0F3D4D" stroke-width="4"/>
    <path d="M48 70v236" stroke="rgba(255,249,238,.22)" stroke-width="5" stroke-linecap="round"/>
    <g fill="none" stroke="#FFF9EE" stroke-width="5.4">
      <circle cx="121" cy="158" r="54"/>
      <ellipse cx="121" cy="158" rx="25" ry="54"/>
      <path d="M67 158h108M76 125q45 18 90 0M76 191q45-18 90 0"/>
    </g>
    <text x="123" y="262" text-anchor="middle" font-size="23" font-weight="800"
      letter-spacing="3.6" fill="#FFF9EE" font-family="inherit">PASSPORT</text>
    <path d="M92 280h58" stroke="rgba(255,249,238,.65)" stroke-width="3.4" stroke-linecap="round"/>
  </svg>`;
}
function renderPassport(){
  const n = clearedCount(), total = COUNTRIES.length;
  $("passportBody").innerHTML = `
    <div class="pp-book-wrap">
      <aside class="pp-cover">
        <div class="pp-booklet">${passportBookletSVG()}</div>
        <div class="pp-user"><span class="u-icon">${userIconHTML(curUser().icon)}</span>${escapeHTML(curUser().name)}の パスポート</div>
        <div class="pp-count">ハンコ ${n} / ${total}か国</div>
        <div class="pp-bar"><div class="pp-fill" style="width:${n/total*100}%"></div></div>
        <p class="pp-text">${n===total ? "せかい一周 たっせい！" : `せかい一周まで あと ${total-n}か国`}</p>
        <button class="pp-back" id="ppBack">‹ マップへ</button>
      </aside>
      <div class="pp-page">
        <div class="pp-grid">${COUNTRIES.map((c,i)=>{
          const got = !!cleared[c.id], rot = [-8,6,-5,9,-11,5,-7,8,-4][i%9];
          return `<div class="pp-slot ${got?"got":"empty"}" style="--sc:${STAMP_INK[c.id]||c.color}">
            <div class="pp-slot-head">${flagSVG(c.id)}<b>${c.name}</b></div>
            <div class="pp-stamp-art" style="--rot:${rot}deg">${got ? stampImg(c) : ""}</div>
            ${got && stampDateOf(c) ? `<span class="pp-entry">${entryStampSVG(c,stampDateOf(c))}</span><span class="pp-date">${fmtDateShort(stampDateOf(c))}</span>` : ""}
            <span class="pp-no">No.${i+1}</span>
          </div>`;
        }).join("")}</div>
      </div>
    </div>`;
  $("ppBack").addEventListener("click", ()=>{ sTap(); renderHome(); showScreen("home"); });
  document.querySelectorAll(".pp-slot").forEach((el,i)=>
    el.addEventListener("click", ()=>speakClips(
      ["country-"+COUNTRIES[i].id, "localname-"+COUNTRIES[i].id],
      null, null, {repeat:false})));
}

/* ---------- trading cards (63x88) ---------- */
const effectiveProg = c => cleared[c.id] ? STAGES : progressOf(c);
/* title size in card-width units so long names always fit the frame */
const titleStyle = (t, cap) => `--tfs:${Math.min(cap||12, 86/Math.max(4,[...t].length)).toFixed(1)}cqw`;
function stageCardHTML(c, stage, extra, tag){
  const f = stageFood(c,stage), got = effectiveProg(c) >= stage;
  const t = tag || "button";
  if(!got) return `<${t} class="gcard locked food-card cc-${c.id} ${extra||""}" data-card="${c.id}:food:${stage}" style="--acc:${c.color}" aria-label="${c.name} ステージ${stage}の ごはんカード まだ ないよ">
      <span class="tc-country">${flagSVG(c.id)}<span class="tc-cname">${c.name}</span></span>
      <span class="tc-art art">？</span>
      <h4 class="tc-title" style="${titleStyle("まだ ないよ")}">まだ ないよ</h4>
      <p class="tc-desc">ステージ${stage}を クリアすると もらえるよ</p>
      <span class="tc-ribbon">${c.name}・ステージ${stage}</span></${t}>`;
  const rare = (extra||"").includes("rare");
  return `<${t} class="gcard food-card cc-${c.id} ${extra||""}" data-card="${c.id}:food:${stage}" style="--acc:${c.color}" aria-label="${f.name}の カード。おすと せつめいが きけるよ">
    ${rare ? `<span class="rare-badge">レア！</span>` : ""}${sparklesHTML(rare?7:4)}
    <span class="tc-country">${flagSVG(c.id)}<span class="tc-cname">${c.name}</span></span>
    <span class="tc-art art">${foodSVG(f)}</span>
    <h4 class="tc-title" style="${titleStyle(f.name)}">${f.name}</h4>
    <p class="tc-desc">${f.desc}</p>
    <span class="tc-ribbon">${c.name}・ステージ${stage}</span></${t}>`;
}
/* royal card: the approved sheet's panel itself (kingcard-<id>),
   mounted on a cream card with a gold edge; the coloured
   cartouche plate keeps the original design, only its words are
   Japanese a child can read. Kirakira is a post effect (CSS
   ::after light sweep over the finished card), never drawn in. */
const ROYAL_PLATE = {
  /* [name, subtitle, country in katakana, plate colour top, bottom] */
  japan:   ["ノブニャガ",     "オダ ノブニャガ",       "ニホン",     "#9A2424", "#6E1414"],
  china:   ["シコウテイ",     "ハジメテ ノ コウテイ",  "チュウゴク", "#24406B", "#12233C"],
  thailand:["ラーマニャン",   "タイ ノ ゴセイ",       "タイ",       "#67337E", "#3E1C4E"],
  india:   ["アクバルニャン", "ムガル ノ タイテイ",    "インド",     "#11677C", "#083F4E"],
  turkey:  ["スルタンニャン", "オスマン ノ スルタン",  "トルコ",     "#8E242B", "#5C1418"],
  italy:   ["メディチニャン", "フィレンツェ ノ キミ",  "イタリア",   "#256B44", "#123F27"],
  france:  ["ルイニャン",     "タイヨウ ノ オウ",      "フランス",   "#24479E", "#14265E"],
  spain:   ["イサベルニャ",   "カスティーリャ ノ ジョオウ", "スペイン", "#6B357E", "#3F1C4E"],
  america: ["ワシントンニャン","ジョージ ワシントン",  "アメリカ",   "#24406B", "#12233C"]
};
function kingPlateHTML(c){
  const [name, sub, country, p1, p2] =
    ROYAL_PLATE[c.id] || [kingName(c), "", c.name, "#7E1F24", "#5C1418"];
  const fs = name.length >= 8 ? 7.3 : name.length >= 7 ? 8.1
           : name.length >= 6 ? 9.1 : 10.2;
  return `<span class="king-plate" style="--plate1:${p1};--plate2:${p2}">
      <span class="king-plate-country">${flagSVG(c.id)}<span>${country}</span></span>
      <span class="king-plate-name" style="--kfs:${fs}cqw">${name}</span>
      <span class="king-plate-sub">${sub}</span>
    </span>`;
}
function kingCardHTML(c, extra, tag, opts){
  opts = opts || {};
  const got = hasKingCard(c);
  const t = tag || "button";
  /* not yet: same grey 「まだ ないよ」 card as food / memorial
     (2026-12-31) -- the colourful royal frame only appears
     once the card is actually got */
  if(!got) return `<${t} class="gcard locked king-card cc-${c.id} ${extra||""}" data-card="${c.id}:king" style="--acc:${c.color}" aria-label="${c.name}の ロイヤルカード まだ ないよ">
      <span class="tc-country">${flagSVG(c.id)}<span class="tc-cname">${c.name}</span></span>
      <span class="tc-art art">？</span>
      <h4 class="tc-title" style="${titleStyle("まだ ないよ")}">まだ ないよ</h4>
      <p class="tc-desc">${c.name}を クリアすると もらえるよ</p>
      <span class="tc-ribbon">${c.name}・ロイヤルカード</span></${t}>`;
  const plate = ROYAL_PLATE[c.id] || [kingName(c), "", c.name, "#7E1F24", "#5C1418"];
  const title = c.name + "の" + royalTitle(c);
  const tfs = title.length >= 8 ? 10.6 : title.length >= 7 ? 11.8 : 13;
  const nfs = kingName(c).length >= 10 ? 6.1 : kingName(c).length >= 8 ? 7.1 : 8.3;
  const inner = `
    <span class="royal-arch">${got
      ? `<img src="assets/king-${c.id}.webp" alt="${c.name}の ${kingName(c)}が 玉座に すわる大きな絵" draggable="false">`
      : `<span class="king-locked-mark" aria-hidden="true">？</span>`}</span>
    <span class="royal-ribbon">スペシャル！</span>
    <span class="king-flag">${flagSVG(c.id)}</span>
    <span class="royal-title" style="--rfs:${tfs}cqw">${title}</span>
    <span class="royal-plate"><b style="--nfs:${nfs}cqw">${kingName(c)}</b><small>${plate[1]}</small></span>
    <span class="royal-paw rp-l">${pawSVG("#F2C14E")}</span>
    <span class="royal-paw rp-r">${pawSVG("#F2C14E")}</span>
    ${sparklesHTML(6)}`;
  return `<${t} class="gcard king-card cc-${c.id} ${got?"":"locked"} ${extra||""}" data-card="${c.id}:king" aria-label="${c.name}の ${kingName(c)} ロイヤルカード">${inner}</${t}>`;
}
function cardHTML(c, kind, extra){
  if(kind==="king") return kingCardHTML(c, extra);
  if(kind==="food"){
    const prog = effectiveProg(c), rare = prog>=STAGES && c.foods.every((f,i)=>hasRareCard(c,i+1));
    const minis = c.foods.map((f,i)=>
      `<span class="sf ${i<prog?"":"locked"}">${foodSVG(f)}<span>${i<prog?f.name:"？？？"}</span></span>`).join("");
    return `<button class="gcard set-card cc-${c.id} ${rare?"rare":""} ${extra||""}" data-card="${c.id}:food" style="--acc:${c.color}">
      ${rare ? `<span class="rare-badge">レア！</span>` : ""}${sparklesHTML(5)}
      <span class="tc-country">${flagSVG(c.id)}<span class="tc-cname">${c.name}</span></span>
      <span class="tc-art art"><span class="set-foods">${minis}</span></span>
      <h4 class="tc-title" style="${titleStyle(c.name+" グルメ") }">${c.name} グルメ</h4>
      <p class="tc-desc">ごはんカード ${prog} / ${STAGES}まい あつまったよ</p>
      <span class="tc-ribbon">${c.name}・ごはんカード</span></button>`;
  }
  const got = !!cleared[c.id];
  if(!got) return `<button class="gcard locked place-card cc-${c.id} ${extra||""}" data-card="${c.id}:${kind}" style="--acc:${c.color}">
      <span class="tc-country">${flagSVG(c.id)}<span class="tc-cname">${c.name}</span></span>
      <span class="tc-art art">？</span>
      <h4 class="tc-title" style="${titleStyle("まだ ないよ")}">まだ ないよ</h4>
      <p class="tc-desc">${c.name}を クリアすると もらえるよ</p>
      <span class="tc-ribbon">${c.name}・きねんカード</span></button>`;
  return `<button class="gcard place-card special-kira cc-${c.id} ${extra||""}" data-card="${c.id}:${kind}" style="--acc:${c.color}" aria-label="${c.name}の きねんカード。おすと せつめいが きけるよ">
    ${sparklesHTML(12)}
    <span class="tc-country">${flagSVG(c.id)}<span class="tc-cname">${c.name}</span></span>
    <span class="special-badge"><i>◆</i>SPECIAL<i>◆</i></span>
    <span class="tc-art art">${placeImg(c)}</span>
    <h4 class="tc-title" style="${titleStyle(c.place)}">${c.place}</h4>
    <p class="tc-desc">${DESC[c.id]}</p>
    <span class="tc-ribbon">${c.name}・きねんカード</span></button>`;
}
/* world card: crown + world map + plane + hero + all 9 flags */
function worldArtHTML(){
  const route = COUNTRIES.map((c,i)=>(i?"L":"M")+(c.x*3.6).toFixed(0)+" "+(c.y*2.6).toFixed(0)).join(" ");
  return `<span class="tc-world-art">
    <span class="tc-map">${worldMapSVG()}</span>
    <svg class="tc-route" viewBox="0 0 360 260" preserveAspectRatio="none" aria-hidden="true">
      <path d="${route}" fill="none" stroke="#C1272D" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>
    </svg>
    <span class="tc-hero cat idle">${heroSVG(true)}</span>
    <span class="tc-plane">${planeSVG()}</span>
  </span>`;
}
function goldenCardHTML(extra, tag){
  const got = clearedCount() === COUNTRIES.length;
  const t = tag || "button";
  const flags = COUNTRIES.map(c=>`<span class="tc-flag-cell">${flagSVG(c.id)}</span>`).join("");
  if(!got) return `<${t} class="gcard locked world-card ${extra||""}" data-card="golden:place">
    <span class="tc-crown">${crownSVG}</span>
    <h4 class="tc-title" style="${titleStyle("世界一周カード")}">世界一周カード</h4>
    <span class="tc-art art">？</span>
    <span class="tc-flags">${flags}</span>
    <span class="tc-ribbon">9か国 クリアで ゲット</span></${t}>`;
  /* each protagonist gets their own world card art: same golden
     card, that cat in the cockpit (みるく 2026-12-31, もふまる
     2027-01-01) */
  const hid = curHeroId();
  const milk = hid === "heroine";
  /* literal paths (not a template) so the export sanity scan sees
     every file; the painting must never come up blank */
  const artSrc = hid === "mofumaru" ? "assets/card-world-mofumaru.webp"
    : milk ? "assets/card-world-milk.webp" : "assets/card-world.webp";
  const pilot = hid === "mofumaru" ? "もふまる" : milk ? "みるくちゃん" : "ねこ";
  return `<${t} class="gcard world-card rare special-kira ${extra||""}" data-card="golden:place"
    aria-label="世界一周カード 9か国ぜんぶ回った金の特別カード！">
    <img class="tc-full-art" src="${artSrc}" alt="世界一周カード：王冠の下、世界地図の上を飛行機に乗った${pilot}が飛び、9か国の国旗と赤いリボン「9か国ぜんぶ回った金の特別カード！」" draggable="false">
    ${sparklesHTML(14)}</${t}>`;
}
function renderCards(){
  $("cardTabPlace").classList.toggle("on", cardKind==="place");
  $("cardTabFood").classList.toggle("on", cardKind==="food");
  $("cardTabKing").classList.toggle("on", cardKind==="king");
  const grid = $("cardGrid");
  grid.classList.toggle("food-grid", cardKind==="food");
  grid.innerHTML = cardKind==="food"
    ? COUNTRIES.map(c=>c.foods.map((f,i)=>
        stageCardHTML(c, i+1, effectiveProg(c)>=i+1 && hasRareCard(c,i+1) ? "rare" : "")).join("")).join("")
      + goldenCardHTML()
    : COUNTRIES.map(c=>cardHTML(c,cardKind)).join("") + goldenCardHTML();
  document.querySelectorAll("#cardGrid .gcard").forEach(b=>
    b.addEventListener("click", ()=>showCardDetail(b.dataset.card)));
}

/* Royal / memorial card talk (2026-12-30). Royal: 「トルコの王様、
   スルタンだよ！」(royaltitle-<id>) and IMMEDIATELY a little of the
   country's own language — the recorded welcome with the child's
   name inside it (localhello + name + localthanks, as at the castle
   greeting) — then the country description (countrydesc-<id>).
   Memorial: country name in Japanese, then in its own language
   (country + localname), then the three sightseeing spots
   (tour-<id>-1..3). The caption beside the card is the exact text
   being read. Locked cards keep just the two country names. */
const ROYAL_TITLE_TEXT = {
  japan:"日本のノブニャガ王だよ！", china:"中国のシコウテイ王だよ！",
  thailand:"タイのラーマニャン5世だよ！", india:"インドのアクバルニャン大帝だよ！",
  turkey:"トルコのスルタンニャンだよ！", italy:"イタリアのメディチニャンだよ！",
  france:"フランスのルイニャン14世だよ！", spain:"スペインのイサベルニャ女王だよ！",
  america:"アメリカのワシントンニャン大統領だよ！"
};
const ROYAL_HISTORY_TEXT = {
  japan:"むかし日本をひとつにまとめようとした、織田信長がモデルだよ。",
  china:"中国を初めてひとつにまとめた、始皇帝がモデルだよ。",
  thailand:"タイを近代の国に育てた、ラーマ5世がモデルだよ。",
  india:"大きな国を治めた、アクバル大帝がモデルだよ。",
  turkey:"スルタンは王様のこと。オスマン帝国を大きくした、スレイマン大帝がモデルだよ。",
  italy:"フィレンツェで芸術を応援した、メディチ家がモデルだよ。",
  france:"太陽王と呼ばれた、ルイ14世がモデルだよ。ヴェルサイユ宮殿を作ったよ。",
  spain:"スペインをひとつにまとめた、イサベル女王がモデルだよ。",
  america:"アメリカの最初の大統領、ワシントンがモデルだよ。"
};
const COUNTRY_DESC_TEXT = {
  japan:"日本は、さくらの花とお祭りが大好きな国だよ。富士山は、日本でいちばん高い山だよ。",
  china:"中国は、パンダがいる大きな国だよ。山の上をずっと続く、万里の長城が有名だよ。",
  thailand:"タイは、お寺と象と南国の花の国だよ。川のそばに立つ、きらきら飾りのワット・アルンが有名だよ。",
  india:"インドは、スパイスのいい香りの国だよ。真っ白で丸い屋根のタージマハルが有名だよ。",
  turkey:"トルコは、青いモスクとバザールの国だよ。青いタイルがきらきら光るブルーモスクが有名だよ。",
  italy:"イタリアは、ピザとパスタの国だよ。昔の人が集まった、大きな丸いコロッセオが有名だよ。",
  france:"フランスは、パンとお菓子の国だよ。鉄でできた高いエッフェル塔が有名だよ。",
  spain:"スペインは、フラメンコと太陽の国だよ。とがった塔がたくさんあるサグラダ・ファミリアが有名だよ。",
  america:"アメリカは、大きな町と広い国だよ。海に立つ大きな自由の女神が有名だよ。"
};
function royalCardTalk(c){
  const call = kingNameCall(c);
  return {gap:call.gap, clips:["royaltitle-"+c.id, "localhello-"+c.id]
    .concat(call.clips, "localthanks-"+c.id, "countrydesc-"+c.id)};
}
function memorialCardTalk(c){
  return {gap:70, clips:["country-"+c.id, "localname-"+c.id,
    "tour-"+c.id+"-1", "tour-"+c.id+"-2", "tour-"+c.id+"-3"]};
}
function royalCaptionHTML(c){
  const lw = LOCAL_WELCOME[c.id], name = "";
  const joinName = seg => name
    ? seg[0] + name + seg[1]
    : seg[0].replace(/[,、，]\s*$/, "") + seg[1];
  return `<aside class="detail-caption dc-royal">
    <h3>${ROYAL_TITLE_TEXT[c.id]}</h3>
    ${c.id==="japan" ? "" : `<p class="dc-talk">${joinName(lw.script)}</p>`}
    <p class="dc-talk-kana">${joinName(lw.kana)}</p>
    <p class="dc-desc">${ROYAL_HISTORY_TEXT[c.id]}</p>
    <p class="dc-desc">${COUNTRY_DESC_TEXT[c.id]}</p>
    <p class="dc-close">タップで もういちど きけるよ</p></aside>`;
}
function memorialCaptionHTML(c){
  return `<aside class="detail-caption">
    <h3>${c.name} <span class="dc-local">${c.localName[0]}</span></h3>
    <p class="dc-kana">${c.localName[1]}</p>
    <ul class="dc-spots">${c.tour.map(([spot, fact]) =>
      `<li><b>${spot}。</b>${fact}</li>`).join("")}</ul>
    <p class="dc-close">タップで もういちど きけるよ</p></aside>`;
}
function showCardDetail(key){
  sTap();
  const [id, kind, stageStr] = key.split(":");
  let inner, clips = [], gap = 70, caption = "";
  if(id === "golden"){
    inner = goldenCardHTML("", "div");
    if(clearedCount() === COUNTRIES.length) clips = ["world-card"];
  } else if(kind === "king"){
    const c = countryById(id);
    inner = kingCardHTML(c, "", "div", {celebrate:true, date:stampDateOf(c)});
    if(hasKingCard(c)){
      const talk = royalCardTalk(c); clips = talk.clips; gap = talk.gap;
      caption = royalCaptionHTML(c);
    } else clips = ["country-"+c.id, "localname-"+c.id];
  } else if(kind === "food"){
    const c = countryById(id), stage = Math.min(STAGES, Math.max(1, +stageStr || 1));
    const got = effectiveProg(c) >= stage;
    inner = stageCardHTML(c, stage, got && hasRareCard(c,stage) ? "rare" : "", "div");
    clips = got ? ["country-"+c.id, "localname-"+c.id, "food-"+c.id+"-"+stage, "fooddesc-"+c.id+"-"+stage]
                : ["country-"+c.id, "localname-"+c.id];
  } else {
    const c = countryById(id);
    inner = cardHTML(c, kind).replace("<button", "<div").replace(/<\/button>$/, "</div>");
    if(cleared[c.id]){
      clips = memorialCardTalk(c).clips;
      caption = memorialCaptionHTML(c);
    } else clips = ["country-"+c.id, "localname-"+c.id];
  }
  $("cardDetail").innerHTML = caption
    ? `<div class="card-detail with-caption" id="cardDetailBox"><div class="detail-layout">${inner}${caption}</div>${pawBackHTML()}</div>`
    : `<div class="card-detail" id="cardDetailBox">${inner}<div class="card-tap-hint zoom-hint">${SPEAKER_SVG}<span>カードを おすと せつめいが きけるよ</span></div>${pawBackHTML()}</div>`;
  /* tapping the card OR its square text frame replays the
     narration (2026-12-31); tapping outside them (or もどる)
     closes the detail */
  $("cardDetailBox").addEventListener("click", e=>{
    if(e.target.closest(".paw-back")){
      stopVoice(); $("cardDetail").innerHTML=""; return;
    }
    if(e.target.closest(".gcard,.detail-caption")){
      if(clips.length) speakClips(clips, gap);
      return;
    }
    stopVoice(); $("cardDetail").innerHTML="";
  });
  if(clips.length){ preloadVoice(clips, true); speakClips(clips, gap); }
}
/* hologram foil follows pointer tilt / light; device tilt on
   phones that report orientation without a permission prompt */
(function bindCardHolo(){
  const setVars = (card, fx, fy)=>{
    card.style.setProperty("--mx", (fx*100).toFixed(1)+"%");
    card.style.setProperty("--my", (fy*100).toFixed(1)+"%");
    card.style.setProperty("--holo-x", (fx*100).toFixed(1)+"%");
    card.style.setProperty("--holo-y", (fy*100).toFixed(1)+"%");
    card.style.setProperty("--trx", ((0.5-fy)*13).toFixed(2)+"deg");
    card.style.setProperty("--try", ((fx-0.5)*15).toFixed(2)+"deg");
    card.style.setProperty("--prism", ((fx*160)+(fy*80)).toFixed(0)+"deg");
  };
  document.addEventListener("pointermove", e=>{
    const card = e.target.closest && e.target.closest(".gcard");
    const zone = !card && e.target.closest && e.target.closest(".clear-card-flip,.suitcase-zone");
    const cards = card ? [card] : zone ? zone.querySelectorAll(".gcard") : null;
    if(!cards || !cards.length) return;
    cards.forEach(el=>{
      const r = el.getBoundingClientRect();
      if(!r.width || !r.height) return;
      setVars(el, Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),
                  Math.min(1,Math.max(0,(e.clientY-r.top)/r.height)));
    });
  }, {passive:true});
  let gyroQueued = false;
  window.addEventListener("deviceorientation", e=>{
    if(e.gamma==null || e.beta==null || gyroQueued) return;
    gyroQueued = true;
    requestAnimationFrame(()=>{
      gyroQueued = false;
      const fx = Math.min(1,Math.max(0,0.5 + e.gamma/55));
      const fy = Math.min(1,Math.max(0,0.5 + (e.beta-45)/55));
      document.querySelectorAll(".card-detail .gcard,.kingcard-big .gcard,.clear-card-flip .gcard")
        .forEach(el=>setVars(el, fx, fy));
    });
  }, {passive:true});
})();

/* ---------- souvenir collection ---------- */
function renderSouvenirs(){
  $("souvCount").textContent = `おみやげ ${souvenirCount()} / ${COUNTRIES.length}`;
  $("souvGrid").innerHTML = COUNTRIES.map(c=>{
    const got = hasSouvenir(c);
    return `<button class="souv-slot ${got ? "" : "locked"}" data-souv="${c.id}"
      aria-label="${c.name}の おみやげ${got ? " " + c.souvenir.name : " まだ ないよ"}">
      <span class="souv-country">${flagSVG(c.id)}<span>${c.name}</span></span>
      <img src="${got ? souvenirImgSrc(c) : "assets/gift-box.webp"}"
        alt="${got ? c.souvenir.name : "まだ あけていない プレゼントボックス"}" draggable="false">
      <b>${got ? c.souvenir.name : "？？？"}</b>
      ${got ? "" : `<small>${c.name}を クリアすると もらえるよ</small>`}
    </button>`;
  }).join("");
  document.querySelectorAll(".souv-slot").forEach(b=>
    b.addEventListener("click", ()=>showSouvenirDetail(b.dataset.souv)));
}
function showSouvenirDetail(id){
  const c = countryById(id);
  if(!c) return;
  sTap();
  if(!hasSouvenir(c)){
    speakClips(["country-"+c.id, "localname-"+c.id]);
    return;
  }
  $("souvenirDetail").innerHTML = `
  <div class="souv-detail" id="souvDetailBox" role="button"
       aria-label="${c.souvenir.name}。文字の枠をタップでもういちどきけるよ">
    <div class="souv-detail-card">
      <img src="${souvenirImgSrc(c)}" alt="${c.name}の おみやげ ${c.souvenir.name}" draggable="false">
      <b>${c.souvenir.name}</b>
    </div>
    <aside class="detail-caption">
      <h3>${c.name}の おみやげ</h3>
      <p class="dc-desc">${c.souvenir.desc}</p>
      <p class="dc-close">タップで もういちど きけるよ</p>
    </aside>
    ${pawBackHTML()}
  </div>`;
  /* tapping the souvenir OR its square text frame replays the
     narration (2026-12-31); tapping outside them (or もどる)
     closes the detail */
  $("souvDetailBox").addEventListener("click", e=>{
    if(e.target.closest(".paw-back")){
      stopVoice(); $("souvenirDetail").innerHTML = ""; return;
    }
    if(e.target.closest(".souv-detail-card,.detail-caption")){
      speakClip("souvenirtalk-"+c.id);
      return;
    }
    stopVoice(); $("souvenirDetail").innerHTML = "";
  });
  preloadVoice(["souvenirtalk-"+c.id], true);
  speakClip("souvenirtalk-"+c.id);
}

/* ---------- せかいのことば (2026-12-31) ----------
   Review screen for the words each country teaches, opened from
   the menu left of おみやげ. For a child who cannot read yet,
   every word keeps the SAME picture icon, colour and place in
   every country (こんにちは is always the orange speech bubbles
   at top-left), the Japanese meaning sits on top and the
   country's word + kana below it. First tap on a card speaks
   the Japanese meaning, then the country's word in the royal's
   recorded voice (the same greet-/thanksword-/congrats-/
   delicious-/full-/bonvoyage- clips as the lessons); tapping
   the same card again speaks only the country's word, as many
   times as the child wants to imitate it. The country rail is
   big flags + names; tapping one speaks the country in
   Japanese, then in its own language. */
const WORD_ICONS = {
  hello:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 10h34a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H22l-10 9v-9H6a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" fill="#fff" transform="translate(4 2)"/><circle cx="18" cy="26" r="3.4" fill="#EE7B21"/><circle cx="29" cy="26" r="3.4" fill="#EE7B21"/><circle cx="40" cy="26" r="3.4" fill="#EE7B21"/><path d="M34 34h20a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5h-3v7l-9-7h-8a5 5 0 0 1-5-5V39a5 5 0 0 1 5-5z" fill="#FFE3AC"/></svg>`,
  thanks:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 56S8 41 8 24.5C8 15 15 9 22.5 9c4.6 0 8 2.4 9.5 5.6C33.5 11.4 36.9 9 41.5 9 49 9 56 15 56 24.5 56 41 32 56 32 56z" fill="#fff"/><path d="M20 20c-2.6 1.6-4 4.4-3.6 7.4" stroke="#E6396B" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
  congrats:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6l6.2 14.6L54 22l-11.8 10.4L45.6 48 32 39.8 18.4 48l3.4-15.6L10 22l15.8-1.4z" fill="#fff"/><circle cx="10" cy="48" r="3.6" fill="#FFD66B"/><circle cx="54" cy="48" r="3.6" fill="#FFD66B"/><circle cx="32" cy="57" r="3.6" fill="#FFD66B"/><path d="M8 34l-3 6M56 34l3 6" stroke="#FFD66B" stroke-width="4" stroke-linecap="round"/></svg>`,
  delicious:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 42a20 15 0 0 1 40 0z" fill="#fff"/><circle cx="32" cy="24" r="4.4" fill="#fff"/><rect x="6" y="44" width="52" height="6" rx="3" fill="#fff"/><path d="M22 16c-2-3 2-4 0-7M34 16c-2-3 2-4 0-7M46 16c-2-3 2-4 0-7" stroke="#CDEEEC" stroke-width="3.6" fill="none" stroke-linecap="round" transform="translate(-2 2)"/></svg>`,
  full:`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="24" fill="#fff"/><path d="M18 30c2.4-3 6.6-3 9 0M37 30c2.4-3 6.6-3 9 0" stroke="#6E1B2E" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M23 41c3 4.4 15 4.4 18 0" stroke="#6E1B2E" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="16" cy="39" r="4" fill="#F2A7BB"/><circle cx="48" cy="39" r="4" fill="#F2A7BB"/><path d="M24 12c2.6-3.4 13.4-3.4 16 0" stroke="#fff" stroke-width="4.4" fill="none" stroke-linecap="round"/></svg>`,
  depart:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M58 8L8 30l18 7 6 18 9-15 17 6z" fill="#fff"/><path d="M26 37L58 8" stroke="#0E7C8C" stroke-width="3.4" stroke-linecap="round"/></svg>`
};
const WORD_DEFS = [
  {key:"hello",     jp:"こんにちは",     jpClip:"word-hello",
   word:c=>c.hello,     clip:c=>"greet-"+c.id},
  {key:"thanks",    jp:"ありがとう",     jpClip:"word-thanks",
   word:c=>c.thanks,    clip:c=>"thanksword-"+c.id},
  {key:"congrats",  jp:"おめでとう",     jpClip:"word-congrats",
   word:c=>c.congrats,  clip:c=>"congrats-"+c.id},
  {key:"delicious", jp:"おいしい",       jpClip:"word-delicious",
   word:c=>c.delicious, clip:c=>c.id==="japan" ? "umai-japan" : "delicious-"+c.id},
  {key:"full",      jp:"おなかいっぱい", jpClip:"word-full",
   word:c=>c.full,      clip:c=>"full-"+c.id},
  {key:"depart",    jp:"いってらっしゃい", jpClip:"word-depart",
   word:c=>c.departure, clip:c=>c.id==="japan" ? "depart-call" : "bonvoyage-"+c.id}
];
let wordsCountryId = null, wordsLastTap = null, wordsGuideDone = false;
function renderWords(id){
  const c = countryById(id) || selected;
  wordsCountryId = c.id; wordsLastTap = null;
  $("wordsCountries").innerHTML = COUNTRIES.map(x=>
    `<button type="button" class="words-country${x.id===c.id ? " on" : ""}"
       data-words-country="${x.id}" aria-label="${x.name}"
       aria-pressed="${x.id===c.id}">${flagSVG(x.id)}<span>${x.name}</span></button>`).join("");
  $("wordsCountryHead").innerHTML =
    `<span class="wch-flag">${flagSVG(c.id)}</span>
     <span class="wch-name"><b>${c.name}</b><small>${c.localName[0]}（${c.localName[1]}）</small></span>
     <img class="wch-cat" src="assets/char-${c.id}.webp" alt="${c.rivalName}" draggable="false">
     <span class="wch-rival">${c.rivalName}</span>`;
  $("wordsGrid").innerHTML = WORD_DEFS.map(d=>{
    const [word, kana] = d.word(c);
    const long = word.length > 14 ? " word-long" : word.length > 9 ? " word-mid" : "";
    return `<button type="button" class="word-card wc-${d.key}" data-word="${d.key}"
      aria-label="${d.jp}、${c.name}では ${word}${kana ? "（"+kana+"）" : ""}">
      <span class="word-top"><span class="word-icon">${WORD_ICONS[d.key]}</span>
        <span class="word-jp">${d.jp}</span>
        <span class="word-speaker">${SPEAKER_SVG}</span></span>
      <span class="word-local${long}">${word}</span>
      ${kana && kana !== word ? `<span class="word-kana">${kana}</span>` : `<span class="word-kana word-kana-empty"></span>`}
    </button>`;
  }).join("");
  document.querySelectorAll("[data-words-country]").forEach(b=>
    b.addEventListener("click", ()=>{
      const x = countryById(b.dataset.wordsCountry);
      if(!x) return;
      sTap(); renderWords(x.id);
      preloadVoice(WORD_DEFS.map(d=>d.clip(x)), true);
      speakClips(["country-"+x.id, "localname-"+x.id], 60, null, {repeat:false});
    }));
  document.querySelectorAll(".word-card").forEach(b=>
    b.addEventListener("click", ()=>{
      const d = WORD_DEFS.find(w=>w.key===b.dataset.word);
      if(!d) return;
      const tapKey = c.id + ":" + d.key;
      const again = wordsLastTap === tapKey;
      wordsLastTap = tapKey;
      document.querySelectorAll(".word-card.playing")
        .forEach(x=>x.classList.remove("playing"));
      b.classList.add("playing");
      const done = ()=>b.classList.remove("playing");
      if(again) speakClips([d.clip(c)], null, done, {repeat:false});
      else speakClips([d.jpClip, d.clip(c)], 220, done, {repeat:false});
      if(!soundOn) setTimeout(done, 600);
    }));
  preloadVoice(WORD_DEFS.map(d=>d.jpClip)
    .concat(WORD_DEFS.map(d=>d.clip(c))), true);
}
function openWords(){
  sTap();
  renderWords(selected.id);
  showScreen("wordsScreen");
  if(!wordsGuideDone){
    wordsGuideDone = true;
    speakClips(["words-guide"], null, null, {repeat:false});
  } else {
    speakClips(["country-"+selected.id, "localname-"+selected.id],
               60, null, {repeat:false});
  }
}

/* ---------- travel ---------- */

/* leaving the map for country c: a half-finished stage there
   resumes exactly where it stopped; otherwise the next
   uncleared stage (or stage 1 again once the country is done) */
function departStage(c){
  const res = resumeOf(c);
  if(res){ startStage(c, res.stage, res); return; }
  const prog = progressOf(c);
  startStage(c, prog>=STAGES ? 1 : nextStageOf(c));
}
function travelTo(c){
  /* one departure at a time: extra taps (button spam, double-tap
     on a country) must not restart the flight or the departure
     lines -- the first tap already set everything going */
  if(departureInProgress) return;
  departureInProgress = true;
  sTap(); selected = c;
  const prompt = document.querySelector(".next-country-banner");
  if(prompt) prompt.remove();
  /* destination decided: the plane beside しゅっぱつ！ takes off
     from the button, flies to that country's place on this map
     and parks there; the game starts when it lands. Coming back
     to the map menu (renderHome) returns it beside the button.
     The old full-screen travel map below stays only as a fallback. */
  document.querySelectorAll(".pin").forEach(p=>p.classList.toggle("sel", p.dataset.id===c.id));
  renderChip();
  const voiceMs0 = soundOn ? (c.id==="japan" ? 2850 : 5200) : 1700;
  /* the game starts only when the plane has landed AND both
     departure lines have finished speaking (2026-12-31: a fixed
     timer, a tap on the flight layer, or slow clip loading could
     cut the Japanese / local-language line off entirely) */
  let flightDone = false, voiceDone = !soundOn, departStarted = false;
  const maybeStartDepart = ()=>{
    if(departStarted || !flightDone || !voiceDone) return;
    departStarted = true;
    departureInProgress = false;
    departStage(c);
  };
  const flew = flyPlaneTo(c, {
    departing:true, duration:voiceMs0,
    bubble:'<div class="depart-bubble"><span class="db-flag">'+flagSVG(c.id)+"</span>"+
      "<b>"+c.name+"へ しゅっぱつ！</b>"+
      '<span class="db-ja">さあ、出発！よい旅を！</span>'+
      (c.id==="japan" ? "" : "<span>"+c.departure[0]+"（"+c.departure[1]+"）</span>")+
      "</div>",
    onDone:()=>{ flightDone = true; maybeStartDepart(); }});
  if(flew){
    travelFrom = c; planeCountry = c;
    planeAt = {x:c.x, y:c.y};
    /* 「さあ、出発！よい旅を！」 in Japanese, then the same line in
       the destination's own language (Japan: Japanese only, once).
       Speak BEFORE queueing the country's ~70 preload clips, so the
       departure lines are not stuck behind them on the network. */
    const departClips = c.id==="japan" ? ["depart-call"]
                                       : ["depart-call", "bonvoyage-"+c.id];
    preloadVoice(departClips, true);
    speakClips(departClips, 120, ()=>{ voiceDone = true; maybeStartDepart(); });
    preloadCountryVoice(c);
    [523,784,1047].forEach((f,i)=>tone(f,i*0.1,0.26,"triangle",0.14));
    /* safety cap: never leave the child waiting on a hung clip */
    setTimeout(()=>{ voiceDone = true; maybeStartDepart(); },
               soundOn ? 9500 : 2500);
    return;
  }
  const from = travelFrom || COUNTRIES[0];
  travelFrom = c; planeCountry = c;
  planeAt = {x:c.x, y:c.y};
  const same = from.id === c.id;
  const route = same
    ? {d:`M${c.x*10} ${c.y*8.21} Q${c.x*10-150} ${Math.max(70,c.y*8.21-190)} ${c.x*10} ${c.y*8.21}`,
       p0:[c.x*10,c.y*8.21], p1:[c.x*10-150,Math.max(70,c.y*8.21-190)], p2:[c.x*10,c.y*8.21]}
    : mapRouteD(from,c);
  const endMark = (cc)=>`
    <div class="travel-end" style="left:${cc.x}%;top:${cc.y}%">
      <span class="te-flag">${flagSVG(cc.id)}</span><span class="te-dot"></span>
    </div>`;
  $("overlayRoot").innerHTML = `
    <div class="travel" id="travelBox"><div class="nordic-band">${nordicBandHTML()}</div>
      <span class="country-badge corner-badge">${flagSVG(c.id)}<span>${c.name}</span></span>
      <div class="travel-map"><div class="travel-map-inner" id="travelMapInner">
        ${worldMapSVG().replace("<svg",'<svg class="world"')}
        <svg class="travel-route" viewBox="0 0 1000 821" preserveAspectRatio="none" aria-hidden="true">
          <path d="${route.d}" fill="none" stroke="#0F3D4D" stroke-width="6" stroke-dasharray="0.1 17" stroke-linecap="round" opacity=".35"/>
          <path d="${route.d}" fill="none" stroke="#FFF9EE" stroke-width="5.2" stroke-dasharray="0.1 17" stroke-linecap="round"/>
        </svg>
        ${same ? endMark(c) : endMark(from)+endMark(c)}
        <div class="travel-plane" id="travelPlane">${catPlaneHTML()}</div>
      </div></div>
      <h2>${same ? c.name+"の そらを ひとまわり！" : from.name+"から "+c.name+"へ しゅっぱつ！"}</h2>
      <p><b>${c.departure[0]}</b>${c.id==="japan" ? "" : "（"+c.departure[1]+"）"}</p>
    </div>`;
  /* 「さあ、出発！よい旅を！」 in Japanese, then the same line in
     the destination's own language (Japan: Japanese only, once);
     the game waits for both lines, as on the map flight above */
  let fbVoiceDone = !soundOn, fbTimeDone = false, fbStarted = false;
  const fbGo = ()=>{ if(fbStarted || !fbVoiceDone || !fbTimeDone) return;
    fbStarted = true;
    departureInProgress = false;
    $("overlayRoot").innerHTML="";
    departStage(c); };
  const fbClips = c.id==="japan" ? ["depart-call"]
                                 : ["depart-call", "bonvoyage-"+c.id];
  preloadVoice(fbClips, true);
  speakClips(fbClips, 120, ()=>{ fbVoiceDone = true; fbGo(); });
  preloadCountryVoice(c);
  [523,784,1047].forEach((f,i)=>tone(f,i*0.1,0.26,"triangle",0.14));
  const plane = $("travelPlane");
  const [p0,p1,p2] = [route.p0,route.p1,route.p2];
  /* stay long enough to hear both departure lines; quicker muted */
  const voiceMs = soundOn ? (c.id==="japan" ? 2850 : 5200) : 1250;
  const t0 = performance.now(), DUR = voiceMs - 450;
  let raf = 0, done = false;
  const frame = now=>{
    if(done) return;
    const t = Math.min(1,(now-t0)/DUR), e = t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
    const x = (1-e)*(1-e)*p0[0]+2*(1-e)*e*p1[0]+e*e*p2[0];
    const y = (1-e)*(1-e)*p0[1]+2*(1-e)*e*p1[1]+e*e*p2[1];
    const dx = 2*(1-e)*(p1[0]-p0[0])+2*e*(p2[0]-p1[0]);
    const dy = (2*(1-e)*(p1[1]-p0[1])+2*e*(p2[1]-p1[1]))*1.218;
    const ang = Math.atan2(dy,dx)*180/Math.PI;
    plane.style.left = (x/10)+"%";
    plane.style.top = (y/8.21)+"%";
    plane.style.transform = "translate(-50%,-50%) rotate("+(dx<0?ang-180:ang).toFixed(1)+"deg)"+(dx<0?" scaleX(-1)":"");
    if(t<1) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  const go = ()=>{ if(done) return; done = true; cancelAnimationFrame(raf);
    fbTimeDone = true; fbGo(); };
  $("travelBox").addEventListener("click", go);
  setTimeout(go, voiceMs);
  setTimeout(()=>{ fbVoiceDone = true; go(); }, soundOn ? 9500 : 2500);
}
/* A案 route-map scenery: snow-capped mountains, pine trees and
   grassland behind the dotted path, drawn in the same 0-100
   coordinate space as the node positions so they always line up */
function routeSceneSVG(){
  const pine = (x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-.55" y="3.6" width="1.1" height="2.6" fill="#7A4A21"/>
    <path d="M0,-16 L2.7,-8.4 L1.4,-8.4 L3.5,-2.4 L1.7,-2.4 L3.9,4 L-3.9,4 L-1.7,-2.4 L-3.5,-2.4 L-1.4,-8.4 L-2.7,-8.4 Z" fill="#0B6E5D"/></g>`;
  const cloud = (x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".92">
    <ellipse cx="0" cy="0" rx="6.4" ry="2.5"/><ellipse cx="-3.6" cy=".9" rx="4.2" ry="1.9"/>
    <ellipse cx="3.8" cy=".9" rx="4.6" ry="2"/></g>`;
  const cap = (x,y,s)=>`<path d="M${x-3.6*s},${y+7*s} L${x},${y} L${x+3.6*s},${y+7*s} L${x+1.7*s},${y+5.2*s} L${x},${y+7.2*s} L${x-1.7*s},${y+5.2*s} Z" fill="#fff" opacity=".95"/>`;
  const flower = (x,y,col)=>`<circle cx="${x}" cy="${y}" r=".62" fill="${col}"/>`;
  const routePath = "M8,78 Q14,60 21,54 Q27,60 34,76 Q40,58 47,52 Q53,58 60,74 Q66,56 72,50 Q79,52 85,62";
  return `<svg class="cm-scene" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    ${cloud(17,13,1)}${cloud(45,8,.8)}${cloud(68,15,.9)}
    <path d="M0,60 L14,26 L24,45 L33,30 L44,48 L52,38 L63,50 L72,42 L82,52 L100,47 L100,100 L0,100 Z" fill="#5FB8BC" opacity=".7"/>
    ${cap(14,26,1)}${cap(33,30,.85)}${cap(52,38,.7)}${cap(72,42,.6)}
    <path d="M0,68 Q18,52 36,63 Q54,74 72,61 Q88,51 100,61 L100,100 L0,100 Z" fill="#57B87A" opacity=".75"/>
    ${pine(30,59,.5)}${pine(58,51,.45)}${pine(3.4,67,.85)}${pine(6.8,71,.6)}${pine(97,73,.8)}
    <path d="M0,80 Q25,67 50,77 Q75,87 100,75 L100,100 L0,100 Z" fill="#35A65F"/>
    <ellipse cx="92" cy="93" rx="9.5" ry="5.2" fill="#35B5C0"/>
    <ellipse cx="92" cy="93" rx="9.5" ry="5.2" fill="none" stroke="#fff" stroke-width=".7" stroke-dasharray="1.6 1.6" opacity=".8"/>
    ${pine(13,90,.95)}${pine(45,93,.65)}
    ${flower(18,84,"#fff")}${flower(28,90,"#F6C445")}${flower(41,84,"#FFB7C5")}${flower(56,90,"#fff")}
    ${flower(70,82,"#F6C445")}${flower(80,88,"#fff")}${flower(6,94,"#FFB7C5")}${flower(62,95,"#FFB7C5")}
    <path d="${routePath}" fill="none" stroke="#0B6E5D" stroke-width="3.1" stroke-dasharray="0.1 3.6" stroke-linecap="round" opacity=".45"/>
    <path d="${routePath}" fill="none" stroke="#FFF9EE" stroke-width="2.2" stroke-dasharray="0.1 3.6" stroke-linecap="round"/>
  </svg>`;
}
/* the castle at the end of the path, white walls and turquoise
   roofs like the A案 picture, in the game's ink-outline style */
function castleSVG(){
  const ink = `stroke="#0F3D4D" stroke-width="5" stroke-linejoin="round"`;
  const tower = x=>`<rect x="${x}" y="94" width="44" height="94" rx="9" fill="#FFF9EE" ${ink}/>
    <polygon points="${x-8},98 ${x+22},52 ${x+52},98" fill="#0E93A3" ${ink}/>
    <line x1="${x+22}" y1="52" x2="${x+22}" y2="34" stroke="#0F3D4D" stroke-width="4" stroke-linecap="round"/>
    <polygon points="${x+22},34 ${x+46},40 ${x+22},47" fill="#D93A2B" ${ink}/>
    <path d="M${x+14},134 v-12 a8,8 0 0 1 16,0 v12 Z" fill="#274B57"/>`;
  return `<svg class="castle-art" viewBox="0 0 240 215" aria-hidden="true">
    <ellipse cx="120" cy="199" rx="106" ry="14" fill="#E8F3EE" ${ink}/>
    ${tower(26)}${tower(170)}
    <rect x="78" y="72" width="84" height="118" rx="10" fill="#FFF9EE" ${ink}/>
    <polygon points="66,76 120,24 174,76" fill="#0E93A3" ${ink}/>
    <line x1="120" y1="24" x2="120" y2="6" stroke="#0F3D4D" stroke-width="4" stroke-linecap="round"/>
    <polygon points="120,6 148,13 120,21" fill="#D93A2B" ${ink}/>
    <path d="M94,112 v-13 a8,8 0 0 1 16,0 v13 Z" fill="#274B57"/>
    <path d="M130,112 v-13 a8,8 0 0 1 16,0 v13 Z" fill="#274B57"/>
    <path d="M103,190 v-36 a17,17 0 0 1 34,0 v36 Z" fill="#274B57" ${ink}/>
  </svg>`;
}
/* the king waiting at the castle: a black silhouette with crown
   and sceptre, like the A案 picture, until the country is cleared */
function kingSilhouetteSVG(){
  return `<svg viewBox="0 0 100 120" aria-hidden="true" fill="#14232B">
    <path d="M34,26 L30,8 L42,19 L50,5 L58,19 L70,8 L66,26 Q50,31 34,26 Z"/>
    <circle cx="50" cy="38" r="12"/>
    <path d="M38,50 Q50,44 62,50 L76,112 Q50,119 24,112 Z"/>
    <path d="M40,56 L22,82 L30,87 L44,66 Z"/>
    <path d="M60,56 L78,80 L70,86 L56,66 Z"/>
    <rect x="76" y="34" width="4.4" height="52" rx="2.2"/>
    <circle cx="78.2" cy="29" r="7"/>
    <rect x="17.8" y="42" width="4.4" height="46" rx="2.2"/>
    <circle cx="20" cy="37" r="6.4"/>
  </svg>`;
}

/* ---- もどる🐾 + next double-tap guard (2026-12-31) ----
   Rapid つぎへ taps used to skip whole screens before the child
   saw or heard them. Every ceremony screen now carries a
   bottom-left もどる🐾 button: it re-renders the previous screen,
   whose narration speaks again from the start. A next button
   also ignores taps for 600ms after one lands, so the second
   half of a double-tap cannot skip the screen that just opened. */
function pawBackHTML(){
  return `<button type="button" class="paw-back" id="pawBack"
    aria-label="もどる。まえの がめんに もどって、こえを もういちど きく"><span class="btn-paw" aria-hidden="true">${pawSVG("#0E7C8C")}</span><span>もどる</span></button>`;
}
function bindPawBack(fn){
  /* settings can open over a ceremony overlay, leaving two #pawBack
     in the DOM; bind the most recently rendered one (last), not the
     covered overlay button underneath */
  const all = document.querySelectorAll("#pawBack");
  const b = all[all.length-1];
  if(b) b.addEventListener("click", ()=>{ sTap(); stopVoice(); fn(); });
}
let navLocked = false;
document.addEventListener("click", e=>{
  if(!e.target.closest) return;
  const next = e.target.closest(".king-next,.tour-next,.intro-next," +
    ".btn-next-stage,#mapBtn");
  if(!next) return;
  if(navLocked){
    e.preventDefault(); e.stopPropagation(); return;
  }
  navLocked = true;
  setTimeout(()=>{ navLocked = false; }, 600);
}, true);
/* route screen: flag header, the two cats VS with one line,
   then the A案 map panel full width (no right-hand menu).
   Reached automatically after the food card; the big red
   paw つぎへ！ button starts the next stage. */
function countryIntro(c, fromCard){
  selected = c; preloadFoods(c);
  const prog = progressOf(c), ns = nextStageOf(c);
  const res = resumeOf(c);
  const pos = [[8,78],[21,54],[34,76],[47,52],[60,74],[72,50]];
  const nodes = c.foods.map((f,i)=>{
    const stage=i+1, doneStage=prog>=stage,
      now=stage===(res?res.stage:ns)&&(prog<STAGES||!!res);
    const unlocked = stage<=prog+1 || prog>=STAGES || (res&&stage===res.stage);
    const goal = stage===STAGES;
    return `<button class="cm-node ${doneStage?"done":""} ${now?"now":""} ${unlocked?"":"locked"}"
        data-stage="${stage}" ${unlocked?"":"disabled"} style="left:${pos[i][0]}%;top:${pos[i][1]}%"
        aria-label="ステージ${stage} ${f.name} ${questionsForStage(stage)}もん${doneStage?" クリアずみ":""}">
        <span class="rn-wrap"><span class="rn-circle">${doneStage ? foodSVG(f) : `<span class="rn-big">${stage}</span>`}</span>
        ${doneStage?`<span class="rn-badge">${stage}</span>`:""}</span>
        <span class="rn-name ${(goal?kingName(c):f.name).length>=7?"long":""}">${goal?kingName(c):f.name}</span>
      </button>`;
  }).join("");
  const heroPos = res ? pos[res.stage-1]
    : prog>=STAGES ? [85,62] : pos[Math.min(ns,STAGES)-1];
  $("overlayRoot").innerHTML = `
  <div class="intro-screen has-paw-back"><div class="nordic-band">${nordicBandHTML()}</div>
    <div class="intro-left">
      <div class="intro-head">
        <button class="back-btn" id="introBack">‹ マップへ</button>
        ${flagSVG(c.id)}
        <div><h2>${c.name}</h2>
        <p><b>${c.localName[0]}（${c.localName[1]}）</b></p></div>
      </div>
      <div class="intro-vsbar">
        <div class="intro-vs">
          <div class="cat run">${HERO_RUN()}</div><span class="vs">VS</span>
          <div class="cat run">${catSVG(c.rivalBody,c.rivalStripe,c.rivalAcc,Object.assign({},c.rivalOpts,{run:true}))}</div>
        </div>
        <p class="vs-text"><b>${c.rivalName}</b>と しょうぶ！<br>ステージ6は <b>${kingName(c)}</b>が まってるよ。<br>クリアすると ロイヤルカードと おみやげが もらえるよ。</p>
      </div>
      <div class="country-map">
        ${routeSceneSVG()}
        <div class="cm-castle">${castleSVG()}
          <div class="cm-king" aria-hidden="true">${prog>=STAGES
            ? `<span class="cat" style="display:block;width:100%;height:100%">${catSVG(c.bossBody,c.bossStripe,c.acc,c.bossOpts)}</span>`
            : kingSilhouetteSVG()}</div>
        </div>
        ${nodes}
        <div class="cm-hero cat" style="left:${heroPos[0]}%;top:${heroPos[1]}%">${HERO()}${(prog<STAGES||res)?`<span class="cm-play" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M32 22 L78 50 L32 78 Z" fill="#fff"/></svg></span>`:""}</div>
      </div>
    </div>
    ${pawBackHTML()}
    <button class="big-btn intro-next" id="introStart" aria-label="${res&&res.qIndex>0?"つづきから":"つぎへ"}">${res&&res.qIndex>0
      ? `<span class="intro-next-main"><span class="btn-paw">${pawSVG("#FFF9EE")}</span><span>つづきから！</span></span><small>ステージ${res.stage}・のこり${questionsForStage(res.stage)-res.qIndex}もん</small>`
      : prog>=STAGES&&!res
      ? `<span class="intro-next-main"><span class="btn-paw">${pawSVG("#FFF9EE")}</span><span>もういちど！</span></span><small>ステージ1・たしざん</small>`
      : `<span class="intro-next-main"><span class="btn-paw">${pawSVG("#FFF9EE")}</span><span>つぎへ！</span></span><small>ステージ${res?res.stage:ns}・${stageOpLabel(res?res.stage:ns)}</small>`}</button>
  </div>`;
  /* route explanation, every time this screen opens -- including
     right after the food card (つぎへ tap). Skipping it when
     coming from the card left the route menu silent, since that
     is now the only way in (2026-12-30). */
  preloadCountryVoice(c);
  preloadVoice(["intro-"+c.id], true);
  /* intro-<id>: re-recorded 2026-12-31 at the narrator's normal
     speed (the first takes ran about twice as fast as every
     other narration) */
  speakClip("intro-"+c.id);
  $("introBack").addEventListener("click", ()=>{ sTap(); $("overlayRoot").innerHTML=""; renderHome(); showScreen("home"); });
  bindPawBack(()=>{
    if(fromCard && fromCard.stage)
      showStageClear(c, fromCard.stage, fromCard.perfect);
    else { $("overlayRoot").innerHTML=""; renderHome();
      showScreen("home"); speakClip("map-guide"); }
  });
  $("introStart").addEventListener("click", ()=>
    res ? startStage(c, res.stage, res)
        : startStage(c, prog>=STAGES?1:ns));
  document.querySelectorAll(".cm-node").forEach(b=>
    b.addEventListener("click", ()=>startStage(c, Number(b.dataset.stage))));
}
function startStage(c, stage, res){
  sTap();
  /* resuming a half-finished stage restores questions done,
     plates and hearts; a fresh start bookmarks this stage at
     question 1, so even an instant accidental ‹マップ tap can
     come straight back here */
  const r = (res && res.country===c.id && res.stage===stage)
    ? cleanResume(res) : null;
  if(level==="lv100"){
    const ids = [];
    for(let n=26;n<=100;n++) ids.push("num-"+n);
    preloadVoice(ids);
  } preloadFoods(c); preloadRun(curHeroId()); preloadRun(c.id);
  if(stage===1 && !(r && r.qIndex>0)){ attemptFlaws[c.id] = 0; saveState(); }
  preloadVoice(["foodget-"+c.id+"-"+stage, "rare-get"], true);
  game = {country:c, stage:stage,
          qIndex:r?r.qIndex:0, plates:r?r.plates:0,
          rivalPlates:r?r.rivalPlates:0, mistakes:r?r.mistakes:0,
          timeouts:r?r.timeouts:0,
          locked:false, paused:false, q:null, remaining:0, limit:0, hintShown:false, lastTick:0,
          wrongSet:new Set(), countOpen:false, hintPaused:false,
          combo:r?r.combo:0, bestCombo:r?r.bestCombo:0, lastQKey:null};
  saveResume();
  showScreen("game");
  $("overlayRoot").innerHTML = "";
  $("game").innerHTML = "";
  $("game").classList.remove("fever","race-paused","shake-screen","dash");
  nextQuestion("stage-"+stage); /* problem is on screen right away; no explanation tap */
  startBGM();
  const f = stageFood(c,stage);
  if(r && r.qIndex>0)
    showStageFlash(`ステージ${stage} <span class="flash-op">つづきから！</span>`,
      `${f.name}を たべよう・のこり${questionsForStage(stage)-game.qIndex}もん`);
  else
    showStageFlash(`ステージ${stage} <span class="flash-op">${stageOpLabel(stage)}</span>`,
      `${stage===STAGES ? kingName(c)+"と しょうぶ！" : c.rivalName+"より さきに"} ${f.name}を たべよう・ぜんぶで${questionsForStage(stage)}もん`);
}
/* brief, non-blocking flash: the formula and answers stay visible/tappable */
function showStageFlash(main, sub, isLast){
  const el = $("stageFlash");
  if(!el) return;
  el.innerHTML = `<b>${main}</b>${sub?`<span>${sub}</span>`:""}`;
  el.classList.toggle("last", !!isLast);
  el.classList.remove("show"); void el.offsetWidth;
  el.classList.add("show");
}
function rivalSVG(surprised){
  const c = game.country, boss = isBossStage();
  /* stage 6 rival wears NO crown (user, 2026-12-31, all 9
     countries): boss:false overrides bossOpts.boss, which is
     what seated the gold crown on the racing/waa cat. The king
     at the castle on the route screen keeps his crown. */
  const opts = Object.assign({}, boss ? c.bossOpts : c.rivalOpts,
    {boss:false}, surprised ? {run:true, waa:true} : {run:true});
  return boss ? catSVG(c.bossBody,c.bossStripe,c.acc,opts)
              : catSVG(c.rivalBody,c.rivalStripe,c.rivalAcc,opts);
}
function setRaceSpeed(combo){
  const mult = combo>=3 ? 1.65 : combo===2 ? 1.38 : combo===1 ? 1.18 : 1;
  const g = $("game"); if(!g) return;
  g.dataset.combo = combo;
  g.querySelectorAll(".bg-track,.fg-near,.ground,.wind-lines,.petal,.cloud,.snowflake,.actor .speed-lines i,.actor .dust i,.actor .run-stars svg,.actor .shadow,.cat.run,.cat.run .run-frame")
    .forEach(el=>{
      el.getAnimations().forEach(a=>{ a.playbackRate = mult; });
      /* ground / foreground scroll on ::before transform layers */
      try{ el.getAnimations({pseudoElement:"::before"})
        .forEach(a=>{ a.playbackRate = mult; }); }catch(e){}
    });
}
function updateComboBadge(){
  const badge = $("comboBadge");
  const combo = game ? game.combo : 0;
  if(badge){
    badge.textContent = combo>=3 ? `フィーバー！ ${combo}れんぞく` : `${combo}れんぞく！`;
    badge.classList.toggle("show", combo>=2);
    badge.classList.toggle("fever", combo>=3);
  }
  $("game").classList.toggle("fever", combo>=3 && !!game);
  setRaceSpeed(game ? combo : 0);
}
function updateProgressHUD(){
  if(!game) return;
  const nokori = $("nokoriNum");
  if(nokori) nokori.textContent = totalQ()-game.qIndex;
  const paws = $("paws"); if(paws) paws.innerHTML = pawsHTML();
  const steps = $("raceSteps"); if(steps) steps.innerHTML = raceStepsHTML();
  const hp = $("bossHp"); if(hp) hp.innerHTML = heartsHTML();
  updateComboBadge();
}
function spawnBurst(el, combo){
  if(!el) return;
  const burst = document.createElement("span");
  burst.className = "burst";
  const n = combo>=3 ? 10 : 7;
  for(let i=0;i<n;i++){
    const ang = (Math.PI*2*i)/n + Math.random()*0.35;
    const dist = 13 + Math.random()*7;
    const item = document.createElement("i");
    item.innerHTML = i%3===0 ? pawSVG("#D93A2B") : starSVG(i%2 ? "#F2B705" : "#FFF3D6");
    item.style.setProperty("--bx", (Math.cos(ang)*dist).toFixed(1)+"cqh");
    item.style.setProperty("--by", (Math.sin(ang)*dist).toFixed(1)+"cqh");
    burst.appendChild(item);
  }
  el.appendChild(burst);
  setTimeout(()=>burst.remove(), 760);
}
function shakeScreen(){
  const g = $("game");
  g.classList.remove("shake-screen"); void g.offsetWidth;
  g.classList.add("shake-screen");
  setTimeout(()=>g.classList.remove("shake-screen"), 340);
}
/* ---------- questions ---------- */
/* Difficulty comes from the current user's setting. Every question is
   addition or subtraction (series 1); no multiplication/division. */
/* stage operation split, all countries: 1-2 addition only,
   3-4 subtraction only, 5-6 (incl. boss) mixed */
const stageOpMode = stage => stage<=2 ? "add" : stage<=4 ? "sub" : "mix";
const stageOpLabel = stage => stage<=2 ? "たしざん" : stage<=4 ? "ひきざん" : "ミックス";
function makeQuestion(boss){
  const opMode = stageOpMode(game ? game.stage : 1);
  const wantAdd = prob => opMode==="add" ? true : opMode==="sub" ? false : Math.random()<prob;
  const qi = game ? game.qIndex : 0;
  let a, b, op, ans, key = "";
  const addPlain = (max,min) => { const sum = rand(Math.min(min||2,max),Math.max(2,max)); a = rand(1,sum-1); b = sum-a; op = "+"; ans = sum; };
  const subPlain = (max,min) => { a = rand(Math.min(min||2,max),Math.max(2,max)); b = rand(1,a-1); op = "−"; ans = a-b; };
  const addCarry = max => {
    a = [6,7,8,9,11,12,13,14,15].filter(v=>v<max)[rand(0,[6,7,8,9,11,12,13,14,15].filter(v=>v<max).length-1)] || 8;
    b = rand(Math.max(2,10-(a%10)), Math.min(9,max-a));
    op = "+"; ans = a+b;
  };
  const subBorrow = () => { a = rand(11,17); b = rand((a%10)+1,9); op = "−"; ans = a-b; };
  /* zero shows up now and then (about 1 in 6; rarer on lv100):
     1+0=1, 0+3=3, 4-0=4, 4-4=0 — the stage's op mode still
     rules (add stages never subtract), n stays inside the
     level's range, and the num-0 voice clip already exists */
  const zeroQ = () => {
    const cap = level==="lv5" ? [3,4,5,5,5,5][Math.min(qi,5)]
      : level==="lv10" ? [5,7,8,9,10,10][Math.min(qi,5)]
      : level==="lv20" ? [10,12,15,18,20,20][Math.min(qi,5)] : 98;
    const n = level==="lv100" ? rand(12,98) : rand(1,cap);
    if(wantAdd(0.5)){
      op = "+"; ans = n;
      if(Math.random() < 0.5){ a = n; b = 0; } else { a = 0; b = n; }
    } else {
      op = "−";
      if(Math.random() < 0.5){ a = n; b = 0; ans = n; }
      else { a = n; b = n; ans = 0; }
    }
  };
  for(let attempt=0; attempt<24; attempt++){
    if(Math.random() < (level==="lv100" ? 0.08 : 0.16)){
      zeroQ();
    } else if(level === "lv5"){
      const max = [3,4,5,5,5,5][Math.min(qi,5)];
      const min = [2,2,3,3,4,4][Math.min(qi,5)];
      if(wantAdd(0.5)) addPlain(max,min); else subPlain(max,min);
    } else if(level === "lv10"){
      const max = [5,7,8,9,10,10][Math.min(qi,5)];
      const min = [2,4,5,6,7,8][Math.min(qi,5)];
      if(wantAdd(0.55)) addPlain(max,min); else subPlain(max,min);
    } else if(level === "lv100"){
      /* 超むずかしい: two-digit addition/subtraction only, carry/borrow,
         answer up to 100 (47+8, 63-9, 38+25 ...). No × or ÷ ever. */
      const twoDigitP = [0.25,0.35,0.45,0.55,0.6,0.6][Math.min(qi,5)];
      if(wantAdd(0.55)){
        op = "+";
        if(Math.random() < twoDigitP){
          for(let t=0;t<40;t++){
            a = rand(18,78); b = rand(12, Math.min(58,100-a));
            if((a%10)+(b%10) >= 10 && a+b<=100) break;
          }
          if(a+b>100) b = 100-a;
        } else {
          a = rand(qi<2?14:24, 89);
          const need = (10-(a%10))%10;
          b = need ? rand(Math.max(3,need),9) : rand(3,9);
          if(a+b>100) a = 100-b;
        }
        ans = a+b;
      } else {
        op = "−";
        if(Math.random() < twoDigitP){
          for(let t=0;t<40;t++){
            a = rand(35,98); b = rand(12, a-8);
            if((b%10) > (a%10) && a-b>=6) break;
          }
          if(a-b<6) b = a-11;
        } else {
          for(let t=0;t<40;t++){ a = rand(24,95); if(a%10>=1 && a%10<=6) break; }
          b = rand((a%10)+1, 9);
        }
        ans = a-b;
      }
    } else { /* lv20: confidence first, carry/borrow grows toward the end */
      const max = [10,12,15,18,20,20][Math.min(qi,5)];
      const min = [3,6,8,10,12,14][Math.min(qi,5)];
      const hardP = [0,0.15,0.35,0.5,0.65,0.65][Math.min(qi,5)];
      if(wantAdd(0.55)){
        if(Math.random() < hardP) addCarry(max); else addPlain(max,min);
      } else {
        if(qi>=2 && Math.random() < hardP) subBorrow(); else subPlain(max,min);
      }
    }
    key = `${a}${op}${b}`;
    if(!game || key !== game.lastQKey) break;
  }
  if(game) game.lastQKey = key;
  const opts = new Set([ans]);
  const maxOpt = level==="lv5" ? 7 : level==="lv10" ? 12 : level==="lv100" ? 100 : 25;
  const spread = level==="lv5" ? [-1,1,2] : level==="lv100" ? [-10,-2,-1,1,2,10] : [-2,-1,1,2,3];
  let guard = 0;
  while(opts.size < 3 && guard++ < 60){
    const d = ans + spread[rand(0,spread.length-1)];
    if(d >= 0 && d <= maxOpt) opts.add(d);
  }
  while(opts.size < 3) opts.add(rand(0,maxOpt));
  return {a,b,op,ans,options:shuffle([...opts])};
}
/* food-picture counting groups; mode "strip" (small) or "board" (big overlay) */
function isBigQuestion(q){ return level==="lv100" || q.a>25 || q.b>25; }
function hintSteps(q){
  const bt = Math.floor(q.b/10)*10, bo = q.b%10;
  if(q.op==="+"){
    if(q.b>=10) return [`${q.a}＋${bt}＝${q.a+bt}`, `${q.a+bt}＋${bo}＝？`];
    const need = (10-(q.a%10))%10;
    if(need && q.b>=need) return [`${q.a}＋${need}＝${q.a+need}`, `${q.a+need}＋${q.b-need}＝？`];
    return [`${q.a}＋${q.b}＝？`];
  }
  if(q.b>=10) return [`${q.a}−${bt}＝${q.a-bt}`, `${q.a-bt}−${bo}＝？`];
  const first = q.a%10;
  if(first && q.b>first) return [`${q.a}−${first}＝${q.a-first}`, `${q.a-first}−${q.b-first}＝？`];
  return [`${q.a}−${q.b}＝？`];
}
function countGroupsHTML(q, c, mode){
  if(isBigQuestion(q)){
    const steps = hintSteps(q);
    return mode==="board"
      ? `<span class="count-steps">${steps.map(x=>`<span>${x}</span>`).join('<span class="cs-arrow">→</span>')}</span>`
      : `<span class="hint-steps">${steps.join("→")}</span>`;
  }
  /* counting is one piece at a time: Japan always counts single
     painted maguro nigiri; every other dish uses its luxury cutout */
  const f = stageFood(c,game?game.stage:1);
  const icon = c.id==="japan"
    ? `<img class="food-img" src="assets/count-maguro.webp" alt="まぐろの にぎり" draggable="false">`
    : foodSVG(f);
  const maguro = c.id==="japan" ? " maguro" : "";
  const item = (cross,i) => mode==="board"
    ? `<span class="cf${maguro} ${cross?"cross":""}" style="animation-delay:${i*0.07}s">${icon}</span>`
    : `<span class="hf${maguro} ${cross?"cross":""}">${icon}</span>`;
  /* foods go under the number in rows of five; the strip shrinks
     its cells as the total count grows so it never overflows */
  const totalItems = q.a+q.b;
  const hcell = totalItems<=8 ? 5.6 : totalItems<=14 ? 4.8
    : totalItems<=22 ? 4.0 : totalItems<=32 ? 3.4 : 3.0;
  const group = (n, crossFrom) => {
    const items = Array.from({length:n},(_,i)=>item(crossFrom!==undefined && i>=crossFrom, i)).join("");
    const cols = Math.max(1, Math.min(5, n));
    return mode==="board"
      ? `<span class="count-group"><span class="num">${n}</span><span class="count-grid" style="--cols:${cols}">${items}</span></span>`
      : `<span class="hint-group" style="--hcols:${cols};--hcell:${hcell}cqh">${items}</span>`;
  };
  const op = mode==="board" ? `<span class="count-op">${q.op}</span>` : `<span class="hint-op">${q.op}</span>`;
  if(q.op === "+") return group(q.a) + op + group(q.b);
  return group(q.a, q.a-q.b) + op + group(q.b); /* subtraction */
}

/* ---------- game stage ---------- */

/* ===== 制限時間（秒）: 難易度で調整。ここを変えれば全体に反映 =====
   かんたん=長め / 超むずかしい=短め。ステージが進むと1秒ずつ
   短くなり（最大-4秒）、ボス戦は+4秒。下限は TIME_LIMIT_MIN 秒。
   お助け（かぞえてみよう）中もタイマーは止まらない。 */
const TIME_LIMITS = { lv5:32, lv10:26, lv20:20, lv100:16 };
const TIME_LIMIT_MIN = 12;
const TIME_LIMIT_BOSS_BONUS = 4;
/* 連打対策: 間違い1回で残り時間が減り、短い入力ロックが入り、
   同じ問題で WRONG_LIMIT 回まちがえるとその問題は負け
   （ライバルが食べる）。まちがいも時間切れもハートが1つ消え、
   ステージ全体で MISTAKE_LIMIT 回に達すると、その時点で
   ステージ負けで再挑戦になる。何も押さずに放置しても
   時間切れでハートが減って負けるので、クリアにはならない。
   さらに、最後まで進んでもライバルより多く食べていない
   （同点含む）場合はクリアにならない。 */
const WRONG_LIMIT = 2;
const MISTAKE_LIMIT = 3;
/* subtraction help: on the かぞえてみよう screen, if the child still
   has not answered after this long, the voice rephrases the problem
   as food being eaten -- 「4このうち2こ食べられちゃったら、何個？」 */
const SUB_HELP_DELAY_MS = 3500;
let subHelpTimer = null;
function clearSubHelpTimer(){
  if(subHelpTimer){ clearTimeout(subHelpTimer); subHelpTimer = null; }
}
function scheduleSubHelp(){
  clearSubHelpTimer();
  if(!game || !game.countOpen || game.locked || game.subHelpSpoken) return;
  const q = game.q;
  if(!q || q.op !== "−" || q.b <= 0) return;
  subHelpTimer = setTimeout(()=>{
    subHelpTimer = null;
    if(!game || !game.countOpen || game.locked || game.q !== q) return;
    if(game.remaining <= 1200) return; /* no time left to use the help */
    game.subHelpSpoken = true;
    speakClips(["num-"+q.a, "hint-sub-uchi", "num-"+q.b, "hint-sub-eaten"], 40);
  }, SUB_HELP_DELAY_MS);
}
const WRONG_TIME_PENALTY_MS = 3000;
const WRONG_LOCKOUT_MS = 700;
function timeLimit(boss){
  const base = TIME_LIMITS[level] || TIME_LIMITS.lv10;
  const ramp = game ? Math.min(game.stage-1,4) : 0;
  return Math.max(TIME_LIMIT_MIN, base - ramp + (boss?TIME_LIMIT_BOSS_BONUS:0)) * 1000;
}
function hillsSVG(ground){
  const pine=(x,y,h)=>`<path d="M${x} ${y-h} L${x+h*.42} ${y} H${x-h*.42}Z" fill="#1F6F4A"/><rect x="${x-3}" y="${y}" width="6" height="9" fill="#7A3B00"/>`;
  const house=(x,y,c)=>`<path d="M${x-20} ${y-24} L${x} ${y-44} L${x+20} ${y-24}Z" fill="#D93A2B"/><rect x="${x-16}" y="${y-24}" width="32" height="26" fill="${c}"/><rect x="${x-5}" y="${y-14}" width="10" height="16" fill="#0F3D4D"/><rect x="${x-13}" y="${y-20}" width="7" height="7" fill="#FFF9EE"/><rect x="${x+6}" y="${y-20}" width="7" height="7" fill="#FFF9EE"/>`;
  return `<svg class="hills" viewBox="0 0 640 200" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 120 Q120 40 260 95 T640 80 V200 H0Z" fill="${ground}" opacity=".45"/>
    <path d="M0 155 Q160 95 340 140 T640 130 V200 H0Z" fill="${ground}"/>
    ${pine(36,150,52)}${pine(74,158,38)}${pine(560,146,54)}${pine(602,156,40)}${pine(452,152,34)}
    ${house(150,168,"#F2B705")}${house(500,172,"#FFF9EE")}
    <g><circle cx="250" cy="172" r="6" fill="#D93A2B"/><circle cx="266" cy="178" r="5" fill="#F2B705"/><circle cx="392" cy="174" r="6" fill="#FFF9EE"/><circle cx="408" cy="180" r="5" fill="#D93A2B"/></g>
  </svg>`;
}

function raceBases(){
  const boss = isBossStage();
  const flaws = game ? game.mistakes : 0; /* hearts lost: wrong taps + clock timeouts */
  const plates = game ? game.plates : 0;
  const frac = plates / totalQ(); /* distance to the food, split by question count */
  return {
    /* hero visibly closes the distance to the food with every correct answer */
    hero: Math.min(3 + frac*28, 31),
    rival: Math.max(38, Math.min(52, (boss?44:47) + flaws*2 - frac*9))
  };
}
function actorFxHTML(){
  return `<span class="speed-lines"><i></i><i></i><i></i><i></i><i></i></span>
      <span class="run-stars">${starSVG("#F4B400")}${starSVG("#FFF3D6")}${starSVG("#F4B400")}</span>
      <span class="dust"><i></i><i></i><i></i><i></i><i></i></span>`;
}
function choicesHTML(q){
  return q.options.map((n,i)=>`<button class="choice c${i}" data-n="${n}" aria-label="${n}">${n}</button>`).join("");
}
function pawsHTML(){
  return Array.from({length:totalQ()},(_,i)=>{
    const cls = i<game.qIndex ? "done" : i===game.qIndex ? "current" : "";
    return pawSVG(i<game.qIndex ? "#D93A2B" : i===game.qIndex ? "#F2B705" : "#b8a8d9")
      .replace("<svg",`<svg class="${cls}"`);
  }).join("");
}
function raceStepsHTML(){
  return Array.from({length:totalQ()},(_,i)=>{
    const cls = i<game.qIndex ? "done" : i===game.qIndex ? "now" : "";
    return `<span class="rs ${cls}">${pawSVG(i<game.qIndex ? "#D93A2B" : "#0E7C8C")}</span>`;
  }).join("");
}
function heartsHTML(){
  if(!isBossStage()) return "";
  return Array.from({length:totalQ()},(_,i)=>
    heartSVG().replace("<svg",`<svg class="${i < totalQ()-game.qIndex ? "" : "lost"}"`)).join("");
}
function mistakeHeartsHTML(){
  return Array.from({length:MISTAKE_LIMIT},(_,i)=>
    heartSVG().replace("<svg",`<svg class="${i < game.mistakes ? "lost" : ""}"`)).join("");
}
function updateMistakeMeter(){
  const m = $("mistakeMeter");
  if(!m || !game) return;
  m.innerHTML = `<small>ハート</small>${mistakeHeartsHTML()}`;
  m.setAttribute("aria-label",
    `まちがいと じかんぎれは あと${Math.max(0,MISTAKE_LIMIT-game.mistakes)}かいまで`);
}
function stageHTML(){
  const c = game.country, q = game.q, boss = isBossStage(), f = stageFood(c,game.stage);
  const [sky1, sky2, ground] = SKY[c.id];
  const bases = raceBases();
  game.heroBase = bases.hero; game.rivalBase = bases.rival;
  const clouds = Array.from({length:4},(_,i)=>
    `<span class="cloud" style="top:${2.5+i*5.5}%;width:${11+i*2.6}cqh;height:${3.1+i*.55}cqh;animation-duration:${15+i*4}s;animation-delay:-${i*4.2}s"></span>`).join("");
  /* Race background: the seamless mirror pair of the country's
     one painting (normal + mirrored, pixel-continuous junction,
     no seam at all). Japan briefly used a 3-panel dissolving
     layout (Fuji -> pagoda -> Osaka Castle) but the user
     reported the seams were obvious and the background was
     sometimes blank (2026-12-30), so Japan is back to the
     single Fuji + torii painting like the other countries.
     America alone keeps the 3-panel layout because its Statue
     of Liberty sits at the painting's left edge and a mirror
     pair showed two statues side by side.
     2026-12-31: the user spotted a roof fragment floating in
     the sky at bg-japan's top-right edge; it was painted out
     with cloned sky/cloud, and a stray bamboo/sky strip along
     the painting's bottom edge was replaced by mirrored stone
     pavement. Cache-busted as ?v=noroof wherever bg-japan is
     loaded (preload, race track, tour fallback). */
  const long3Panels = {
    america: ["bg-america-3","bg-america","bg-america-2"]
  }[c.id];
  const long3 = !!long3Panels;
  /* America: alternate normal/mirrored panels (3, 1m, 2, 3m, 1,
     2m, then 3 again) so the brownstone street meets itself and
     is drawn right to the junction -- no gradient fade, no
     vertical seam line (2026-12-31). Landmark sides meet each
     other with matching sky, water and promenade. */
  const bgImgs = long3
    ? [[0,false],[1,true],[2,false],[0,true],[1,false],[2,true],[0,false]]
        .map(([i,m])=>({src:`assets/${long3Panels[i]}.webp`, mirror:m}))
    : [0,1,0,1].map(m=>({src:`assets/bg-${c.id}.webp${c.id==="japan"?"?v=noroof":""}`,
        mirror:!!m}));
  const petals = PETALS[c.id];
  return `
  <div class="scene">
    <div class="sky" style="background:linear-gradient(180deg,${sky1},${sky2} 62%,#fff3b0)"></div>
    <div class="bg-far" aria-hidden="true"><div class="bg-track${long3?" long3":""}${c.id==="america"?" edge12":""}">
      ${bgImgs.map(p=>`<img src="${p.src}"${p.mirror?' class="mirror"':""} alt="">`).join("")}
    </div></div>
    ${clouds}
    ${Array.from({length:26},(_,i)=>`<span class="petal" style="left:${1+(i*41)%96}%;top:${(i*29)%62}%;background:${petals[i%3]};animation-duration:${3.8+(i%5)*0.55}s;animation-delay:-${(i%11)*0.45}s;width:${1.9+(i%3)*0.65}cqh;height:${2.6+(i%3)*0.85}cqh"></span>`).join("")}
    ${c.cold ? Array.from({length:18},(_,i)=>`<span class="snowflake" style="left:${2+(i*37)%92}%;top:${(i*23)%55}%;animation-duration:${4+(i%5)*0.6}s;animation-delay:-${(i%9)*0.5}s;font-size:${2.4+(i%3)}cqh">✻</span>`).join("") : ""}
    <div class="ground" style="--ground:${ground}"></div>
    <div class="fg-near" style="--p1:${petals[0]};--p2:${petals[1]};--p3:${petals[2]}" aria-hidden="true"></div>
    <div class="wind-lines" aria-hidden="true"></div>
    <div class="dash-lines" aria-hidden="true"></div>
    <div class="fever-glow"></div>
  </div>
  <div class="hud">
    <div class="hud-left">
      <div class="country-badge hud-country">${flagSVG(c.id)}<span>${c.name}<small>ステージ ${game.stage} / ${STAGES}</small></span></div>
      <div class="nokori"><small>のこり</small><b><span id="nokoriNum">${totalQ()-game.qIndex}</span>もん</b></div>
      <button class="back-btn" id="gameBack">‹ マップ</button>
    </div>
    <div class="formula-board">
      <div class="combo-badge" id="comboBadge"></div><span class="board-paw" aria-hidden="true">${pawSVG("#8FD0EE")}</span>
      <div class="formula" id="formula">${q.a}<span class="op">${q.op}</span>${q.b}<span class="eq">＝</span><span class="qm">？</span></div>
      <div class="timer-row" id="timerRow">
        <div class="timer-num"><span class="t-label">のこり</span><b id="timerSec">${Math.ceil(timeLimit(boss)/1000)}</b><span class="t-unit">びょう</span></div>
        <div class="timerbar"><div class="timerfill" id="timerFill"></div></div>
      </div>
    </div>
    <div class="hud-right">
      <div class="hud-btns">
        <button class="icon-btn ${soundOn?"":"off"}" id="soundBtn" aria-label="おとの オン・オフ">${speakerSVG(soundOn)}</button>
      </div>
      <div class="paws" id="paws">${pawsHTML()}</div>
      <div class="mistake-meter" id="mistakeMeter" aria-label="まちがいと じかんぎれは あと${MISTAKE_LIMIT}かいまで"><small>ハート</small>${mistakeHeartsHTML()}</div>
      ${boss ? `<div class="boss-hp" id="bossHp">${heartsHTML()}</div>` : ""}
    </div>
  </div>
  <div class="choices" id="choices">${choicesHTML(q)}</div>
  <div class="race-steps" id="raceSteps">${raceStepsHTML()}</div>
  <div class="stage-flash" id="stageFlash"></div>
  <div class="hint-strip" id="hintStrip">
    <span class="hint-label">${level==="lv100" ? "かんがえてみよう！" : "かぞえてみよう！"}</span>
    <span class="hint-foods" id="hintFoods">${countGroupsHTML(q,c,"strip")}</span>
  </div>
  <div class="plate${f.icon==="sushiboat"?" boat":""}" id="plate">
    <span class="goal-sparkles">${starSVG("#F4B400")}${starSVG("#FFF3D6")}${starSVG("#F4B400")}</span>
    <span class="steam" aria-hidden="true"><svg viewBox="0 0 60 80"><path class="w1" d="M14 78 C6 62 24 54 15 38 C8 26 20 18 15 5"/><path class="w2" d="M31 79 C23 63 41 55 32 39 C25 27 37 18 31 4"/><path class="w3" d="M47 78 C40 62 56 54 48 38 C41 26 52 18 47 6"/></svg></span>
    <div class="dish"></div>
    <div class="food">${foodSVG(f)}</div>
  </div>
  <div class="stage-actors">
    <div class="actor hero" id="actorHero" style="left:${bases.hero}%">
      <div class="shadow"></div>${actorFxHTML()}
      <div class="cat run" id="heroBody" style="width:100%;height:100%">${HERO_RUN()}</div>
    </div>
    <div class="actor ${boss?"boss":"rival"}" id="actorRival" style="left:${bases.rival}%">
      <span class="surprise-mark" id="surpriseMark">！！</span><div class="shadow"></div>${actorFxHTML()}
      <div class="cat run" id="rivalBody" style="width:100%;height:100%">${rivalSVG(false)}</div>
    </div>
  </div>
  <div class="praise" id="praise"></div>`;
}
function nextQuestion(prefixClip){
  const boss = isBossStage();
  game.locked = false; game.paused = false; game.hintShown = false; game.hintPaused = false;
  game.wrongSet = new Set(); game.countOpen = false;
  game.wrongCount = 0; game.inputLocked = false;
  game.subHelpSpoken = false; clearSubHelpTimer();
  $("overlayRoot").innerHTML = "";
  $("game").classList.remove("race-paused");
  game.q = makeQuestion(boss);
  const q = game.q, c = game.country;
  if($("actorHero") && $("formula")){
    /* keep the same scene/actors: background scroll and run cycle never restart */
    $("formula").innerHTML = `${q.a}<span class="op">${q.op}</span>${q.b}<span class="eq">＝</span><span class="qm">？</span>`;
    $("nokoriNum").textContent = totalQ()-game.qIndex;
    $("paws").innerHTML = pawsHTML();
    updateMistakeMeter();
    const hp = $("bossHp"); if(hp) hp.innerHTML = heartsHTML();
    $("choices").innerHTML = choicesHTML(q);
    $("hintFoods").innerHTML = countGroupsHTML(q,c,"strip");
    $("hintStrip").classList.remove("show");
    const plate = $("plate");
    plate.classList.remove("eaten","spawn"); void plate.offsetWidth;
    plate.classList.add("spawn");
    plate.classList.toggle("last", game.qIndex===totalQ()-1);
    const bases = raceBases();
    game.heroBase = bases.hero; game.rivalBase = bases.rival;
    [["actorHero",bases.hero,"heroBody",HERO_RUN()],
     ["actorRival",bases.rival,"rivalBody",rivalSVG(false)]
    ].forEach(([actorId,left,bodyId,svg])=>{
      const actor = $(actorId), body = $(bodyId);
      actor.classList.remove("surge"); actor.classList.add("regroup");
      actor.style.left = left+"%";
      if(body.dataset.eat === "1" || body.dataset.surprised === "1" || body.dataset.sad === "1" || body.dataset.waa === "1"){
        body.innerHTML = svg; delete body.dataset.eat; delete body.dataset.surprised; delete body.dataset.sad; delete body.dataset.waa;
      }
      body.className = "cat run";
      setTimeout(()=>actor.classList.remove("regroup"), 1200);
    });
  } else {
    $("game").innerHTML = stageHTML();
  }
  if(!$("gameBack").dataset.bound){ $("gameBack").dataset.bound = "1"; $("gameBack").addEventListener("click", quitGame); }
  if(!$("soundBtn").dataset.bound){ $("soundBtn").dataset.bound = "1"; $("soundBtn").addEventListener("click", toggleSound); }
  document.querySelectorAll("#choices .choice").forEach(b=>
    b.addEventListener("click", ()=>judge(b, Number(b.dataset.n) === game.q.ans)));
  const plateEl = $("plate");
  if(plateEl) plateEl.classList.toggle("last", game.qIndex===totalQ()-1);
  if(plateEl && !plateEl.dataset.voiceBound){
    plateEl.dataset.voiceBound = "1";
    plateEl.addEventListener("click", ()=>{
      if(!game) return;
      speakClips(["food-"+game.country.id+"-"+game.stage,
                  "fooddesc-"+game.country.id+"-"+game.stage]);
    });
  }
  updateProgressHUD();
  const qClips = questionClips(game.q);
  if(game.qIndex === totalQ()-1){
    sLast();
    showStageFlash("ラスト！", `${stageFood(game.country,game.stage).name} ゲットまで あと1もん`, true);
    qClips.unshift("last");
  }
  if(prefixClip) qClips.unshift(prefixClip);
  speakClips(qClips);
  game.limit = timeLimit(boss);
  game.remaining = game.limit;
  game.lastTick = Date.now();
  clearInterval(timerId);
  timerId = setInterval(tick, 100);
  tick();
}
function tick(){
  if(!game || game.locked) return;
  const now = Date.now();
  /* the clock NEVER waits: hint/count screen included */
  game.remaining -= (now - game.lastTick);
  game.lastTick = now;
  const frac = Math.max(0, game.remaining / game.limit);
  const secs = Math.max(0, Math.ceil(game.remaining / 1000));
  const fill = $("timerFill");
  if(fill) fill.style.width = (frac*100)+"%";
  const secEl = $("timerSec");
  if(secEl && secEl.textContent !== String(secs)) secEl.textContent = secs;
  const row = $("timerRow");
  if(row){
    row.classList.toggle("warn", frac<0.35);
    row.classList.toggle("urgent", secs<=5 && secs>0);
  }
  /* same clock mirrored on the かぞえてみよう screen */
  const ct = $("countTimer");
  if(ct){
    const cSec = $("countTimerSec"), cFill = $("countTimerFill");
    if(cSec && cSec.textContent !== String(secs)) cSec.textContent = secs;
    if(cFill) cFill.style.width = (frac*100)+"%";
    ct.classList.toggle("warn", frac<0.35);
    ct.classList.toggle("urgent", secs<=5 && secs>0);
  }
  /* rival creeps toward the food as time runs out; hero edges forward too */
  const rival = $("actorRival"), hero = $("actorHero");
  if(rival && !rival.classList.contains("regroup")){
    const cap = isBossStage() ? 56 : 58;
    rival.style.left = Math.min(cap, (game.rivalBase||47) + (1-frac)*11) + "%";
  }
  if(hero && !hero.classList.contains("regroup")){
    hero.style.left = ((game.heroBase||3) + (1-frac)*4) + "%";
  }
  if(frac <= 0.5 && !game.hintShown) openCountScreen("half");
  if(game.remaining <= 0){
    clearInterval(timerId);
    onTimeout();
  }
}
function showHintStrip(announce){
  game.hintShown = true;
  /* hint is up but the clock keeps running */
  const strip = $("hintStrip");
  if(strip) strip.classList.add("show");
  const hero = $("heroBody");
  if(hero) hero.className = "cat run"; /* race keeps going while the hint shows */
  if(announce) speakClip(level==="lv100" ? "hint-ten" : "hint-count");
}
function showPraise(text){
  const p = $("praise");
  if(!p) return;
  p.textContent = text;
  p.classList.remove("show"); void p.offsetWidth;
  p.classList.add("show");
}
function spawnNom(){
  const plate = $("plate");
  if(!plate) return;
  ["もぐもぐ！","ぱくっ！"].forEach((t,i)=>{
    const s = document.createElement("span");
    s.className = "nom"; s.textContent = t;
    s.style.left = (70+i*11)+"%"; s.style.bottom = (30+i*8)+"cqh";
    s.style.animationDelay = (i*0.35)+"s";
    $("game").appendChild(s);
    setTimeout(()=>s.remove(), 1700);
  });
}
function judge(el, isRight, fromCount){
  if(!game || game.locked || (game.paused && !fromCount) || el.disabled) return;
  if(game.inputLocked) return; /* anti-mash lockout (timer-cleared) */
  const boss = isBossStage();
  const lastQ = game.qIndex === totalQ()-1;
  el.classList.remove("pressed"); void el.offsetWidth; el.classList.add("pressed");
  if(isRight){
    clearSubHelpTimer();
    game.hintPaused = false;
    if(game.countOpen){
      game.countOpen = false; game.paused = false;
      $("overlayRoot").innerHTML = "";
      $("game").classList.remove("race-paused");
    }
    game.locked = true;
    clearInterval(timerId);
    game.combo++;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    el.classList.add("right-ans");
    spawnBurst(el, game.combo);
    spawnBurst($("actorHero"), game.combo);
    spawnBurst($("plate"), game.combo);
    document.querySelectorAll(".choice").forEach(b=>b.disabled = true);
    sCorrect(game.combo); sJump();
    if(game.combo>=2) sCombo(game.combo);
    if(game.combo>=3 || lastQ) shakeScreen();
    confetti(game.combo>=3 || lastQ ? 34 : 18);
    const hero = $("heroBody"), rival = $("rivalBody"), plate = $("plate");
    const heroActor = $("actorHero"), rivalActor = $("actorRival");
    if(heroActor){ heroActor.classList.remove("regroup"); heroActor.classList.add("surge"); heroActor.style.left = "57%"; }
    if(rivalActor){ rivalActor.classList.remove("regroup"); rivalActor.classList.add("surge");
      rivalActor.style.left = Math.max(30, parseFloat(rivalActor.style.left||"47")-9)+"%"; }
    const gEl = $("game"); gEl.classList.remove("dash"); void gEl.offsetWidth; gEl.classList.add("dash");
    if(hero){ hero.innerHTML = HERO_EAT(); hero.dataset.eat = "1"; hero.className = "cat jump-eat"; }
    if(rival){
      rival.innerHTML = rivalSVG(true); rival.dataset.surprised = "1";
      rival.className = "cat rival-waa";
    }
    const mark = $("surpriseMark");
    if(mark){ mark.classList.remove("show"); void mark.offsetWidth; mark.classList.add("show"); }
    setTimeout(()=>{ if(plate) plate.classList.add("eaten");
      tone(660,0,0.16,"triangle",0.13); tone(880,0.12,0.2,"triangle",0.13); }, 430);
    /* mouth closes on the food: same pose, cheeks puffed, two
       mogumogu chews with soft pops before the next question */
    setTimeout(()=>{
      if(!hero || !hero.isConnected || hero.dataset.eat !== "1") return;
      hero.innerHTML = HERO_CHEW(); hero.className = "cat chew";
      spawnNom();
      tone(520,0,0.12,"triangle",0.12); tone(440,0.3,0.12,"triangle",0.12);
    }, 560);
    game.plates++;
    game.qIndex++;
    saveResume();
    updateProgressHUD();
    let praise, praiseClip;
    /* stage 6 race opponent is the rival cat (the king is met at
       the castle afterwards), so the win line names the rival --
       オリーブに かった！, not メディチニャン (2027-01-01) */
    if(lastQ){ praise = boss ? game.country.rivalName.replace("ライバルねこ ","")+"に かった！" : "グルメ ゲット！";
      praiseClip = boss ? "praise-boss-"+game.country.id : "praise-gourmet"; }
    else if(game.combo===3){ praise = "フィーバー！"; praiseClip = "praise-fever"; }
    else if(game.combo>=2){ praise = `${game.combo}れんぞく！`;
      praiseClip = "combo-" + Math.min(game.combo,8); }
    else { const pi = rand(0,PRAISES.length-1);
      praise = PRAISES[pi]; praiseClip = "praise-" + pi; }
    showPraise(praise);
    speakClip(praiseClip);
    /* boss win line (○○に勝った！すごい！) runs ~2.5s; let it
       finish before the おめでとう scene replaces it */
    setTimeout(advance, lastQ ? (boss ? 2620 : 1420) : 1360); /* aan -> mogumogu chew lands, then on */
  } else {
    game.mistakes++;
    saveResume();
    game.wrongCount = (game.wrongCount||0) + 1;
    game.combo = 0;
    updateComboBadge();
    updateMistakeMeter();
    game.wrongSet.add(Number(el.dataset.n));
    el.classList.add("wrong-ans");
    el.disabled = true;
    sWrong();
    /* mashing costs time and locks input briefly */
    game.remaining = Math.max(0, game.remaining - WRONG_TIME_PENALTY_MS);
    game.inputLocked = true;
    document.querySelectorAll(".choice").forEach(b=>{
      if(!game.wrongSet.has(Number(b.dataset.n))) b.disabled = true;
    });
    setTimeout(()=>{
      if(!game) return;
      game.inputLocked = false;
      if(game.locked) return;
      document.querySelectorAll(".choice").forEach(b=>{
        if(!game.wrongSet.has(Number(b.dataset.n))) b.disabled = false;
      });
    }, WRONG_LOCKOUT_MS);
    if(game.mistakes >= MISTAKE_LIMIT){
      /* third mistake of the stage: the rival eats it and the
         stage is lost, even if some plates were already won */
      clearInterval(timerId);
      onTimeout("mistakes");
      return;
    }
    if(game.wrongCount >= WRONG_LIMIT){
      /* two misses on one question: the rival eats it -- a real loss.
         The two taps already cost their hearts, so no extra one. */
      clearInterval(timerId);
      onTimeout("wrong");
      return;
    }
    if(fromCount){
      const board = $("countBoard");
      if(board){ board.classList.remove("shake-board"); void board.offsetWidth; board.classList.add("shake-board"); }
      speakClip(level==="lv100" ? "hint-again-think" : "hint-again-count");
      scheduleSubHelp();
      return;
    }
    const hero = $("heroBody"), rival = $("rivalBody");
    const rivalActor = $("actorRival");
    game.rivalBase = Math.min(54, (game.rivalBase||47)+6);
    if(rivalActor){ rivalActor.classList.remove("regroup"); rivalActor.classList.add("surge");
      rivalActor.style.left = Math.min(isBossStage()?56:58, parseFloat(rivalActor.style.left||"47")+6)+"%"; }
    /* a miss reads at once: comical >< "waa!" face (the full
       disappointed slump is saved for losing), rival celebrates;
       held a beat before the help screen */
    showPraise("わあ！");
    if(hero){ hero.innerHTML = HERO_WAA(); hero.dataset.waa = "1"; hero.className = "cat waa"; }
    if(rival) rival.className = "cat celebrate";
    game.paused = true;
    setTimeout(()=>{
      if(!game || game.locked) return; /* rival ate it meanwhile: keep the waa hero */
      if(hero){ hero.innerHTML = HERO_RUN(); delete hero.dataset.waa; hero.className = "cat run"; }
      if(rival) rival.className = "cat run";
      openCountScreen("wrong");
    }, 1050);
  }
}
function openCountScreen(reason){
  if(!game || game.countOpen || game.locked) return;
  const c = game.country, q = game.q;
  game.countOpen = true;
  game.hintShown = true;
  game.paused = true; // input gate for the main choices only; clock runs on
  const big = isBigQuestion(q);
  /* foods sit under each number in rows of five: size the cells by
     how many rows the bigger group needs (height) and by the total
     columns across both groups (width), whichever is tighter, so
     large counts like 20-19 still fit inside the board */
  const colsOf = n => Math.max(1, Math.min(5, n));
  const rows = Math.max(Math.ceil(q.a/colsOf(q.a)), Math.ceil(q.b/colsOf(q.b)), 1);
  const cellH = rows===1 ? 14 : rows===2 ? 12 : rows===3 ? 9.6 : 7.6;
  const cellW = 58/(colsOf(q.a)+colsOf(q.b));
  const cell = `min(${cellH}cqh,${cellW.toFixed(2)}cqw)`;
  const title = big ? "かんがえてみよう！" : "かぞえてみよう！";
  $("overlayRoot").innerHTML = `
    <div class="count-screen" id="countScreen"><div class="nordic-band">${nordicBandHTML()}</div>
      <div class="count-head">
        <button class="count-back" id="countBack">‹ もどる</button>
        <h2 class="count-title">${title}</h2>
        <span class="count-timer" id="countTimer"><span class="ct-label">のこり</span><b id="countTimerSec">${Math.max(0,Math.ceil(game.remaining/1000))}</b><span class="ct-unit">びょう</span><span class="count-timerbar"><span class="count-timerfill" id="countTimerFill" style="display:block;width:${Math.max(0,Math.min(100,game.remaining/game.limit*100))}%"></span></span></span>
      </div>
      <div class="count-board" id="countBoard" style="--cell:${cell}">
        <div class="count-row">
          ${big ? countGroupsHTML(q,c,"board")
                : `${countGroupsHTML(q,c,"board")}<span class="count-op">＝</span><span class="count-q" role="img" aria-label="？"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M36 34 a14 14 0 1 1 14 14 v10" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round"/><circle cx="50" cy="74" r="7" fill="currentColor"/></svg></span>`}
        </div>
      </div>
      <div class="count-choices">
        ${q.options.map((n,i)=>`<button class="choice c${i} ${game.wrongSet.has(n)?"wrong-ans":""}" data-n="${n}" ${game.wrongSet.has(n)?"disabled":""} aria-label="${n}">${n}</button>`).join("")}
      </div>
    </div>`;
  speakClip(big ? "hint-ten" : "hint-count-slow");
  scheduleSubHelp();
  document.querySelectorAll(".count-choices .choice").forEach(b=>
    b.addEventListener("click", ()=>judge(b, Number(b.dataset.n) === game.q.ans, true)));
  $("countBack").addEventListener("click", closeCountScreen);
}
function closeCountScreen(){
  if(!game) return;
  clearSubHelpTimer();
  sTap();
  $("overlayRoot").innerHTML = "";
  $("game").classList.remove("race-paused");
  game.countOpen = false;
  game.paused = false;
  game.lastTick = Date.now();
  const hero = $("heroBody"), rival = $("rivalBody");
  if(hero) hero.className = "cat run";
  if(rival) rival.className = "cat run";
  document.querySelectorAll("#choices .choice").forEach(b=>{
    if(game.wrongSet.has(Number(b.dataset.n))){ b.classList.add("wrong-ans"); b.disabled = true; }
  });
  showHintStrip(false);
}
function onTimeout(reason){
  if(!game || game.locked) return;
  clearSubHelpTimer();
  game.countOpen = false; game.paused = false; game.hintPaused = false;
  $("overlayRoot").innerHTML = "";
  $("game").classList.remove("race-paused");
  game.locked = true;
  game.rivalPlates = (game.rivalPlates||0) + 1; /* the rival eats this one */
  if(reason === "mistakes"){
    game.forceLose = true; game.forceLoseReason = "mistakes";
  } else if(reason === "wrong"){
    /* lost by two wrong taps: those taps already cost their hearts */
  } else {
    /* the clock ran out (including doing nothing at all): that
       costs a heart, exactly like a wrong tap, so idling through
       a stage loses it instead of clearing it */
    game.timeouts++;
    game.mistakes++;
    updateMistakeMeter();
    if(game.mistakes >= MISTAKE_LIMIT){
      game.forceLose = true; game.forceLoseReason = "timeout";
    }
  }
  game.combo = 0;
  updateComboBadge();
  sWrong();
  document.querySelectorAll(".choice").forEach(b=>{
    b.disabled = true;
    if(Number(b.dataset.n) === game.q.ans) b.classList.add("right-ans");
  });
  const boss = isBossStage();
  const rival = $("actorRival"), rivalBody = $("rivalBody"), hero = $("heroBody"), plate = $("plate");
  if(rival){ rival.classList.remove("regroup"); rival.classList.add("surge"); rival.style.left = boss ? "56%" : "58%"; }
  /* the rival really eats it: right-facing "aan!" lunge at the
     dish, kabu! bite squash, then mouth shut, cheeks puffed,
     two mogumogu chews — the hero's eating, mirrored */
  const eatName = boss ? kingName(game.country) : game.country.rivalName;
  if(rivalBody){
    rivalBody.innerHTML = RIVAL_EAT(game.country.id, boss, eatName);
    rivalBody.dataset.eat = "1";
    rivalBody.className = "cat rival-eat";
  }
  if(hero){ hero.innerHTML = HERO_WAA(); hero.dataset.waa = "1"; hero.className = "cat waa"; }
  setTimeout(()=>{ if(plate) plate.classList.add("eaten");
    tone(660,0,0.16,"triangle",0.13); tone(880,0.12,0.2,"triangle",0.13); }, 450);
  setTimeout(()=>{
    if(!rivalBody || !rivalBody.isConnected || rivalBody.dataset.eat !== "1") return;
    rivalBody.innerHTML = RIVAL_CHEW(game.country.id, boss, eatName);
    rivalBody.className = "cat rival-chew";
    spawnNom();
    tone(470,0,0.12,"triangle",0.12); tone(400,0.32,0.12,"triangle",0.12);
  }, 560);
  showPraise(game.forceLoseReason === "mistakes" ? "わあ！ 3かい まちがえちゃった！"
    : game.forceLose ? "わあ！ ハートが なくなっちゃった！"
    : boss ? "わあ！ "+royalTitle(game.country)+"が たべちゃった！" : "わあ！ ライバルが たべちゃった！");
  speakClips(["answer-is", "num-"+game.q.ans, "next-try"]);
  game.qIndex++;
  saveResume();
  updateProgressHUD();
  setTimeout(advance, 2000); /* kabu -> mogumogu + encouraging voice land first */
}

function advance(){
  if(!game) return;
  if(game.forceLose || game.qIndex >= totalQ()){ finishStage(); return; }
  nextQuestion();
}
/* stage-clear card screen; replayed as-is by もどる🐾 from the
   route screen (state was already recorded in finishStage) */
function showStageClear(c, stage, perfect){
  confetti(46); sClear(); sApplause();
  setTimeout(sCard, 480);
  $("overlayRoot").innerHTML = `
  <div class="clear-screen"><div class="nordic-band">${nordicBandHTML()}</div>
      ${countryBadgeHTML(c,"corner-badge")}
    <div class="clear-inner">
      <div class="clear-card-wrap">
      <div class="clear-card-flip" id="clearCardFlip"><div class="flip-inner">
        <div class="flip-face flip-back cc-${c.id}">${pawSVG("#F2B705")}<b>ごはんカード</b></div>
        <div class="flip-face flip-front">${stageCardHTML(c,stage,perfect?"rare":"")}</div>
      </div></div>
      <div class="card-tap-hint">${SPEAKER_SVG}<span>カードを おすと せつめいが きけるよ</span></div>
      </div>
      <div class="clear-side">
        <div class="cat celebrate">${HERO()}</div>
        <h2>ステージ${stage} クリア！</h2>
        <div class="clear-btns">
          <button class="btn btn-coral btn-next-stage" id="clearNextBtn" aria-label="つぎへ">
            <span>つぎへ</span><span class="btn-paw">${pawSVG("#FFF9EE")}</span><span class="next-arrow">›</span>
          </button>
          <div class="btn-row">
            <button class="btn btn-white" id="clearMapBtn">マップへ</button>
          </div>
        </div>
      </div>
    </div>
    ${pawBackHTML()}
  </div>`;
  /* card-get narration: 「○○ゲット！○○は△△の有名な食べ物だよ。」
     + the trivia written on the card. No 「つぎへ」 in the voice,
     and nothing auto-advances: the big red つぎへ🐾 button is on
     this screen from the start and the child presses it to see
     the route map (auto-advancing after the voice read as the
     つぎへ menu having disappeared, 2026-12-30). */
  if(perfect) crackerConfetti();
  /* the explanation starts the instant the card appears -- no
     stage-clear clip in front of it (that pause read as a freeze).
     A no-miss clear still gets its rare celebration line first. */
  speakClips(perfect ? ["rare-get", "foodget-"+c.id+"-"+stage]
                     : ["foodget-"+c.id+"-"+stage], 40);
  /* tapping the card itself replays its explanation from the
     start, even while it is still playing (2027-01-02, user
     request). The flip container is bound, not just the card
     button, and the CSS no longer sets pointer-events:none on
     the card -- that is why pressing it did nothing. */
  const clearCard = $("clearCardFlip");
  if(clearCard) clearCard.addEventListener("click", e=>{
    e.stopPropagation();
    speakClip("foodget-"+c.id+"-"+stage, {repeat:false});
  });
  $("clearNextBtn").addEventListener("click", ()=>{
    sTap(); stopVoice();
    countryIntro(c, {stage:stage, perfect:perfect});
  });
  $("clearMapBtn").addEventListener("click", ()=>{
    stopVoice();
    $("overlayRoot").innerHTML=""; renderHome(); showScreen("home");
  });
  bindPawBack(()=>{ $("overlayRoot").innerHTML=""; renderHome();
    showScreen("home"); speakClip("map-guide"); });
}
function finishStage(){
  clearInterval(timerId); stopVoice(); stopBGM();
  $("game").classList.remove("fever");
  const c = game.country, stage = game.stage, f = stageFood(c,stage);
  const stageFlaws = game.mistakes; /* hearts lost: wrong taps + clock timeouts */
  const perfect = !demoMode && stageFlaws===0 && game.plates===totalQ();
  attemptFlaws[c.id] = (attemptFlaws[c.id]||0) + stageFlaws;
  saveState();
  if(game.forceLose || game.plates === 0 || game.plates <= (game.rivalPlates||0)){
    /* lost, but the place is kept: the map offers this very
       stage again as つづきから, even on a replayed stage */
    setResume({country:c.id, stage:stage, qIndex:0, plates:0,
      rivalPlates:0, mistakes:0, timeouts:0, combo:0, bestCombo:0});
    /* lost: three hearts gone, no plates, or the rival ate at
       least as many as the hero (a tie is not a win) -- so
       answering once and then doing nothing can never clear.
       Sample No.3 disappointed hero and one paw retry button,
       nothing else; the voice encourages another try */
    game = null;
    $("overlayRoot").innerHTML = `
    <div class="clear-screen"><div class="nordic-band">${nordicBandHTML()}</div>
      <div class="retry-inner">
        <div class="cat lose-cat retry-cat">${HERO_LOSE()}</div>
        <button class="btn btn-coral retry-btn" id="retryBtn" aria-label="もういちど">
          <span class="btn-paw">${pawSVG("#FFF9EE")}</span><span>もういちど！</span>
        </button>
      </div>
      ${pawBackHTML()}
    </div>`;
    speakClip("retry");
    $("retryBtn").addEventListener("click", ()=>startStage(c,stage));
    bindPawBack(()=>{ $("overlayRoot").innerHTML=""; renderHome();
      showScreen("home"); speakClip("map-guide"); });
    return;
  }
  stageProgress[c.id] = Math.max(progressOf(c), stage);
  if(perfect) rareCards[c.id] = (rareCards[c.id]||0) | rareBit(stage);
  /* bookmark moves on: next stage, or none once the country
     is cleared and the ceremony takes over */
  if(stage < STAGES)
    setResume({country:c.id, stage:stage+1, qIndex:0, plates:0,
      rivalPlates:0, mistakes:0, timeouts:0, combo:0, bestCombo:0});
  else setResume(null);
  saveState();
  game = null;
  renderHome();
  if(stage === STAGES){ countryClearCelebration(c, perfect); return; }
  showStageClear(c, stage, perfect);
}
/* ===== country clear ceremony =====
   boss win -> celebration (narrator おめでとう！, then the rival
   praises you in its own language) -> two cards spin in and
   settle (memorial + stage-6 food, the old suitcase pair) ->
   the rival invites you to the castle -> at the castle gate
   the rival introduces the real building -> the king greets you
   from his throne -> the king's feast of all 6 dishes -> the
   rival stamps the passport (round country stamp + oval entry
   stamp with today's real date) -> sparkly royal card from the
   king -> sightseeing tour guided by the rival cat -> result
   (suitcase only for the golden world card, 9th country). */
let clearCtx = null;
function beginCountryClear(c, bossPerfect){
  const u = curUser();
  if(!u.hardCleared) u.hardCleared = {};
  if(!u.stampDates) u.stampDates = {};
  if(!u.kingCards) u.kingCards = {};
  if(!u.souvenirs) u.souvenirs = {};
  const flaws = attemptFlaws[c.id]||0;
  const stars = flaws===0 ? 3 : flaws<=3 ? 2 : 1;
  const firstTime = !cleared[c.id];
  cleared[c.id] = Math.max(cleared[c.id]||0, stars);
  if(level==="lv20") u.hardCleared[c.id] = 1;
  const date = todayISO();
  u.stampDates[c.id] = date;      /* the day the stamp was pressed */
  u.kingCards[c.id] = 1;          /* special king card, per user */
  u.souvenirs[c.id] = 1;          /* the royal's souvenir, per user */
  /* world tour at this difficulty -> celebrate + auto level up.
     Cards, stamps and king cards stay; stage progress restarts so
     the new difficulty is played from stage 1 again. */
  if(!u.levelCleared) u.levelCleared = {lv5:{},lv10:{},lv20:{},lv100:{}};
  if(!u.levelUpDone) u.levelUpDone = {};
  const levelAtClear = level;
  if(!u.levelCleared[levelAtClear]) u.levelCleared[levelAtClear] = {};
  u.levelCleared[levelAtClear][c.id] = 1;
  const order = ["lv5","lv10","lv20","lv100"];
  let levelUpFrom = null, levelUpTo = null;
  if(Object.keys(u.levelCleared[levelAtClear]).length===COUNTRIES.length
     && !u.levelUpDone[levelAtClear]){
    u.levelUpDone[levelAtClear] = 1;
    levelUpFrom = levelAtClear;
    const idx = order.indexOf(levelAtClear);
    if(idx>=0 && idx<order.length-1){
      levelUpTo = order[idx+1];
      if(levelUpTo==="lv100") u.superUnlocked = true;
      u.level = levelUpTo; level = levelUpTo;
      u.stageProgress = {}; stageProgress = u.stageProgress;
      u.attemptFlaws = {}; attemptFlaws = u.attemptFlaws;
      u.resume = null;
    }
  }
  const unlockNow = levelUpTo==="lv100";
  saveState();
  if(unlockNow){ renderOpening(); }
  renderUserChip();
  clearCtx = {stars:stars, firstTime:firstTime, unlockNow:unlockNow, date:date,
              bossPerfect:!!bossPerfect,
              levelAtClear:levelAtClear, levelUpFrom:levelUpFrom, levelUpTo:levelUpTo};
  return clearCtx;
}

/* tour backdrop: a dedicated painted illustration for every one of
   the 27 sightseeing spots (assets/tour-<country>-<1..3>.webp, no
   reframing / reuse); the country's race painting is only the
   welcome and feast backdrop (step 0) */
const TOUR_FX = {japan:"petal",china:"spark",thailand:"leaf",india:"spark",
  turkey:"bubble",italy:"leaf",france:"petal",spain:"spark",america:"spark"};
function tourBgHTML(c, step){
  const fx = TOUR_FX[c.id] || "spark";
  let parts = "";
  for(let i=0;i<18;i++){
    const left = (i*53 + (step||1)*17) % 100;
    const dur = 7 + (i%6)*1.7, delay = -((i*1.37) % 9);
    const sc = .7 + (i%4)*.28;
    parts += `<i class="fx-${fx}" style="left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s;transform:scale(${sc})"></i>`;
  }
  /* Thailand visits the elephant forest (painting 2) before Wat
     Arun (painting 1) since 2027-01-02; the files keep their
     names, only the visiting order swapped */
  const pic = c.id === "thailand" && step === 1 ? 2
    : c.id === "thailand" && step === 2 ? 1 : step;
  const src = step>=1 && step<=3 ? `assets/tour-${c.id}-${pic}.webp`
    : `assets/bg-${c.id}.webp${c.id==="japan"?"?v=noroof":""}`;
  return `<div class="tour-bg spot-${step||0}" aria-hidden="true"><img src="${src}" alt="" draggable="false"></div><div class="tour-fx" aria-hidden="true">${parts}</div>`;
}
const rivalRunCat = c => charImg(c.id, false, false, true);
/* rivals painted facing/moving left (tail trailing right) are mirrored
   on the clear/invite/result screens so every rival faces right,
   the same way as the hero: thailand, india, france, spain, america.
   japan, italy and turkey already face right. china faces left too
   (user spotted it on the clear screen, 2026-12-31), but a CSS mirror
   would reverse the 福 on its lantern, so china uses a pre-flipped
   cutout with the lantern pasted back unmirrored
   (assets/char-china-right.webp); its eye geometry below is the
   mirror of CHAR_FACE.china so the blinking lids still land right. */
const rivalFaceRight = c =>
  ["thailand","india","france","spain","america"].includes(c.id) ? " face-right" : "";
const rivalCelebrateCat = c => c.id === "china"
  ? `<span class="char-wrap" data-char="china" style="${faceVars({...CHAR_FACE.china,
      eyes:[[.570,.210],[.720,.210]]}, false)}"><img class="char-img" src="assets/char-china-right.webp" alt="${CHAR_ART.china[1]}" draggable="false">${blinkImg("china-right",false)}</span>`
  : charImg(c.id,false,false);
(new Image()).src = "assets/char-china-right.webp";
/* the royal welcome, spoken first in the country's own language:
   "こんにちは、（名前）！○○の国に来てくれてありがとう" as
   localhello-<id> + name clips + localthanks-<id>, then explain-<id>
   explains the greeting / thanks words in Japanese before the tour.
   script/kana are [before-name, after-name] for the speech bubble. */
const LOCAL_WELCOME = {
  japan:   {script:["","、ようこそ日本へ！きてくれてありがとう！"],
            kana:["","、ようこそ にっぽんへ！きてくれて ありがとう！"]},
  china:   {script:["你好，","！ 谢谢你来到中国！"],
            kana:["ニーハオ、","！ シエシエ ニー ライダオ ヂョングオ！"]},
  thailand:{script:["สวัสดี ","！ ขอบคุณที่มาเที่ยวประเทศไทย！"],
            kana:["サワッディー、","！ コップン ティー マー ティアオ プラテートタイ！"]},
  india:   {script:["नमस्ते, ","! भारत आने के लिए धन्यवाद!"],
            kana:["ナマステ、","！ バーラト アーネー ケー リエー ダンニャワード！"]},
  turkey:  {script:["Merhaba, ","! Türkiye'ye geldiğin için teşekkürler!"],
            kana:["メルハバ、","！ テュルキエイェ ゲルディーン イチン テシェッキュルレル！"]},
  italy:   {script:["Ciao, ","! Grazie per essere qui in Italia!"],
            kana:["チャオ、","！ グラッツィエ ペル エッセレ クイ イン イターリア！"]},
  france:  {script:["Bonjour, "," ! Merci pour ta visite en France !"],
            kana:["ボンジュール、","！ メルシー プール タ ヴィジット アン フランス！"]},
  spain:   {script:["¡Hola, ","! ¡Gracias por venir a España!"],
            kana:["オラ、","！ グラシアス ポル ベニール ア エスパーニャ！"]},
  america: {script:["Hello, ","! Thank you for coming to America!"],
            kana:["ハロー、","！ アメリカに きてくれて サンキュー！"]}
};
/* what language the rival's congrats word is in, for the clear
   bubble's explanation line (congrats-explain-<id> says the same) */
const CONGRATS_LANG = {china:"中国語", thailand:"タイ語", india:"ヒンディー語",
  turkey:"トルコ語", italy:"イタリア語", france:"フランス語",
  spain:"スペイン語", america:"英語"};
const congratsExplain = c => c.id==="japan"
  ? "「天晴れ」は むかしの 武士の ことばで「おめでとう」の いみだよ。"
  : `「${c.congrats[1]}」は ${CONGRATS_LANG[c.id]}で「おめでとう」の いみだよ。`;
/* the big clear moment (2026-12-31 flow): the narrator says
   おめでとう！ first (country-clear), then the RIVAL cat starts
   speaking -- congrats in its own country's language, then
   「きみ、なかなかやるね！」, both in that rival's own young
   voice (rival-congrats/praise-<id>). The rival stands with the
   hero here, not the king: the king is met later, after the
   cards and the rival's invitation to the castle.
   beginCountryClear runs here, once. */
function countryClearCelebration(c, bossPerfect){
  const ctx = beginCountryClear(c, bossPerfect);
  renderCelebration(c, bossPerfect, ctx);
}
/* rendered again by もどる🐾 from the card screen; beginCountryClear
   must not run twice, so the ctx is passed back in */
function renderCelebration(c, bossPerfect, ctx){
  confetti(90); sClear(); sApplause();
  setTimeout(()=>crackerConfetti(), 650);
  const stars = [1,2,3].map(n=>
    `<span class="${n<=ctx.stars?"":"dim"}">${starSVG("#FFD66B")}</span>`).join("");
  $("overlayRoot").innerHTML = `
  <div class="tour-screen clear-celebration"><div class="nordic-band">${nordicBandHTML()}</div>
    ${tourBgHTML(c,0)}
    <div class="celebration-rays" aria-hidden="true"></div>
    <div class="celebration-title">
      <span class="celebration-sub">${flagSVG(c.id)}${c.name}の ステージ ぜんぶ クリア！</span>
      <h2>おめでとう！</h2>
      <p class="celebration-clear">ステージクリア！</p>
      <div class="celebration-stars" aria-label="ほし ${ctx.stars}つ">${stars}</div>
    </div>
    <div class="king-praise rival-praise"><small class="praise-name">${c.rivalName}</small><span class="praise-local">${c.congrats[0]}</span><br>きみ、<b>なかなかやるね！</b>${c.congrats[1] && c.congrats[1] !== c.congrats[0].replace(/[！!]/g,"") ? `<small class="praise-kana">（${c.congrats[1]}）</small>` : ""}
      <small class="praise-explain">${congratsExplain(c)}</small>
      <button type="button" class="replay-btn replay-congrats praise-replay" data-replay="rival-congrats-${c.id}"
        aria-label="${c.congrats[0]} もういちど きく"><span class="replay-again">${SPEAKER_SVG}もういちど きく</span></button></div>
    <div class="celebration-actors">
      <div class="cat rival-cat celebrate${rivalFaceRight(c)}">${rivalCelebrateCat(c)}</div>
      <div class="cat celebrate">${HERO()}</div>
    </div>
    <!-- no もどる on this screen (2026-12-31): it used to jump
         straight back to the map, and with the cards, presents,
         king, tour and stamp still ahead there was no way back
         into the ceremony. Later ceremony screens keep もどる,
         which only steps back one screen. -->
    <button class="big-btn tour-next king-next" id="celebrationNext" aria-label="つぎへ">つぎへ<span class="btn-paw">${pawSVG("#FFF9EE")}</span></button>
  </div>`;
  preloadCountryVoice(c);
  const im = new Image(); im.src = `assets/royal-room-${c.id}.webp`;
  const im2 = new Image(); im2.src = `assets/king-${c.id}.webp`;
  if(clearedCount() === COUNTRIES.length){
    const im3 = new Image();
    im3.src = curHeroId() === "mofumaru" ? "assets/card-world-mofumaru.webp"
      : curHeroId() === "heroine"
      ? "assets/card-world-milk.webp" : "assets/card-world.webp";
  }
  const celebrationClips = ["country-clear","rival-congrats-"+c.id,
    "rival-praise-"+c.id, "congrats-explain-"+c.id];
  speakClips(celebrationClips);
  /* tapping either cat or the rival's speech bubble says the
     whole thing again from the start, every country */
  bindTapReplay(".celebration-actors,.rival-praise", celebrationClips);
  bindReplayButtons();
  $("celebrationNext").addEventListener("click", ()=>cardGetCelebration(c, bossPerfect));
}
/* the two cards that used to fly out of the suitcase at the very
   end now arrive right after the rival's praise: memorial card
   + stage-6 food card (rare/kirakira on a no-miss boss clear),
   each spinning round and round -- card back, front, back,
   front -- and settling with a little bounce and tilt, rays
   behind them, so the get feels special. Same card-get
   narration as stages 1-5 (rare-get first on a no-miss clear);
   tapping a card replays its own talk. Nothing auto-advances:
   the child presses つぎへ🐾 to hear the rival's invitation. */
function cardGetCelebration(c, bossPerfect){
  const rare = !!bossPerfect;
  /* 9か国目（beginCountryClear で記録済み）や、9か国クリア済みで
     もう一度ステージ6をクリアした時は、世界一周カードもここで
     一緒に渡す。以前は長い式典の最後のスーツケースをタップした
     時だけ出たので、途中で終わると「もらえなかった」になった
     （2026-12-31、中国クリアで発生）。最後のスーツケースでも
     自動で開いてもう一度見せる。 */
  const worldGet = clearedCount() === COUNTRIES.length;
  confetti(worldGet ? 110 : 70); sCard(); sApplause();
  [523,659,784,1047,1319].forEach((f,i)=>tone(f,i*0.13,0.36,"triangle",0.15));
  const spinCard = (inner, backLabel, tilt) => `
    <div class="spin-wrap ${tilt}"><div class="spin-inner">
      <div class="spin-face spin-back" aria-hidden="true">${pawSVG("#F2B705")}<b>${backLabel}</b></div>
      <div class="spin-face">${inner}</div>
    </div></div>`;
  $("overlayRoot").innerHTML = `
  <div class="tour-screen cardget-screen${worldGet ? " world-get" : ""}"><div class="nordic-band">${nordicBandHTML()}</div>
    ${tourBgHTML(c,0)}
    <div class="celebration-rays cardget-rays" aria-hidden="true"></div>
    <div class="cardget-title">
      <span class="celebration-sub">${flagSVG(c.id)}${worldGet ? "9か国 ぜんぶ クリア！" : c.name+"の カード"}</span>
      <h2>${worldGet ? "世界一周カード ゲット！" : "カード2まい ゲット！"}</h2>
    </div>
    <div class="spin-cards">
      ${spinCard(cardHTML(c,"place"), "きねんカード", "tilt-l")}
      ${worldGet ? spinCard(goldenCardHTML(), "世界一周カード", "tilt-c") : ""}
      ${spinCard(stageCardHTML(c,STAGES,rare?"rare":""), "ごはんカード", "tilt-r")}
    </div>
    ${pawBackHTML()}
    <div class="card-tap-hint cardget-hint">${SPEAKER_SVG}<span>カードを おすと せつめいが きけるよ</span></div>
    <button class="big-btn tour-next king-next" id="cardGetNext" aria-label="つぎへ">つぎへ<span class="btn-paw">${pawSVG("#FFF9EE")}</span></button>
  </div>`;
  const stillHere = ()=>{ const b = $("cardGetNext"); return b && b.isConnected; };
  /* sparkle bursts as each card settles (1.9s, then +0.6s) */
  setTimeout(()=>{ if(stillHere()){ confetti(36); sStamp(); } }, 1850);
  setTimeout(()=>{ if(!stillHere()) return; confetti(44); sStamp();
    if(rare || worldGet) crackerConfetti(); }, worldGet ? 3050 : 2450);
  if(worldGet) setTimeout(()=>{ if(stillHere()){ confetti(56); sStamp(); } }, 2450);
  /* world card settles in the middle -> fireworks + plane flyby */
  if(worldGet) setTimeout(()=>{ if(stillHere()) worldFireworks(); }, 3050);
  /* narration starts as the first card comes round to its front:
     the cards are explained in order, world card last */
  setTimeout(()=>{ if(stillHere())
    speakClips((rare ? ["rare-get"] : [])
      .concat(memorialCardTalk(c).clips, "foodget-"+c.id+"-"+STAGES,
              worldGet ? ["world-card"] : []), 70); }, 750);
  document.querySelectorAll(".spin-cards .gcard").forEach(b=>
    b.addEventListener("click", e=>{
      e.stopPropagation();
      const parts = (b.dataset.card||"").split(":");
      if(parts[0] === "golden") speakClip("world-card", {repeat:false});
      else if(parts[1] === "food") speakClip("foodget-"+c.id+"-"+STAGES, {repeat:false});
      else speakClips(memorialCardTalk(c).clips, null, null, {repeat:false});
    }));
  bindPawBack(()=>renderCelebration(c, bossPerfect, clearCtx));
  $("cardGetNext").addEventListener("click", ()=>rivalInvite(c, bossPerfect));
}
/* the rival bridges to the castle so the royal's greeting never
   arrives out of nowhere: 「○○王様が会いたいって。お城に案内
   するね！」 in the rival's own voice (America: the president,
   and the White House instead of a castle). */
const invitePlace = c => c.id === "america" ? "ホワイトハウス" : "お城";
/* scene tap guard (2027-01-01): the next buttons of the invite,
   castle-gate and king-greeting scenes all sit in the same spot,
   so one double tap (or a tap landing while the screen changes)
   fired straight through the castle and the king to the feast.
   Each scene's next button ignores taps for its first 0.9s. */
function guardNext(id){
  const b = $(id); if(!b) return;
  b.classList.add("tap-guard");
  setTimeout(()=>b.classList.remove("tap-guard"), 900);
}
function rivalInvite(c, bossPerfect){
  $("overlayRoot").innerHTML = `
  <div class="tour-screen invite-screen"><div class="nordic-band">${nordicBandHTML()}</div>
    ${tourBgHTML(c,0)}
    <div class="celebration-rays" aria-hidden="true"></div>
    <p class="invite-bubble"><b>${kingName(c)}</b>が<br>会いたいって！<br><span class="invite-place">${invitePlace(c)}</span>に 案内するね！</p>
    <div class="invite-actors">
      <div class="cat rival-cat celebrate${rivalFaceRight(c)}">${rivalCelebrateCat(c)}</div>
      <div class="cat celebrate">${HERO()}</div>
    </div>
    ${pawBackHTML()}
    <button class="big-btn tour-next king-next" id="inviteNext">${invitePlace(c)}へ！</button>
  </div>`;
  speakClip("rival-invite-"+c.id);
  const im = new Image(); im.src = `assets/castle-${c.id}.webp`;
  bindPawBack(()=>cardGetCelebration(c, bossPerfect));
  guardNext("inviteNext");
  $("inviteNext").addEventListener("click", ()=>castleGate(c, bossPerfect));
}
/* the castle gate (2027-01-01, user request): one scene at the
   front entrance of each country's real palace/castle, straight
   on, so children learn how buildings differ around the world.
   Buildings researched per royal: Azuchi Castle (Nobunaga's own,
   five-storey tenshu, now stone walls remain), Forbidden City
   Meridian Gate (red walls, yellow roofs, 24 emperors), Chakri
   Maha Prasat Hall in Bangkok's Grand Palace (Rama V: European
   body, Thai spired roofs), Buland Darwaza at Fatehpur Sikri
   (Akbar's red-sandstone victory gate), Topkapi Palace Imperial
   Gate (sultans lived there ~400 years), Villa Medici in Rome
   (twin towers, lion statues, fountain -- matched to the user's
   photo), Versailles east front (Louis XIV, golden gate, Hall of
   Mirrors inside), Alcazar of Segovia (Isabella set out from
   here to become queen in 1474), White House north front
   (Washington chose the site). Art: assets/castle-<id>.webp,
   painted front-on with the entrance dead centre; hero + rival
   stand in the plaza in front of the gate and the rival explains
   the building in its own voice (castle-<id>). Tapping the cats,
   the bubble or the name plate replays the line. */
const CASTLE = {
  japan:{name:"安土城", kana:"あづちじょう",
    line:"ここが <b>ノブニャガ王</b>の お城、<b>あづちじょう</b>だよ！<br>五重の 天守は 金色に 光ってたんだ。今は 石垣が のこってるよ。"},
  china:{name:"紫禁城・午門", kana:"しきんじょう・ごもん",
    line:"ここが 中国の 皇帝の お城、<b>しきんじょう</b>だよ！<br>赤い 壁と 黄色い 屋根が 目印。24人の 皇帝が 住んだんだ。"},
  thailand:{name:"バンコク王宮", kana:"チャクリ・マハ・プラサート",
    line:"ここが <b>ラーマニャン5世</b>の 王宮だよ！<br>下は ヨーロッパ風、上は タイ風の とがった 屋根。3つの 塔が ならんでるね。"},
  india:{name:"ブラン・ダルワーザー", kana:"ファテープル・シークリーの 門",
    line:"ここが <b>アクバルニャン大帝</b>の 都の 門、<b>ブラン・ダルワーザー</b>だよ！<br>赤い 石で できた、とっても 高い 門なんだ。"},
  turkey:{name:"トプカプ宮殿", kana:"イスタンブール",
    line:"ここが <b>スルタンニャン</b>の お城、<b>トプカプ宮殿</b>だよ！<br>この門の むこうで、約400年も スルタンたちが 暮らしたんだ。"},
  italy:{name:"ヴィラ・メディチ", kana:"ローマ",
    line:"ここが <b>メディチニャン</b>の お城、<b>ヴィラ・メディチ</b>だよ！<br>両はしに 双子の 塔、門の 前には ライオンの 像と 噴水が あるね。"},
  france:{name:"ヴェルサイユ宮殿", kana:"フランス",
    line:"ここが <b>ルイニャン14世</b>の お城、<b>ヴェルサイユ宮殿</b>だよ！<br>金色の 門の むこうに、鏡が いっぱいの 大きな 部屋が あるんだ。"},
  spain:{name:"セゴビアのアルカサル", kana:"スペイン",
    line:"ここが <b>イサベルニャ女王</b>の お城、<b>セゴビアの アルカサル</b>だよ！<br>とがった 屋根の 塔が いっぱい。女王様は ここから 出発して 女王に なったんだ。"},
  america:{name:"ホワイトハウス", kana:"ワシントン",
    line:"ここが 大統領の お家、<b>ホワイトハウス</b>だよ！<br><b>ワシントンニャン大統領</b>が 場所を 決めたんだ。白い 柱が 目印だね。"}
};
function castleGate(c, bossPerfect){
  const b = CASTLE[c.id];
  $("overlayRoot").innerHTML = `
  <div class="tour-screen castle-screen">
    <div class="castle-bg" aria-hidden="true"><img src="assets/castle-${c.id}.webp"
      alt="" draggable="false"></div>
    <div class="castle-plate">
      ${countryBadgeHTML(c,"plate-badge")}
      <span class="king-nameplate castle-nameplate">${b.name}<small>${b.kana}</small></span>
    </div>
    <div class="castle-bubble">
      <small class="castle-rival-name">${c.rivalName}</small>
      <p>${b.line}<br><span class="castle-go">さあ、なかへ いこう！</span></p>
    </div>
    <div class="castle-actors">
      <div class="cat rival-cat celebrate${rivalFaceRight(c)}">${rivalCelebrateCat(c)}</div>
      <div class="cat celebrate">${HERO()}</div>
    </div>
    ${pawBackHTML()}
    <button class="big-btn tour-next king-next" id="castleNext" aria-label="つぎへ">つぎへ<span class="btn-paw">${pawSVG("#FFF9EE")}</span></button>
  </div>`;
  speakClip("castle-"+c.id);
  bindTapReplay(".castle-actors,.castle-bubble,.castle-plate", ["castle-"+c.id]);
  bindPawBack(()=>rivalInvite(c, bossPerfect));
  guardNext("castleNext");
  $("castleNext").addEventListener("click", ()=>kingWelcome(c, bossPerfect));
}
/* one colourful listen-again button per phrase: Japanese meaning,
   the word in the country's own script + kana, and もういちど きく.
   Same tap system as せかいのことば (2026-12-31, user request):
   the FIRST tap on a button speaks the Japanese meaning first
   (word-hello / word-thanks / word-congrats / word-delicious /
   word-full, the narrator clips from the words screen), then the
   country's word in the royal's voice; tapping the SAME button
   again speaks only the country's word, as many times as the
   child wants to imitate it. Tapping a different button starts
   that one from the Japanese meaning again, and arriving on a
   new screen resets every button to Japanese-first. Applies to
   every country's king greeting, feast and おなかいっぱい
   buttons; Japan's samurai words pair with the same Japanese
   meanings (こんにちは -> ご機嫌いかがでござる, and so on). */
const SPEAKER_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5c1.1.9 1.1 6.1 0 7M18.6 6c2.2 1.9 2.2 10.1 0 12" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round"/></svg>`;
const REPLAY_JP_CLIP = {"こんにちは":"word-hello", "ありがとう":"word-thanks",
  "おめでとう":"word-congrats", "おいしい":"word-delicious",
  "おなかいっぱい":"word-full"};
function replayBtnHTML(jp, word, kana, clip, cls){
  const bare = t => String(t||"").replace(/[！!]/g,"");
  const showLocal = bare(word) !== bare(jp);
  const showKana = kana && kana !== jp && kana !== word;
  const jpClip = REPLAY_JP_CLIP[jp] || "";
  return `<button type="button" class="replay-btn ${cls}" data-replay="${clip}"${jpClip ? ` data-jpclip="${jpClip}"` : ""}
    aria-label="${[jp, showLocal?word:"", showKana?kana:""].filter(Boolean).join(" ")} もういちど きく">
    <span class="replay-jp">${jp}</span>${showLocal?`<span class="replay-local">${word}</span>`:""}${showKana?`<span class="replay-kana">${kana}</span>`:""}
    <span class="replay-again">${SPEAKER_SVG}もういちど きく</span></button>`;
}
let replayLastTap = null;
function bindReplayButtons(){
  replayLastTap = null; /* new screen: Japanese meaning first again */
  const btns = document.querySelectorAll("[data-replay]");
  preloadVoice(Array.from(btns).map(b=>b.dataset.jpclip).filter(Boolean), true);
  btns.forEach(b=>
    b.addEventListener("click", ()=>{
      const clip = b.dataset.replay, jpClip = b.dataset.jpclip;
      const tapKey = (jpClip || "") + ":" + clip;
      const again = replayLastTap === tapKey;
      replayLastTap = tapKey;
      if(jpClip && !again)
        speakClips([jpClip, clip], 220, null, {repeat:false});
      else
        speakClip(clip, {repeat:false});
    }));
}
/* the royal's greeting (2026-12-31 line revision), all in the
   royal's own voice: 「はじめまして。私は王様の○○です。」
   (kingintro-a-<id>; Spain 女王様のイサベルニャ, America
   大統領のワシントンニャン), then the welcome 「○○、ようこそ
   ○○へ！きてくれてありがとう。」 first in the country's own
   language (localhello + name + localthanks), then in Japanese
   (name + kingwelcome-ja-<id>), then 「きみは世界の食べ歩きを
   しているんだね！我が国の誇るごちそうを、思う存分食べて
   いってくれたまえ。」 (kingintro-b-<id>), then explain-<id>
   explains the greeting words -- in the royal's own voice in
   every country (2026-12-31: it used to switch to the narrator
   for Italy/France/America; greet-/thanksword-/congrats-<id>
   on the もういちど きく buttons are the royal's voice too,
   kana-reading the word). Japan skips the foreign-language
   welcome (Japanese only) and its greeting words are samurai
   words spoken by Nobunyaga himself: こんにちは→ご機嫌いかがで
   ござる, ありがとう→かたじけない, おめでとう→天晴れ
   (greet-/thanksword-/congrats-/explain-japan re-recorded in his
   voice, never the narrator). The royal's name drops the trailing
   title already carried by 王様の/女王様の/大統領の. */
const kingIntroName = c => kingName(c).replace(/(王|女王|大統領|大帝)$/, "");
function kingWelcome(c, bossPerfect){
  const lw = LOCAL_WELCOME[c.id];
  const name = "";
  const joinName = seg => name
    ? seg[0] + "<b>" + name + "</b>" + seg[1]
    : seg[0].replace(/[,、，]\s*$/,"") + seg[1];
  $("overlayRoot").innerHTML = `
  <div class="tour-screen king-screen">
    <img class="king-room king-room-${c.id}" src="assets/royal-room-${c.id}.webp"
      alt="${c.name}の ${kingName(c)}が 豪華な お部屋の 玉座に どーんと すわって ごあいさつ" draggable="false">
    <div class="king-room-shade" aria-hidden="true"></div>
    <div class="king-plate-stack">
      ${countryBadgeHTML(c,"plate-badge")}
      <span class="king-nameplate king-room-plate">${c.name}の ${kingName(c)}</span>
    </div>
    <div class="speech king-speech">
      <h2>${kingName(c)}の ごあいさつ</h2>
      <p class="king-intro">はじめまして。<br>私は${royalTitle(c)}の<b>${kingIntroName(c)}</b>です。</p>
      ${c.id==="japan" ? "" : `<p class="local-line">${joinName(lw.script)}</p>
      <p class="local-kana">${joinName(lw.kana)}</p>`}
      <p class="welcome-ja">${name ? `<b>${name}</b>、` : ""}ようこそ${c.name}へ！きてくれてありがとう。</p>
      <p class="king-intro">きみは世界の食べ歩きをしているんだね！<br>我が国の誇るごちそうを、思う存分食べていってくれたまえ。</p>
      <p class="greet-mean">${c.id==="japan"
        ? "「ご機嫌いかがでござる」は こんにちは、「かたじけない」は ありがとう、「天晴れ」は おめでとう の いみだよ。むかしの 武士の あいさつだよ。まねして いってみよう！"
        : `「${c.hello[1]}」は こんにちは、「${c.thanks[1]}」は ありがとう、「${c.congrats[1]}」は おめでとう の いみだよ。まねして いってみよう！`}</p>
      <div class="replay-row">
        ${replayBtnHTML("こんにちは", c.hello[0], c.hello[1], "greet-"+c.id, "replay-hello")}
        ${replayBtnHTML("ありがとう", c.thanks[0], c.thanks[1], "thanksword-"+c.id, "replay-thanks")}
        ${replayBtnHTML("おめでとう", c.congrats[0], c.congrats[1], "congrats-"+c.id, "replay-congrats")}
      </div>
    </div>
    ${pawBackHTML()}
    <button class="big-btn tour-next king-next" id="kingNext" aria-label="つぎへ">つぎへ<span class="btn-paw">${pawSVG("#FFF9EE")}</span></button>
  </div>`;
  /* はじめまして → welcome in the local language → the same
     welcome in Japanese → the feast invitation → greeting-word
     explanation (Japan: Japanese welcome only, no local line) */
  const call = kingNameCall(c);
  preloadCountryVoice(c); preloadVoice(call.clips);
  const clips = c.id === "japan"
    ? ["kingintro-a-japan"].concat(call.clips,
        "kingwelcome-ja-japan", "kingintro-b-japan", "name-pause", "explain-japan")
    : ["kingintro-a-"+c.id, "localhello-"+c.id].concat(call.clips,
        "localthanks-"+c.id, call.clips,
        "kingwelcome-ja-"+c.id, "kingintro-b-"+c.id, "name-pause", "explain-"+c.id);
  speakClips(clips, call.gap);
  /* tapping the king (the throne-room painting) or his speech
     frame replays the whole greeting from the start */
  bindTapReplay(".king-room,.king-speech", clips, call.gap);
  bindReplayButtons();
  bindPawBack(()=>castleGate(c, bossPerfect));
  guardNext("kingNext");
  $("kingNext").addEventListener("click", ()=>feastScreen(c));
}
function bossGuide(c, step){
  if(step <= c.tour.length){
    const [spot, fact] = c.tour[step-1];
    const talk = (TOUR_TALK_TEXT[c.id] || [])[step-1] || fact;
    const tourLand = (SCENERY[c.id]||[])[step-1] || LANDMARK[c.id];
    /* Wat Arun (Thailand step 2) is special (2027-01-02, user
       request): the Erawan close-up sits at the lower LEFT so the
       temple tower on the right stays fully visible, and the cats
       are not shown at all in this scene -- voice only -- so they
       never cover the statue's eyes or the temple. Every other
       tour scene keeps hero + rival as usual. */
    const erawanScene = c.id === "thailand" && step === 2;
    $("overlayRoot").innerHTML = `
    <div class="tour-screen tour-spot${erawanScene ? " erawan-scene" : ""}">
      ${countryBadgeHTML(c,"corner-badge")}
      ${tourBgHTML(c,step)}
      <div class="tour-caption" id="tourCaption" role="button"
           aria-label="${spot}。おすと もういちど きけるよ">
        <h2><span class="tour-step">${step}</span><b>${spot}</b></h2>
        <p class="tour-talk">${talk}</p>
      </div>
      ${erawanScene ? `
      <figure class="tour-erawan" role="button"
              aria-label="エラワンの像の クローズアップ。おすと もういちど きけるよ">
        <img src="assets/tour-thailand-erawan.webp"
             alt="ワット・アルンの塔で 三つの頭の エラワンの像を ちかくで見た絵" draggable="false">
        <figcaption>エラワンの像</figcaption>
      </figure>` : `
      <div class="tour-actors">
        <div class="king-wrap"><span class="king-tag">${c.rivalName}</span>
          <div class="cat boss-cat run">${rivalRunCat(c)}</div></div>
        <div class="cat run">${HERO_RUN()}</div>
      </div>`}
      ${pawBackHTML()}
    <button class="big-btn tour-next king-next" id="tourNext">${step<c.tour.length?"つぎの ばしょへ ›":"つぎへ ›"}</button>
    </div>`;
    /* long sightseeing talk (2027-01-02, user-approved texts):
       the caption shows the full explanation and the voice reads
       exactly that text (spot name first, then the caption;
       tourtalk-<id>-<step>, narrator voice). The short
       tour-<id>-<step> clips stay for the memorial card, which
       reads all three spots in a row. When the narration ends
       the caption shrinks to just the place name so the painting
       is fully visible (the system the user praised); tapping
       the caption brings the text back and replays the voice. */
    const caption = $("tourCaption");
    let shrinkTimer = null;
    const shrink = ()=>{ if(caption.isConnected) caption.classList.add("mini"); };
    const playTalk = ()=>{
      caption.classList.remove("mini");
      clearTimeout(shrinkTimer);
      /* fallback if the voice never reports back (sound off, clip
         refused): still shrink, after reading time */
      shrinkTimer = setTimeout(shrink, soundOn ? 45000 : 14000);
      speakClips(["tourtalk-"+c.id+"-"+step], null, ()=>{
        clearTimeout(shrinkTimer);
        shrinkTimer = setTimeout(shrink, 1200);
      });
    };
    playTalk();
    sTap();
    caption.addEventListener("click", playTalk);
    const erawanFig = document.querySelector(".tour-erawan");
    if(erawanFig) erawanFig.addEventListener("click", playTalk);
    bindPawBack(()=>{ clearTimeout(shrinkTimer);
    if(step > 1) bossGuide(c, step-1);
    else kingCardReward(c, {settled:true}); });
  $("tourNext").addEventListener("click", ()=>{
      clearTimeout(shrinkTimer);
      bossGuide(c,step+1);
    });
    return;
  }
  /* sightseeing done: the rival stamps the passport last,
     then the stage-clear result screen */
  stampPage(c);
}
function feastScreen(c){
  confetti(56); sCard(); sApplause();
  /* the king's line (2026-12-31): 「美味しいご馳走、召し上がれ！
     ◯◯ではおいしいを「◯◯」というんだよ」 -- Japan says
     「日本ではおいしいを「うまい！」というんだよ」 and its replay
     button replays うまい！ (umai-japan, the king's own voice);
     other countries keep the native-pronunciation delicious clip
     on the button. feast-explain-<id> is recorded in each king's
     own voice, kana-reading the local word. */
  const isJapan = c.id === "japan";
  const replayClip = isJapan ? "umai-japan" : "delicious-"+c.id;
  $("overlayRoot").innerHTML = `
  <div class="feast-screen"><div class="nordic-band">${nordicBandHTML()}</div>
    ${tourBgHTML(c,0)}
    <h2 class="feast-title">${kingName(c)}の ごちそう！</h2>
    <div class="feast-main">
      <div class="feast-king">
        ${kingImg(c)}
        <p>「美味しいご馳走、召し上がれ！<br>${c.name}では おいしいを<br><b class="feast-delicious">「${c.delicious[0]}」</b>というんだよ」${isJapan ? "" : `<br><small>${c.delicious[1]}</small>`}</p>
        ${replayBtnHTML("おいしい", c.delicious[0], isJapan ? "" : c.delicious[1], replayClip, "replay-delicious")}
      </div>
      <div class="feast-table-wrap">
        <div class="feast-table">${c.foods.map((f,i)=>`
          <span class="feast-dish" data-food="${i+1}"><span class="plate"><i class="steam"></i><i class="steam s2"></i><i class="steam s3"></i>${foodSVG(f)}</span><b class="${f.name.length>8?"long":""}">${f.name}</b></span>`).join("")}
        </div>
        ${countryBadgeHTML(c,"feast-badge")}
      </div>
    </div>
    ${pawBackHTML()}
    <button class="big-btn king-next feast-next" id="feastNext" aria-label="つぎへ">つぎへ<span class="btn-paw">${pawSVG("#FFF9EE")}</span></button>
  </div>`;
  const call = kingNameCall(c);
  preloadVoice(call.clips.concat("feast-call-"+c.id, "feast-explain-"+c.id, replayClip));
  const feastClips = call.clips.concat("feast-call-"+c.id, "feast-explain-"+c.id);
  speakClips(feastClips, call.gap);
  /* tapping the king or his speech replays the same talk again
     from the start, every country (the dishes keep their own
     tap-to-hear, the もういちど きく button its single word) */
  bindTapReplay(".feast-king", feastClips, call.gap);
  bindReplayButtons();
  document.querySelectorAll(".feast-dish").forEach(el=>
    el.addEventListener("click", ()=>
      speakClips(["food-"+c.id+"-"+el.dataset.food,
                  "fooddesc-"+c.id+"-"+el.dataset.food], null, null, {repeat:false})));
  bindPawBack(()=>kingWelcome(c, clearCtx ? clearCtx.bossPerfect : false));
  $("feastNext").addEventListener("click", ()=>fullScreen(c));
}
/* wooden stamp tool the rival cat holds, as in the mockup: a round
   knob handle with wood grain, a short neck, and a wide round base
   whose underside rim is inked in the country's colour */
const KING_PAW_COLOR = {japan:"#FFF3E0", china:"#FFF6EA", thailand:"#5A3A22",
  india:"#F29A21", turkey:"#FFF9EE", italy:"#F7B042", france:"#7E9BB8",
  spain:"#F59B2A", america:"#B07A4F"};
function stampToolSVG(c){
  const ink = STAMP_INK[c.id] || c.color;
  const pawC = KING_PAW_COLOR[c.id] || "#FFF3E0";
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <ellipse cx="60" cy="114" rx="42" ry="5.5" fill="rgba(90,50,10,.28)"/>
    <path d="M15 99 a45 12 0 0 0 90 0 l0 6 a45 12 0 0 1-90 0z" fill="${ink}"/>
    <path d="M15 92 a45 12 0 0 0 90 0 l0 7 a45 12 0 0 1-90 0z" fill="#A96A32"/>
    <ellipse cx="60" cy="92" rx="45" ry="12" fill="#D99A55"/>
    <ellipse cx="60" cy="90" rx="37" ry="9.5" fill="#EDBE82"/>
    <path d="M28 90 q32-8 64 0 M36 95 q24-6 48 0" fill="none" stroke="#B5773A" stroke-width="2" opacity=".55"/>
    <path d="M46 88 q-2-14 4-24 h20 q6 10 4 24 q-14 5-28 0z" fill="#C98A4B"/>
    <path d="M50 86 q-1-12 3-20 M70 86 q1-12-3-20" fill="none" stroke="#9C5E28" stroke-width="2.2" opacity=".6"/>
    <path d="M60 8 q23 0 23 25 q0 21-15 31 h-16 q-15-10-15-31 q0-25 23-25z" fill="#E0A35E"/>
    <path d="M60 8 q23 0 23 25 q0 6-2 11 q-8-17-26-19 q-10-1-17 6 q0-23 22-23z" fill="#F2C98C"/>
    <path d="M44 24 q10-8 24-5 M42 38 q12-9 30-6 M46 52 q10-6 22-4" fill="none" stroke="#B5773A" stroke-width="2.2" opacity=".5" stroke-linecap="round"/>
    <ellipse cx="48" cy="30" rx="6" ry="12" fill="#FFF3D6" opacity=".8" transform="rotate(-16 48 30)"/>
    <g fill="${pawC}" stroke="rgba(90,50,10,.35)" stroke-width="2">
      <ellipse cx="60" cy="27" rx="19" ry="14"/>
      <circle cx="45" cy="15" r="6"/><circle cx="60" cy="11" r="6.5"/><circle cx="75" cy="15" r="6"/>
    </g>
    <ellipse cx="60" cy="30" rx="8" ry="6" fill="#F2A0A8" opacity=".85"/>
    <circle cx="45" cy="15" r="2.6" fill="#F2A0A8"/><circle cx="60" cy="11" r="2.8" fill="#F2A0A8"/><circle cx="75" cy="15" r="2.6" fill="#F2A0A8"/>
  </svg>`;
}
/* flower-and-leaf cluster for the ceremony sky's lower corners */
function floraSVG(){
  const flower=(x,y,r,petal)=>`<g transform="translate(${x} ${y})">
    ${[0,72,144,216,288].map(a=>`<circle cx="${(Math.cos(a*Math.PI/180)*r).toFixed(1)}" cy="${(Math.sin(a*Math.PI/180)*r).toFixed(1)}" r="${r}" fill="${petal}"/>`).join("")}
    <circle r="${(r*.52).toFixed(1)}" fill="#FFD66B"/></g>`;
  const leaf=(x,y,rot,s)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M0 0 q26-34 58-30 q-4 34-34 44 q-16 5-24-14z" fill="#3EC6A7" stroke="#0B6B5E" stroke-width="2.5"/>
    <path d="M4-2 q24-16 46-24" fill="none" stroke="#BFEFE8" stroke-width="3" stroke-linecap="round"/></g>`;
  return `<svg viewBox="0 0 220 150" aria-hidden="true">
    ${leaf(26,150,-24,1.2)}${leaf(92,152,-48,1.0)}${leaf(148,150,-72,.85)}
    ${flower(52,104,21,"#FF9E9E")}${flower(112,122,16,"#F78FB3")}${flower(158,134,12,"#FFB3A7")}
    <circle cx="92" cy="88" r="5" fill="#FFD66B"/><circle cx="140" cy="102" r="4" fill="#FFF3D6"/>
  </svg>`;
}
function stampPage(c){
  const ctx = clearCtx || beginCountryClear(c);
  /* no king picture on this screen: the passport sits on the
     right, the hero waits at the left, and the RIVAL cat does
     the stamping — drops in holding the wooden stamp in its
     right front paw (knob centred under the paw, inside .cat
     so paw and stamp move together), presses both pages, then
     hops over and stops beside the hero at the left. The actor
     box matches the rival cutout's aspect so the CHAR_PAW
     fractions land true; --rx/--ry place the stamp base on each
     page centre (right page round stamp at 78.6cqw/43cqh, then
     the left page oval a touch low so it peeks out above the
     tool). The narration is the rival's own voice. */
  const paw = CHAR_PAW[c.id] || [.3,.55];
  const ar = (CHAR_FACE[c.id] || {}).ar || .9;
  const AW = 42, AH = AW / ar;                  /* actor size, cqh */
  const toolPos = [(paw[0]*100-17).toFixed(1), (paw[1]*100-8.8).toFixed(1)];
  const baseX = paw[0]*AW*9/16;                 /* stamp base centre, cqw */
  const baseY = (paw[1]-.088)*AH + .875*.34*AW; /* ...and cqh */
  const rx1 = (78.6-baseX).toFixed(2), ry1 = (43-baseY).toFixed(2);
  const rx2 = (47.5-baseX).toFixed(2), ry2 = (31.3-baseY).toFixed(2);
  /* after pressing, the rival stops beside the hero at the left:
     visual centre 22.4cqw, feet at 86cqh (above the もどる paw),
     at the hero's 30cqh slot height so the approved height
     chart ratio holds (the per-cat CSS scale does the rest):
     final actor scale = 30*ar/42, and ry3 puts the
     painted feet on 86cqh at that scale */
  const stampFinal = 30*ar/AW; /* ar>1 (turkey/italy) too: the
     old min(ar,1) shrank those two below the chart ratio */
  const rx3 = (22.4-AW*9/32).toFixed(2);
  const ry3 = (86-AH*(.5+.486*stampFinal)).toFixed(2);
  const ink = STAMP_INK[c.id] || c.color;
  const sparkles = [[5,12],[19,7],[94,13],[97,62],[9,54]]
    .map((p,i)=>`<span class="pc-spark" style="left:${p[0]}cqw;top:${p[1]}cqh;animation-delay:${i*0.19}s"></span>`).join("");
  const paws = [[3,80,-18],[93,32,22],[56,93,10]]
    .map(p=>`<span class="pc-paw" style="left:${p[0]}cqw;top:${p[1]}cqh;transform:rotate(${p[2]}deg)">${pawSVG("#FFF9EE")}</span>`).join("");
  $("overlayRoot").innerHTML = `
  <div class="stamp-screen passport-ceremony" id="stampScreen" style="--sc:${ink}">
    <div class="pc-stage">
      <span class="pc-cloud c1"></span><span class="pc-cloud c2"></span><span class="pc-cloud c3"></span>
      <svg class="pc-flight" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-30 150 Q420 10 860 105 T1630 55" fill="none" stroke="rgba(255,249,238,.75)" stroke-width="5" stroke-dasharray="2 17" stroke-linecap="round"/>
        <path d="M-30 790 Q480 900 980 835 T1630 760" fill="none" stroke="rgba(255,249,238,.5)" stroke-width="5" stroke-dasharray="2 17" stroke-linecap="round"/>
      </svg>
      ${sparkles}${paws}
      <div class="pp-open" role="img" aria-label="${c.name}の パスポートに ハンコ">
        <div class="pp-page-l">
          <div class="pp-oval">${entryStampSVG(c,ctx.date)}</div>
          <div class="pp-flagmark">${flagSVG(c.id)}<b>${c.name}</b></div>
        </div>
        <div class="pp-page-r">
          <div class="pp-round">${stampImg(c)}</div>
        </div>
        <span class="pp-spine"></span>
      </div>
      <div class="cat celebrate stamp-hero-cat" aria-hidden="true">${HERO()}</div>
      <div class="rival-stamp-actor" aria-hidden="true" style="width:${AW}cqh;height:${AH.toFixed(2)}cqh;--rx1:${rx1}cqw;--ry1:${ry1}cqh;--rx2:${rx2}cqw;--ry2:${ry2}cqh;--rx3:${rx3}cqw;--ry3:${ry3}cqh;--stamp-final:${stampFinal.toFixed(3)}">
        <div class="cat">${charImg(c.id,false,false)}<div class="stamp-tool" style="--tool-left:${toolPos[0]}%;--tool-top:${toolPos[1]}%">${stampToolSVG(c)}</div></div>
      </div>
      ${pawBackHTML()}
    <button class="big-btn king-next stamp-next2" id="stampNext" aria-label="つぎへ">つぎへ<span class="btn-paw">${pawSVG("#FFF9EE")}</span></button>
    </div>
  </div>`;
  const screen = $("stampScreen"), nextBtn = $("stampNext");
  const timers = [];
  const later = (fn,ms)=>timers.push(setTimeout(fn,ms));
  const finish = ()=>{
    screen.classList.add("done");
    nextBtn.classList.add("ready");
  };
  /* press right page, press left page, then the glowing next button */
  later(()=>{ sStamp(); confetti(16); }, 950);
  later(()=>{ sStamp(); confetti(14); }, 2200);
  later(finish, 3350);
  if(ctx.unlockNow) later(()=>{ confetti(80); sCard(); sApplause();
    [523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,i*0.1,0.4,"triangle",0.16)); }, 3650);
  if(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches){
    timers.forEach(clearTimeout); finish();
  }
  /* impatient tap skips straight to the finished spread */
  screen.addEventListener("click", e=>{
    if(e.target.closest("#stampNext,.paw-back")) return;
    if(!screen.classList.contains("done")){ timers.forEach(clearTimeout); finish(); sTap(); }
  });
  speakClip(ctx.unlockNow ? "rival-stamp-unlock-"+c.id : "rival-stamp-"+c.id);
  bindPawBack(()=>bossGuide(c, c.tour.length));
  nextBtn.addEventListener("click", ()=>{
    const ctx2 = clearCtx || ctx;
    if(ctx2 && ctx2.levelUpFrom){ levelUpScreen(c, ctx2); return; }
    $("overlayRoot").innerHTML = "";
    finishCountry(c, ctx2);
  });
}
/* after the feast: 「どうだい、おなかいっぱいになったかな？」
   in the royal's own voice (fullask-<id>), then 「おなかいっぱい」
   in the country's own language (full-<id>), then the explanation
   (fullexplain-<id>) inviting the child to say it too. The big
   wine-red replay button plays ONLY the local phrase, as many
   times as the child wants to imitate it. */
function fullScreen(c){
  const isJapan = c.id === "japan";
  const name = "";
  $("overlayRoot").innerHTML = `
  <div class="tour-screen king-screen full-screen">
    <img class="king-room king-room-${c.id}" src="assets/royal-room-${c.id}.webp"
      alt="${c.name}の ${kingName(c)}が 豪華な お部屋の 玉座に どーんと すわって きいている" draggable="false">
    <div class="king-room-shade" aria-hidden="true"></div>
    <div class="king-plate-stack">
      ${countryBadgeHTML(c,"plate-badge")}
      <span class="king-nameplate king-room-plate">${c.name}の ${kingName(c)}</span>
    </div>
    <div class="speech king-speech full-speech">
      <p class="king-intro">「どうだい、${name ? `<b>${name}</b>、` : ""}おなかいっぱいに なったかな？」</p>
      <p class="full-local">${c.full[0]}</p>
      ${c.full[1] ? `<p class="full-kana">${c.full[1]}</p>` : ""}
      <p class="greet-mean">${isJapan
        ? "「おなかいっぱい！」まねして いってみよう！"
        : `${c.name}では おなかいっぱいを「${c.full[1]}」というんだよ。まねして いってみよう！`}</p>
      <div class="replay-row">
        ${replayBtnHTML("おなかいっぱい", c.full[0], c.full[1], "full-"+c.id, "replay-full")}
      </div>
    </div>
    ${pawBackHTML()}
    <button class="big-btn tour-next king-next" id="fullNext" aria-label="つぎへ">つぎへ<span class="btn-paw">${pawSVG("#FFF9EE")}</span></button>
  </div>`;
  const call = kingNameCall(c);
  preloadVoice(call.clips.concat("fullask-"+c.id, "full-"+c.id,
    "fullexplain-"+c.id, "gift-"+c.id, "souvenirget-"+c.id));
  const im = new Image(); im.src = "assets/gift-box-cut.webp";
  const im2 = new Image(); im2.src = souvenirCutSrc(c);
  const fullClips = call.clips.concat("fullask-"+c.id, "full-"+c.id,
    "fullexplain-"+c.id);
  speakClips(fullClips, call.gap);
  /* tapping the royal (the throne-room painting) or the square
     speech frame replays the whole talk again from the start,
     every country (2026-12-31, same as the greeting and feast
     screens; the もういちど きく button keeps its single phrase) */
  bindTapReplay(".full-screen .king-room,.full-speech", fullClips, call.gap);
  bindReplayButtons();
  bindPawBack(()=>feastScreen(c));
  $("fullNext").addEventListener("click", ()=>giftScreen(c));
}
/* tap a small gift / card -> it opens BIG in the centre of the
   screen and its explanation plays (2027-01-02, user request:
   the souvenir on the gift stage was too small to see). Tapping
   the big picture or its caption replays the explanation;
   tapping outside it (or もどる) closes back to the same screen.
   Used on the gift climax (souvenir + royal card) and on the
   result screen's small cards. The collection screens already
   had this as their detail view. */
function openGiftZoom(host, innerHTML, clips, gap){
  if(!host) return;
  host.querySelectorAll(".gift-zoom").forEach(z=>z.remove());
  const zoom = document.createElement("div");
  zoom.className = "gift-zoom";
  zoom.innerHTML = `<div class="gift-zoom-inner">${innerHTML}</div>
    <div class="card-tap-hint zoom-hint">${SPEAKER_SVG}<span>タップで もういちど きけるよ</span></div>
    <button type="button" class="paw-back zoom-close" aria-label="もどる"><span class="btn-paw" aria-hidden="true">${pawSVG("#0E7C8C")}</span><span>もどる</span></button>`;
  host.appendChild(zoom);
  zoom.addEventListener("click", e=>{
    e.stopPropagation();
    if(e.target.closest(".zoom-close") ||
       !e.target.closest(".gift-zoom-inner")){
      sTap(); stopVoice(); zoom.remove(); return;
    }
    if(clips && clips.length)
      speakClips(clips, gap, null, {repeat:false});
  });
  if(clips && clips.length){
    preloadVoice(clips, true);
    speakClips(clips, gap, null, {repeat:false});
  }
}
function souvenirZoom(c, host){
  openGiftZoom(host, `<div class="zoom-souvenir">
      <img src="${souvenirCutSrc(c)}"
        alt="${c.name}の おみやげ ${c.souvenir.name}" draggable="false">
      <aside class="zoom-caption">
        <b>${c.souvenir.name}</b>
        <p>${c.souvenir.desc}</p>
        <small>タップで もういちど きけるよ</small>
      </aside>
    </div>`, ["souvenirtalk-"+c.id]);
}
function royalCardZoom(c, host){
  const talk = royalCardTalk(c);
  openGiftZoom(host,
    kingCardHTML(c, "", "div") + royalCaptionHTML(c),
    talk.clips, talk.gap);
}
/* 「最後におみやげがあるんだ」 -> the game's biggest climax.
   The child taps the gift box itself and BOTH gifts fly out of
   it onto a dark gold stage: the souvenir as a frameless 3D
   object (transparent cutout, glow, shadow, gentle float, name
   pill underneath -- never inside a square) and the royal card
   spinning round and round before it settles facing front. The
   king is NOT pictured on this screen; only his voice speaks
   (souvenir get, royal card, then the farewell that hands the
   sightseeing tour to the rival). もどる🐾 before opening goes
   back to the full screen; after opening it returns to the
   closed box so the climax can be replayed, and from the stamp
   screen it lands here already settled with the voice repeated. */
function giftClimaxHTML(c, settled){
  const stars = Array.from({length:22},(_,i)=>{
    const left = (i*43+7)%100, top = (i*29+11)%62;
    const size = (2.2+(i%4)*.9).toFixed(1);
    return `<span class="climax-star" style="left:${left}cqw;top:${top}cqh;` +
      `width:${size}cqh;height:${size}cqh;animation-delay:${(i%7)*.24}s">` +
      `${starSVG("#FFE9A8")}</span>`;
  }).join("");
  const sparks = Array.from({length:28},(_,i)=>{
    const ang = i/28*Math.PI*2;
    const dx = (Math.cos(ang)*(13+(i%5)*4.5)).toFixed(1);
    const dy = (Math.sin(ang)*(17+(i%4)*6)).toFixed(1);
    const size = (1.1+(i%3)*.7).toFixed(1);
    const col = ["#FFD66B","#FFF3C4","#F28BB4","#8FD0EE"][i%4];
    return `<span class="climax-spark" style="--dx:${dx}cqw;--dy:${dy}cqh;` +
      `width:${size}cqh;height:${size}cqh;background:${col};` +
      `animation-delay:${(i%6)*.05}s"></span>`;
  }).join("");
  const rival = c.rivalName.replace("ライバルねこ ","");
  return `
  <div class="gift-climax${settled ? " settled opened ready" : ""}" id="giftClimax">
    <div class="climax-rays" aria-hidden="true"></div>
    ${stars}
    <div class="climax-floor" aria-hidden="true"></div>
    <div class="climax-curtain left" aria-hidden="true"></div>
    <div class="climax-curtain right" aria-hidden="true"></div>
    <div class="climax-valance" aria-hidden="true"></div>
    <div class="climax-head climax-head-wait">
      <h2>最後に おみやげが あるんだ！</h2>
      <p>${kingName(c)}から プレゼントだよ</p>
    </div>
    <div class="climax-head climax-head-get">
      <h2>おみやげと ロイヤルカード ゲット！</h2>
      <p>「${rival}が かんこう あんないするから 行ってらっしゃい！」</p>
    </div>
    <div class="climax-gift souvenir-gift souvenir-${c.id}" id="souvenirGift">
      <span class="gift-glow" aria-hidden="true"></span>
      <img src="${souvenirCutSrc(c)}"
        alt="${c.name}の おみやげ ${c.souvenir.name}" draggable="false">
      <span class="gift-shadow" aria-hidden="true"></span>
      <div class="souvenir-caption">
        <b>${c.souvenir.name}</b>
        <p>${c.souvenir.desc}</p>
      </div>
    </div>
    <div class="climax-gift royal-gift" id="royalGift">
      <span class="gift-glow" aria-hidden="true"></span>
      <div class="royal-spin"><div class="royal-spin-inner">
        <div class="spin-face spin-back" aria-hidden="true">${pawSVG("#F2B705")}<b>ロイヤルカード</b></div>
        <div class="spin-face">${kingCardHTML(c,"","div")}</div>
      </div></div>
      <span class="gift-shadow" aria-hidden="true"></span>
    </div>
    ${sparks}
    <button type="button" class="climax-box" id="giftBoxTap"
      aria-label="プレゼントボックスを タップして あける">
      <span class="box-burst" aria-hidden="true"></span>
      <img src="assets/gift-box-cut.webp" alt="" draggable="false">
      <span class="box-tap-label">タップして あけよう！</span>
    </button>
    ${pawBackHTML()}
    <button class="big-btn king-next climax-next" id="kingCardNext" aria-label="つぎへ">つぎへ<span class="btn-paw">${pawSVG("#FFF9EE")}</span></button>
  </div>`;
}
function renderGiftClimax(c, settled){
  $("overlayRoot").innerHTML = giftClimaxHTML(c, settled);
  for(let i=1;i<=3;i++){ const im=new Image(); im.src=`assets/tour-${c.id}-${i}.webp`; }
  const root = $("giftClimax"), box = $("giftBoxTap");
  const reduced = window.matchMedia &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  let opened = !!settled;
  const rewardClips = ["souvenirget-"+c.id, "kingcard-"+c.id, "farewell-"+c.id];
  /* before opening もどる goes to the full screen; after opening it
     returns to the closed box so the child can open it again */
  $("pawBack").addEventListener("click", ()=>{
    sTap(); stopVoice();
    if(opened) giftScreen(c); else fullScreen(c);
  });
  $("kingCardNext").addEventListener("click", ()=>bossGuide(c,1));
  /* tapping either gift opens it big in the centre with its
     explanation (2027-01-02); stopPropagation keeps the global
     tap-to-replay handler from restarting the reward talk */
  $("souvenirGift").addEventListener("click", e=>{
    e.stopPropagation();
    if(opened) souvenirZoom(c, root);
  });
  $("royalGift").addEventListener("click", e=>{
    e.stopPropagation();
    if(opened) royalCardZoom(c, root);
  });
  if(settled){
    box.disabled = true;
    speakClips(rewardClips);
    return;
  }
  const call = kingNameCall(c);
  preloadVoice(call.clips.concat("gift-"+c.id, "souvenirget-"+c.id,
    "kingcard-"+c.id, "farewell-"+c.id));
  speakClips(call.clips.concat("gift-"+c.id), call.gap);
  box.addEventListener("click", ()=>{
    if(opened) return; opened = true;
    stopVoice();
    box.disabled = true;
    root.classList.add("opening","opened");
    sCard(); confetti(96); crackerConfetti();
    tone(196,0,0.32,"triangle",0.16);
    [523,659,784,1047,1319,1568].forEach((f,i)=>
      tone(f,0.08+i*0.11,0.4,"triangle",0.15));
    const here = ()=>root.isConnected;
    setTimeout(()=>{ if(here()){ confetti(48); sStamp(); } },
      reduced ? 60 : 1050);            /* souvenir lands */
    setTimeout(()=>{ if(here()){ confetti(64); crackerConfetti();
      sApplause(); } }, reduced ? 120 : 2050); /* card settles */
    setTimeout(()=>{ if(here()) speakClips(rewardClips); },
      reduced ? 80 : 1000);
    setTimeout(()=>{ if(here()) root.classList.add("ready"); },
      reduced ? 160 : 2550);
  });
}
function giftScreen(c){ renderGiftClimax(c, false); }
function kingCardReward(c, opts){
  renderGiftClimax(c, !!(opts && opts.settled));
}
function levelUpScreen(c, ctx){
  confetti(90); sClear(); sApplause();
  setTimeout(()=>{ confetti(70); sApplause(); }, 700);
  const from = levelInfo(ctx.levelUpFrom), to = ctx.levelUpTo ? levelInfo(ctx.levelUpTo) : null;
  $("overlayRoot").innerHTML = `
  <div class="levelup-screen"><div class="nordic-band">${nordicBandHTML()}</div>
    <h2 class="levelup-title">おめでとう！<br>全クリア！！！</h2>
    <div class="levelup-flags">${COUNTRIES.map(x=>`<span>${flagSVG(x.id)}</span>`).join("")}</div>
    <div class="levelup-cat cat celebrate">${heroSVG(true)}</div>
    <p class="levelup-text">${to
      ? `${from.name}で せかい一周！<br><b>つぎの難易度「${to.name}」にすすもう！</b>`
      : `超むずかしいで せかい一周！<br><b>世界一周完成！！！</b>`}</p>
    ${pawBackHTML()}
    <button class="big-btn king-next" id="levelUpNext" aria-label="つぎへ">つぎへ<span class="btn-paw">${pawSVG("#FFF9EE")}</span></button>
  </div>`;
  speakClip(to ? "levelup-"+to.id : "levelup-final");
  bindPawBack(()=>stampPage(c));
  $("levelUpNext").addEventListener("click", ()=>{
    $("overlayRoot").innerHTML = "";
    finishCountry(c, ctx);
  });
}
function quitGame(){
  /* tapped ‹マップ by mistake mid-stage: the bookmark already
     holds this exact place, and the map opens on this country
     with つづきから！ ready. If the stage was already decided
     (last answer / third heart, celebration still playing),
     record that result instead of throwing it away. */
  if(game && (game.forceLose || game.qIndex >= totalQ())){
    finishStage(); return;
  }
  saveResume();
  if(game) selected = game.country;
  clearSubHelpTimer();
  clearInterval(timerId); stopVoice(); stopBGM();
  game = null;
  $("game").classList.remove("race-paused","fever");
  $("overlayRoot").innerHTML = "";
  renderHome(); showScreen("home");
}
function toggleSound(){
  soundOn = !soundOn;
  const u = curUser(); if(u) u.sound = soundOn;
  saveState();
  if(!soundOn){ stopVoice(); stopBGM(); stopBgmPreview(); }
  const b = $("soundBtn");
  if(b){ b.innerHTML = speakerSVG(soundOn); b.classList.toggle("off", !soundOn); }
  const msb = $("menuSoundBtn");
  if(msb){
    msb.innerHTML = speakerSVG(soundOn);
    msb.classList.toggle("off", !soundOn);
    msb.setAttribute("aria-pressed", String(soundOn));
    msb.setAttribute("aria-label", soundOn ? "おとを けす" : "おとを だす");
  }
  renderUserChip();
  if(soundOn){ sTap(); startBGM(); }
}

/* ---------- suitcase result ---------- */
function suitcaseSVG(c){
  return `<svg viewBox="0 0 200 160" aria-hidden="true">
    <ellipse cx="100" cy="82" rx="76" ry="15" fill="#6b2d00"/>
    <ellipse cx="100" cy="79" rx="68" ry="12" fill="#F4B400"/>
    <g class="lid">
      <path d="M72 40 q0-18 28-18 q28 0 28 18" fill="none" stroke="#7a3b00" stroke-width="8" stroke-linecap="round"/>
      <rect x="22" y="38" width="156" height="44" rx="15" fill="#0E7C8C"/>
      <rect x="22" y="38" width="156" height="15" rx="7" fill="#35B5C0"/>
      <g fill="#FFF9EE"><circle cx="38" cy="66" r="4"/><circle cx="70" cy="72" r="3.4"/><circle cx="128" cy="70" r="4"/><circle cx="162" cy="64" r="3.4"/></g>
      <circle cx="38" cy="66" r="1.8" fill="#D93A2B"/><circle cx="128" cy="70" r="1.8" fill="#F2B705"/>
      <path d="M96 74 l7-14 7 14z" fill="#1F6F4A"/>
      <rect x="52" y="38" width="13" height="44" fill="#F2B705"/>
      <rect x="135" y="38" width="13" height="44" fill="#F2B705"/>
      <circle cx="88" cy="60" r="10" fill="#fff"/><circle cx="88" cy="60" r="6" fill="${c.color}"/>
      <path d="M112 52 l3.2 6.6 7.3.9-5.3 5 1.4 7.2-6.6-3.6-6.6 3.6 1.4-7.2-5.3-5 7.3-.9z" fill="#F4B400" stroke="#D96C00" stroke-width="1.6"/>
    </g>
    <rect x="22" y="80" width="156" height="62" rx="15" fill="#C1272D"/>
    <rect x="52" y="80" width="13" height="62" fill="#F2B705"/>
    <rect x="135" y="80" width="13" height="62" fill="#F2B705"/>
    <g fill="#D99600" stroke="#7a3b00" stroke-width="2.2">
      <rect x="49" y="74.5" width="19" height="11" rx="5.5"/>
      <rect x="132" y="74.5" width="19" height="11" rx="5.5"/>
    </g>
    <g stroke="#7a3b00" stroke-width="2" stroke-linecap="round">
      <path d="M55.5 76v8M61.5 76v8M138.5 76v8M144.5 76v8"/>
    </g>
    <rect x="86" y="72" width="28" height="24" rx="6" fill="#F4B400" stroke="#D96C00" stroke-width="3"/>
    <circle cx="100" cy="82" r="4.5" fill="#7a3b00"/><rect x="98" y="82" width="4" height="8" rx="2" fill="#7a3b00"/>
    <circle cx="38" cy="112" r="9" fill="#fff" opacity=".9"/>
    <path d="M38 105 l2.2 4.6 5 .6-3.7 3.5 1 4.9-4.5-2.5-4.5 2.5 1-4.9-3.7-3.5 5-.6z" fill="#D93A2B"/>
    <circle cx="162" cy="112" r="9" fill="#fff" opacity=".9"/>
    <ellipse cx="162" cy="115" rx="4.6" ry="3.8" fill="#2FA8B0"/>
    <circle cx="157" cy="109" r="2" fill="#2FA8B0"/><circle cx="162" cy="107.6" r="2" fill="#2FA8B0"/><circle cx="167" cy="109" r="2" fill="#2FA8B0"/>
  </svg>`;
}

function finishCountry(c, ctx){
  clearInterval(timerId); stopVoice();
  const flaws = attemptFlaws[c.id]||0;
  const stars = ctx ? ctx.stars : (flaws===0 ? 3 : flaws<=3 ? 2 : 1);
  const firstTime = ctx ? ctx.firstTime : !cleared[c.id];
  cleared[c.id] = Math.max(cleared[c.id]||0, stars);
  saveState();
  const n = clearedCount(), total = COUNTRIES.length;
  const worldDone = n===total;
  const cu = curUser();
  if(!cu.hardCleared) cu.hardCleared = {};
  if((ctx ? ctx.levelAtClear : level)==="lv20") cu.hardCleared[c.id] = 1;
  const unlockNow = ctx ? false
    : (Object.keys(cu.hardCleared).length===total && !isSuperUnlocked(cu));
  if(unlockNow) cu.superUnlocked = true;
  saveState();
  if(unlockNow){ renderOpening(); renderUserChip(); }
  game = null;
  showScreen("result");
  /* the memorial + stage-6 cards were already given, spinning,
     right after the rival's praise -- so the suitcase only
     appears on the 9th country, holding the golden world card.
     Other results open straight onto the summary, both cats
     celebrating under the rays. */
  $("result").innerHTML = `
  <div class="nordic-band">${nordicBandHTML()}</div>${countryBadgeHTML(c,"corner-badge")}<div class="result-inner${worldDone ? "" : " opened instant"}" id="resultInner">
    ${worldDone ? `<div class="suitcase-zone" id="suitcaseZone">
      <div class="rays"></div>
      <div class="suitcase" id="suitcase" role="button" aria-label="スーツケースを あける">${suitcaseSVG(c)}</div>
      <div class="get-cards">
        <div class="spin-wrap tilt-c"><div class="spin-inner">
          <div class="spin-face spin-back" aria-hidden="true">${pawSVG("#F2B705")}<b>世界一周カード</b></div>
          <div class="spin-face">${goldenCardHTML()}</div>
        </div></div>
      </div>
      <div class="tap-label">タップして あけよう！</div>
    </div>` : `<div class="result-cats-zone">
      <div class="rays"></div>
      <div class="result-cats">
        <div class="cat rival-result celebrate${rivalFaceRight(c)}">${rivalCelebrateCat(c)}</div>
        <div class="cat hero-result celebrate">${HERO()}</div>
      </div>
    </div>`}
    <div class="result-side">
      <div class="rcat cat celebrate">${heroSVG(worldDone, c.cold)}</div>
      <h2>${worldDone ? "せかい一周 たっせい！" : c.name+" 6ステージ クリア！"}</h2>
      ${unlockNow ? `<div class="unlock-banner">超むずかしいが あらわれた！<small>せっていで えらべるよ（100まで）</small></div>` : ""}
      <div class="result-cards">
        <div class="result-card-grid">
          ${c.foods.map((f,i)=>stageCardHTML(c,i+1,hasRareCard(c,i+1)?"rare":"")).join("")}
          ${kingCardHTML(c)}
          ${cardHTML(c,"place")}
        </div>
      </div>
      <div class="bigstars">${[1,2,3].map(i=>starSVG(i<=stars?"#F4B400":"#b8c6db")).join("")}</div>
      <div class="stamp-get">
        <div class="stamp-circle">${stampImg(c)}</div>
        <span class="sg-flag">${flagSVG(c.id)}</span>
        <h3>${worldDone ? "9か国 ぜんぶ！" : "ハンコ ゲット！"}</h3>
      </div>
      <div class="result-btns">
        <div class="btn-row">
          <button class="btn" id="passportBtn">${passportIcon()} パスポート</button>
          <button class="btn" id="cardsBtn">${cardIcon()} カード</button>
          <button class="btn" id="souvenirBtn">おみやげ</button>
        </div>
      </div>
    </div>
    ${pawBackHTML()}
    <div class="result-next-wrap">
      <button class="btn btn-coral btn-next-stage" id="mapBtn"
        aria-label="マップへ もどって、次はどこの国に行くか えらぶ">
        <span>マップへ</span><span class="btn-paw">${pawSVG("#FFF9EE")}</span><span class="next-arrow">›</span>
      </button>
    </div>
  </div>`;
  confetti(44);
  sClear(); sApplause();
  /* the suitcase line belongs only to the 9th country, before
     its suitcase is opened; an ordinary country result says
     「6ステージクリア！ハンコゲット！」 instead (the old
     result-<country> clips all told the child to open a
     suitcase that is not on this screen) */
  preloadVoice(["next-country", "result-clear", "world-card"], true);
  speakClip(worldDone ? "world-suitcase" : "result-clear");
  renderHome();
  if(worldDone){
    let opened = false;
    const zone = $("suitcaseZone");
    const openSuitcase = ()=>{
      if(opened || !zone.isConnected) return; opened = true;
      zone.classList.add("open");
      $("resultInner").classList.add("opened");
      sCard(); sApplause();
      [262,392,523,659,784,1047].forEach((f,i)=>tone(f,i*0.11,0.34,"triangle",0.15));
      setTimeout(()=>{ confetti(52); sStamp(); shakeScreen(); }, 680);
      setTimeout(()=>{ crackerConfetti(); confetti(30);
        [1047,1319,1568].forEach((f,i)=>tone(f,i*0.12,0.4,"triangle")); }, 1100);
      setTimeout(()=>{ if(zone.isConnected) worldFireworks(); }, 1250);
      /* the golden world card flies out of the suitcase */
      speakClip("world-card");
    };
    zone.addEventListener("click", openSuitcase);
    /* once the golden card is out, tapping it replays its
       explanation (2027-01-02); before that the tap opens the
       suitcase via the zone handler above */
    const worldCard = zone.querySelector(".get-cards .gcard");
    if(worldCard) worldCard.addEventListener("click", e=>{
      if(!opened) return;
      e.stopPropagation();
      speakClip("world-card", {repeat:false});
    });
    /* タップしなくても自動で開く（2026-12-31）: 世界一周カードは
       カードゲット画面で既に渡しているが、最後のこの場面でも
       タップ待ちのまま終わらないようにする */
    setTimeout(openSuitcase, 2200);
  }
  /* small result cards: tap to open that card big in the centre
     with its explanation (2027-01-02, same as the gift stage) */
  document.querySelectorAll(".result-card-grid .gcard").forEach(b=>
    b.addEventListener("click", ()=>{
      const [id, kind, stageStr] = (b.dataset.card||"").split(":");
      const host = $("result");
      if(kind === "food"){
        const stage = Math.min(STAGES, Math.max(1, +stageStr || 1));
        openGiftZoom(host,
          stageCardHTML(c, stage, hasRareCard(c,stage) ? "rare" : "", "div"),
          ["foodget-"+id+"-"+stage]);
      } else if(kind === "king"){
        royalCardZoom(c, host);
      } else {
        openGiftZoom(host,
          cardHTML(c, "place").replace("<button", "<div").replace(/<\/button>$/, "</div>") +
            memorialCaptionHTML(c),
          memorialCardTalk(c).clips);
      }
    }));
  $("passportBtn").addEventListener("click", ()=>{ renderPassport(); showScreen("passportScreen"); });
  $("cardsBtn").addEventListener("click", ()=>{ renderCards(); showScreen("cardsScreen"); });
  $("souvenirBtn").addEventListener("click", ()=>{ renderSouvenirs(); showScreen("souvenirScreen"); });
  /* no automatic flight to another country: back to the map,
     where the narrator asks 「次はどこの国に行く？」 */
  bindPawBack(()=>{ const bctx = ctx || clearCtx;
    if(bctx && bctx.levelUpFrom) levelUpScreen(c, bctx);
    else stampPage(c); });
  $("mapBtn").addEventListener("click", ()=>{ sTap(); askNextCountryOnMap(); });
}
/* ---------- init ---------- */
$("heroCat").innerHTML = HERO_HOME();
$("openPassport").innerHTML = passportIcon() + '<span data-say="say-passport">パスポート</span>';
$("openCards").innerHTML = cardIcon() + '<span data-say="say-card">カード</span>';
$("openSouvenirs").innerHTML =
  '<img src="assets/gift-box.webp" alt="" draggable="false">' +
  '<span data-say="say-omiyage">おみやげ <small id="souvBtnCount"></small></span>';
$("openPassport").addEventListener("click", ()=>{ sTap(); renderPassport(); showScreen("passportScreen"); });
$("openCards").addEventListener("click", ()=>{ sTap(); renderCards(); showScreen("cardsScreen"); });
$("openSouvenirs").addEventListener("click", ()=>{ sTap(); renderSouvenirs(); showScreen("souvenirScreen"); });
$("openWords").innerHTML =
  '<span class="words-menu-icon" aria-hidden="true">' + WORD_ICONS.hello + '</span>' +
  '<span data-say="say-sekai-kotoba">せかいのことば</span>';
$("openWords").addEventListener("click", openWords);
document.querySelectorAll("[data-back]").forEach(b=>
  b.addEventListener("click", ()=>{ sTap(); stopVoice(); $("cardDetail").innerHTML=""; $("souvenirDetail").innerHTML=""; renderHome(); showScreen("home"); speakClip("map-guide"); }));
$("homePawBack").addEventListener("click", ()=>{
  sTap(); stopVoice(); renderOpening(); showScreen("userselect"); });
$("cardTabPlace").addEventListener("click", ()=>{ cardKind="place"; sTap(); renderCards(); });
  $("cardTabFood").addEventListener("click", ()=>{ cardKind="food"; sTap(); renderCards(); });
  $("cardTabKing").addEventListener("click", ()=>{ cardKind="king"; sTap(); renderCards(); });
$("gearBtn").addEventListener("click", openSettings);
$("menuSoundBtn").addEventListener("click", toggleSound);
$("userChip").addEventListener("click", openSettings);
document.addEventListener("keydown", e=>{
  audioGestureSeen = true;
  if(e.key==="Escape") closeSettings();
});
let voiceUnlockTimer = null;
const audioGesture = e=>{
  /* pointerdown alone is not the activation iPhone Safari
     honours for audio: creating/resuming the context there can
     leave it suspended/interrupted, and the muted voice-unlock
     clip played in the same breath grabs the audio session --
     together they kept the opening track silent on the
     はじめる tap and it only sounded from the user-select tap
     (2027-01-02 report). touchend / click are the gestures
     that count, and both follow every tap. */
  if(e && e.type === "pointerdown") return;
  audioGestureSeen = true;
  if(soundOn){
    try{
      const ctx = ensureAudioCtx();
      if(ctx){
        /* classic iOS unlock: play one silent buffer inside the
           gesture so the context really runs from this tap */
        const src = ctx.createBufferSource();
        src.buffer = ctx.createBuffer(1, 1, 22050);
        src.connect(ctx.destination);
        src.start(0);
      }
    }catch(e){}
    /* start (or revive) the wanted music inside this very tap --
       on the opening screen that is the opening track, so it
       sounds from the はじめる tap, not only after a user is
       picked (2027-01-02 report) */
    if((game && currentScreen==="game") ||
       MENU_BGM_SCREENS.includes(currentScreen)) startBGM();
    else if(bgmWantedId) startFileBGM(bgmWantedId);
  }
  /* Voice-element unlock only once the music is actually
     running: playing the <audio> element while the context is
     still starting can grab the iOS audio session and leave
     WebAudio interrupted/silent -- on the はじめる tap that
     meant no opening music until the next tap. The first
     narration itself (the name call on user select) plays
     inside its own tap gesture, so nothing is lost by waiting;
     the timer is a fallback for paths where no music is
     playing at all. */
  if(bgmPlayingId && audioCtx && audioCtx.state === "running"){
    unlockVoice();
  }else if(!voiceUnlocked && !voiceUnlockTimer){
    voiceUnlockTimer = setTimeout(()=>{
      voiceUnlockTimer = null;
      if(!bgmPlayingId && !voiceIsPlaying()) unlockVoice();
    }, 3000);
  }
};
document.addEventListener("pointerdown", audioGesture, {passive:true});
document.addEventListener("touchend", audioGesture, {passive:true});
/* click is the gesture iPhone Safari honours most reliably;
   capture so the opening music starts on the very first tap,
   before the tap navigates to user select */
document.addEventListener("click", audioGesture, {capture:true, passive:true});
document.addEventListener("visibilitychange", ()=>{
  if(document.hidden || !soundOn || !bgmWantedId) return;
  try{ ensureAudioCtx(); }catch(e){}
  if(bgmPlayingId !== bgmWantedId) startFileBGM(bgmWantedId);
});
document.querySelectorAll("[data-nordic]").forEach(e=>{ e.innerHTML = nordicBandHTML(); });
let openingStarting = false;
function startFromOpening(){
  if(openingStarting) return;
  openingStarting = true;
  setTimeout(()=>{ openingStarting = false; }, 600);
  /* the opening track starts on this はじめる tap itself: the
     buffer was decoded ahead of time, so this schedules the
     source and resumes the context inside the tap gesture */
  audioGestureSeen = true;
  try{ ensureAudioCtx(); }catch(e){}
  startBGM();
  /* belt and braces: if the context was still settling, nudge
     it again shortly after -- resume only, never a restart */
  [150, 500].forEach(ms=>setTimeout(()=>{
    if(soundOn && MENU_BGM_SCREENS.includes(currentScreen) &&
       !(bgmPlayingId === "menu" && audioCtx &&
         audioCtx.state === "running")) startBGM();
  }, ms));
  sTap();
  if(users.length){ renderOpening(); showScreen("userselect"); }
  else openRegister();
}
$("openingTap").addEventListener("click", startFromOpening);
$("opening").addEventListener("click", e=>{
  if(e.target.id !== "openingTap") startFromOpening();
});
$("userselectBack").addEventListener("click", ()=>{
  choosingUser = false; sTap(); stopVoice(); showScreen("opening"); });
$("userselectPawBack").addEventListener("click", ()=>{
  choosingUser = false; sTap(); stopVoice(); showScreen("opening"); });
const registerBack = ()=>{
  sTap(); stopVoice();
  if(users.length){ renderOpening(); showScreen("userselect"); }
  else showScreen("opening");
};
$("regBack").addEventListener("click", registerBack);
$("registerPawBack").addEventListener("click", registerBack);
$("regStart").addEventListener("click", createUser);
$("regName").addEventListener("input", updateRegStart);
$("regName").addEventListener("keydown", e=>{ if(e.key==="Enter") createUser(); });
selectResumeCountry();
if(users.length) renderHome();
renderDemoBadge();
renderOpening(); showScreen("opening");
/* startup preload stays tiny so the opening paints and stays alive on
   phones: plane icons only. Country backgrounds load per chosen
   country in preloadCountryVoice; voice warm-up is deferred below. */
setTimeout(()=>{
  ["assets/plane-hero.webp","assets/plane-heroine.webp","assets/plane-mofumaru.webp"].forEach(s=>{ const i = new Image(); i.src = s; }); }, 900);
setTimeout(()=>{
  const ids = ["op-add","op-sub","op-wa","last","answer-is","next-try","next",
    "itterasshai","map-guide","depart-call","hint-count","hint-count-slow","hint-ten","hint-again-count",
    "hint-again-think","hint-sub-uchi","hint-sub-eaten","retry","perfect","card-get","rare-card-get","rare-get",
    "praise-gourmet","praise-fever","country-clear",
    "next-country","result-clear","world-card",
    "say-title","say-clear","say-clear-zumi","say-shuppatsu","say-modoru",
    "say-hoshi","say-ko","say-hanko","say-kyuukakoku","say-ima-user",
    "say-howto-1","say-howto-2","say-howto-3","say-omiyage","say-sekai-kotoba","say-passport",
    "words-guide","word-hello","word-thanks","word-congrats",
    "word-delicious","word-full","word-depart",
    "say-card","say-demo","say-south-america","say-africa","say-australia",
    "say-pacific","say-atlantic","say-indian-ocean","say-north",
    "say-level-lv5","say-level-lv10","say-level-lv20","say-level-lv100"];
  for(let n=0;n<=25;n++) ids.push("num-"+n);
  for(let i=0;i<PRAISES.length;i++) ids.push("praise-"+i);
  for(let n=2;n<=8;n++) ids.push("combo-"+n);
  for(let s2=1;s2<=STAGES;s2++) ids.push("stage-"+s2);
  for(let s2=1;s2<STAGES;s2++) ids.push("stage-clear-"+s2);
  COUNTRIES.forEach(c=>ids.push("country-"+c.id, "localname-"+c.id, "praise-boss-"+c.id));
  preloadVoice(ids);
}, 3000); /* deferred: keep the first seconds light on phones */
/* Zoom guard (2026-12-31): on iPhone, rapid tapping / pinching
   zoomed the whole game ~1.4x so the map and menus were cropped
   on every side. The viewport meta and touch-action:none do most
   of the work; this stops iOS Safari's own pinch gesture too. */
document.addEventListener("gesturestart", function(e){ e.preventDefault(); }, {passive:false});
document.addEventListener("gesturechange", function(e){ e.preventDefault(); }, {passive:false});
document.addEventListener("dblclick", function(e){ e.preventDefault(); }, {passive:false});
