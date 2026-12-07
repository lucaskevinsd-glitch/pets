// Zero-cost sound for 云宠小窝: a gentle generative soundscape and tiny
// interaction effects, all synthesized live with WebAudio — no audio
// files, no downloads, nothing to license, no paid APIs.
//
// Two independent preferences live in localStorage:
//   · music (ycxw-music) — the background soundscape. ON by default,
//     but it only ever starts inside a real user gesture (autoplay
//     policies and good manners agree), fading in over two seconds.
//   · sfx (ycxw-sfx) — the little interaction sounds. OFF by default,
//     exactly as in v2; the player opts in on the profile page.
// The speaker button on the home header is a master mute (ycxw-muted):
// one tap silences the pad, the rain and the chimes and every effect;
// tapping again resumes the tune that was playing, mid-phrase — the
// progression state is kept, never restarted from the top.
//
// The music itself is three layers over a slowly rotating tune:
//   1. a pad of detuned triangles through a lowpass, changing chord
//      every 15–30 s with a 3 s crossfade;
//   2. soft rain/wind — a looped 4 s white-noise buffer through a
//      slowly wandering bandpass, kept at a whisper (gain ≈ 0.05);
//   3. sparse pentatonic wind chimes, one note every 3–8 s.
// Every 60–90 s the tune rotates: the root moves up a fifth or the
// mode changes and the chime density shifts with it, so it feels like
// a new little song rather than one loop. When the page goes to the
// background the scheduler pauses; it resumes when the player returns.

const MUSIC_KEY = "ycxw-music";
const SFX_KEY = "ycxw-sfx";
const MUTE_KEY = "ycxw-muted";
const LEGACY_KEY = "ycxw-sound"; // v2's single combined switch

function readPref(key: string): boolean | null {
  try {
    const v = window.localStorage.getItem(key);
    return v === null ? null : v === "1";
  } catch {
    return null;
  }
}

function writePref(key: string, on: boolean) {
  try {
    window.localStorage.setItem(key, on ? "1" : "0");
  } catch { /* private mode: the choice still holds for the session */ }
}

let musicPref: boolean | null = null;
let sfxPref: boolean | null = null;
let mutedPref: boolean | null = null;

export function musicEnabled(): boolean {
  if (musicPref === null) {
    // v2 migration: an explicit legacy choice wins; otherwise the
    // brief's default — music on (after the first gesture).
    musicPref = readPref(MUSIC_KEY) ?? readPref(LEGACY_KEY) ?? true;
  }
  return musicPref;
}

export function sfxEnabled(): boolean {
  if (sfxPref === null) {
    // v2 migration: whoever had the old switch on keeps their effects;
    // everyone else keeps v2's default — effects off until opted in.
    sfxPref = readPref(SFX_KEY) ?? (readPref(LEGACY_KEY) === true);
  }
  return sfxPref;
}

export function isMuted(): boolean {
  if (mutedPref === null) mutedPref = readPref(MUTE_KEY) ?? false;
  return mutedPref;
}

/** True when something could actually be heard right now. */
export function soundAudible(): boolean {
  return !isMuted() && (musicEnabled() || sfxEnabled());
}

/** Whether the background music can actually be heard right now: its
 *  own switch is on AND the master mute is off. The profile card's
 *  music switch shows this — the same state the home header's speaker
 *  button speaks for — so the two controls can never disagree about
 *  whether the music is playing. */
export function musicAudible(): boolean {
  return musicEnabled() && !isMuted();
}

/** Whether interaction effects can actually be heard right now: their
 *  own switch is on AND the master mute is off. The profile card's
 *  effects switch shows this, for the same reason as the music one. */
export function sfxAudible(): boolean {
  return sfxEnabled() && !isMuted();
}

// ---------- Audio graph ----------

let actx: AudioContext | null = null;
let master: GainNode | null = null;
let musicBus: GainNode | null = null;
let unlocked = false; // a real gesture has resumed the context at least once

const MASTER_LEVEL = 0.3; // the brief's gentle default loudness

function ensureContext(fromGesture: boolean): AudioContext | null {
  try {
    if (!actx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
      master = actx.createGain();
      master.gain.value = 0;
      master.connect(actx.destination);
      musicBus = actx.createGain();
      musicBus.gain.value = 1;
      musicBus.connect(master);
    }
    // The context is only ever resumed inside a genuine user gesture's
    // synchronous call stack — never from a timer or a fetch callback.
    if (fromGesture && actx.state === "suspended") {
      void actx.resume().then(() => { if (actx && actx.state === "running") unlocked = true; });
    }
    return actx;
  } catch {
    return null;
  }
}

