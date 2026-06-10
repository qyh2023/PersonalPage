const sleepData = [
  { month: "1月", value: 7.05, text: "7h03m" },
  { month: "2月", value: 7.45, text: "7h27m" },
  { month: "3月", value: 6.30, text: "6h18m" },
  { month: "4月", value: 7.13, text: "7h08m" },
  { month: "5月", value: 6.27, text: "6h16m" },
  { month: "6月", value: 6.93, text: "6h56m" },
  { month: "7月", value: 6.60, text: "6h36m" },
  { month: "8月", value: 8.03, text: "8h02m" },
  { month: "9月", value: 6.83, text: "6h50m" },
  { month: "10月", value: 6.38, text: "6h23m" },
  { month: "11月", value: 8.67, text: "8h40m" },
  { month: "12月", value: 7.42, text: "7h25m" }
];

const chartSvg = document.getElementById("chartSvg");
const chartPoints = document.getElementById("chartPoints");
const minY = 6;
const maxY = 9;
const coordinates = sleepData.map((item, index) => {
  const x = (index / (sleepData.length - 1)) * 100;
  const y = ((maxY - item.value) / (maxY - minY)) * 100;
  const point = document.createElement("button");
  point.type = "button";
  point.className = "chart-point";
  point.dataset.label = item.month;
  point.setAttribute("aria-label", `${item.month}平均睡眠${item.text}`);
  point.style.left = `${x}%`;
  point.style.top = `${y}%`;
  point.innerHTML = `<span class="value-label">${item.text}</span><span class="tip">${item.text}</span>`;
  chartPoints.appendChild(point);
  return `${x},${y}`;
});
chartSvg.setAttribute("viewBox", "0 0 100 100");
chartSvg.innerHTML = `<polyline points="${coordinates.join(" ")}"></polyline>`;

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    if (entry.target.classList.contains("grades-block")) {
      entry.target.querySelectorAll(".grade-row").forEach((row, index) => {
        const score = Number(row.dataset.score);
        setTimeout(() => { row.querySelector("i").style.width = `${score}%`; }, index * 90);
      });
    }
    observer.unobserve(entry.target);
  });
}, { threshold: 0.16 });
document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

const scrollProgress = document.getElementById("scrollProgress");
window.addEventListener("scroll", () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = `${total ? (window.scrollY / total) * 100 : 0}%`;
}, { passive: true });

const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("qihan-theme");
if (savedTheme === "dark") document.body.classList.add("dark");
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("qihan-theme", document.body.classList.contains("dark") ? "dark" : "light");
});

const musicAudio = document.getElementById("musicAudio");
const audioPlayer = document.querySelector(".audio-player");
const audioToggle = document.getElementById("audioToggle");
const audioTitle = document.getElementById("audioTitle");
const audioProgress = document.getElementById("audioProgress");
const audioCurrent = document.getElementById("audioCurrent");
const audioDuration = document.getElementById("audioDuration");
const recommendedTracks = [...document.querySelectorAll(".recommended-track")];
let seekingAudio = false;

function formatAudioTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function updateAudioState() {
  const playing = !musicAudio.paused;
  audioPlayer.classList.toggle("is-playing", playing);
  audioToggle.textContent = playing ? "Ⅱ" : "▶";
  audioToggle.setAttribute("aria-label", `${playing ? "暂停" : "播放"}${audioTitle.textContent}`);
}

function selectTrack(track, autoplay = true) {
  if (track.classList.contains("active") && musicAudio.currentSrc) {
    if (autoplay && musicAudio.paused) musicAudio.play().catch(() => updateAudioState());
    return;
  }
  recommendedTracks.forEach((item) => item.classList.toggle("active", item === track));
  musicAudio.src = track.dataset.src;
  audioTitle.textContent = track.dataset.title;
  audioProgress.value = 0;
  audioCurrent.textContent = "0:00";
  audioDuration.textContent = "0:00";
  if (autoplay) musicAudio.play().catch(() => updateAudioState());
}

recommendedTracks.forEach((track) => {
  track.addEventListener("click", () => selectTrack(track));
  track.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectTrack(track);
    }
  });
});

