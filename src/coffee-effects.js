import {
  Box3, CanvasTexture, CatmullRomCurve3, Color, DynamicDrawUsage, MathUtils,
  Mesh, MeshStandardMaterial, RingGeometry, SphereGeometry, Sprite, SpriteMaterial, TubeGeometry, Vector3,
} from 'three';

const dropAcceleration = 90;
const cappuccinoCrema = .23;

function createSteam(model) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 124, 0, 3);
  gradient.addColorStop(0, 'rgba(255,255,255,0)');
  gradient.addColorStop(.24, 'rgba(255,255,255,.62)');
  gradient.addColorStop(.56, 'rgba(255,255,255,.28)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.strokeStyle = gradient;
  context.lineCap = 'round';
  context.shadowColor = '#fff';
  context.shadowBlur = 9;
  for (const width of [9, 15, 23]) {
    context.globalAlpha = width === 9 ? .5 : .16;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(31, 120);
    context.bezierCurveTo(53, 91, 13, 69, 26, 43);
    context.bezierCurveTo(38, 22, 43, 16, 33, 6);
    context.stroke();
  }
  const texture = new CanvasTexture(canvas);
  const wisps = Array.from({ length: 3 }, () => {
    const wisp = new Sprite(new SpriteMaterial({
      map: texture, color: '#fff8ef', transparent: true, depthWrite: false, toneMapped: false,
    }));
    wisp.visible = false;
    wisp.renderOrder = 5;
    model.add(wisp);
    return wisp;
  });

  return {
    update(x, surface, z, time, strength) {
      wisps.forEach((wisp, index) => {
        wisp.visible = strength > .01;
        if (!wisp.visible) return;
        const cycle = (time * .67 + index / wisps.length) % 1;
        wisp.material.opacity = strength * Math.sin(cycle * Math.PI) * .28;
        wisp.material.rotation = .12 * Math.sin(time * 2 + index);
        wisp.position.set(x + (index - 1) * .71 + Math.sin(cycle * 4 + index) * cycle * .64,
          surface + 1.05 + cycle * 4.7, z + .3);
        wisp.scale.set(1.05 + cycle * 1.85, 2.5 + cycle * 2.7, 1);
      });
    },
    dispose() {
      texture.dispose();
      wisps.forEach(wisp => wisp.material.dispose());
    },
  };
}

function addGlassHandle(cup) {
  cup.material.color.setRGB(.58, .69, .73);
  cup.material.roughness = .095;
  // Keep the glass clear from empty to full. A sharper highlight traces its wall and rim.
  cup.material.metalness = .1;

  const curve = new CatmullRomCurve3([
    new Vector3(3.16, 5.98, .76),
    new Vector3(4.20, 6.23, .95),
    new Vector3(4.94, 5.64, 1.12),
    new Vector3(4.79, 4.43, 1.09),
    new Vector3(4.02, 3.36, .93),
    new Vector3(3.02, 2.69, .75),
  ]);
  const material = cup.material.clone();
  material.opacity = .26;
  const handle = new Mesh(new TubeGeometry(curve, 24, .33, 8), material);
  handle.name = 'CupHandle';
  cup.add(handle);
}

