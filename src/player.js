"use strict";

const availableTracks = new Set(window.giftAudioTracks);
const status = document.getElementById("audio-status");
const record = document.querySelector(".record");
let currentPlayer;
let count = 0;

for (const item of document.querySelectorAll("[data-track]")) {
  const number = item.dataset.track;
  const track = item.querySelector(".track");
  const title = track.querySelector(".title img").alt;
  const cover = track.querySelector(".cover");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "cover track-toggle";
  button.append(cover.firstElementChild);
  cover.replaceWith(button);

  const icon = document.createElement("img");
  icon.className = "track-play-icon";
  icon.alt = "";
  button.append(icon);

  if (!availableTracks.has(number)) {
    icon.src = "assets/2-play.svg";
    button.disabled = true;
    button.setAttribute("aria-label", `Аудиозапись пока недоступна: ${title}`);
    button.title = "Аудиозапись пока недоступна";
    continue;
  }

  const player = new Audio();
  player.preload = "none";
  player.src = `assets/audio/${number}.mp3`;

  const progress = document.createElement("progress");
  progress.className = "track-progress";
  progress.max = 1;
  progress.value = 0;
  progress.setAttribute("aria-label", `Ход воспроизведения: ${title}`);
  progress.hidden = true;
  track.append(progress);

  const message = document.createElement("p");
  message.className = "track-error";
  message.setAttribute("role", "status");
  message.hidden = true;
  track.append(message);

  function updateButton() {
    const playing = !player.paused && !player.ended;
    icon.src = playing ? "assets/2-pause.svg" : "assets/2-play.svg";
    button.setAttribute("aria-label", `${playing ? "Пауза" : "Воспроизвести"}: ${title}`);
    track.classList.toggle("is-playing", playing);
    progress.hidden = player.ended || (player.paused && player.currentTime === 0);
  }

  function updateProgress() {
    progress.value = Number.isFinite(player.duration) && player.duration > 0
      ? player.currentTime / player.duration
      : 0;
  }

  async function togglePlayback() {
    if (!player.paused) {
      player.pause();
      return;
    }
    message.hidden = true;
    if (currentPlayer && currentPlayer !== player) currentPlayer.pause();
    currentPlayer = player;
    record.classList.remove("is-spinning");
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
      record.classList.toggle("is-spinning", event.type === "playing" && !player.paused);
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
