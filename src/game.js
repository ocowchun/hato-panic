import { isClean, personalBest, postcardHeadline, postcardNote } from "./postcard.ts";
import { playPostcard } from "./postcard-reveal.js";
import { art } from "./art/garden.js";
import { drawPigeon } from "./art/pigeon.js";
import { rect } from "./art/pixels.js";
import { levels } from "./levels.js";
import { advanceRound, roundDuration } from "./rules/round.ts";
import { keyboardAim, resolveShot } from "./rules/shots.ts";
import { ammoCapacity, collectBox, dropBox, stepClockwork } from "./rules/clockwork.ts";
import { setupDebug } from "./debug.js";

const canvas = document.querySelector("#garden");
const ctx = canvas.getContext("2d");
const playfield = { width: canvas.width, height: canvas.height };
const intro = document.querySelector("#intro");
const ending = document.querySelector("#ending");
const screen = ending.parentElement;
const introLevel = document.querySelector("#intro-level");
const introTitle = document.querySelector("#intro-title");
const introInstructions = document.querySelector("#intro-instructions");
const postcardLevel = document.querySelector("#postcard-level");
const start = document.querySelector("#start");
const retry = document.querySelector("#retry");
const nextLevel = document.querySelector("#next-level");
const sound = document.querySelector("#sound");
const clock = document.querySelector("#time");
const shooed = document.querySelector("#shooed");
const splats = document.querySelector("#splats");
const brokenCount = document.querySelector("#broken");
const reloadTray = document.querySelector(".reload-tray");
const ammoBox = document.querySelector("#ammo-box");
const reloadSlot = document.querySelector("#reload-slot");
const ammoCount = document.querySelector("#ammo-count");
const reloadStatus = document.querySelector("#reload-status");
const dragPellet = document.querySelector("#drag-pellet");

const clockworkBox = document.querySelector("#clockwork-box");
const hitReactions = ["double-take", "dizzy", "pout"];
const hitReactionRoll = new Uint32Array(1);
const damageList = new Intl.ListFormat("en");
let levelIndex = 0;
let round;
let animation;
let stopPostcard = () => {};
let audio;
let soundOn = false;
let reloadPointer = null;
let keyboardPellet = false;

function tone(from, to, length, volume, delay = 0, type = "triangle") {
  if (!soundOn || audio?.state !== "running") return;
  const at = audio.currentTime + delay;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, at);
  oscillator.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(.001, at + length);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(at);
  oscillator.stop(at + length);
}

sound.addEventListener("click", async () => {
  soundOn = !soundOn;
  if (soundOn) {
    try {
      audio ??= new AudioContext();
      await audio.resume();
      tone(480, 710, .12, .04);
    } catch {
      soundOn = false;
    }
  }
  sound.textContent = soundOn ? "Sound on" : "Sound off";
  sound.setAttribute("aria-pressed", String(soundOn));
});

function draw() {
  const { elapsed, level: { location } } = round;
  art.garden(ctx, location, elapsed, elapsed / roundDuration);
  for (const mark of round.mess) art.splat(ctx, mark);
  for (const bird of [...round.birds].sort((a, b) => a.y - b.y)) drawPigeon(ctx, bird);
  art.drawDecorations(ctx, location, round.broken);
  for (const { x, y, age, hit } of round.shots) {
    if (age < .095) {
      const t = age / .095;
      rect(ctx, "#fff5cf", 240 + (x - 240) * t, 300 + (y - 300) * t, 2, 2);
    } else {
      const spread = 3 + Math.floor(age * 35);
      for (const [dx, dy] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
        rect(ctx, hit ? "#fff0be" : "#d5bca3", x + dx * spread, y + dy * spread, 2, 2);
      }
    }
  }
}

function showScores() {
  const seconds = Math.ceil(roundDuration - round.elapsed);
  clock.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  shooed.textContent = round.shooed;
  splats.textContent = round.mess.length;
  brokenCount.textContent = round.broken.size;
}

function canLoadPellet() {
  return round?.playing && round.ammo < ammoCapacity;
}

function showAmmo() {
  const ammo = round.ammo;
  reloadTray.toggleAttribute("data-empty", round.playing && ammo === 0);
  ammoCount.textContent = `${ammo}/${ammoCapacity}`;
  ammoCount.setAttribute("aria-label", `${ammo} of ${ammoCapacity} pellets`);
  ammoBox.setAttribute("aria-disabled", String(!canLoadPellet()));
  reloadSlot.setAttribute("aria-disabled", String(!keyboardPellet));
  reloadSlot.classList.toggle("ready", keyboardPellet);
}

function showReloadHint() {
  let hint = "Drag to reload";
  if (round.boxExpires) hint = "Auto-fill! Tap box or press E";
  else if (round.refillsLeft) hint = `Auto-fill · ${round.refillsLeft}s`;
  else if (round.ammo === 0) hint = "Out of ammo. Drag to reload.";
  if (reloadStatus.textContent !== hint) reloadStatus.textContent = hint;
}