function rampMaster(to: number, seconds: number) {
  if (!actx || !master) return;
  const t = actx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(to, t + seconds);
}

/** Keep the master fader where the current preferences say it belongs. */
function refreshMaster(seconds = 0.8) {
  if (!actx || !master) return;
  const target = !isMuted() && (engineOn || sfxEnabled()) ? MASTER_LEVEL : 0;
  rampMaster(target, seconds);
}

// ---------- The tune: modes, roots, progressions ----------

// Chord voicings as semitone offsets from the current root; the pad
// plays them low and soft, so the exact flavour stays gentle.
const MODES: { chords: number[][]; penta: number[] }[] = [
  { // ionian — the original lullaby: Cmaj7 · Am7 · Fmaj7 · G
    chords: [[0, 7, 11, 16], [-3, 4, 7, 12], [-7, 5, 9, 16], [-5, 7, 11, 14]],
    penta: [12, 14, 16, 19, 21, 24],
  },
  { // dorian — a duskier, rainier turn: i · IV · ♭VII · v
    chords: [[0, 3, 7, 10], [5, 9, 12, 17], [-2, 2, 5, 9], [7, 10, 14, 17]],
    penta: [12, 15, 19, 21, 24, 27],
  },
  { // lydian — bright and floaty: I · II · vi · iii
    chords: [[0, 7, 11, 18], [2, 6, 9, 14], [-3, 4, 7, 12], [4, 7, 11, 16]],
    penta: [12, 14, 16, 18, 21, 24],
  },
];
const BASE_ROOT = 130.81; // C3

let rootHz = BASE_ROOT;
let modeIdx = 0;
let chordStep = 0;
let chimeDensity = 1; // >1: chimes come more often; <1: sparser

const freqAt = (semitones: number) => rootHz * Math.pow(2, semitones / 12);

// ---------- Pad layer ----------

type PadVoice = { oscs: OscillatorNode[]; gain: GainNode };
let padVoice: PadVoice | null = null;
let chordTimer: ReturnType<typeof setTimeout> | null = null;

function startChord(semitones: number[], fadeIn: number) {
  if (!actx || !musicBus) return;
  const t = actx.currentTime;
  const gain = actx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(1, t + fadeIn);
  const filter = actx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  filter.connect(gain).connect(musicBus);
  const oscs: OscillatorNode[] = [];
  for (const semi of semitones) {
    // Two detuned triangles per note — a soft, breathing chorus.
    for (const detune of [-6, 5]) {
      const osc = actx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freqAt(semi);
      osc.detune.value = detune + (Math.random() - 0.5) * 3;
      const og = actx.createGain();
      og.gain.value = 0.021;
      osc.connect(og).connect(filter);
      osc.start(t);
      oscs.push(osc);
    }
  }
  padVoice = { oscs, gain };
}

function stopChord(fadeOut: number) {
  if (!actx || !padVoice) return;
  const voice = padVoice;
  padVoice = null;
  const t = actx.currentTime;
  voice.gain.gain.cancelScheduledValues(t);
  voice.gain.gain.setValueAtTime(voice.gain.gain.value, t);
  voice.gain.gain.linearRampToValueAtTime(0, t + fadeOut);
  for (const osc of voice.oscs) {
    try { osc.stop(t + fadeOut + 0.1); } catch { /* already stopped */ }
  }
}

/** Crossfade into the next chord of the current tune. */
function advanceChord() {
  if (!engineOn) return;
  const mode = MODES[modeIdx] as (typeof MODES)[number];
  const chord = mode.chords[chordStep % mode.chords.length] as number[];
  chordStep += 1;
  const previous = padVoice;
  startChord(chord, 3);
  if (previous) {
    // The old chord bows out over the same 3 seconds the new one enters.
    const voice = previous;
    if (actx) {
      const t = actx.currentTime;
      voice.gain.gain.cancelScheduledValues(t);
      voice.gain.gain.setValueAtTime(voice.gain.gain.value, t);
      voice.gain.gain.linearRampToValueAtTime(0, t + 3);
      for (const osc of voice.oscs) {
        try { osc.stop(t + 3.1); } catch { /* already stopped */ }
      }
    }
  }
  // Each chord breathes for 15–30 s before the next one arrives.
  chordTimer = setTimeout(advanceChord, 15000 + Math.random() * 15000);
}

// ---------- Rain / wind layer ----------

let rainNodes: { src: AudioBufferSourceNode; gain: GainNode; lfo: OscillatorNode } | null = null;

