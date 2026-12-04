import {
  ACESFilmicToneMapping, AmbientLight, Box3, CanvasTexture, CubeUVReflectionMapping, DataTexture,
  DirectionalLight, HalfFloatType, LinearFilter, LinearSRGBColorSpace, LoadingManager, MathUtils,
  Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight,
  RGBAFormat, Scene, ShaderMaterial, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createHopperBeans } from './coffee-beans.js';
import { prepareCoffeeEffects } from './coffee-effects.js';

const decoderURLs = new Map([
  ['draco_decoder.js', new URL('./vendor/draco/draco_decoder.js', import.meta.url).href],
  ['draco_decoder.wasm', new URL('./vendor/draco/draco_decoder.wasm', import.meta.url).href],
  ['draco_wasm_wrapper.js', new URL('./vendor/draco/draco_wasm_wrapper.js', import.meta.url).href],
]);

async function prepareEnvironment(renderer, reflections, signal) {
  const width = 336;
  const height = 256;
  const bytes = await reflections;
  signal.throwIfAborted();
  if (bytes?.byteLength === width * height * 8) {
    // The PMREM cubeUV atlas is baked from RoomEnvironment at size 64. Undo
    // the delta between consecutive RGBA16F texels before uploading it.
    const deltas = new DataView(bytes);
    const pixels = new Uint16Array(width * height * 4);
    for (let index = 0; index < pixels.length; index++) {
      pixels[index] = deltas.getUint16(index * 2, true) + (index < 4 ? 0 : pixels[index - 4]);
    }
    const texture = new DataTexture(pixels, width, height, RGBAFormat, HalfFloatType,
      CubeUVReflectionMapping, undefined, undefined, LinearFilter, LinearFilter, 1, LinearSRGBColorSpace);
    texture.needsUpdate = true;
    return { texture, dispose: () => texture.dispose() };
  }

  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  signal.throwIfAborted();
  const room = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  try {
    return pmrem.fromScene(room, .045, .1, 100, { size: 64 });
  } finally {
    room.dispose();
    pmrem.dispose();
  }
}

