import * as THREE from "three";

/** 0 is dusk, 0.5 is the middle of the night, 1 is sunrise. */
export type Time = number;

export interface View {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface Options {
  time?: Time;
  view: (aspect: number) => View;
  /** Paint the sky too. The opening screen leaves it out: its stars are page elements. */
  sky?: boolean;
  onFrame?: (frames: number) => void;
}

type Mood = {
  top: string;
  mid: string;
  low: string;
  horizon: string;
  sun: string;
  sunPower: number;
  sunFrom: [number, number, number];
  above: string;
  below: string;
  fill: number;
  water: string;
  lamps: number;
  stars: number;
};

const MOODS: [Mood, Mood, Mood] = [
  {
    top: "#071226", mid: "#16365f", low: "#5d8a9f", horizon: "#f2b277",
    sun: "#ffb072", sunPower: 2.6, sunFrom: [-26, 9, -8],
    above: "#7fa6cf", below: "#1b2f3a", fill: 1.5, water: "#12304c", lamps: 1, stars: 0.8
  },
  {
    top: "#030814", mid: "#081731", low: "#12305a", horizon: "#2b5681",
    sun: "#9fc3ff", sunPower: 1.5, sunFrom: [-14, 20, 14],
    above: "#4a75ab", below: "#0b1a26", fill: 1.05, water: "#081b33", lamps: 1.15, stars: 1
  },
  {
    top: "#3f86cc", mid: "#86bce4", low: "#d9e6e4", horizon: "#ffd9a6",
    sun: "#ffdcae", sunPower: 3.4, sunFrom: [-22, 13, 12],
    above: "#cfe6fa", below: "#5b7a5c", fill: 2, water: "#3f86ae", lamps: 0.15, stars: 0
  }
];

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const bump = (x: number, z: number, cx: number, cz: number, size: number) =>
  Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * size * size));

const HILL = { x: 8, z: -2 };

function groundHeight(x: number, z: number) {
  const roll = Math.sin(x * 0.31 + 1.3) * Math.cos(z * 0.27) * 0.35 + Math.sin(x * 0.9 + z * 0.7) * 0.12;
  const hill = bump(x, z, HILL.x, HILL.z, 5.4) * 4.6;
  const flat = bump(x, z, HILL.x, HILL.z, 2.1);
  const lake = bump(x, z, -8, 4, 8.5) * -3.6 + bump(x, z, -1, 12, 5) * -2;
  const far = Math.max(0, -z - 13) * 0.22;
  const right = Math.max(0, x - 15) * 0.12;
  const height = 0.9 + roll + hill + lake + far + right;
  return THREE.MathUtils.lerp(height, 5.05, Math.min(1, flat * 1.15));
}

function buildGround() {
  const geometry = new THREE.PlaneGeometry(110, 70, 120, 84).rotateX(-Math.PI / 2).translate(0, 0, -8).toNonIndexed();
  const at = geometry.attributes.position as THREE.BufferAttribute;
  const random = seeded(4);
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i);
    const z = at.getZ(i);
    const jitterX = Math.sin(x * 12.9 + z * 78.2) * 0.22;
    const jitterZ = Math.sin(x * 39.3 + z * 11.1) * 0.22;
    at.setXYZ(i, x + jitterX, groundHeight(x + jitterX, z + jitterZ), z + jitterZ);
  }
  const colors = new Float32Array(at.count * 3);
  const shore = new THREE.Color("#b7a582");
  const grass = new THREE.Color("#4f8a5e");
  const meadow = new THREE.Color("#7ba566");
  const color = new THREE.Color();
  for (let i = 0; i < at.count; i += 3) {
    const y = (at.getY(i) + at.getY(i + 1) + at.getY(i + 2)) / 3;
    if (y < 0.24) color.copy(shore);
    else color.copy(grass).lerp(meadow, THREE.MathUtils.clamp(y / 5 + (random() - 0.5) * 0.5, 0, 1));
    color.multiplyScalar(0.92 + random() * 0.14);
    for (let k = 0; k < 3; k++) color.toArray(colors, (i + k) * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
}

function buildRidge(z: number, peak: number, seed: number, tint: string) {
  const random = seeded(seed);
  const knots = Array.from({ length: 24 }, () => random());
  const ridge = (x: number) => {
    const t = ((x + 90) / 180) * 22;
    const i = Math.max(0, Math.min(22, Math.floor(t)));
    return THREE.MathUtils.lerp(knots[i], knots[i + 1], t - i);
  };
  const geometry = new THREE.PlaneGeometry(180, 1, 90, 5);
  const at = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i);
    const up = at.getY(i) + 0.5;
    const rough = Math.sin(x * 1.7 + up * 9) * 0.35;
    at.setXYZ(i, x + rough, up * (peak * 0.45 + ridge(x) * peak) + rough * up, z + (1 - up) * 10 + rough);
  }
  const flat = geometry.toNonIndexed();
  flat.computeVertexNormals();
  return new THREE.Mesh(flat, new THREE.MeshStandardMaterial({ color: tint, flatShading: true, roughness: 1 }));
}

