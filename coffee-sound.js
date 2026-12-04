const clips = {
  grinder: { url: new URL('./assets/sound/grinder.mp3', import.meta.url), gain: .57, loop: true },
  pump: { url: new URL('./assets/sound/pump.mp3', import.meta.url), gain: .46, loop: true },
  pour: { url: new URL('./assets/sound/pour.mp3', import.meta.url), gain: .49, loop: true },
  milk: { url: new URL('./assets/sound/milk.mp3', import.meta.url), gain: .29, loop: true },
};
const sighURL = new URL('./assets/sound/sigh.mp3', import.meta.url);

export function createCoffeeSound() {
  const controller = new AbortController();
  const voices = new Map();
  const releasing = new Set();
  let context;
  let output;
  let buffers;
  let loading;
  let enabled = false;
  let phase = 'idle';
  let fill = 0;
  let grinding = false;
  let flow = 1;
  let sigh;
  let sighBuffer;
  let loadingSigh;

  function stopSigh() {
    if (!sigh) return;
    release(sigh, .055);
    sigh = undefined;
  }

  async function loadClip(url) {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error('Son indisponible');
    return context.decodeAudioData(await response.arrayBuffer());
  }

  async function loadClips() {
    const entries = await Promise.all(
      Object.entries(clips).map(async ([name, clip]) => [name, await loadClip(clip.url)]),
    );
    return Object.fromEntries(entries);
  }

  function release(voice, duration) {
    const now = context.currentTime;
    voice.gain.gain.setTargetAtTime(0, now, duration / 6);
    voice.source.stop(now + duration);
  }

  function refresh() {
    if (!context) return;
    const audible = enabled && buffers && context.state === 'running';
    const milk = phase === 'milk';
    const desired = [];
    if (audible) {
      if (grinding) desired.push('grinder');
      if (milk || phase === 'extraction') desired.push('pump', 'pour');
      if (milk) desired.push('milk');
    }

    if (!audible || phase === 'silent' || desired.length) {
      for (const voice of releasing) release(voice, .06);
      releasing.clear();
    }

    for (const [name, voice] of voices) {
      if (desired.includes(name)) continue;
      voices.delete(name);
      const naturalEnd = audible && phase === 'finished' && name !== 'grinder';
      const duration = naturalEnd ? name === 'pump' ? .42 : .22 : .10;
      if (naturalEnd) {
        voice.filter.frequency.setTargetAtTime(name === 'pump' ? 1100 : 1600, context.currentTime, .09);
        voice.source.playbackRate.setTargetAtTime(name === 'pump' ? .83 : .92, context.currentTime, .11);
      }
      releasing.add(voice);
      release(voice, duration);
    }

    for (const name of desired) {
      if (voices.has(name)) continue;
      const { loop, gain: volume } = clips[name];
      const source = context.createBufferSource();
      const gain = context.createGain();
      const filter = context.createBiquadFilter();
      source.buffer = buffers[name];
      source.loop = loop;
      filter.type = 'lowpass';
      filter.frequency.value = name === 'pour' ? 5100 : 7800;
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(volume, context.currentTime, name === 'grinder' ? .014 : .036);
      source.connect(filter).connect(gain).connect(output);
      const voice = { source, gain, filter };
      source.onended = () => {
        if (voices.get(name) === voice) voices.delete(name);
        releasing.delete(voice);
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
      source.start();
      voices.set(name, voice);
    }

    const pour = voices.get('pour');
    if (pour) {
      const taper = 1 - flow;
      const now = context.currentTime;
      const pump = voices.get('pump');
      const frother = voices.get('milk');
      pour.filter.frequency.setTargetAtTime(5100 - fill * 2700, now, .06);
      pour.gain.gain.setTargetAtTime(clips.pour.gain * (milk ? .54 : 1) * (1 - fill * .22) * (1 - taper * .89), now, .08);
      frother?.gain.gain.setTargetAtTime(clips.milk.gain * (1 - taper * .94), now, .08);
      pump.filter.frequency.setTargetAtTime(7800 - taper * 4700, now, .07);
      pump.gain.gain.setTargetAtTime(clips.pump.gain * (1 - taper * .61), now, .07);
      pump.source.playbackRate.setTargetAtTime(1 - taper * .11, now, .09);
    }
  }

  return {
    async setEnabled(value) {
      enabled = value;
      if (!enabled) {
        stopSigh();
        refresh();
        return true;
      }
      try {
        if (!context) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          context = new AudioContext();
          output = context.createGain();
          output.gain.value = .63;
          output.connect(context.destination);
        }
        // Resume inside the activation gesture, before asynchronously loading the samples.
        await context.resume();
        loadingSigh ??= loadClip(sighURL)
          .then(buffer => { sighBuffer = buffer; })
          .catch(() => { loadingSigh = undefined; });
        loading ??= loadClips().catch(error => {
          loading = undefined;
          throw error;
        });
        buffers = await loading;
        refresh();
        return true;
      } catch {
        enabled = false;
        refresh();
        return false;
      }
    },
    playSigh() {
      if (!enabled || !sighBuffer || context.state !== 'running' || sigh) return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = sighBuffer;
      gain.gain.value = .72;
      source.connect(gain).connect(output);
      const voice = { source, gain };
      sigh = voice;
      source.onended = () => {
        if (sigh === voice) sigh = undefined;
        source.disconnect();
        gain.disconnect();
      };
      source.start(context.currentTime + .42);
    },
    stopSigh,
    update(nextPhase, nextFill, nextGrinding = false, nextFlow = 1) {
      grinding = nextGrinding;
      phase = nextPhase;
      fill = nextFill;
      flow = nextFlow;
      refresh();
    },
    dispose() {
      controller.abort();
      enabled = false;
      stopSigh();
      refresh();
      context?.close().catch(() => {});
    },
  };
}
