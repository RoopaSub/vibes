// Calm music for the breathing lotus. It is original to this site: the browser makes every
// sound from the notes below, so there is no recording or sample from anyone else.

const D3 = 146.83, A3 = 220, D4 = 293.66, FS4 = 369.99, A4 = 440, B4 = 493.88, D5 = 587.33, E5 = 659.26, FS5 = 739.99;
/** One pair of slow notes for each breath: [breathing in, breathing out]. */
const TUNE: [number[], number[]][] = [
  [[A4, D5], [B4, A4]], [[A4, E5], [D5, B4]], [[D5, FS5], [E5, D5]],
  [[B4, E5], [D5, A4]], [[A4, D5], [B4, FS4]], [[FS4, A4], [E5, D5]],
];

/** A soft hall, made from fading noise. */
function hall(ctx: BaseAudioContext) {
  const length = Math.floor(ctx.sampleRate * 3), buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side);
    let soft = 0;
    for (let i = 0; i < length; i++) {
      soft += ((Math.random() * 2 - 1) - soft) * 0.25;
      data[i] = soft * Math.min(1, i / 800) * (1 - i / length) ** 3;
    }
  }
  const node = ctx.createConvolver();
  node.buffer = buffer;
  return node;
}

export function calmMusic(ctx: BaseAudioContext, on: boolean) {
  const master = ctx.createGain(), mix = ctx.createGain(), room = hall(ctx), wet = ctx.createGain();
  const begin = ctx.currentTime;
  master.gain.setValueAtTime(0, begin);
  master.gain.setTargetAtTime(on ? 1 : 0, begin, 0.8);
  wet.gain.value = 0.7;
  mix.connect(master);
  mix.connect(room).connect(wet).connect(master);
  master.connect(ctx.destination);

  // The drone: three notes, each made of two voices a hair apart, so it moves gently.
  const warmth = ctx.createBiquadFilter(), swell = ctx.createGain(), voices: OscillatorNode[] = [];
  warmth.type = 'lowpass';
  warmth.frequency.value = 420;
  swell.gain.value = 0.35;
  warmth.connect(swell).connect(mix);
  for (const [pitch, level] of [[D3, 0.09], [A3, 0.07], [D4, 0.05]]) {
    for (const drift of [-4, 4]) {
      const voice = ctx.createOscillator(), gain = ctx.createGain();
      voice.type = 'triangle';
      voice.frequency.value = pitch;
      voice.detune.value = drift;
      gain.gain.value = level;
      voice.connect(gain).connect(warmth);
      voice.start(begin);
      voices.push(voice);
    }
  }

  function tone(pitch: number, level: number, rise: number, fade: number, at: number) {
    const voice = ctx.createOscillator(), gain = ctx.createGain();
    voice.frequency.value = pitch;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + rise);
    gain.gain.setTargetAtTime(0, at + rise, fade / 5);
    voice.connect(gain).connect(mix);
    voice.start(at);
    voice.stop(at + rise + fade * 1.6);
  }
  /** A singing bowl: one low note with quieter, faster-fading ones above it. */
  function bowl(pitch: number, at: number) {
    tone(pitch, 0.075, 0.03, 6, at);
    tone(pitch * 1.004, 0.045, 0.03, 6, at);
    tone(pitch * 2.76, 0.02, 0.02, 3, at);
    tone(pitch * 5.4, 0.005, 0.02, 1.2, at);
  }

  let breaths = 0;
  return {
    /** Call this as each breath begins, so the music follows the lotus. */
    breath(way: 'in' | 'out', seconds: number, at = ctx.currentTime) {
      const notes = TUNE[breaths % TUNE.length][way === 'in' ? 0 : 1];
      swell.gain.setTargetAtTime(way === 'in' ? 0.8 : 0.35, at, seconds / 3);
      warmth.frequency.setTargetAtTime(way === 'in' ? 900 : 420, at, seconds / 3);
      bowl(way === 'in' ? D4 : A3, at);
      notes.forEach((pitch, i) => {
        const when = at + seconds * (i ? 0.62 : 0.24);
        tone(pitch, 0.05, 0.35, 3.5, when);
        tone(pitch * 2, 0.008, 0.35, 2, when);
      });
      if (way === 'out') breaths++;
    },
    /** Turn the sound up or down without stopping the breathing. */
    audible(yes: boolean) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(yes ? 1 : 0, ctx.currentTime, 0.3);
    },
    /** Fade away, then let everything go. */
    end(seconds: number, at = ctx.currentTime) {
      master.gain.cancelScheduledValues(at);
      master.gain.setTargetAtTime(0, at, seconds / 5);
      voices.forEach((voice) => voice.stop(at + seconds * 1.6));
      voices[0].onended = () => master.disconnect();
    },
  };
}