function buildTrees() {
  const random = seeded(21);
  const cone = (radius: number, height: number, y: number) => new THREE.ConeGeometry(radius, height, 6).translate(0, y, 0);
  const parts = [cone(0.62, 1.1, 0.75), cone(0.48, 0.95, 1.35), cone(0.32, 0.8, 1.9)].map(g => g.toNonIndexed());
  const merged = new THREE.BufferGeometry();
  const positions = parts.flatMap(part => Array.from(part.attributes.position.array));
  merged.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  merged.computeVertexNormals();

  const spots: THREE.Matrix4[] = [];
  for (let tries = 0; spots.length < 250 && tries < 6000; tries++) {
    const x = random() * 76 - 38;
    const z = random() * 40 - 31;
    const y = groundHeight(x, z);
    const clearing = Math.hypot(x - HILL.x, (z - HILL.z) * 0.8);
    const grove = Math.sin(x * 0.45 + 2) * Math.cos(z * 0.5) + (z < -9 ? 0.55 : 0);
    if (y < 0.5 || clearing < 5.2 || grove < 0.25 || (z > 4 && Math.abs(x) < 17)) continue;
    const scale = 0.75 + random() * 0.9;
    spots.push(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y - 0.12, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, random() * 6, 0)),
        new THREE.Vector3(scale, scale * (0.95 + random() * 0.4), scale)
      )
    );
  }
  const trees = new THREE.InstancedMesh(
    merged,
    new THREE.MeshStandardMaterial({ color: "#ffffff", flatShading: true, roughness: 1 }),
    spots.length
  );
  const color = new THREE.Color();
  spots.forEach((spot, i) => {
    trees.setMatrixAt(i, spot);
    trees.setColorAt(i, color.set("#2c6350").lerp(new THREE.Color("#4f8656"), random()));
  });
  return trees;
}

function buildObservatory(glow: THREE.MeshStandardMaterial) {
  const group = new THREE.Group();
  const plaster = new THREE.MeshStandardMaterial({ color: "#eee9df", flatShading: true, roughness: 0.9 });
  const trim = new THREE.MeshStandardMaterial({ color: "#a9b4bd", roughness: 0.7 });
  const roof = new THREE.MeshStandardMaterial({ color: "#7e4c3c", flatShading: true, roughness: 1 });
  const metal = new THREE.MeshStandardMaterial({ color: "#d9e0e6", roughness: 0.45, metalness: 0.25, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: "#26323d", roughness: 0.6 });
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  add(new THREE.CylinderGeometry(1.95, 2.1, 2, 28), plaster, 0, 1, 0);
  add(new THREE.CylinderGeometry(2.2, 2.2, 0.16, 28), trim, 0, 2.04, 0);
  add(new THREE.CylinderGeometry(2.35, 2.45, 0.2, 28), trim, 0, 0.05, 0);
  add(new THREE.BoxGeometry(2.9, 1.3, 1.9), plaster, 2.9, 0.65, 0.1);
  const gable = new THREE.CylinderGeometry(1.32, 1.32, 3.15, 3).rotateZ(Math.PI / 2).rotateX(-Math.PI / 6 + Math.PI / 3);
  add(gable, roof, 2.95, 1.58, 0.1).scale.y = 0.62;
  for (const angle of [-0.9, 0, 0.9]) {
    const pane = add(new THREE.BoxGeometry(0.34, 0.66, 0.1), glow, Math.sin(angle) * 1.99, 1.15, Math.cos(angle) * 1.99);
    pane.rotation.y = angle;
  }
  for (const x of [2.35, 3.05, 3.75]) add(new THREE.BoxGeometry(0.34, 0.46, 0.08), glow, x, 0.72, 1.06);

  const dome = new THREE.Group();
  dome.position.y = 2.12;
  group.add(dome);
  const slit = 0.42;
  const shell = new THREE.SphereGeometry(1.98, 36, 14, Math.PI / 2 + slit / 2, Math.PI * 2 - slit, 0, Math.PI / 2);
  add(shell, metal, 0, 0, 0, dome);
  for (const side of [-1, 1]) {
    const rib = add(new THREE.TorusGeometry(2, 0.05, 6, 22, Math.PI / 2), trim, 0, 0, 0, dome);
    rib.rotation.y = -Math.PI / 2 + (side * slit) / 2;
  }
  const lamp = new THREE.PointLight("#ffb765", 9, 7, 1.6);
  lamp.position.set(0, 0.5, 0);
  dome.add(lamp);
  const telescope = new THREE.Group();
  telescope.position.y = 0.35;
  dome.add(telescope);
  add(new THREE.CylinderGeometry(0.27, 0.23, 2.7, 16), dark, 0, 1.1, 0, telescope);
  add(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 16), trim, 0, 2.4, 0, telescope);
  telescope.rotation.x = 0.8;

  return { group, dome, telescope, lamp };
}