audioToggle.addEventListener("click", () => {
  if (musicAudio.paused) musicAudio.play().catch(() => updateAudioState());
  else musicAudio.pause();
});
musicAudio.addEventListener("play", updateAudioState);
musicAudio.addEventListener("pause", updateAudioState);
musicAudio.addEventListener("loadedmetadata", () => { audioDuration.textContent = formatAudioTime(musicAudio.duration); });
musicAudio.addEventListener("timeupdate", () => {
  audioCurrent.textContent = formatAudioTime(musicAudio.currentTime);
  if (!seekingAudio) audioProgress.value = musicAudio.duration ? (musicAudio.currentTime / musicAudio.duration) * 100 : 0;
});
audioProgress.addEventListener("input", () => {
  seekingAudio = true;
  if (musicAudio.duration) audioCurrent.textContent = formatAudioTime((Number(audioProgress.value) / 100) * musicAudio.duration);
});
audioProgress.addEventListener("change", () => {
  if (musicAudio.duration) musicAudio.currentTime = (Number(audioProgress.value) / 100) * musicAudio.duration;
  seekingAudio = false;
});
audioProgress.addEventListener("pointerup", () => {
  if (!seekingAudio) return;
  if (musicAudio.duration) musicAudio.currentTime = (Number(audioProgress.value) / 100) * musicAudio.duration;
  seekingAudio = false;
});
musicAudio.addEventListener("ended", () => {
  const currentIndex = recommendedTracks.findIndex((track) => track.classList.contains("active"));
  selectTrack(recommendedTracks[(currentIndex + 1) % recommendedTracks.length]);
});

const missions = [
  { type: "drop", name: "飞坡", hint: "驶上坡顶后起跳，保持速度飞下坡", video: "飞坡.mp4", target: 67, window: 7 },
  { type: "climb", name: "跳上高地", hint: "接近高地前起跳，落到平台上", video: "跳上高地.mp4", target: 55, window: 7 },
  { type: "combat", name: "击打敌方机器人", hint: "WASD 移动 · 鼠标瞄准 · 点击发射", video: "打敌人.mp4", hits: 5 },
  { type: "ballistic", name: "抛射打基地", hint: "车位固定 · 鼠标调仰角 · 点击发射", video: "打基地.mp4", hits: 3 }
];

const heroCar = document.getElementById("heroCar");
const barrel = heroCar.querySelector(".barrel");
const arena = document.getElementById("arena");
const timingCursor = document.getElementById("timingCursor");
const sweetSpot = document.getElementById("sweetSpot");
const targetZone = document.getElementById("targetZone");
const missionHint = document.getElementById("missionHint");
const enemyLayer = document.getElementById("enemyLayer");
const projectileLayer = document.getElementById("projectileLayer");
const baseTarget = document.querySelector(".base-target");
const armorPlate = baseTarget.querySelector("span");
const timingTrack = document.querySelector(".timing-track");
const startButton = document.getElementById("startButton");
const jumpButton = document.getElementById("jumpButton");
const missionName = document.getElementById("missionName");
const scoreValue = document.getElementById("scoreValue");
const arenaMessage = document.getElementById("arenaMessage");
const controlHint = document.getElementById("controlHint");
const lifeIcons = [...document.querySelectorAll("#lives i")];
const missionDots = [...document.querySelectorAll(".mission-dots i")];
const videoCards = [...document.querySelectorAll(".video-card")];

let missionIndex = 0;
let lives = 3;
let running = false;
let animationFrame = 0;
let startedAt = 0;
let position = 0;
let hitCount = 0;
let aimAngle = -18;
let carX = 0;
let carY = 0;
let enemies = [];
let projectiles = [];
const keys = new Set();
const BALLISTIC_SPEED = 680;
const GRAVITY = 360;
const BARREL_LENGTH = 48;

function setMission(index) {
  const mission = missions[index];
  missionName.textContent = mission.name;
  missionHint.textContent = mission.hint;
  arena.className = `arena mode-${mission.type === "climb" ? "high" : mission.type === "drop" ? "jump" : mission.type === "combat" ? "spin" : "base"}`;
  timingTrack.hidden = mission.type === "combat" || mission.type === "ballistic";
  controlHint.textContent = mission.type === "combat" ? "WASD + 鼠标 + 点击" : mission.type === "ballistic" ? "鼠标调仰角 + 点击" : "空格 / 起跳按钮";
  if (mission.target) {
    sweetSpot.style.left = `${mission.target - mission.window}%`;
    sweetSpot.style.width = `${mission.window * 2}%`;
    targetZone.style.left = `${mission.target - mission.window}%`;
    targetZone.style.width = `${mission.window * 2}%`;
  }
  missionDots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
    dot.classList.toggle("done", i < index);
  });
  resetArena();
}

function placeCar(x, y, rotation = 0) {
  carX = x;
  carY = y;
  heroCar.style.left = `${x}px`;
  heroCar.style.bottom = `${y}px`;
  heroCar.style.transform = `rotate(${rotation}deg)`;
}