function clearReload() {
  const pointer = reloadPointer;
  reloadPointer = null;
  keyboardPellet = false;
  if (pointer !== null && ammoBox.hasPointerCapture(pointer)) ammoBox.releasePointerCapture(pointer);
  dragPellet.hidden = true;
  ammoBox.classList.remove("dragging");
  reloadSlot.classList.remove("over");
  showAmmo();
}

function loadPellet() {
  if (!canLoadPellet()) return;
  round.ammo++;
  clearReload();
  reloadStatus.textContent = "Pellet loaded";
  tone(360, 560, .06, .035);
}

function overReloadSlot(event) {
  const { left, top, right, bottom } = reloadSlot.getBoundingClientRect();
  return event.clientX >= left && event.clientX < right && event.clientY >= top && event.clientY < bottom;
}

function movePellet(event) {
  dragPellet.style.left = `${event.clientX}px`;
  dragPellet.style.top = `${event.clientY}px`;
  reloadSlot.classList.toggle("over", overReloadSlot(event));
}

function finish() {
  round.playing = false;
  clockworkBox.hidden = true;
  clearReload();
  reloadStatus.textContent = "Round over";
  canvas.classList.remove("playing");
  canvas.tabIndex = -1;
  const mess = round.mess.length;
  document.querySelector("#summary").textContent =
    `${round.shooed} shooed · ${mess} ${mess === 1 ? "splat" : "splats"} · ${round.broken.size} broken`;
  const damage = document.querySelector("#damage");
  damage.hidden = round.broken.size === 0;
  const damageCounts = new Map();
  for (const { name } of round.broken) damageCounts.set(name, (damageCounts.get(name) ?? 0) + 1);
  damage.textContent = damageList.format([...damageCounts].map(([name, count]) =>
    count === 1 ? name : `${count} ${name.toLowerCase()}s`));
  const score = { shooed: round.shooed, splats: mess, broken: round.broken.size };
  const firstBreak = damageCounts.keys().next().value;
  document.querySelector("#postcard-note").textContent = postcardNote(score, firstBreak);
  const bestLine = document.querySelector("#personal-best");
  let newBest = false;
  if (forceDrop) {
    bestLine.textContent = "Debug round";
  } else {
    const { best, improved } = personalBest(round.level.id, score);
    newBest = improved;
    const label = improved ? "New best" : "Personal best";
    bestLine.textContent = `${label} · ${best.shooed} shooed · ${isClean(best) ? "Clean" : "Messy"}`;
  }
  document.querySelector("#verdict").textContent = postcardHeadline(score, newBest, firstBreak);
  postcardLevel.textContent = `${round.level.name} edition`;
  nextLevel.textContent = levelIndex === levels.length - 1 ? "Back to Veranda" : "Next level";
  ending.hidden = false;
  screen.classList.add("showing-results");
  stopPostcard = playPostcard(ending, score, newBest);
  retry.focus({ preventScroll: true });
}

function playRoundCue(cue) {
  if (cue === "splat") {
    tone(180, 72, .2, .07, 0, "sine");
  } else {
    for (let beat = 0; beat < 4; beat++) tone(190 + beat * 25, 85, .065, .035, beat * .055);
  }
}

function frame(now) {
  const frameSeconds = (now - round.lastFrame) / 1000;
  round.lastFrame = now;
  const done = advanceRound(round, frameSeconds, playfield.width, playRoundCue);
  if (stepClockwork(round)) {
    clockworkBox.hidden = !round.boxExpires;
    if (round.ammo === ammoCapacity && (keyboardPellet || reloadPointer !== null)) clearReload();
    showAmmo();
    showReloadHint();
  }
  draw();
  showScores();
  if (done) finish();
  else animation = requestAnimationFrame(frame);
}

function resetRound(playing) {
  cancelAnimationFrame(animation);
  stopPostcard();
  clockworkBox.hidden = true;
  round = {
    level: levels[levelIndex],
    elapsed: 0, next: 0, shooed: 0, birds: [], mess: [], shots: [], broken: new Set(), ammo: ammoCapacity,
    boxExpires: 0, refillEnds: 0, refillsLeft: 0,
    playing, lastFrame: performance.now(),
  };
  clearReload();
  showReloadHint();
  ending.hidden = true;
  screen.classList.remove("showing-results");
  showScores();
  draw();
}

function openLevel(index, focus = false) {
  levelIndex = index;
  resetRound(false);
  const { name, title, instructions } = round.level;
  introLevel.textContent = `Level ${index + 1} of ${levels.length}`;
  introTitle.textContent = title;
  introInstructions.textContent = instructions;
  canvas.setAttribute("aria-label", `${name}. Click or tap to shoo pigeons. Space takes a clear shot.`);
  start.textContent = index === 0 ? "Start afternoon" : "Start level";
  intro.hidden = false;
  if (focus) start.focus();
}

function begin() {
  resetRound(true);
  intro.hidden = true;
  canvas.classList.add("playing");
  canvas.tabIndex = 0;
  canvas.focus({ preventScroll: true });
  animation = requestAnimationFrame(frame);
}

