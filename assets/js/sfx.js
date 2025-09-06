/* Simple WebAudio SFX helper */
"use strict";

window.SFX = (function () {
  const ctx = (typeof window.AudioContext !== "undefined")
    ? new AudioContext()
    : (typeof window.webkitAudioContext !== "undefined" ? new webkitAudioContext() : null);

  let enabled = true;
  function setEnabled(on) { enabled = !!on; }
  function isEnabled() { return enabled && !!ctx; }

  function bleep({ freq = 440, duration = 0.08, type = "sine", volume = 0.2 }) {
    if (!isEnabled()) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function pop() { bleep({ freq: 660, duration: 0.06, type: "triangle", volume: 0.15 }); }
  function drop() { bleep({ freq: 180, duration: 0.16, type: "sawtooth", volume: 0.12 }); }
  function bounce() { bleep({ freq: 520, duration: 0.05, type: "square", volume: 0.08 }); }
  function level() { bleep({ freq: 880, duration: 0.2, type: "sine", volume: 0.18 }); }
  function over() { bleep({ freq: 120, duration: 0.6, type: "sawtooth", volume: 0.18 }); }

  function resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); }

  return { setEnabled, isEnabled, pop, drop, bounce, level, over, resume };
})();


