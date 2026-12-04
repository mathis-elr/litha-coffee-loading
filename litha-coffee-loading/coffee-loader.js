import { createCoffeeSound } from './coffee-sound.js';

const modelURL = new URL('./assets/giga-w10.glb', import.meta.url);
const reflectionsURL = new URL('./assets/room-reflections.zlib', import.meta.url);

async function loadReflections(signal) {
  if (typeof DecompressionStream !== 'function') return null;
  try {
    const response = await fetch(reflectionsURL, { signal });
    if (!response.ok || !response.body) return null;
    const decoded = response.body.pipeThrough(new DecompressionStream('deflate'));
    return await new Response(decoded).arrayBuffer();
  } catch {
    return null;
  }
}

const recipes = Object.freeze({
  espresso: { name: 'Espresso', depth: 3.8, crema: .40, waitingDuration: 4000, image: '0% 0%' },
  doppio: { name: 'Double espresso', depth: 5.2, crema: .47, waitingDuration: 4550, image: '100% 0%' },
  lungo: { name: 'Café long', depth: 6.05, crema: .30, waitingDuration: 4900, image: '0% 100%' },
  americano: {
    name: 'Americano', depth: 6.45, crema: .08, surfaceColor: 0x4b2718,
    waitingDuration: 5200, image: '100% 100%',
  },
  cappuccino: { name: 'Cappuccino', depth: 5.2, crema: .94, milk: true, waitingDuration: 5200, image: '100% 0%' },
});
const menuDrinks = ['espresso', 'cappuccino', 'lungo'];
const waitingLevel = .70;
const grindEnd = .19;
const pourStart = .105;
const taperStart = .72;
const taperAmount = .88;
const progressDuration = 285;
const longestAnimationStep = 80;
const exitDurationMs = 560;