function resetArena() {
  cancelAnimationFrame(animationFrame);
  running = false;
  position = 0;
  hitCount = 0;
  enemies = [];
  projectiles = [];
  enemyLayer.innerHTML = "";
  projectileLayer.innerHTML = "";
  baseTarget.classList.remove("hit", "destroyed");
  heroCar.className = "hero-car";
  barrel.style.transform = "rotate(-8deg)";
  timingCursor.style.left = "0%";
  const width = arena.clientWidth || 900;
  if (missionIndex === 0) placeCar(width * .06, 62);
  else if (missionIndex === 1) placeCar(width * .06, 62);
  else if (missionIndex === 2) placeCar(width * .22, 62);
  else placeCar(width * .08, 62);
  startButton.disabled = missionIndex >= missions.length;
  startButton.textContent = missionIndex >= missions.length ? "全部完成" : "开始";
  jumpButton.disabled = true;
  jumpButton.textContent = missionIndex < 2 ? "起跳" : "开火";
}

function startRun() {
  if (running || missionIndex >= missions.length) return;
  running = true;
  startedAt = performance.now();
  startButton.disabled = true;
  jumpButton.disabled = false;
  scoreValue.textContent = "--";
  heroCar.classList.add("running");
  if (missionIndex < 2) arenaMessage.textContent = "ACCELERATING";
  if (missionIndex === 2) {
    arenaMessage.textContent = "TRACK TARGETS";
    scoreValue.textContent = `0/${missions[2].hits}`;
    spawnEnemies();
  }
  if (missionIndex === 3) {
    arenaMessage.textContent = "ADJUST ANGLE";
    scoreValue.textContent = `0/${missions[3].hits}`;
    drawTrajectory();
  }
  animationFrame = requestAnimationFrame(gameLoop);
}

function gameLoop(now) {
  if (!running) return;
  const dt = Math.min(32, now - (gameLoop.last || now)) / 1000;
  gameLoop.last = now;
  if (missionIndex < 2) updateApproach(now);
  else if (missionIndex === 2) updateCombat(dt);
  else updateProjectiles(dt, true);
  animationFrame = requestAnimationFrame(gameLoop);
}

function updateApproach(now) {
  position = Math.min(((now - startedAt) / 2700) * 100, 100);
  timingCursor.style.left = `${position}%`;
  const width = arena.clientWidth;
  const x = width * (.06 + position * .0082);
  let y = 62;
  let rotation = 0;
  if (missionIndex === 0 && position > 54) {
    const slope = Math.min(1, (position - 54) / 15);
    y += slope * 38;
    rotation = -22 * slope;
  }
  placeCar(x, y, rotation);
  if (position >= 100) failMission("错过起跳点");
}

function triggerAction() {
  if (!running) return;
  if (missionIndex < 2) attemptJump();
  else fireProjectile(missionIndex === 3);
}

function attemptJump() {
  const mission = missions[missionIndex];
  const distance = Math.abs(position - mission.target);
  cancelAnimationFrame(animationFrame);
  jumpButton.disabled = true;
  heroCar.classList.remove("running");
  animateJump(distance <= mission.window, distance);
}

function animateJump(success, distance) {
  const startX = carX;
  const startY = carY;
  const width = arena.clientWidth;
  const destinationX = missionIndex === 0 ? width * .9 : width * .78;
  const destinationY = missionIndex === 0 ? 62 : 151;
  const duration = 1050;
  const began = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - began) / duration);
    const x = startX + (destinationX - startX) * t;
    const arc = Math.sin(Math.PI * t) * (missionIndex === 0 ? 64 : 128);
    const y = startY + (destinationY - startY) * t + arc;
    placeCar(x, y, -15 + t * 18);
    if (t < 1) {
      animationFrame = requestAnimationFrame(frame);
    } else if (success) {
      const sync = Math.max(70, Math.round(100 - distance * 4));
      scoreValue.textContent = `${sync}%`;
      completeMission(missionIndex === 0 ? "坡下着陆" : "登上高地");
    } else {
      failMission(missionIndex === 0 ? "落点失控" : "撞上高地");
    }
  }
  animationFrame = requestAnimationFrame(frame);
}

function spawnEnemies() {
  enemyLayer.innerHTML = "";
  enemies = Array.from({ length: 3 }, (_, index) => {
    const el = document.createElement("span");
    el.className = "enemy";
    enemyLayer.appendChild(el);
    return { el, x: arena.clientWidth * (.55 + index * .13), y: 105 + index * 48, vx: (index % 2 ? -1 : 1) * (55 + index * 12), vy: index % 2 ? 38 : -32 };
  });
}