function disposeModel(model) {
  const materials = new Set();
  const geometries = new Set();
  model.traverse((object) => {
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    for (const material of [].concat(object.material)) materials.add(material);
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
}

function createCountertop() {
  const geometry = new PlaneGeometry(260, 260).rotateX(-Math.PI / 2);
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 floorPosition;
      varying vec4 screenPosition;

      void main() {
        floorPosition = position.xz;
        screenPosition = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = screenPosition;
      }
    `,
    fragmentShader: `
      varying vec2 floorPosition;
      varying vec4 screenPosition;

      float softBox(vec2 point, vec2 extent, float softness) {
        vec2 delta = abs(point) - extent;
        float distanceToEdge = length(max(delta, 0.0)) + min(max(delta.x, delta.y), 0.0);
        return 1.0 - smoothstep(-1.0, softness, distanceToEdge);
      }

      void main() {
        vec2 point = floorPosition;
        vec2 screen = screenPosition.xy / screenPosition.w;
        float lightPool = exp(-dot((point - vec2(-11.0, 17.0)) / vec2(49.0, 75.0),
                                  (point - vec2(-11.0, 17.0)) / vec2(49.0, 75.0)));
        float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        float shadow = 0.54 * softBox(point + vec2(0.0, 1.0), vec2(12.0, 22.5), 4.0)
                     + 0.27 * softBox(point - vec2(4.0, -5.0), vec2(15.0, 23.0), 11.0);
        vec3 color = mix(vec3(0.09, 0.11, 0.10), vec3(0.28, 0.29, 0.24), lightPool);
        color = (color + grain * 0.022) * (1.0 - shadow);
        float opacity = (1.0 - smoothstep(0.68, 0.99, abs(screen.x)))
                      * (1.0 - smoothstep(0.91, 1.0, -screen.y))
                      * smoothstep(-120.0, -24.0, point.y);
        gl_FragColor = vec4(color, opacity);
      }
    `,
  });
  const floor = new Mesh(geometry, material);
  floor.position.y = -.07;
  floor.renderOrder = -10;
  return floor;
}

function createDisplay(panel, accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 246;
  const context = canvas.getContext('2d');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const face = new Mesh(
    new PlaneGeometry(14.5, 4.54),
    new MeshBasicMaterial({ map: texture, toneMapped: false, transparent: true, depthWrite: false }),
  );
  face.position.set(0, -1.33, 0.065);
  const trackWidth = 12.99;
  const trackGeometry = new PlaneGeometry(1, .14);
  const track = new Mesh(trackGeometry, new MeshBasicMaterial({ color: '#42483b', toneMapped: false }));
  const fill = new Mesh(trackGeometry, new MeshBasicMaterial({ color: accentColor || '#efb77d', toneMapped: false }));
  track.position.set(0, -2.96, .07);
  track.scale.x = trackWidth;
  fill.position.set(-trackWidth / 2, -2.96, .08);
  panel.add(face, track, fill);

  let lastPercent;
  let lastMessage;
  return {
    update({ completion, determined, level, selecting, reduced, message, replay, clickToExit }, now) {
      const known = determined || completion;
      const sweep = !selecting && !known && !reduced;
      const width = known ? level : .23;
      track.visible = !selecting && !replay;
      fill.visible = track.visible && width > 0;
      fill.scale.x = trackWidth * width;
      const shift = sweep ? (1 - Math.cos(now / 310)) * (1 - width) / 2 : 0;
      fill.position.x = trackWidth * (shift + width / 2 - .5);
      face.visible = !selecting;

      const percent = known && !replay ? Math.floor(level * 100 + 1e-8) + ' %' : '';
      const caption = completion ? (clickToExit ? `${message} · Touchez la tasse` : message) : '';
      if (face.visible && (percent !== lastPercent || caption !== lastMessage)) {
        lastPercent = percent;
        lastMessage = caption;
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillStyle = '#fff5e7';
        context.font = '630 58px system-ui, sans-serif';
        if (caption) context.fillText(caption, canvas.width / 2, 49, 710);
        if (percent) {
          context.font = '650 90px system-ui, sans-serif';
          context.fillText(percent, canvas.width / 2, caption ? 136 : 113, 690);
        }
        texture.needsUpdate = true;
      }
      return sweep;
    },
    dispose() {
      texture.dispose();
    },
  };
}

export async function createMachineView(container, {
  signal, modelURL, modelBytes, reflections, closeButton, soundButton, drinkMenu, replayButton, cupAction, accentColor, onFailure,
}) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.className = 'coffee-canvas';

  const decoderManager = new LoadingManager().setURLModifier(url => decoderURLs.get(url) ?? url);
  const decoder = new DRACOLoader(decoderManager);
  decoder.setWorkerLimit(2);
  let model;
  let beans;
  let environment;
  let countertop;
  let display;
  let coffee;
  let observer;
  let active = false;
  let pendingFrame;
  let lastWidth = 0;
  let lastHeight = 0;
  let lastPixelRatio = 0;

  let requestResize = () => {};

  function dispose() {
    active = false;
    cancelAnimationFrame(pendingFrame);
    observer?.disconnect();
    window.removeEventListener('resize', requestResize);
    decoder.dispose();
    display?.dispose();
    coffee?.dispose();
    beans?.dispose();
    if (model) disposeModel(model);
    countertop?.geometry.dispose();
    countertop?.material.dispose();
    environment?.dispose();
    renderer.domElement.removeEventListener('webglcontextlost', onFailure);
    renderer.dispose();
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
    renderer.domElement.remove();
  }

  try {
    signal.throwIfAborted();
    const loader = new GLTFLoader().setDRACOLoader(decoder);
    ({ scene: model } = await loader.parseAsync(modelBytes, modelURL.href));
    decoder.dispose();
    signal.throwIfAborted();

    const scene = new Scene();
    environment = await prepareEnvironment(renderer, reflections, signal);
    scene.environment = environment.texture;
    scene.environmentIntensity = .72;
    countertop = createCountertop();
    scene.add(model, countertop, new AmbientLight(0xffffff, .36));
    const key = new DirectionalLight(0xe4f0ff, 2.35);
    key.position.set(-35, 55, 60);
    scene.add(key);
    const rim = new DirectionalLight(0xc3e6ce, 1.25);
    rim.position.set(45, 28, -50);
    scene.add(rim);
    const cupLight = new PointLight(0xffc48a, 0, 20, 2);
    cupLight.position.set(0, 14.8, 21.8);
    scene.add(cupLight);

    model.updateMatrixWorld(true);
    const recess = model.getObjectByName('Fond_de_niche');
    if (recess) {
      recess.material = recess.material.clone();
      recess.material.color.set('#59655e');
      recess.material.roughness = .57;
      recess.material.metalness = .39;
    }
    coffee = prepareCoffeeEffects(model);
    const glass = model.children.find(object => object.material?.name === 'Verre');
    const cupBounds = glass ? new Box3().setFromObject(glass) : new Box3(
      new Vector3(-3.5, 3.8, 15), new Vector3(5, 10.1, 23),
    );
    const cupCorners = [cupBounds.min.x, cupBounds.max.x].flatMap(x =>
      [cupBounds.min.y, cupBounds.max.y].flatMap(y =>
        [cupBounds.min.z, cupBounds.max.z].map(z => new Vector3(x, y, z)),
      ),
    );
    beans = createHopperBeans(model);
    const panel = model.getObjectByName('DisplaySurface');
    const logo = model.getObjectByName('Litha');
    logo.scale.multiplyScalar(.57);
    logo.position.y = panel.position.y + 2.45;
    const bakedDrinkLabel = model.getObjectByName('E_S_P_R_E_S_S_O');
    if (bakedDrinkLabel) bakedDrinkLabel.visible = false;
    display = createDisplay(panel, accentColor);
    const closeAnchor = new Vector3(6.65, 2.45, .08);
    const soundAnchor = new Vector3(-6.65, 2.45, .08);
    const menuAnchor = new Vector3(0, -1.45, .09);
    const replayAnchor = new Vector3(0, -2.05, .09);
    const menuLeft = new Vector3(-7.9, menuAnchor.y, menuAnchor.z);
    const menuRight = new Vector3(7.9, menuAnchor.y, menuAnchor.z);
    const menuTop = new Vector3(0, .70, menuAnchor.z);
    const menuBottom = new Vector3(0, -3.60, menuAnchor.z);
    const projected = new Vector3();

    const camera = new PerspectiveCamera(15.7, 1, 1, 500);
    const openingPosition = new Vector3(61, 58, 232);
    const openingTarget = new Vector3(0, 22.4, 4);
    const restingPosition = new Vector3(40, 54, 211);
    const restingTarget = new Vector3(0, 23.2, 4);
    const cupTarget = cupBounds.getCenter(new Vector3());
    const exitTarget = restingTarget.clone().lerp(cupTarget, .36);
    const exitPosition = new Vector3(31, 49, 193);
    const exitStartPosition = new Vector3();
    const exitStartTarget = new Vector3();
    const cameraTarget = new Vector3();
    camera.position.copy(restingPosition);
    camera.lookAt(restingTarget);
    let state;
    let lightStarted;
    let entranceStarted;
    let exitStarted;
    let cameraSettled = false;

    function project(point) {
      return panel.localToWorld(projected.copy(point)).project(camera);
    }

    function positionControl(control, point, prefix) {
      const { x, y } = project(point);
      control.style.setProperty(prefix + '-x', (x + 1) * 50 + '%');
      control.style.setProperty(prefix + '-y', (1 - y) * 50 + '%');
    }

    function positionCupAction() {
      let left = Infinity;
      let right = -Infinity;
      let top = -Infinity;
      let bottom = Infinity;
      for (const point of cupCorners) {
        const { x, y } = projected.copy(point).project(camera);
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.max(top, y);
        bottom = Math.min(bottom, y);
      }
      cupAction.style.setProperty('--coffee-cup-x', ((left + right) / 2 + 1) * 50 + '%');
      cupAction.style.setProperty('--coffee-cup-y', (1 - (top + bottom) / 2) * 50 + '%');
      cupAction.style.setProperty('--coffee-cup-width', (right - left) * 50 + '%');
      cupAction.style.setProperty('--coffee-cup-height', (top - bottom) * 50 + '%');
    }

    function moveCamera(now) {
      if (state.exiting && exitStarted === undefined) {
        exitStarted = now;
        exitStartPosition.copy(camera.position);
        exitStartTarget.copy(cameraTarget);
        cameraSettled = false;
      }
      if (cameraSettled) return false;
      entranceStarted ??= now;
      const progress = state.reduced ? 1 : MathUtils.clamp(state.exiting
        ? (now - exitStarted) / 500
        : (now - entranceStarted) / 700, 0, 1);
      const ease = MathUtils.smootherstep(progress, 0, 1);
      if (state.exiting) {
        camera.position.lerpVectors(exitStartPosition, exitPosition, ease);
        cameraTarget.lerpVectors(exitStartTarget, exitTarget, ease);
      } else {
        camera.position.lerpVectors(openingPosition, restingPosition, ease);
        cameraTarget.lerpVectors(openingTarget, restingTarget, ease);
      }
      camera.lookAt(cameraTarget);
      cameraSettled = progress === 1;
      return true;
    }

    function render(now) {
      pendingFrame = undefined;
      if (!active || !state || document.hidden) return;
      const { width, height } = container.getBoundingClientRect();
      if (!width || !height) return;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1000000 / (width * height)));
      try {
        const resized = width !== lastWidth || height !== lastHeight || pixelRatio !== lastPixelRatio;
        if (resized) {
          lastWidth = width;
          lastHeight = height;
          lastPixelRatio = pixelRatio;
          renderer.setDrawingBufferSize(width, height, pixelRatio);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        }

        if (moveCamera(now) || resized) {
          camera.updateMatrixWorld();
          positionControl(closeButton, closeAnchor, '--coffee-close');
          positionControl(soundButton, soundAnchor, '--coffee-sound');
          positionControl(drinkMenu, menuAnchor, '--coffee-menu');
          positionControl(replayButton, replayAnchor, '--coffee-replay');
          const left = project(menuLeft).x;
          drinkMenu.style.setProperty('--coffee-menu-width', (project(menuRight).x - left) * 50 + '%');
          const top = project(menuTop).y;
          drinkMenu.style.setProperty('--coffee-menu-height', (top - project(menuBottom).y) * 50 + '%');
          replayButton.style.setProperty('--coffee-replay-height', (top - project(menuBottom).y) * 28 + '%');
          positionCupAction();
        }
        if (state.fill > 0) lightStarted ??= now;
        const lightProgress = state.reduced ? Number(state.fill > 0)
          : Math.min(1, (now - (lightStarted ?? now)) / 400);
        cupLight.intensity = MathUtils.lerp(3, state.completion ? 25 : 47, lightProgress);
        const needsFrame = coffee.update(state, now ?? performance.now());
        beans.update(state.grind);
        const displayMoving = display.update(state, now);
        renderer.render(scene, camera);
        container.classList.add('coffee-scene--3d');
        const dialog = container.closest('dialog');
        if (dialog.hasAttribute('data-opening')) {
          // Start the visible camera move after the first frame has compiled and rendered.
          entranceStarted = performance.now();
          dialog.removeAttribute('data-opening');
          const focusTarget = state.selecting ? drinkMenu.querySelector('button') : closeButton;
          focusTarget.focus({ preventScroll: true });
        }
        if (needsFrame || displayMoving || !cameraSettled
            || (!state.reduced && lightStarted !== undefined && lightProgress < 1)) requestRender();
      } catch {
        onFailure();
      }
    }

    function requestRender() {
      if (active && pendingFrame === undefined) pendingFrame = requestAnimationFrame(render);
    }

    requestResize = requestRender;
    window.addEventListener('resize', requestResize);
    observer = new ResizeObserver(requestRender);
    observer.observe(container);
    renderer.domElement.addEventListener('webglcontextlost', onFailure);
    container.append(renderer.domElement);
    return {
      update(nextState) {
        state = nextState;
        requestRender();
      },
      setActive(value) {
        active = value;
        lightStarted = undefined;
        entranceStarted = undefined;
        exitStarted = undefined;
        cameraSettled = false;
        if (!active) {
          cancelAnimationFrame(pendingFrame);
          pendingFrame = undefined;
        }
        requestRender();
      },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