export function prepareCoffeeEffects(model) {
  const liquid = model.getObjectByName('CoffeeLiquid');
  const crema = model.getObjectByName('CoffeeCrema');
  const cremaColor = crema.material.color.clone();
  const cup = model.children.find(object => object.material?.name === 'Verre');
  if (cup) addGlassHandle(cup);
  const coffeeColor = liquid.material.color.clone();
  const milkCoffee = new Color('#b57447');
  const milkMaterial = new MeshStandardMaterial({ color: '#f5e1bd', roughness: .34 });
  const bounds = new Box3().setFromObject(liquid);
  const cremaBounds = new Box3().setFromObject(crema);
  const base = bounds.min.y;
  const liquidOrigin = liquid.position.y;
  const cremaOrigin = crema.position.y;
  const streams = model.children.filter(object => object.name.startsWith('CoffeeStream')).map((mesh, index) => {
    const vertices = mesh.geometry.attributes.position;
    vertices.setUsage(DynamicDrawUsage);
    const top = new Box3().setFromObject(mesh).max.y;
    return { mesh, index, material: mesh.material, vertices, source: vertices.array.slice(), top, length: top - mesh.position.y };
  });

  const dropShape = new SphereGeometry(1, 8, 6);
  const drops = [.09, .40, .77, 1.22].map((delay, index) => {
    const stream = streams[index % streams.length];
    const mesh = new Mesh(dropShape, stream.mesh.material);
    mesh.visible = false;
    model.add(mesh);
    return { mesh, stream, delay, radius: .117 - index * .012 };
  });
  const surfaceGeometry = new RingGeometry(.001, 1, 44, 8).rotateX(-Math.PI / 2);
  const vertices = surfaceGeometry.attributes.position;
  vertices.setUsage(DynamicDrawUsage);
  const surfaceMesh = new Mesh(surfaceGeometry, crema.material);
  surfaceMesh.name = 'CoffeeRippleSurface';
  surfaceMesh.position.copy(crema.position);
  model.add(surfaceMesh);
  const steam = createSteam(model);
  let lastPour = -Infinity;
  let hasPoured = false;
  let finishedAt;
  let wasDeformed = false;

  function update({ fill, flow, pouring, recipe, reduced, completion }, now) {
    if (fill <= 0 || reduced) lastPour = -Infinity;
    if (fill <= 0) hasPoured = false;
    if (pouring) {
      lastPour = now;
      hasPoured = true;
    }
    if (!completion) finishedAt = undefined;
    else finishedAt ??= hasPoured && !reduced ? now : -Infinity;
    const age = Math.max(0, (now - lastPour) / 1000);
    const time = now / 1000;
    const streamWave = reduced ? 0 : Math.max(0, 1 - age / .55) * (.36 + .64 * flow);
    const milk = recipe.milk ? MathUtils.smootherstep(fill, .55, .98) : 0;
    const fillHeight = (recipe.depth + (recipe.milk ? cappuccinoCrema + recipe.crema : 0)) * fill;
    const foamThickness = (recipe.milk ? cappuccinoCrema + milk * recipe.crema : recipe.crema)
      * Math.min(1, fillHeight / .9);
    // The cappuccino foam takes up part of the same rise as the milk and coffee.
    const depth = recipe.milk ? fillHeight - foamThickness : fillHeight;
    liquid.material.color.copy(coffeeColor).lerp(milkCoffee, milk * .82);
    const surface = base + depth;
    const scale = depth / (bounds.max.y - base);
    liquid.visible = crema.visible = surfaceMesh.visible = fill > 0;
    liquid.scale.y = Math.max(.001, scale);
    liquid.position.y = base - (base - liquidOrigin) * liquid.scale.y;
    const radiusScale = .87 + Math.min(depth / 6.05, 1) * .15;
    liquid.scale.x = liquid.scale.z = radiusScale;
    crema.scale.x = crema.scale.z = radiusScale;
    crema.material.color.set(recipe.surfaceColor ?? cremaColor);
    if (milk > 0) crema.material.color.lerp(milkMaterial.color, milk);
    crema.scale.y = foamThickness / (cremaBounds.max.y - cremaBounds.min.y);
    crema.position.y = surface - (cremaBounds.min.y - cremaOrigin) * crema.scale.y;
    const radius = 3.06 * radiusScale;
    surfaceMesh.scale.set(radius, 1, radius);
    surfaceMesh.position.y = surface + foamThickness + .012;

    let dripping = false;
    const impacts = [];
    for (const drop of drops) {
      const { mesh, delay, radius: size } = drop;
      const stream = recipe.milk ? streams[0] : drop.stream;
      mesh.material = recipe.milk ? milkMaterial : stream.material;
      const elapsed = (now - finishedAt) / 1000 - delay;
      const distance = stream.top - surfaceMesh.position.y;
      const fall = dropAcceleration * elapsed * elapsed / 2;
      mesh.visible = completion && !reduced && elapsed >= 0 && fall < distance;
      if (mesh.visible) {
        mesh.position.set(stream.mesh.position.x, stream.top - fall, stream.mesh.position.z);
        mesh.scale.set(size, size * (1.35 + .5 * fall / distance), size);
      }
      if (!completion || reduced) continue;
      if (mesh.visible || elapsed < 0) dripping = true;
      const impactAge = elapsed - Math.sqrt(2 * distance / dropAcceleration);
      if (impactAge >= 0 && impactAge < .22) {
        impacts.push({ x: stream.mesh.position.x - crema.position.x, age: impactAge, size });
      }
    }

    const rippling = streamWave > 0 || impacts.length > 0;
    if (rippling || wasDeformed) {
      for (let i = 0; i < vertices.count; i++) {
        const x = vertices.getX(i);
        const z = vertices.getZ(i);
        let height = 0;
        for (const { mesh, index } of streams) {
          const d = Math.hypot(x * radius - (mesh.position.x - crema.position.x), z * radius);
          height += streamWave * Math.sin(d * 6.6 - time * 25 + index * .7) * Math.exp(-d * .55);
        }
        for (const impact of impacts) {
          const d = Math.hypot(x * radius - impact.x, z * radius);
          const front = d - impact.age * 8;
          const decay = 1 - impact.age / .22;
          height += 6 * impact.size * Math.sin(front * 9) * Math.exp(-front * front * 6) * decay;
        }
        const edge = Math.max(0, 1 - Math.hypot(x, z));
        vertices.setY(i, height * Math.min(1, edge * 6) * Math.min(.09, foamThickness * .55));
      }
      vertices.needsUpdate = true;
      surfaceGeometry.computeVertexNormals();
      wasDeformed = rippling;
    }

    for (const { mesh, material, vertices: shape, source, index, top, length } of streams) {
      mesh.visible = pouring && !(milk > 0 && index > 0);
      mesh.material = milk > 0 ? milkMaterial : material;
      if (!mesh.visible) continue;
      mesh.position.y = surfaceMesh.position.y;
      mesh.scale.y = (top - mesh.position.y) / length;
      const pulse = .9 + .09 * Math.sin(time * 16 + index * 1.8)
        + .06 * Math.sin(time * 31 + index * .6);
      const thickness = flow * pulse;
      for (let i = 0; i < shape.count; i++) {
        const offset = i * 3;
        const y = source[offset + 1];
        const along = Math.max(0, Math.min(1, y / length));
        const envelope = Math.sin(along * Math.PI);
        const width = thickness * (1 + .21 * Math.sin(time * 25 - along * 14 + index) * envelope);
        shape.setXYZ(i,
          source[offset] * width + .14 * Math.sin(time * 13 + along * 8 + index) * envelope,
          y,
          source[offset + 2] * width + .065 * Math.cos(time * 10 + along * 7 + index) * envelope,
        );
      }
      shape.needsUpdate = true;
    }

    const vapour = reduced ? 0 : Math.min(1, Math.max(0, (fill - .10) * 3))
      * (completion ? 1 : Math.max(0, 1 - age / 1.28));
    steam.update(crema.position.x, surfaceMesh.position.y, crema.position.z, time, vapour);
    return pouring || dripping || rippling || vapour > .01;
  }

  return {
    update,
    dispose() {
      steam.dispose();
      for (const { mesh, material } of streams) mesh.material = material;
      for (const { mesh, stream } of drops) mesh.material = stream.material;
      milkMaterial.dispose();
    },
  };
}
