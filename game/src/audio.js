// audio.js — synthesised WebAudio sounds for Gobble Dash. No audio files.
// Every sound is built from oscillators + noise so the game stays fully offline.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, vol, lowpass, delay) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  // A turkey gobble: three fast descending warbles.
  function gobble() {
    for (let i = 0; i < 3; i++) {
      tone(520 - i * 90, 0.09, 'sawtooth', 0.10, 300 - i * 60, i * 0.09);
      tone(1040 - i * 180, 0.07, 'triangle', 0.05, 700, i * 0.09);
    }
  }

  const sounds = {
    gobble,
    jump() { tone(280, 0.18, 'sine', 0.16, 620); },
    land() { noiseBurst(0.08, 0.10, 500); },
    pickup() { tone(880, 0.09, 'triangle', 0.14); tone(1320, 0.14, 'triangle', 0.12, null, 0.08); },
    golden() { [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.12, 'triangle', 0.13, null, i * 0.07)); },
    hurt() { tone(220, 0.25, 'sawtooth', 0.18, 90); noiseBurst(0.15, 0.15, 900); },
    alarm() { tone(740, 0.12, 'square', 0.09, 740); tone(740, 0.12, 'square', 0.09, 740, 0.16); },
    knife() { tone(1400, 0.10, 'sawtooth', 0.07, 500); noiseBurst(0.08, 0.08, 3000); },
    hide() { tone(400, 0.15, 'sine', 0.08, 200); },
    caught() {
      [392, 370, 349, 311].forEach((f, i) => tone(f, 0.28, 'sawtooth', 0.14, null, i * 0.24));
      noiseBurst(0.4, 0.12, 600, 0.1);
    },
    escaped() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.15, null, i * 0.13));
      gobble();
    },
    click() { tone(600, 0.05, 'square', 0.08); },
  };

  // Cheerful banjo-ish pluck loop: a simple I–V–vi–IV walk in C major.
  const MELODY = [
    [523, 0], [659, 1], [784, 2], [659, 3],
    [587, 4], [698, 5], [880, 6], [698, 7],
    [440, 8], [523, 9], [659, 10], [523, 11],
    [392, 12], [523, 13], [587, 14], [659, 15],
  ];
  function startMusic() {
    if (musicTimer || muted) return;
    musicTimer = setInterval(() => {
      if (muted) return;
      const [freq] = MELODY[musicStep % MELODY.length];
      tone(freq, 0.22, 'triangle', 0.045);
      if (musicStep % 4 === 0) tone(freq / 2, 0.3, 'sine', 0.05);
      musicStep++;
    }, 210);
  }
  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  return {
    unlock() { ensure(); },
    play(name) { if (sounds[name]) sounds[name](); },
    toggleMute() { muted = !muted; if (muted) stopMusic(); return muted; },
    isMuted() { return muted; },
    startMusic,
    stopMusic,
  };
}