function startRain() {
  if (!actx || !musicBus || rainNodes) return;
  const c = actx;
  const len = Math.floor(c.sampleRate * 4); // the 4-second noise loop
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 620;
  filter.Q.value = 0.45;
  // A slow wander of the filter makes the rain breathe like wind.
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 190;
  lfo.connect(lfoGain).connect(filter.frequency);
  const gain = c.createGain();
  const t = c.currentTime;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.05, t + 3); // a whisper, per the brief
  src.connect(filter).connect(gain).connect(musicBus);
  src.start(t);
  lfo.start(t);
  rainNodes = { src, gain, lfo };
}

function stopRain(fade = 0.5) {
  if (!actx || !rainNodes) return;
  const nodes = rainNodes;
  rainNodes = null;
  const t = actx.currentTime;
  nodes.gain.gain.cancelScheduledValues(t);
  nodes.gain.gain.setValueAtTime(nodes.gain.gain.value, t);
  nodes.gain.gain.linearRampToValueAtTime(0, t + fade);
  try { nodes.src.stop(t + fade + 0.1); nodes.lfo.stop(t + fade + 0.1); } catch { /* already stopped */ }
}

// ---------- Wind chimes ----------

let chimeTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleChime() {
  if (!engineOn) return;
  // One note every 3–8 s, stretched or squeezed by the tune's density.
  const wait = (3000 + Math.random() * 5000) / chimeDensity;
  chimeTimer = setTimeout(() => {
    if (!actx || !musicBus || !engineOn) return;
    const mode = MODES[modeIdx] as (typeof MODES)[number];
    const semi = mode.penta[Math.floor(Math.random() * mode.penta.length)] as number;
    const t = actx.currentTime;
    const osc = actx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freqAt(semi);
    const g = actx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.038, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    osc.connect(g).connect(musicBus);
    osc.start(t);
    osc.stop(t + 2.5);
    scheduleChime();
  }, wait);
}

// ---------- Rotation: a new little song every 60–90 s ----------

let rotationTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleRotation() {
  rotationTimer = setTimeout(() => {
    if (!engineOn) return;
    if (Math.random() < 0.5) {
      // Move the root up a perfect fifth, folding back down an octave
      // before it climbs out of the lullaby's cosy range.
      rootHz *= 1.5;
      if (rootHz > BASE_ROOT * 1.7) rootHz /= 2;
    } else {
      modeIdx = (modeIdx + 1 + Math.floor(Math.random() * (MODES.length - 1))) % MODES.length;
    }
    chimeDensity = [0.65, 1, 1.5][Math.floor(Math.random() * 3)] as number;
    chordStep = 0;
    // Change chord right away so the new tune is heard, crossfading
    // over 3 s like any other chord change.
    if (chordTimer) { clearTimeout(chordTimer); chordTimer = null; }
    advanceChord();
    scheduleRotation();
  }, 60000 + Math.random() * 30000);
}

// ---------- Engine start / stop ----------

let engineOn = false;
let everStarted = false;
let pausedByVisibility = false;

/** Start the engine now if the context is already running; if a
 *  gesture just asked to resume it, start as soon as the resume lands
 *  (the state flip is asynchronous in some browsers). */
function kickEngine(fromGesture: boolean) {
  const c = ensureContext(fromGesture);
  if (!c) return;
  if (c.state === "running") {
    startEngine(false);
    refreshMaster(1.2);
  } else if (fromGesture) {
    void c.resume().then(() => {
      if (c.state === "running") {
        unlocked = true;
        startEngine(false);
        refreshMaster(1.2);
      }
    });
  }
}

function startEngine(fromGesture: boolean) {
  if (engineOn || !musicEnabled() || isMuted()) return;
  const c = ensureContext(fromGesture);
  if (!c || c.state !== "running") return; // wait for a real gesture
  engineOn = true;
  // First start fades in over a full two seconds from silence; coming
  // back (unmute, returning to the tab) is a gentler, shorter swell.
  rampMaster(MASTER_LEVEL, everStarted ? 1.4 : 2);
  everStarted = true;
  startRain();
  advanceChord();
  scheduleChime();
  scheduleRotation();
}

function stopEngine(fade = 0.4) {
  if (chordTimer) { clearTimeout(chordTimer); chordTimer = null; }
  if (chimeTimer) { clearTimeout(chimeTimer); chimeTimer = null; }
  if (rotationTimer) { clearTimeout(rotationTimer); rotationTimer = null; }
  stopChord(fade);
  stopRain(fade);
  engineOn = false;
}

// Backgrounding pauses the scheduler; returning resumes the same tune.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (engineOn) {
        pausedByVisibility = true;
        stopEngine(0.3);
        rampMaster(0, 0.3);
        if (actx && actx.state === "running") void actx.suspend();
      }
    } else if (pausedByVisibility && unlocked) {
      pausedByVisibility = false;
      // The context may only resume because the player came back to
      // the page they already unlocked with a gesture; if the browser
      // still refuses, the next tap's unlockAudio picks it up.
      if (actx && actx.state === "suspended") {
        void actx.resume().then(() => { if (actx?.state === "running") startEngine(false); });
      } else {
        startEngine(false);
      }
    }
  });
}