function buildShoreLife(glow: THREE.MeshStandardMaterial) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#8a6547", flatShading: true, roughness: 1 });
  const hull = new THREE.MeshStandardMaterial({ color: "#d8d2c4", flatShading: true, roughness: 1, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 1), wood);
    plank.position.set(0.1 - i * 0.68, 0.34, 4.4);
    group.add(plank);
    if (i % 2 === 0)
      for (const z of [3.95, 4.85]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 6), wood);
        post.position.set(plank.position.x, 0.15, z);
        group.add(post);
      }
  }
  const boat = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), hull);
  body.scale.set(1.9, 0.62, 0.8);
  body.position.y = 0.27;
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.86), wood);
  bench.position.y = 0.2;
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), glow);
  lantern.position.set(0.95, 0.52, 0);
  boat.add(body, bench, lantern);
  boat.position.set(-6.2, 0, 5.6);
  boat.rotation.y = 0.35;
  group.add(boat);

  const path: [number, number][] = [[1.6, 3.9], [3.2, 2.9], [4.6, 1.9], [5.9, 1.3]];
  for (const [x, z] of path) {
    const y = groundHeight(x, z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.8, 6), wood);
    post.position.set(x, y + 0.4, z);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), glow);
    bulb.position.set(x, y + 0.86, z);
    group.add(post, bulb);
  }
  return { group, boat };
}

const WATER_VERTEX = `varying vec3 vAt; void main(){ vec4 w = modelMatrix * vec4(position,1.); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const WATER_FRAGMENT = `
uniform vec3 deep; uniform vec3 shine; uniform float time; varying vec3 vAt;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
void main(){
  float away = length(cameraPosition - vAt);
  vec2 p = vAt.xz * vec2(.7, 3.2);
  float wave = noise(p + vec2(time*.25, time*.12)) * .6 + noise(p*2.3 - vec2(time*.2, 0.)) * .4;
  float streak = smoothstep(.62, .8, wave);
  float glance = smoothstep(6., 34., away);
  vec3 color = mix(deep, shine, glance * .45 + streak * .3);
  gl_FragColor = vec4(color, mix(.86, .5, glance) + streak * .1);
  #include <colorspace_fragment>
}`;

const SKY_FRAGMENT = `
uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform vec3 horizon;
uniform float line; uniform float stars; uniform float aspect; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  float h = abs(vUv.y - line) / max(line, 1. - line);
  vec3 c = mix(horizon, low, smoothstep(0., .16, h));
  c = mix(c, mid, smoothstep(.1, .5, h));
  c = mix(c, top, smoothstep(.42, 1.05, h));
  vec2 grid = vec2(vUv.x * aspect, vUv.y) * 46.;
  vec2 cell = floor(grid);
  vec2 spot = vec2(hash(cell), hash(cell + 9.1)) * .7 + .15;
  float size = .035 + hash(cell + 3.7) * .05;
  float star = smoothstep(size, size * .35, length(fract(grid) - spot)) * step(.62, hash(cell + 5.3));
  c += star * stars * smoothstep(.14, .5, h) * (.35 + hash(cell + 1.7) * .65) * step(line, vUv.y);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;

