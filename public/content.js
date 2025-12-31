let audioCtx;
let source;
let gainNode;
let bassNode;
let compressor;
let lastLevels = null;

function initAudio(element) {
  if (audioCtx) return;

  element.crossOrigin = "anonymous";

  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  source = audioCtx.createMediaElementSource(element);

  gainNode = audioCtx.createGain();

  bassNode = audioCtx.createBiquadFilter();
  bassNode.type = "lowshelf";
  bassNode.frequency.value = 150;

  compressor = audioCtx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-24, audioCtx.currentTime);
  compressor.knee.setValueAtTime(40, audioCtx.currentTime);
  compressor.ratio.setValueAtTime(12, audioCtx.currentTime);
  compressor.attack.setValueAtTime(0, audioCtx.currentTime);
  compressor.release.setValueAtTime(0.25, audioCtx.currentTime);

  source.connect(bassNode);
  bassNode.connect(gainNode);
  gainNode.connect(compressor);
  compressor.connect(audioCtx.destination);
}

function applyLevels(data) {
  lastLevels = data;
  const media = document.querySelector("video") || document.querySelector("audio");
  if (!media) return;

  initAudio(media);

  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;
  gainNode.gain.setTargetAtTime(data.volume / 100, now, 0.1);
  bassNode.gain.setTargetAtTime((data.bass - 100) / 2, now, 0.1);
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "SET_AUDIO_LEVELS") {
    applyLevels(request.data);
    if (sendResponse) sendResponse({ ok: true });
  }
  return true;
});

chrome.storage.local.get(["audioLevels"], (result) => {
  if (result.audioLevels) {
    lastLevels = result.audioLevels;
    setTimeout(() => applyLevels(result.audioLevels), 1000);
  }
});

const observer = new MutationObserver(() => {
  if (!lastLevels) return;
  const media = document.querySelector("video") || document.querySelector("audio");
  if (media) {
    applyLevels(lastLevels);
  }
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
});