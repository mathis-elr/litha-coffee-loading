import {
  BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, Group,
  InstancedMesh, Matrix4, MeshStandardMaterial, Object3D, Vector3,
} from 'three';

const TAU = Math.PI * 2;
const roastColors = ['#3d2318', '#4f2e20', '#643b29', '#482c22', '#764733'];

function createBeanGeometry(detailed) {
  const sections = detailed ? [-.91, -.59, 0, .56, .9] : [-.79, 0, .77];
  const angles = detailed
    ? [-Math.PI, -2.35, -1.54, -.82, -.36, -.14, 0, .14, .36, .82, 1.54, 2.35]
    : [-Math.PI, -1.57, -.43, 0, .43, 1.57, 2.36];
  const positions = [];
  const colors = [];
  const indices = [];
  const ringSize = angles.length;

  for (const x of sections) {
    const radius = Math.sqrt(1 - x * x) * (1 - .09 * x);
    for (const angle of angles) {
      const seam = Math.exp(-((angle / .17) ** 2));
      const bend = .047 * Math.sin(x * 3.2);
      positions.push(.62 * x, .385 * radius * Math.sin(angle) + bend,
        radius * (.303 * Math.cos(angle) - .105 * seam));
      const shade = .8 + .1 * Math.cos(x * 9 + angle * 3) - .33 * seam;
      colors.push(shade, shade * .97, shade * .94);
    }
  }

  const leftTip = positions.length / 3;
  const rightTip = leftTip + 1;
  positions.push(-.62, 0, .015, .62, 0, -.014);
  colors.push(.8, .77, .72, .82, .78, .74);
  const lastRing = (sections.length - 1) * ringSize;
  for (let i = 0; i < ringSize; i++) {
    const next = (i + 1) % ringSize;
    indices.push(leftTip, i, next, lastRing + i, rightTip, lastRing + next);
    for (let j = 0; j < lastRing; j += ringSize) {
      indices.push(j + i, j + i + ringSize, j + next);
      indices.push(j + next, j + i + ringSize, j + next + ringSize);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function seededRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function createSlots(seed) {
  const random = seededRandom(seed);
  const detailed = [];
  const interior = [];

  function addRing(height, inset, spacing, outerLayer) {
    const radius = 4.82 + .169 * height - inset;
    const count = Math.round(TAU * radius / spacing);
    const offset = random() * TAU;
    for (let index = 0; index < count; index++) {
      const angle = offset + (index + (random() - .5) * .63) * TAU / count;
      const isFacingCamera = Math.sin(angle) + .12 * Math.cos(angle) > -.23;
      const roast = new Color(roastColors[Math.floor(random() * roastColors.length)]);
      const slot = {
        angle,
        height: height + (random() - .5) * .54 + .10 * Math.sin(angle * 3 + inset),
        inset: inset + random() * .24,
        scale: .80 + random() * .34,
        width: .87 + random() * .26,
        tilt: (random() - .5) * 1.22 + (random() < .35 ? Math.PI : 0),
        lean: (random() - .5) * .72,
        heading: random() * Math.PI,
        fall: .65 + random() * .43,
        drift: (random() - .5) * .16,
        roast: roast.multiplyScalar(outerLayer ? 1 : .68 + random() * .22),
      };
      // Keep the visible creases detailed and use simpler beans inside the pile.
      const slots = outerLayer && (isFacingCamera || height > 9) ? detailed : interior;
      slots.push(slot);
    }
  }

  for (let row = 0; row < 11; row++) addRing(.51 + row * .9, 0, .93, true);
  for (let row = 0; row < 9; row++) {
    addRing(.66 + row * 1.04, .85, .95, false);
    addRing(.55 + row * 1.05, 1.72, 1.04, false);
  }
  // Fill the top of the pile far enough inland to see beans through the lid gap.
  for (const height of [8.52, 9.38]) {
    addRing(height, 2.65, 1.02, false);
    addRing(height, 3.63, 1.02, false);
    addRing(height, 4.65, 1.02, false);
  }

  return { detailed, interior };
}

function fillHopper(origin, geometries, material, seed) {
  const slots = createSlots(seed);
  const group = new Group();
  group.position.copy(origin);
  const layers = Object.entries(slots).map(([name, positions]) => {
    const mesh = new InstancedMesh(geometries[name], material, positions.length);
    mesh.name = name === 'detailed' ? 'CoffeeBeansDetail' : 'CoffeeBeansInterior';
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    group.add(mesh);
    return { mesh, positions };
  });
  const bean = new Object3D();
  const basis = new Matrix4();
  const up = new Vector3(0, 1, 0);
  const radial = new Vector3();
  const tangent = new Vector3();

  function settle(amount) {
    for (const { mesh, positions } of layers) {
      let count = 0;
      for (const slot of positions) {
        const y = slot.height - slot.fall * amount;
        if (y < .27) continue;
        const angle = slot.angle + slot.drift * amount;
        const radius = Math.max(.25, 4.79 + .169 * y - slot.inset);
        radial.set(Math.cos(angle), 0, Math.sin(angle));
        tangent.crossVectors(up, radial);
        basis.makeBasis(tangent, up, radial);
        bean.position.set(radius * radial.x, y, radius * radial.z);
        bean.quaternion.setFromRotationMatrix(basis);
        bean.rotateX(slot.tilt + slot.drift * amount);
        bean.rotateY(slot.lean);
        bean.rotateZ(slot.heading + slot.drift * amount * 3);
        bean.scale.set(slot.scale, slot.scale * slot.width, slot.scale);
        bean.updateMatrix();
        mesh.setMatrixAt(count, bean.matrix);
        mesh.setColorAt(count, slot.roast);
        count++;
      }
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    }
  }

  settle(0);
  return { group, settle, dispose: () => layers.forEach(({ mesh }) => mesh.dispose()) };
}

export function createHopperBeans(model) {
  const geometries = { detailed: createBeanGeometry(true), interior: createBeanGeometry(false) };
  const material = new MeshStandardMaterial({
    envMapIntensity: .65,
    roughness: .67,
    vertexColors: true,
  });
  const left = fillHopper(model.getObjectByName('HopperLeft').position, geometries, material, 19);
  const right = fillHopper(model.getObjectByName('HopperRight').position, geometries, material, 81);
  model.add(left.group, right.group);
  let previousLevel = 0;
  return {
    update(level) {
      if (level === previousLevel) return;
      previousLevel = level;
      // Draw from the left hopper. Irregular offsets keep the visible pile loose.
      left.settle(Math.min(1, level * 1.3));
    },
    dispose() {
      left.dispose();
      right.dispose();
    },
  };
}