export function createObservatory(canvas: HTMLCanvasElement, options: Options) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const fog = (scene.fog = new THREE.Fog("#f2b277", 28, 112));
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
  const above = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 1, far: 90 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.1;
  scene.add(above, sun, sun.target);

  const glow = new THREE.MeshStandardMaterial({ color: "#3a2a18", emissive: "#ffb45e", emissiveIntensity: 2.2 });
  const land = new THREE.Group();
  const ground = buildGround();
  const observatory = buildObservatory(glow);
  observatory.group.position.set(HILL.x, 5, HILL.z);
  observatory.group.rotation.y = -0.12;
  const shore = buildShoreLife(glow);
  const trees = buildTrees();
  land.add(
    ground, trees, observatory.group, shore.group,
    buildRidge(-40, 9, 3, "#4c7480"), buildRidge(-56, 15, 8, "#5c7f94"), buildRidge(-72, 22, 14, "#7391a8")
  );
  land.traverse(part => {
    if (part instanceof THREE.Mesh) part.castShadow = part.receiveShadow = true;
  });
  const dry = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02);
  (ground.material as THREE.Material).clippingPlanes = [dry];
  scene.add(land);

  // The reflection is the same land upside down, seen through the water.
  const mirror = new THREE.Group();
  mirror.scale.y = -1;
  scene.add(mirror);
  let mirroredDome: THREE.Object3D | undefined;
  let mirroredTelescope: THREE.Object3D | undefined;
  const reflect = land.clone();
  reflect.traverse(part => {
    if (!(part instanceof THREE.Mesh)) return;
    part.castShadow = part.receiveShadow = false;
    const material = (part.material as THREE.Material).clone();
    material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)];
    part.material = material;
  });
  mirror.add(reflect);
  const mirroredBuilding = reflect.children[2];
  mirroredDome = mirroredBuilding.children.find(child => child.type === "Group");
  mirroredTelescope = mirroredDome?.children.find(child => child.type === "Group");
  mirroredDome?.children.filter(child => child instanceof THREE.PointLight).forEach(light => light.removeFromParent());

  const waterUniforms = { deep: { value: new THREE.Color() }, shine: { value: new THREE.Color() }, time: { value: 0 } };
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 60).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({ uniforms: waterUniforms, vertexShader: WATER_VERTEX, fragmentShader: WATER_FRAGMENT, transparent: true })
  );
  water.position.z = -2;
  scene.add(water);

  const skyUniforms = {
    top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() }, line: { value: 0.4 }, stars: { value: 1 }, aspect: { value: 1 }
  };
  if (options.sky) {
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: skyUniforms, depthTest: false, depthWrite: false,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }`,
        fragmentShader: SKY_FRAGMENT
      })
    );
    sky.frustumCulled = false;
    sky.renderOrder = -1;
    scene.add(sky);
  }

  let time = options.time ?? 0;
  let lampsOn = 1;
  let lampsShown = 1;
  let turn = 0.5;
  let turnShown = 0.5;
  let lift = 0.8;
  let liftShown = 0.8;
  let orbit = 0;
  let orbitShown = 0;
  let mood = 1;
  let dirty = true;

  const from = new THREE.Color();
  const to = new THREE.Color();
  function applyTime() {
    const scaled = THREE.MathUtils.clamp(time, 0, 1) * 2;
    const i = Math.min(1, Math.floor(scaled));
    const [a, b] = [MOODS[i], MOODS[i + 1]];
    const t = scaled - i;
    const blend = (key: "top" | "mid" | "low" | "horizon" | "sun" | "above" | "below" | "water", into: THREE.Color) =>
      into.copy(from.set(a[key])).lerp(to.set(b[key]), t);
    const mix = (key: "sunPower" | "fill" | "lamps" | "stars") => THREE.MathUtils.lerp(a[key], b[key], t);
    blend("top", skyUniforms.top.value);
    blend("mid", skyUniforms.mid.value);
    blend("low", skyUniforms.low.value);
    blend("horizon", skyUniforms.horizon.value);
    blend("horizon", fog.color);
    fog.color.lerp(skyUniforms.low.value, 0.35);
    blend("sun", sun.color);
    blend("above", above.color);
    blend("below", above.groundColor);
    blend("water", waterUniforms.deep.value);
    waterUniforms.shine.value.copy(skyUniforms.horizon.value).lerp(skyUniforms.low.value, 0.4);
    sun.intensity = mix("sunPower");
    sun.position.set(...(a.sunFrom.map((v, k) => THREE.MathUtils.lerp(v, b.sunFrom[k], t)) as [number, number, number])).multiplyScalar(1.6);
    above.intensity = mix("fill");
    skyUniforms.stars.value = mix("stars");
    mood = mix("lamps");
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }

  const position = new THREE.Vector3();
  const target = new THREE.Vector3();
  const axis = new THREE.Vector3(0, 1, 0);
  function placeCamera() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    const view = options.view(aspect);
    target.set(...view.target);
    position.set(...view.position).sub(target).applyAxisAngle(axis, orbitShown).add(target);
    camera.position.copy(position);
    camera.fov = view.fov;
    camera.aspect = aspect;
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    skyUniforms.aspect.value = aspect;
    const pitch = Math.atan2(target.y - position.y, Math.hypot(target.x - position.x, target.z - position.z));
    skyUniforms.line.value = 0.5 - Math.tan(pitch) / Math.tan((view.fov * Math.PI) / 360) / 2;
  }
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, width < 700 ? 1.75 : 2));
    renderer.setSize(width, height, false);
    placeCamera();
    dirty = true;
  }

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let frames = 0;
  let last = 0;
  function draw(now: number) {
    const step = Math.min(0.1, (now - last) / 1000);
    const moving =
      Math.abs(turn - turnShown) > 0.002 || Math.abs(lift - liftShown) > 0.002 ||
      Math.abs(orbit - orbitShown) > 0.0005 || Math.abs(lampsOn - lampsShown) > 0.004;
    // Water alone does not need more than about 24 frames a second.
    if (!dirty && !moving && (still.matches || now - last < 41)) return;
    last = now;
    const ease = still.matches ? 1 : 1 - Math.exp(-step * 5);
    turnShown += (turn - turnShown) * ease;
    liftShown += (lift - liftShown) * ease;
    lampsShown += (lampsOn - lampsShown) * ease;
    if (orbit !== orbitShown) {
      orbitShown += (orbit - orbitShown) * (still.matches ? 1 : 1 - Math.exp(-step * 9));
      placeCamera();
    }
    observatory.dome.rotation.y = turnShown;
    observatory.telescope.rotation.x = liftShown;
    if (mirroredDome) mirroredDome.rotation.y = turnShown;
    if (mirroredTelescope) mirroredTelescope.rotation.x = liftShown;
    const power = lampsShown * mood;
    glow.emissiveIntensity = 0.08 + power * 2.3;
    observatory.lamp.intensity = power * 9;
    if (!still.matches) {
      waterUniforms.time.value = now / 1000;
      shore.boat.position.y = Math.sin(now / 1100) * 0.03;
      shore.boat.rotation.z = Math.sin(now / 1500) * 0.02;
    }
    renderer.render(scene, camera);
    dirty = false;
    options.onFrame?.(++frames);
  }

  // The reflected lamps share the lamps' brightness.
  reflect.traverse(part => {
    if (part instanceof THREE.Mesh && (part.material as THREE.MeshStandardMaterial).emissive?.getHex()) part.material = glow;
  });

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => {
    dirty = true;
    renderer.setAnimationLoop(entry.isIntersecting ? draw : null);
  });
  sight.observe(canvas);
  applyTime();
  resize();

  return {
    setTime(next: Time) {
      time = next;
      applyTime();
    },
    setLamps(on: boolean) {
      lampsOn = on ? 1 : 0;
    },
    /** Radians. 0 faces the camera's left-to-right middle, positive turns right. */
    aim(nextTurn: number, nextLift = lift) {
      turn = nextTurn;
      lift = nextLift;
    },
    orbit(radians: number) {
      orbit = radians;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      sizes.disconnect();
      sight.disconnect();
      scene.traverse(part => {
        if (!(part instanceof THREE.Mesh)) return;
        part.geometry.dispose();
        (part.material as THREE.Material).dispose();
      });
      renderer.dispose();
    }
  };
}

export type Observatory = ReturnType<typeof createObservatory>;
