import { art } from "./garden.js";
import { levels } from "./levels.js";

const canvas = document.querySelector("#garden");
const ctx = canvas.getContext("2d");
const intro = document.querySelector("#intro");
const ending = document.querySelector("#ending");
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

const duration = 45;
const ammoCapacity = 3;
const dodgeChance = .08;
const hitReactions = ["double-take", "dizzy", "pout"];
const damageList = new Intl.ListFormat("en");
const targetPriority = ["warning", "calling", "walking", "crouching", "dashing", "hopping", "perching", "arriving", "satisfied"];
const swaggerStates = ["walking", "perching", "warning", "calling", "crouching", "satisfied"];
const dodgeStates = ["walking", "warning", "calling"];
let levelIndex = 0;
let round;
let animation;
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

function spawn({ x, y, side, walkTime, kind, pair }) {
  const perchX = x + side * 32;
  return {
    x: perchX + side * 100,
    y: 40,
    perchX,
    targetX: x,
    targetY: y,
    side,
    face: -side,
    state: "arriving",
    age: 0,
    walkTime,
    kind,
    pair,
  };
}

function transition(bird, state) {
  bird.state = state;
  bird.age = 0;
}

function callPartner(caller) {
  const partner = round.birds.find(bird => bird !== caller && bird.pair === caller.pair
    && ["arriving", "perching", "hopping", "walking"].includes(bird.state));
  if (partner) partner.walkTime = Math.min(partner.walkTime, partner.state === "walking" ? partner.age : 0);
}

function updateBird(bird, dt) {
  bird.age += dt;
  switch (bird.state) {
    case "arriving": {
      const t = Math.min(1, bird.age / .85);
      bird.x = bird.perchX + bird.side * 100 * (1 - t);
      bird.y = 95 - 55 * (1 - t);
      if (t === 1) transition(bird, "perching");
      break;
    }
    case "perching":
      bird.face = bird.age < .45 ? bird.side : -bird.side;
      if (bird.age >= 1.05) transition(bird, "hopping");
      break;
    case "hopping": {
      const t = Math.min(1, bird.age / .6);
      bird.x = bird.perchX + (bird.targetX - bird.perchX) * t;
      bird.y = 95 + (bird.targetY - 95) * t - Math.sin(t * Math.PI) * 12;
      if (t === 1) transition(bird, bird.kind === "dash" ? "crouching" : "walking");
      break;
    }
    case "crouching":
      if (bird.age >= .55) {
        bird.dashStart = bird.x;
        transition(bird, "dashing");
      }
      break;
    case "dashing": {
      const progress = Math.min(1, bird.age / .48);
      bird.x = bird.dashStart + bird.face * 98 * progress;
      if (progress === 1) transition(bird, "walking");
      break;
    }
    case "walking":
      if (!bird.swagger && Math.floor(bird.age * 9) % 3 !== 2) bird.x += bird.face * dt * 12;
      if (bird.age >= bird.walkTime) transition(bird, bird.kind === "caller" ? "calling" : "warning");
      break;
    case "calling":
      if (bird.age >= .65) {
        callPartner(bird);
        transition(bird, "warning");
      }
      break;
    case "warning":
      if (bird.age >= 1.25) {
        round.mess.push({ x: bird.x - bird.face * 11, y: bird.y + 2 });
        tone(180, 72, .2, .07, 0, "sine");
        transition(bird, "satisfied");
      }
      break;
    case "satisfied":
      if (bird.age > .65) transition(bird, "flying");
      break;
    case "startled": {
      const takeoff = bird.runOff ? .44 : .29;
      if (bird.runOff) bird.x += bird.face * 88 * Math.max(0, Math.min(dt, bird.age - .18));
      if (bird.age > takeoff) {
        transition(bird, "flying");
        for (let beat = 0; beat < 4; beat++) tone(190 + beat * 25, 85, .065, .035, beat * .055);
      }
      break;
    }
    case "flying":
      bird.x += bird.face * 104 * dt;
      bird.y -= (64 + bird.age * 25) * dt;
      if (bird.y < -15 || bird.x < -25 || bird.x > canvas.width + 25) bird.state = "gone";
      break;
  }
  if (bird.swagger) {
    const { age, direction, dodge } = bird.swagger;
    if (!swaggerStates.includes(bird.state) || age + dt >= .52) {
      bird.swagger = null;
    } else {
      bird.swagger.age += dt;
      const stride = Math.max(0, Math.min(dt, (dodge ? .16 : .30) - age));
      const speed = dodge ? 136 : 52;
      bird.x = Math.max(18, Math.min(canvas.width - 18, bird.x + direction * speed * stride));
      if (bird.state === "perching") bird.perchX = bird.x;
    }
  }
}

