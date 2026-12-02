"use strict";

const availableTracks = new Set(window.giftAudioTracks);
const status = document.getElementById("audio-status");
const record = document.querySelector(".record");
const recordMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let recordRotation;
let recordPlaying = false;

function syncRecordRotation() {
  if (!recordPlaying || recordMotionPreference.matches) {
    recordRotation?.pause();
    return;
  }

  if (!recordRotation) {
    recordRotation = record.animate(
      [{ transform: "rotate(0turn)" }, { transform: "rotate(1turn)" }],
      { duration: 36000, iterations: Infinity, easing: "linear" },
    );
  } else {
    recordRotation.play();
  }
}

function setRecordPlaying(playing) {
  recordPlaying = playing;
  syncRecordRotation();
}

recordMotionPreference.addEventListener("change", syncRecordRotation);

let currentPlayer;
let currentProgress;
let count = 0;

for (const item of document.querySelectorAll("[data-track]")) {
  const number = item.dataset.track;
  const track = item.querySelector(".track");
  const titleElement = track.querySelector(".title");
  const lettering = titleElement.querySelector("img");
  const title = lettering?.dataset.audioTitle || lettering?.alt || titleElement.textContent.trim();
  const cover = track.querySelector(".cover");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "cover track-toggle";
  button.append(cover.firstElementChild);
  cover.replaceWith(button);

  const icon = document.createElement("img");
  icon.className = "track-play-icon play-icon";
  icon.src = "assets/2-play.svg";
  icon.alt = "";
  button.append(icon);

  if (!availableTracks.has(number)) {
    button.disabled = true;
    button.setAttribute("aria-label", `Аудиозапись пока недоступна: ${title}`);
    button.title = "Аудиозапись пока недоступна";
    continue;
  }

  const pauseIcon = document.createElement("img");
  pauseIcon.className = "track-play-icon pause-icon";
  pauseIcon.src = "assets/2-pause.svg";
  pauseIcon.alt = "";
  button.append(pauseIcon);

  const player = new Audio();
  player.preload = "none";
  player.src = `assets/audio/${number}.mp3`;

  const progress = document.createElement("input");
  progress.type = "range";
  progress.className = "track-progress";
  progress.min = 0;
  progress.max = 0;
  progress.step = 1;
  progress.value = 0;
  progress.disabled = true;
  progress.setAttribute("aria-label", `Перемотка: ${title}`);
  progress.hidden = true;
  track.append(progress);

  const message = document.createElement("p");
  message.className = "track-error";
  message.setAttribute("role", "status");
  message.hidden = true;
  track.append(message);

  function updateButton() {
    const playing = !player.paused && !player.ended;
    button.setAttribute("aria-label", `${playing ? "Пауза" : "Воспроизвести"}: ${title}`);
    track.classList.toggle("is-playing", playing);
    progress.hidden = player !== currentPlayer || player.ended;
  }

  function updateProgress() {
    const duration = Number.isFinite(player.duration) ? player.duration : 0;
    progress.disabled = duration <= 0;
    progress.max = Math.ceil(duration);
    progress.value = Math.round(player.currentTime);
    progress.style.setProperty("--played", `${duration ? player.currentTime / duration * 100 : 0}%`);
  }

  progress.addEventListener("input", () => {
    if (progress.disabled) return;
    player.currentTime = Math.min(progress.valueAsNumber, player.duration);
    updateProgress();
  });

  let pressAnimation;

  async function togglePlayback() {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pressAnimation?.cancel();
      pressAnimation = track.animate(
        [
          { transform: "scale(1)", easing: "ease-out" },
          { transform: "scale(.95)", offset: .4, easing: "ease-in-out" },
          { transform: "scale(1)" },
        ],
        { duration: 360 },
      );
    }

    if (!player.paused) {
      player.pause();
      return;
    }
    message.hidden = true;
    if (currentPlayer !== player) {
      const previousPlayer = currentPlayer;
      if (currentProgress) currentProgress.hidden = true;
      currentPlayer = player;
      currentProgress = progress;
      previousPlayer?.pause();
    }
    setRecordPlaying(false);
    try {
      await player.play();
    } catch (error) {
      if (error.name === "AbortError") return;
      message.textContent = "Аудиозапись не загрузилась. Попробуй ещё раз.";
      message.hidden = false;
    }
  }

  function updateRecord(event) {
    if (player === currentPlayer) {
      setRecordPlaying(event.type === "playing" && !player.paused);
    }
  }

  for (const event of ["playing", "pause", "ended", "waiting", "error"]) {
    player.addEventListener(event, updateRecord);
  }
  button.addEventListener("click", togglePlayback);
  for (const event of ["play", "pause", "ended"]) {
    player.addEventListener(event, updateButton);
  }
  for (const event of ["loadedmetadata", "durationchange", "timeupdate", "ended"]) {
    player.addEventListener(event, updateProgress);
  }
  updateButton();
  count += 1;
}

if (!count) status.textContent = "Аудиозаписи появятся здесь.";
