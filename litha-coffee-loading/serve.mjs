import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const js = 'text/javascript; charset=utf-8';
const gzipAsync = promisify(gzip);
const three = 'node_modules/three';
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/demo.js', ['demo.js', js]],
  ['/coffee-loader.js', ['coffee-loader.js', js]],
  ['/coffee-scene.js', ['coffee-scene.js', js]],
  ['/coffee-beans.js', ['coffee-beans.js', js]],
  ['/coffee-effects.js', ['coffee-effects.js', js]],
  ['/coffee-sound.js', ['coffee-sound.js', js]],
  ...['grinder.mp3', 'pump.mp3', 'pour.mp3', 'milk.mp3', 'sigh.mp3'].map(file => [
    '/assets/sound/' + file, ['assets/sound/' + file, 'audio/mpeg'],
  ]),
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/studio.css', ['studio.css', 'text/css; charset=utf-8']],
  ['/assets/coffee-menu.webp', ['assets/coffee-menu.webp', 'image/webp']],
  ['/assets/pov-watch.webp', ['assets/pov-watch.webp', 'image/webp']],
  ['/assets/giga-w10.glb', ['assets/giga-w10.glb', 'model/gltf-binary']],
  ['/assets/room-reflections.zlib', ['assets/room-reflections.zlib', 'application/octet-stream']],
  ...['three.module.min.js', 'three.core.min.js'].map((file) => [
    '/vendor/three/' + file, [three + '/build/' + file, js],
  ]),
  ...[
    'environments/RoomEnvironment.js', 'loaders/GLTFLoader.js',
    'loaders/DRACOLoader.js', 'utils/BufferGeometryUtils.js', 'utils/SkeletonUtils.js',
  ].map((file) => ['/vendor/three/addons/' + file, [three + '/examples/jsm/' + file, js]]),
  ...[
    ['draco_decoder.js', js],
    ['draco_wasm_wrapper.js', js],
    ['draco_decoder.wasm', 'application/wasm'],
  ].map(([file, type]) => [
    '/vendor/draco/' + file, ['vendor/draco/' + file, type],
  ]),
]);

const port = Number(process.env.PORT ?? 4173);
const host = '127.0.0.1';

function acceptsGzip(header = '') {
  return header.toLowerCase().split(',').some(entry => {
    const [encoding, quality] = entry.split(';').map(part => part.trim());
    return encoding === 'gzip' && (quality === undefined || Number(quality.replace(/^q\s*=\s*/, '')) > 0);
  });
}

createServer(async (request, response) => {
  const file = files.get(request.url.split('?')[0]);
  if (!file) {
    response.writeHead(404).end();
    return;
  }

  try {
    const [name, type] = file;
    const source = await readFile(new URL(name, import.meta.url));
    const headers = {
      'Content-Type': type,
      'Cache-Control': 'no-store',
    };
    const compressible = source.length > 1024 && (type.startsWith('text/') || type === 'application/wasm');
    let body = source;
    if (compressible) {
      headers.Vary = 'Accept-Encoding';
      if (acceptsGzip(request.headers['accept-encoding'])) {
        body = await gzipAsync(source);
        headers['Content-Encoding'] = 'gzip';
      }
    }
    response.writeHead(200, headers);
    response.end(body);
  } catch {
    response.writeHead(500).end('Impossible de lire la démo.');
  }
}).listen(port, host, () => {
  console.log('Démo disponible sur http://' + host + ':' + port);
});