export function createCoffeeLoader({
  loadingMessage = 'Préparation en cours.',
  completeMessage = 'Café prêt',
  accentColor,
  autoClose = false,
  closeDelayMs,
  drink = 'espresso',
  onReplay,
  sound: allowSound = true,
} = {}) {
  if (!Object.hasOwn(recipes, drink)) throw new RangeError('Boisson inconnue.');

  const dialog = document.createElement('dialog');
  dialog.className = 'coffee-dialog';
  dialog.setAttribute('aria-label', 'Préparation du café');
  if (accentColor) dialog.style.setProperty('--coffee-accent', accentColor);
  dialog.innerHTML = `
    <div class="coffee-scene">
      <p class="coffee-unavailable" role="alert" hidden>Machine 3D indisponible.</p>
      <button class="coffee-close" type="button" aria-label="Fermer le chargement" autofocus>
        <span class="coffee-power" aria-hidden="true"></span>
        <span class="coffee-close-label" aria-hidden="true">Fermer</span>
      </button>
      <button class="coffee-sound" type="button" aria-label="Son de la machine" aria-pressed="false" hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4Z"/>
          <path class="coffee-sound-on" d="M16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/>
          <path class="coffee-sound-off" d="m16 10 5 5m0-5-5 5"/>
        </svg>
      </button>
      <div class="coffee-drinks" role="group" aria-label="Choisir la boisson" hidden>
        ${menuDrinks.map(id => {
          const { name, image } = recipes[id];
          return `
          <button type="button" data-drink="${id}" aria-label="${name}">
            <span class="coffee-drink-photo" aria-hidden="true" style="--coffee-photo-position: ${image}"></span>
            <span>${name}</span>
          </button>
        `;
        }).join('')}
      </div>
      <div class="coffee-watch" aria-hidden="true" hidden>
        <div class="coffee-watch-face">
          <span class="coffee-watch-date"></span>
          <span class="coffee-watch-time"></span>
          <span class="coffee-watch-meter"></span>
        </div>
      </div>
      <button class="coffee-replay" type="button" hidden>
        <span>Relancer un café</span>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"
             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m6 4 4 4-4 4"/>
        </svg>
      </button>
      <button class="coffee-cup-action" type="button" aria-label="Continuer vers le site" hidden>
        <span>Continuer vers le site</span>
      </button>
    </div>
    <div class="coffee-loading-state">
      <p role="status"></p>
      <progress aria-label="Progression du chargement" max="100"></progress>
    </div>
  `;

  const scene = dialog.querySelector('.coffee-scene');
  const status = dialog.querySelector('[role="status"]');
  const errorMessage = dialog.querySelector('.coffee-unavailable');
  const progressBar = dialog.querySelector('progress');
  const closeButton = dialog.querySelector('.coffee-close');
  const soundButton = dialog.querySelector('.coffee-sound');
  const drinkMenu = dialog.querySelector('.coffee-drinks');
  const replayButton = dialog.querySelector('.coffee-replay');
  const cupAction = dialog.querySelector('.coffee-cup-action');
  const watch = dialog.querySelector('.coffee-watch');
  const watchDate = watch.querySelector('.coffee-watch-date');
  const watchTime = watch.querySelector('.coffee-watch-time');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const machineAbort = new AbortController();
  const sound = createCoffeeSound();
  let phase = 'closed';
  let recipe = recipes[drink];
  let run = 0;
  let previousFocus;
  let frame;
  let closeTimer;
  let level = 0;
  let advancing = false;
  let machine;
  let machineLoad;
  let choose;
  let watchTimer;
  const watchClock = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const watchCalendar = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric' });

  function setStatus(message) {
    status.textContent = message;
  }

  function hideWatch() {
    clearTimeout(watchTimer);
    watch.hidden = true;
    sound.stopSigh();
  }

  function scheduleWatch() {
    if (reduceMotion.matches) return;
    watchTimer = setTimeout(() => {
      if (phase !== 'loading' || document.hidden || !machine) return;
      const now = new Date();
      watchTime.textContent = watchClock.format(now);
      watchDate.textContent = watchCalendar.format(now).replace('.', '');
      watch.hidden = false;
      sound.playSigh();
    }, 2550);
  }

  function setLevel(value, moving = false) {
    level = value;
    advancing = moving;
    const determined = progressBar.hasAttribute('value');
    const exiting = phase === 'exiting';
    const completion = phase === 'complete' || exiting;
    const finishing = phase === 'finishing';
    const selecting = phase === 'selecting';
    const extraction = Math.max(0, (level - pourStart) / (1 - pourStart));
    const tail = Math.max(0, (extraction - taperStart) / (1 - taperStart));
    const flow = 1 - taperAmount * tail ** 2 * (3 - 2 * tail);
    // Integrate the same taper that drives the visible stream and normalize the final volume.
    const fill = (extraction - taperAmount * (1 - taperStart) * tail ** 3 * (1 - tail / 2))
      / (1 - taperAmount * (1 - taperStart) / 2);
    watch.style.setProperty('--watch-progress', String(level));
    const grinding = moving && level > 0 && level <= grindEnd;
    const extracting = moving && level > pourStart;
    const audible = dialog.open && machine && !document.hidden;
    const soundPhase = extracting ? recipe.milk && fill > .55 ? 'milk' : 'extraction'
      : completion || (finishing && level === 1) ? 'finished'
      : 'idle';
    sound.update(audible ? soundPhase : 'silent', fill, Boolean(audible && grinding), flow);
    machine?.update({
      level, fill, flow, recipe, grind: Math.min(1, level / grindEnd),
      pouring: extracting && !reduceMotion.matches,
      reduced: reduceMotion.matches, completion, determined, selecting, exiting,
      message: status.textContent, replay: completion && typeof onReplay === 'function',
      clickToExit: !autoClose,
    });
  }

  function cancelTransition() {
    cancelAnimationFrame(frame);
    frame = undefined;
  }

  function animateLevel(target, duration, onEnd) {
    cancelTransition();
    if (!dialog.open || document.hidden || reduceMotion.matches || level === target) {
      setLevel(target);
      onEnd?.();
      return;
    }

    const from = level;
    let previousFrame = performance.now();
    let elapsed = 0;

    function animate(now) {
      const delta = Math.max(0, now - previousFrame);
      previousFrame = now;
      // Preserve intermediate frames when WebGL is slow. Resume directly after a tab pause.
      elapsed = delta > 1000 ? duration : elapsed + Math.min(delta, longestAnimationStep);
      const fraction = reduceMotion.matches ? 1 : Math.min(1, elapsed / duration);
      setLevel(from + (target - from) * fraction, target > from && fraction < 1);

      if (fraction < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        frame = undefined;
        onEnd?.();
      }
    }

    frame = requestAnimationFrame(animate);
  }

  function showUnavailable() {
    scene.classList.remove('coffee-scene--3d');
    scene.classList.add('coffee-scene--unavailable');
    dialog.removeAttribute('data-opening');
    errorMessage.hidden = false;
    soundButton.hidden = true;
    soundButton.setAttribute('aria-pressed', 'false');
    void sound.setEnabled(false);
    hideWatch();
    machine?.dispose();
    machine = undefined;
    machineLoad = undefined;
    sound.update('silent', 0);
    if (dialog.open) (phase === 'selecting' ? drinkMenu.querySelector('button') : closeButton).focus();
  }

  function prepareMachine() {
    if (!machineLoad) {
      const { signal } = machineAbort;
      const reflections = loadReflections(signal);
      const modelBytes = fetch(modelURL, { signal }).then(response => {
        if (!response.ok) throw new Error('Modèle indisponible');
        return response.arrayBuffer();
      });
      machineLoad = Promise.all([import('./coffee-scene.js'), modelBytes])
        .then(([{ createMachineView }, bytes]) => createMachineView(scene, {
          signal,
          modelURL,
          modelBytes: bytes,
          reflections,
          closeButton,
          soundButton,
          drinkMenu,
          replayButton,
          cupAction,
          accentColor,
          onFailure: showUnavailable,
        }))
        .then(view => {
          if (phase === 'destroyed') {
            view.dispose();
            return;
          }
          machine = view;
          errorMessage.hidden = true;
          scene.classList.remove('coffee-scene--unavailable');
        })
        .catch(() => {
          if (phase !== 'destroyed') showUnavailable();
        });
    }
    return machineLoad;
  }

  async function preload() {
    if (phase === 'destroyed') return false;
    await prepareMachine();
    return Boolean(machine);
  }

  function setProgress(value) {
    if (!Number.isFinite(value)) throw new TypeError('La progression doit être un nombre fini.');
    if (phase !== 'loading') return;
    const bounded = Math.min(100, Math.max(0, value));
    progressBar.value = bounded;
    animateLevel(bounded / 100, progressDuration);
  }

  async function start({ progress, chooseDrink = false, drink: selected = drink } = {}) {
    if (phase !== 'closed') return false;
    if (progress !== undefined && !Number.isFinite(progress)) {
      throw new TypeError('La progression doit être un nombre fini.');
    }
    if (!Object.hasOwn(recipes, selected)) throw new RangeError('Boisson inconnue.');

    if (!dialog.isConnected) document.body.append(dialog);
    const currentRun = ++run;
    recipe = recipes[selected];
    replayButton.hidden = true;
    cupAction.hidden = true;
    phase = chooseDrink ? 'selecting' : 'loading';
    setStatus(chooseDrink ? 'Choisir la boisson' : loadingMessage);
    progressBar.hidden = Boolean(chooseDrink);
    progressBar.removeAttribute('value');
    if (progress !== undefined) progressBar.value = Math.min(100, Math.max(0, progress));
    previousFocus = document.activeElement;
    setLevel(progressBar.hasAttribute('value') ? progressBar.value / 100 : 0);
    if (!machine) await preload();
    if (currentRun !== run) return false;
    soundButton.hidden = !allowSound || !machine;
    drinkMenu.hidden = !chooseDrink;
    dialog.toggleAttribute('data-opening', Boolean(machine));
    dialog.showModal();
    machine?.setActive(true);
    setLevel(level);

    if (!chooseDrink) {
      if (typeof onReplay === 'function') scheduleWatch();
      if (!progressBar.hasAttribute('value')) animateLevel(waitingLevel, recipe.waitingDuration);
      return true;
    }

    drinkMenu.querySelector('button').focus({ preventScroll: true });
    return new Promise(resolve => { choose = resolve; }).then(picked => {
      if (currentRun !== run || !picked) return false;
      choose = undefined;
      recipe = picked;
      phase = 'loading';
      drinkMenu.hidden = true;
      scheduleWatch();
      closeButton.focus({ preventScroll: true });
      progressBar.hidden = false;
      setStatus(loadingMessage);
      setLevel(level);
      if (!progressBar.hasAttribute('value')) animateLevel(waitingLevel, recipe.waitingDuration);
      return true;
    });
  }

  function finish() {
    if (phase !== 'loading') return;
    if (!dialog.open) {
      stop();
      return;
    }
    phase = 'finishing';
    hideWatch();
    if (progressBar.hasAttribute('value')) progressBar.value = 100;
    animateLevel(1, progressDuration, () => {
      phase = 'complete';
      if (!progressBar.hasAttribute('value')) progressBar.hidden = true;
      setStatus(completeMessage);
      replayButton.hidden = typeof onReplay !== 'function';
      cupAction.hidden = autoClose;
      setLevel(1);
      if (!cupAction.hidden && document.activeElement === closeButton) {
        cupAction.focus({ preventScroll: true });
      }
      if (autoClose) {
        const delay = closeDelayMs ?? (machine && !reduceMotion.matches ? 1850 : 400);
        closeTimer = setTimeout(beginExit, delay);
      }
    });
  }

  function beginExit() {
    if (phase !== 'complete') return;
    if (!machine || reduceMotion.matches || document.hidden) {
      stop();
      return;
    }
    phase = 'exiting';
    scene.inert = true;
    dialog.setAttribute('data-exiting', '');
    setLevel(1);
    closeTimer = setTimeout(stop, exitDurationMs);
  }

  function stop() {
    if (phase === 'closed' || phase === 'destroyed') return;
    run++;
    clearTimeout(closeTimer);
    hideWatch();
    replayButton.hidden = true;
    cupAction.hidden = true;
    cancelTransition();
    choose?.(null);
    choose = undefined;
    phase = 'closed';
    advancing = false;
    sound.update('silent', 0);
    machine?.setActive(false);
    dialog.removeAttribute('data-opening');
    dialog.removeAttribute('data-exiting');
    scene.inert = false;
    if (dialog.open) dialog.close();
    if (previousFocus?.isConnected) previousFocus.focus();
    previousFocus = undefined;
  }

  function syncMotion() {
    if ((reduceMotion.matches || document.hidden) && dialog.hasAttribute('data-exiting')) {
      stop();
      return;
    }
    if (reduceMotion.matches || document.hidden) hideWatch();
    if (dialog.open) setLevel(level, advancing);
  }

  function destroy() {
    stop();
    dialog.remove();
    phase = 'destroyed';
    document.removeEventListener('visibilitychange', syncMotion);
    reduceMotion.removeEventListener('change', syncMotion);
    machineAbort.abort();
    machine?.dispose();
    machine = undefined;
    sound.dispose();
  }

  for (const button of drinkMenu.querySelectorAll('button')) {
    button.addEventListener('click', () => choose?.(recipes[button.dataset.drink]));
  }
  watch.addEventListener('animationend', () => { watch.hidden = true; });
  cupAction.addEventListener('click', beginExit);
  replayButton.addEventListener('click', () => {
    if (phase !== 'complete') return;
    stop();
    onReplay?.();
  });
  soundButton.addEventListener('click', async () => {
    const enabled = soundButton.getAttribute('aria-pressed') !== 'true';
    soundButton.setAttribute('aria-pressed', String(enabled));
    if (!await sound.setEnabled(enabled)) soundButton.setAttribute('aria-pressed', 'false');
  });
  document.addEventListener('visibilitychange', syncMotion);
  reduceMotion.addEventListener('change', syncMotion);
  closeButton.addEventListener('click', stop);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    stop();
  });

  return { preload, start, setProgress, finish, stop, destroy };
}
