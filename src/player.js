"use strict";

const availableTracks = new Set(window.giftAudioTracks);
const status = document.getElementById("audio-status");
let currentPlayer;
let count = 0;

for (const item of document.querySelectorAll("[data-track]")) {
  const number = item.dataset.track;
  if (!availableTracks.has(number)) continue;

  const track = item.querySelector(".track");
  const title = track.querySelector(".title").textContent;
  const player = document.createElement("audio");
  player.className = "track-player";
  player.controls = true;
  player.preload = "none";
  player.setAttribute("aria-label", title);
  player.src = `assets/audio/${number}.mp3`;
  player.addEventListener("play", () => {
    if (currentPlayer && currentPlayer !== player) currentPlayer.pause();
    currentPlayer = player;
  });
  player.addEventListener("error", () => {
    const message = document.createElement("p");
    message.className = "track-error";
    message.setAttribute("role", "status");
    message.textContent = "Аудиозапись не загрузилась.";
    player.replaceWith(message);
  }, { once: true });

  track.append(player);
  count += 1;
}

if (count === 20) status.hidden = true;
else if (count > 0) status.textContent = `Доступно аудиозаписей: ${count} из 20.`;