function fire(x, y) {
  if (reloadPointer !== null || keyboardPellet) return;
  const result = resolveShot(round, [x, y], playfield, Math.random);
  showReloadHint();
  if (result.kind === "empty") {
    tone(160, 112, .04, .035);
    return;
  }

  showAmmo();
  round.shots.push({ x, y, age: 0, hit: result.kind === "propBroken" || result.kind === "shooed" });
  if (result.kind === "propBroken") {
    tone(1050, 720, .12, .055, 0, "sine");
    tone(1680, 1140, .095, .025, .025, "triangle");
    draw();
    showScores();
    return;
  }

  tone(510, 130, .075, .055);
  if (result.kind === "shooed") {
    crypto.getRandomValues(hitReactionRoll);
    const index = Math.floor(hitReactionRoll[0] / 2 ** 32 * hitReactions.length);
    result.bird.hitReaction = hitReactions[index];
    if (dropBox(round, forceDrop?.checked ? 0 : Math.random())) {
      if (forceDrop) forceDrop.checked = false;
      const xPercent = result.bird.x / playfield.width * 100;
      const yPercent = (result.bird.y - 12) / playfield.height * 100;
      clockworkBox.style.left = `clamp(24px, ${xPercent}%, calc(100% - 24px))`;
      clockworkBox.style.top = `clamp(24px, ${yPercent}%, calc(100% - 24px))`;
      clockworkBox.hidden = false;
      showReloadHint();
    }
    showScores();
  }
}

function collectClockwork() {
  if (!round.playing || !collectBox(round)) return;
  clearReload();
  clockworkBox.hidden = true;
  showReloadHint();
  canvas.focus({ preventScroll: true });
  tone(420, 760, .12, .045);
}

clockworkBox.addEventListener("pointerdown", event => {
  if (event.isPrimary && event.button === 0) {
    event.preventDefault();
    collectClockwork();
  }
});
clockworkBox.addEventListener("click", event => {
  if (event.detail === 0) collectClockwork();
});

canvas.addEventListener("pointerdown", event => {
  if (!round?.playing || !event.isPrimary || event.button !== 0) return;
  const bounds = canvas.getBoundingClientRect();
  const x = (event.clientX - bounds.left) * canvas.width / bounds.width;
  const y = (event.clientY - bounds.top) * canvas.height / bounds.height;
  fire(x, y);
});

ammoBox.addEventListener("pointerdown", event => {
  if (!canLoadPellet() || reloadPointer !== null || !event.isPrimary || event.button !== 0) return;
  event.preventDefault();
  if (keyboardPellet) clearReload();
  reloadPointer = event.pointerId;
  ammoBox.setPointerCapture(event.pointerId);
  ammoBox.classList.add("dragging");
  dragPellet.hidden = false;
  reloadStatus.textContent = "Drop in slot";
  movePellet(event);
});

ammoBox.addEventListener("pointermove", event => {
  if (event.pointerId === reloadPointer) movePellet(event);
});

ammoBox.addEventListener("pointerup", event => {
  if (event.pointerId !== reloadPointer) return;
  if (overReloadSlot(event) && canLoadPellet()) {
    loadPellet();
  } else {
    clearReload();
    reloadStatus.textContent = round.ammo === 0 ? "Missed. Drag again." : "Missed slot";
  }
});

function cancelPointerReload(event) {
  if (event.pointerId !== reloadPointer) return;
  clearReload();
  showReloadHint();
}

ammoBox.addEventListener("pointercancel", cancelPointerReload);
ammoBox.addEventListener("lostpointercapture", cancelPointerReload);

ammoBox.addEventListener("click", event => {
  if (event.detail !== 0 || reloadPointer !== null || !canLoadPellet()) return;
  keyboardPellet = true;
  reloadStatus.textContent = "Place pellet";
  showAmmo();
  reloadSlot.focus();
});

reloadSlot.addEventListener("click", () => {
  if (!keyboardPellet || !canLoadPellet()) return;
  loadPellet();
  canvas.focus({ preventScroll: true });
});

reloadSlot.addEventListener("blur", () => {
  if (!keyboardPellet) return;
  clearReload();
  showReloadHint();
});

document.addEventListener("keydown", event => {
  if (event.code === "KeyE" && round?.playing && round.boxExpires && !event.repeat
    && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    collectClockwork();
    return;
  }
  if (event.key === "Escape" && (keyboardPellet || reloadPointer !== null)) {
    const returnFocus = keyboardPellet;
    clearReload();
    if (returnFocus) ammoBox.focus();
    showReloadHint();
  }
  if (!round?.playing || event.code !== "Space" || event.target.closest("button, input, select")) return;
  event.preventDefault();
  if (event.repeat) return;
  const aim = keyboardAim(round, playfield);
  if (aim) fire(...aim);
});

start.addEventListener("click", begin);
retry.addEventListener("click", begin);
nextLevel.addEventListener("click", () => openLevel((levelIndex + 1) % levels.length, true));
const forceDrop = setupDebug(levels, index => {
  openLevel(index);
  begin();
}, () => {
  if (!round.playing) return;
  round.ammo = 0;
  clearReload();
  showReloadHint();
  canvas.focus();
});
openLevel(0);
