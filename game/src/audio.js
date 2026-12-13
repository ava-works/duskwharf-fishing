// Small synthesised harbour sounds. No audio files, nothing to load.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur + 0.02);
}

function noiseBurst(dur, gain, filterFreq) {
  const ac = ensure();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast() { noiseBurst(0.35, 0.12, 900); },
  plop() { tone(320, 0.18, "sine", 0.16, 90); noiseBurst(0.12, 0.08, 500); },
  nibble() { tone(660, 0.07, "sine", 0.05); },
  bite() { tone(880, 0.12, "triangle", 0.14); setTimeout(() => tone(1174, 0.16, "triangle", 0.14), 90); },
  hook() { noiseBurst(0.2, 0.16, 1400); tone(196, 0.2, "triangle", 0.12, 147); },
  reelClick() { noiseBurst(0.03, 0.045, 2600); },
  splash() { noiseBurst(0.4, 0.18, 700); },
  snap() { tone(1400, 0.09, "square", 0.08, 300); noiseBurst(0.15, 0.12, 2000); },
  landed() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.12), i * 110)); },
  coin() { tone(1568, 0.1, "sine", 0.09); setTimeout(() => tone(2093, 0.18, "sine", 0.09), 70); },
  buy() { tone(784, 0.1, "triangle", 0.1); setTimeout(() => tone(1046, 0.16, "triangle", 0.1), 80); },
  denied() { tone(220, 0.16, "triangle", 0.09, 185); },
};
