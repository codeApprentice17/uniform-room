// Reading the room's Code 39 labels with the camera
const LIBRARY = "https://cdn.jsdelivr.net/npm/barcode-detector@3.2.6/dist/iife/ponyfill.js";

// The scanning library is only fetched when someone first scans
function loadLibrary() {
  if (window.BarcodeDetectionAPI) return Promise.resolve(window.BarcodeDetectionAPI);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = LIBRARY;
    script.crossOrigin = "anonymous";
    script.onload = () => resolve(window.BarcodeDetectionAPI);
    script.onerror = () => {
      script.remove();
      reject(new Error("The scanner could not be loaded."));
    };
    document.head.append(script);
  });
}

// How long to wait between looks, and how long a label must be out of view to count again
const PAUSE = 150;
const AWAY = 1500;
const MAX_FAILURES = 10;

// Shows the rear camera in "video" and calls onCode each time a label comes into view.
// Returns a function that turns the camera off.
export async function startScanner(video, onCode, onError) {
  const { BarcodeDetector } = await loadLibrary();
  const detector = new BarcodeDetector({ formats: ["code_39"] });
  // Phones give a small picture unless asked, too coarse for the thin bars
  const camera = { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } };
  const stream = await navigator.mediaDevices.getUserMedia({ video: camera });

  let done = false;
  let timer;
  const stop = () => {
    done = true;
    clearTimeout(timer);
    stream.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
  };

  try {
    video.srcObject = stream;
    await video.play();
  } catch (error) {
    stop();
    throw error;
  }

  const lastSeen = new Map();
  let failures = 0;
  async function look() {
    if (done) return;
    if (video.readyState >= 2) {
      try {
        for (const { rawValue } of await detector.detect(video)) {
          const before = lastSeen.get(rawValue);
          lastSeen.set(rawValue, Date.now());
          if (!done && (before === undefined || Date.now() - before > AWAY)) onCode(rawValue);
        }
        failures = 0;
      } catch (error) {
        failures += 1;
        if (failures >= MAX_FAILURES && !done) {
          console.warn("Could not read the camera picture:", error);
          stop();
          onError(error);
          return;
        }
      }
    }
    if (!done) timer = setTimeout(look, PAUSE);
  }
  look();
  return stop;
}