function updateCombat(dt) {
  const speed = 175;
  if (keys.has("KeyA")) carX -= speed * dt;
  if (keys.has("KeyD")) carX += speed * dt;
  if (keys.has("KeyW")) carY += speed * dt;
  if (keys.has("KeyS")) carY -= speed * dt;
  carX = Math.max(8, Math.min(arena.clientWidth - 92, carX));
  carY = Math.max(62, Math.min(arena.clientHeight - 65, carY));
  placeCar(carX, carY);
  enemies.forEach((enemy) => {
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
    if (enemy.x < arena.clientWidth * .42 || enemy.x > arena.clientWidth - 28) enemy.vx *= -1;
    if (enemy.y < 55 || enemy.y > arena.clientHeight - 42) enemy.vy *= -1;
    enemy.el.style.left = `${enemy.x}px`;
    enemy.el.style.bottom = `${enemy.y}px`;
  });
  updateProjectiles(dt, false);
}

function aimFromPointer(event) {
  if (!running || missionIndex < 2) return;
  const rect = arena.getBoundingClientRect();
  const pivot = getBarrelPivot();
  const pivotX = rect.left + pivot.x;
  const pivotY = rect.bottom - pivot.y;
  aimAngle = Math.atan2(event.clientY - pivotY, event.clientX - pivotX) * 180 / Math.PI;
  aimAngle = Math.max(-75, Math.min(18, aimAngle));
  barrel.style.transform = `rotate(${aimAngle}deg)`;
  if (missionIndex === 3) drawTrajectory();
}

function getBarrelPivot() {
  return { x: carX + 32, y: carY + 44 };
}

function getMuzzlePosition() {
  const pivot = getBarrelPivot();
  const radians = aimAngle * Math.PI / 180;
  return {
    x: pivot.x + Math.cos(radians) * BARREL_LENGTH,
    y: pivot.y - Math.sin(radians) * BARREL_LENGTH
  };
}

function fireProjectile(ballistic) {
  const radians = aimAngle * Math.PI / 180;
  const speed = ballistic ? BALLISTIC_SPEED : 620;
  const muzzle = getMuzzlePosition();
  const el = document.createElement("i");
  el.className = "projectile";
  projectileLayer.appendChild(el);
  el.style.left = `${muzzle.x}px`;
  el.style.bottom = `${muzzle.y}px`;
  projectiles.push({ el, x: muzzle.x, y: muzzle.y, vx: Math.cos(radians) * speed, vy: -Math.sin(radians) * speed, ballistic });
  heroCar.classList.add("firing");
  setTimeout(() => heroCar.classList.remove("firing"), 100);
}

function updateProjectiles(dt, gravityOn) {
  projectiles = projectiles.filter((shot) => {
    if (shot.ballistic || gravityOn) shot.vy -= GRAVITY * dt;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.el.style.left = `${shot.x}px`;
    shot.el.style.bottom = `${shot.y}px`;
    let hit = false;
    if (missionIndex === 2) {
      const enemy = enemies.find((item) => Math.hypot(item.x - shot.x, item.y - shot.y) < 32);
      if (enemy) {
        hit = true;
        enemy.el.classList.add("shot");
        enemies = enemies.filter((item) => item !== enemy);
        setTimeout(() => { enemy.el.remove(); spawnReplacementEnemy(); }, 220);
        registerHit(missions[2].hits, "TARGETS CLEAR");
      }
    } else if (missionIndex === 3) {
      const arenaRect = arena.getBoundingClientRect();
      const armorRect = armorPlate.getBoundingClientRect();
      const armor = {
        left: armorRect.left - arenaRect.left,
        right: armorRect.right - arenaRect.left,
        bottom: arenaRect.bottom - armorRect.bottom,
        top: arenaRect.bottom - armorRect.top
      };
      if (shot.x >= armor.left && shot.x <= armor.right && shot.y >= armor.bottom && shot.y <= armor.top) {
        hit = true;
        baseTarget.classList.remove("hit");
        void baseTarget.offsetWidth;
        baseTarget.classList.add("hit");
        registerHit(missions[3].hits, "BASE DOWN");
      }
    }
    const outside = shot.x > arena.clientWidth + 20 || shot.x < -20 || shot.y < 45 || shot.y > arena.clientHeight + 30;
    if (hit || outside) shot.el.remove();
    return !hit && !outside;
  });
}

