import { createCoffeeLoader } from './coffee-loader.js';

const loader = createCoffeeLoader({
  loadingMessage: 'Chargement…',
  completeMessage: 'Café prêt',
  autoClose: false,
  onReplay: () => runDemo(true),
});
const mode = new URLSearchParams(location.search).get('mode');
const determined = mode !== 'indeterminate';
let demoRun = 0;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runDemo(chooseDrink = false) {
  const started = await loader.start({ chooseDrink, progress: determined ? 0 : undefined });
  document.body.removeAttribute('data-demo-booting');
  if (!started) return;
  const currentRun = ++demoRun;

  if (determined) {
    for (let percent = 2; percent <= 16; percent += 2) {
      if (currentRun !== demoRun) return;
      loader.setProgress(percent);
      await wait(155);
    }
    for (let percent = 20; percent <= 96; percent += 4) {
      if (currentRun !== demoRun) return;
      loader.setProgress(percent);
      await wait(240);
    }
  } else {
    await wait(6300);
  }
  if (currentRun === demoRun) loader.finish();
}

document.querySelector('.demo-launch').addEventListener('click', () => void runDemo(true));
await runDemo();