function update(dt) {
  round.elapsed = Math.min(duration, round.elapsed + dt);
  const { arrivals } = round.level;
  while (arrivals[round.next]?.at <= round.elapsed) {
    round.birds.push(spawn(arrivals[round.next++]));
  }
  for (const bird of round.birds) updateBird(bird, dt);
  round.birds = round.birds.filter(bird => bird.state !== "gone");
  for (const shot of round.shots) shot.age += dt;
  round.shots = round.shots.filter(shot => shot.age < .26);
}

function draw() {
  const { elapsed, level: { location } } = round;
  art.garden(ctx, location, elapsed, elapsed / duration);
  for (const mark of round.mess) art.splat(ctx, mark);
  for (const bird of [...round.birds].sort((a, b) => a.y - b.y)) art.pigeon(ctx, bird);
  art.drawDecorations(ctx, location, round.broken);
  for (const { x, y, age, hit } of round.shots) {
    if (age < .095) {
      const t = age / .095;
      art.rect(ctx, "#fff5cf", 240 + (x - 240) * t, 300 + (y - 300) * t, 2, 2);
    } else {
      const spread = 3 + Math.floor(age * 35);
      for (const [dx, dy] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
        art.rect(ctx, hit ? "#fff0be" : "#d5bca3", x + dx * spread, y + dy * spread, 2, 2);
      }
    }
  }
}

function showScores() {
  const seconds = Math.ceil(duration - round.elapsed);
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
  const hint = round.ammo === 0 ? "Out of ammo. Drag to reload." : "Drag to reload";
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
  clearReload();
  reloadStatus.textContent = "Round over";
  canvas.classList.remove("playing");
  canvas.tabIndex = -1;
  const mess = round.mess.length;
  document.querySelector("#verdict").textContent = round.broken.size ? (round.level.damagedVerdict ?? "Repairs needed.")
    : round.level.verdicts[mess === 0 ? 0 : mess <= 4 ? 1 : 2];
  document.querySelector("#summary").textContent =
    `${round.shooed} shooed · ${mess} ${mess === 1 ? "splat" : "splats"} · ${round.broken.size} broken`;
  const damage = document.querySelector("#damage");
  damage.hidden = round.broken.size === 0;
  const damageCounts = new Map();
  for (const { name } of round.broken) damageCounts.set(name, (damageCounts.get(name) ?? 0) + 1);
  damage.textContent = damageList.format([...damageCounts].map(([name, count]) =>
    count === 1 ? name : `${count} ${name.toLowerCase()}s`));
  postcardLevel.textContent = `Postcard · ${round.level.name}`;
  nextLevel.textContent = levelIndex === levels.length - 1 ? "Back to Veranda" : "Next level";
  ending.hidden = false;
  retry.focus();
}

function frame(now) {
  const dt = Math.max(0, Math.min(.1, (now - round.lastFrame) / 1000));
  round.lastFrame = now;
  update(dt);
  draw();
  showScores();
  if (round.elapsed >= duration) finish();
  else animation = requestAnimationFrame(frame);
}