// ---------- Public switches ----------

/** Call from any real user gesture: unlocks the context and, when the
 *  music preference is on, starts the soundscape with its slow fade. */
export function unlockAudio(): void {
  const c = ensureContext(true);
  if (!c) return;
  if (c.state === "running") unlocked = true;
  kickEngine(true);
}

/** The profile page's music switch. Called from a click, so turning
 *  music on may start it right away; turning it off bows the tune out. */
export function setMusicEnabled(on: boolean): void {
  musicPref = on;
  writePref(MUSIC_KEY, on);
  if (on) {
    if (isMuted()) { mutedPref = false; writePref(MUTE_KEY, false); }
    kickEngine(true);
  } else if (engineOn) {
    stopEngine(0.6);
    refreshMaster(0.6);
  }
}

/** The profile page's effects switch (default off, as in v2). */
export function setSfxEnabled(on: boolean): void {
  sfxPref = on;
  writePref(SFX_KEY, on);
  if (on) {
    if (isMuted()) { mutedPref = false; writePref(MUTE_KEY, false); }
    ensureContext(true);
    refreshMaster(0.8);
  } else {
    refreshMaster(0.5);
  }
}

/** The header speaker button: one tap silences everything; the next
 *  brings the same tune back, fading in where it left off. Returns
 *  whether sound is now audible. */
export function toggleMasterMute(): boolean {
  if (!isMuted() && (musicEnabled() || sfxEnabled())) {
    mutedPref = true;
    writePref(MUTE_KEY, true);
    if (engineOn) stopEngine(0.35);
    rampMaster(0, 0.35);
    return false;
  }
  mutedPref = false;
  writePref(MUTE_KEY, false);
  if (!musicEnabled() && !sfxEnabled()) {
    // Nothing is switched on at all — let the button turn the music
    // on rather than unmute into silence.
    musicPref = true;
    writePref(MUSIC_KEY, true);
  }
  kickEngine(true);
  return soundAudible();
}

// ---------- SFX: tiny synthesized moments ----------

function tone(freqFrom: number, freqTo: number, dur: number, gainPeak: number, type: OscillatorType = "sine", delay = 0) {
  if (!sfxAudible()) return;
  const c = actx;
  if (!c || !master || c.state !== "running") return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gainPeak, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur: number, freq: number, gainPeak: number, delay = 0) {
  if (!sfxAudible()) return;
  const c = actx;
  if (!c || !master || c.state !== "running") return;
  const t = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = 0.9;
  const g = c.createGain();
  g.gain.setValueAtTime(gainPeak, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t);
  src.stop(t + dur + 0.02);
}

export const sfx = {
  /** A soft bubble pop (bath bubbles, teaser pounces, taps). */
  pop() { tone(520, 940, 0.12, 0.10); },
  /** Crunching a snack: three little filtered noise bites. */
  crunch() {
    noiseBurst(0.07, 1500, 0.16);
    noiseBurst(0.06, 1200, 0.13, 0.13);
    noiseBurst(0.08, 1700, 0.11, 0.26);
  },
  /** A contented purr: a low sawtooth breathing through a tremolo. */
  purr() {
    if (!sfxAudible()) return;
    const c = actx;
    if (!c || !master || c.state !== "running") return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 52;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 240;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.15);
    g.gain.setValueAtTime(0.11, t + 1.0);
    g.gain.linearRampToValueAtTime(0, t + 1.35);
    const lfo = c.createOscillator();
    lfo.frequency.value = 23;
    const lfoGain = c.createGain();
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain).connect(g.gain);
    osc.connect(filter).connect(g).connect(master);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 1.4);
    lfo.stop(t + 1.4);
  },
  /** The little collar bell / a treasure found: a bright, short ring. */
  bell() {
    tone(1568, 1560, 0.7, 0.05);
    tone(2093, 2080, 0.45, 0.025, "sine", 0.01);
  },
  /** A warm two-note chime (bath finished, a friend greeted, a cake shared). */
  chime() {
    tone(659.25, 659.25, 0.5, 0.05);
    tone(987.77, 987.77, 0.7, 0.045, "sine", 0.12);
  },
  /** A tiny sneeze: a quick breath in, then a soft "choo". */
  sneeze() {
    noiseBurst(0.05, 900, 0.05);
    noiseBurst(0.12, 2000, 0.12, 0.09);
  },
};