function spawnReplacementEnemy() {
  if (!running || missionIndex !== 2 || hitCount >= missions[2].hits) return;
  const el = document.createElement("span");
  el.className = "enemy";
  enemyLayer.appendChild(el);
  enemies.push({ el, x: arena.clientWidth * .82, y: 100 + Math.random() * 140, vx: -85, vy: 45 });
}

function registerHit(required, message) {
  hitCount += 1;
  scoreValue.textContent = `${hitCount}/${required}`;
  if (hitCount === required) {
    jumpButton.disabled = true;
    if (missionIndex === 3) baseTarget.classList.add("destroyed");
    setTimeout(() => completeMission(message), 300);
  }
}

function drawTrajectory() {
  projectileLayer.querySelectorAll(".trajectory-dot").forEach((dot) => dot.remove());
  if (missionIndex !== 3) return;
  const radians = aimAngle * Math.PI / 180;
  const muzzle = getMuzzlePosition();
  for (let t = .12; t < 2.2; t += .12) {
    const dot = document.createElement("i");
    dot.className = "trajectory-dot";
    dot.style.left = `${muzzle.x + Math.cos(radians) * BALLISTIC_SPEED * t}px`;
    dot.style.bottom = `${muzzle.y + (-Math.sin(radians) * BALLISTIC_SPEED) * t - .5 * GRAVITY * t * t}px`;
    projectileLayer.appendChild(dot);
  }
}

function completeMission(message) {
  if (!running) return;
  running = false;
  cancelAnimationFrame(animationFrame);
  arenaMessage.textContent = message;
  jumpButton.disabled = true;
  unlockVideo(missionIndex);
  setTimeout(() => {
    missionIndex += 1;
    if (missionIndex < missions.length) {
      setMission(missionIndex);
      arenaMessage.textContent = "NEXT MISSION";
    } else {
      missionDots.forEach((dot) => { dot.classList.remove("active"); dot.classList.add("done"); });
      arenaMessage.textContent = "ALL CLEAR";
      resetArena();
    }
  }, 900);
}

function failMission(message) {
  if (!running) return;
  running = false;
  cancelAnimationFrame(animationFrame);
  lives -= 1;
  scoreValue.textContent = "MISS";
  arenaMessage.textContent = lives ? message : "反向飞坡！";
  heroCar.classList.remove("running");
  heroCar.classList.add("crash");
  jumpButton.disabled = true;
  lifeIcons.forEach((icon, index) => icon.classList.toggle("lost", index >= lives));
  setTimeout(() => {
    if (lives <= 0) {
      lives = 3;
      openVideo("反飞坡.mp4", "隐藏记录：反向飞坡");
      lifeIcons.forEach((icon) => icon.classList.remove("lost"));
    }
    resetArena();
  }, 900);
}

function unlockVideo(index) {
  const card = videoCards[index];
  card.classList.remove("locked");
  card.disabled = false;
  card.querySelector("small").textContent = "PLAY RECORD";
}

const videoDialog = document.getElementById("videoDialog");
const fieldVideo = document.getElementById("fieldVideo");
const dialogTitle = document.getElementById("dialogTitle");
function openVideo(source, title) {
  fieldVideo.src = source;
  dialogTitle.textContent = title;
  videoDialog.showModal();
  fieldVideo.play().catch(() => {});
}
videoCards.forEach((card) => card.addEventListener("click", () => openVideo(card.dataset.video, card.querySelector("b").textContent)));
document.getElementById("dialogClose").addEventListener("click", () => videoDialog.close());
videoDialog.addEventListener("close", () => { fieldVideo.pause(); fieldVideo.removeAttribute("src"); fieldVideo.load(); });
videoDialog.addEventListener("click", (event) => { if (event.target === videoDialog) videoDialog.close(); });

startButton.addEventListener("click", startRun);
jumpButton.addEventListener("click", triggerAction);
arena.addEventListener("pointermove", aimFromPointer);
arena.addEventListener("click", (event) => {
  if (missionIndex >= 2 && running && !event.target.closest("button")) triggerAction();
});
document.addEventListener("keydown", (event) => {
  if (videoDialog.open) return;
  if (["KeyW", "KeyA", "KeyS", "KeyD"].includes(event.code)) {
    keys.add(event.code);
    event.preventDefault();
  }
  if (event.code === "Space") {
    event.preventDefault();
    if (running) triggerAction(); else startRun();
  }
});
document.addEventListener("keyup", (event) => keys.delete(event.code));
window.addEventListener("blur", () => keys.clear());

setMission(0);