function resetRound(playing) {
  cancelAnimationFrame(animation);
  round = {
    level: levels[levelIndex],
    elapsed: 0, next: 0, shooed: 0, birds: [], mess: [], shots: [], broken: new Set(), ammo: ammoCapacity,
    playing, lastFrame: performance.now(),
  };
  clearReload();
  showReloadHint();
  ending.hidden = true;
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

function targetable(bird) {
  return targetPriority.includes(bird.state);
}

function clearAim(bird) {
  const x = Math.round(bird.x);
  const y = Math.round(bird.y);
  // Aim at the body, its exposed edges, or the head when the body is behind cover.
  const face = bird.swagger?.direction ?? bird.face;
  return [[x, y - 9], [x - 8, y - 9], [x + 8, y - 9], [x + 9 * face, y - 17]]
    .find(([aimX, aimY]) => aimX >= 0 && aimX < canvas.width && aimY >= 0 && aimY < canvas.height
      && !art.decorationAt(round.level.location, aimX, aimY, round.broken));
}

function fire(x, y) {
  if (reloadPointer !== null || keyboardPellet) return;
  if (round.ammo === 0) {
    showReloadHint();
    tone(160, 112, .04, .035);
    return;
  }
  round.ammo--;
  showAmmo();
  showReloadHint();
  const decoration = art.decorationAt(round.level.location, x, y, round.broken);
  const candidates = decoration ? [] : round.birds.filter(bird => targetable(bird) && clearAim(bird));
  const target = candidates.filter(bird => shotDistance(bird, x, y) === 0).sort((a, b) => b.y - a.y)[0];
  const dodged = target && !target.hasDodged && dodgeStates.includes(target.state) && Math.random() < dodgeChance;
  round.shots.push({ x, y, age: 0, hit: Boolean(decoration || (target && !dodged)) });
  if (decoration) {
    round.broken.add(decoration);
    tone(1050, 720, .12, .055, 0, "sine");
    tone(1680, 1140, .095, .025, .025, "triangle");
    draw();
    showScores();
    return;
  }
  tone(510, 130, .075, .055);
  if (!target) {
    let nearest;
    let distance = 14;
    for (const bird of candidates) {
      if (bird.swagger || !swaggerStates.includes(bird.state)) continue;
      const gap = shotDistance(bird, x, y);
      if (gap < distance) {
        nearest = bird;
        distance = gap;
      }
    }
    if (nearest) nearest.swagger = { age: 0, direction: x > nearest.x ? -1 : 1 };
    return;
  }
  const away = x > target.x ? -1 : 1;
  if (dodged) {
    target.hasDodged = true;
    target.swagger = { age: 0, direction: away, dodge: true };
    return;
  }
  target.face = away;
  target.runOff = swaggerStates.includes(target.state) || target.state === "dashing";
  target.swagger = null;
  target.hitReaction = hitReactions[Math.floor(Math.random() * hitReactions.length)];
  transition(target, "startled");
  round.shooed++;
  showScores();
}

function shotDistance(bird, x, y) {
  return Math.hypot(Math.max(0, Math.abs(x - bird.x) - 20), Math.max(0, bird.y - 33 - y, y - bird.y - 5));
}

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
  if (event.key === "Escape" && (keyboardPellet || reloadPointer !== null)) {
    const returnFocus = keyboardPellet;
    clearReload();
    if (returnFocus) ammoBox.focus();
    showReloadHint();
  }
  if (!round?.playing || event.code !== "Space" || event.target.closest("button")) return;
  event.preventDefault();
  if (event.repeat) return;
  const birds = round.birds.filter(targetable).sort((a, b) =>
    targetPriority.indexOf(a.state) - targetPriority.indexOf(b.state)
      || (a.state === "walking" ? (a.walkTime - a.age) - (b.walkTime - b.age) : b.age - a.age));
  const aim = birds.map(clearAim).find(Boolean);
  if (aim) fire(...aim);
});

start.addEventListener("click", begin);
retry.addEventListener("click", begin);
nextLevel.addEventListener("click", () => openLevel((levelIndex + 1) % levels.length, true));
openLevel(0);
