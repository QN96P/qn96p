// Dựng cảnh: bầu trời, đảo, công trình, nhân vật, xu và hiệu ứng.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass } from 'three/addons/postprocessing/Pass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { ZONES, PETS } from './content.js';
import { createPets } from './pets.js';

export const ISLAND_R = 44, ZONE_R = 6.5;
const CYAN = 0x2ef2ee, BLUE = 0x5b9bea;

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // mỗi khung chỉ vẽ bóng một lần, dù cảnh được vẽ nhiều lượt
  // Viền nét đậm quanh vật thể, kiểu hoạt hình
  const outline = new OutlineEffect(renderer, { defaultThickness: 0.0035, defaultColor: [0.04, 0.03, 0.12] });
  const noLine = (material) => { material.userData.outlineParameters = { visible: false }; return material; };
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1d2a66, 62, 155);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);

  // Ánh sáng và 3 mức sáng tối rõ ràng (cel shading)
  scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x4a3b7a, 1.35));
  const moonLight = new THREE.DirectionalLight(0xfff1e0, 2.5);
  moonLight.position.set(-25, 40, 20);
  moonLight.castShadow = true;
  const shadowSize = matchMedia('(pointer: coarse)').matches ? 1024 : 2048; // điện thoại dùng bóng nhẹ hơn
  moonLight.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(moonLight.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 120 });
  moonLight.shadow.bias = -0.0004;
  moonLight.shadow.normalBias = 0.03;
  scene.add(moonLight);
  const steps = new THREE.DataTexture(new Uint8Array([105, 175, 255]), 3, 1, THREE.RedFormat);
  steps.minFilter = steps.magFilter = THREE.NearestFilter;
  steps.needsUpdate = true;

  const mat = (color, extra) => new THREE.MeshToonMaterial({ color, gradientMap: steps, ...extra });
  const lit = (color) => new THREE.MeshBasicMaterial({ color });
  // Vân nền: nhiễu tính theo toạ độ thế giới nên không bị kéo giãn trên đường hay bệ
  const grain = (material) => {
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = 'varying vec2 vGround;\n' + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n  vGround = (modelMatrix * vec4(transformed, 1.0)).xz;');
      shader.fragmentShader = `varying vec2 vGround;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      ` + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float big = noise(vGround * 0.16), mid = noise(vGround * 0.7), fine = noise(vGround * 3.2);
        diffuseColor.rgb *= 0.62 + big * 0.42 + mid * 0.22 + fine * 0.16;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.8, 1.18, 1.12), smoothstep(0.52, 0.78, noise(vGround * 0.11 + 7.3)));`);
    };
    return material;
  };
  function mesh(geo, material, x = 0, y = 0, z = 0, parent = scene) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const box = (w, h, d, material, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), material, x, y, z, parent);
  const cyl = (r1, r2, h, n, material, x, y, z, parent) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), material, x, y, z, parent);

  let seed = 96; // số ngẫu nhiên cố định để đảo giống nhau ở mọi lượt chơi
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- Quầng sáng ---------- */
  const dot = document.createElement('canvas');
  dot.width = dot.height = 64;
  const dg = dot.getContext('2d');
  const grad = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  dg.fillStyle = grad;
  dg.fillRect(0, 0, 64, 64);
  const dotTex = new THREE.CanvasTexture(dot);
  function halo(color, size, x, y, z, parent = scene, opacity = 0.45) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.set(x, y, z);
    s.scale.setScalar(size);
    parent.add(s);
    return s;
  }

  /* ---------- Trời, trăng, sao, mây ---------- */
  mesh(new THREE.SphereGeometry(250, 24, 16), noLine(new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying float h; void main(){ vec3 low = vec3(.16,.30,.55), mid = vec3(.07,.08,.27), top = vec3(.008,.015,.06); vec3 c = mix(low, mid, smoothstep(-.1,.15,h)); c = mix(c, top, smoothstep(.15,.7,h)); gl_FragColor = vec4(c,1.0); }',
  })));
  const moon = mesh(new THREE.SphereGeometry(9, 24, 16), noLine(new THREE.MeshBasicMaterial({ color: 0xfff6d5, fog: false })), -70, 30, -140);
  halo(0x9fc4ff, 55, 0, 0, 0, moon, 0.55).material.fog = false;

  const starPos = [];
  for (let i = 0; i < 900; i++) {
    const a = rand() * Math.PI * 2, r = 90 + rand() * 100;
    starPos.push(Math.cos(a) * r, -20 + rand() * 130, Math.sin(a) * r);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xcfe0ff, size: 0.7, fog: false })));

  // Dải cực quang chuyển động
  const clock = { value: 0 };
  const fxMaterial = (fragmentShader, uniforms) => noLine(new THREE.ShaderMaterial({
    uniforms: { time: clock, ...uniforms }, fragmentShader,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
  }));
  mesh(new THREE.CylinderGeometry(180, 180, 70, 64, 1, true), fxMaterial(`uniform float time; varying vec2 vUv;
    void main(){ float x = vUv.x * 6.2831853;
      float wave = .5 + .14*sin(x*3.0 + time*.25) + .09*sin(x*7.0 - time*.4);
      float d = (vUv.y - wave)*7.0; float band = exp(-d*d);
      float rays = .6 + .4*sin(x*60.0 + sin(x*9.0 + time)*3.0);
      vec3 c = mix(vec3(.05,.9,.85), vec3(.55,.3,1.0), .5 + .5*sin(x*2.0 + time*.15));
      gl_FragColor = vec4(c, band*rays*.32); }`), 0, 12, 0);

  // Vòng Q khổng lồ phía sau đảo, giống logo trang
  const emblem = new THREE.Group();
  emblem.position.set(0, 9, -118);
  scene.add(emblem);
  const emblemMat = noLine(new THREE.MeshBasicMaterial({ color: 0x2ef2ee, fog: false }));
  mesh(new THREE.TorusGeometry(13, 0.7, 10, 96), emblemMat, 0, 0, 0, emblem);
  box(10, 1.6, 0.6, emblemMat, 11, -11, 0, emblem).rotation.z = -Math.PI / 4;
  const orbit = mesh(new THREE.TorusGeometry(17, 0.16, 6, 96, Math.PI * 1.4), noLine(new THREE.MeshBasicMaterial({ color: 0x7b7fe6, fog: false })), 0, 0, 0, emblem);

  /* ---------- Đảo ---------- */
  cyl(ISLAND_R, ISLAND_R - 2, 2, 64, grain(mat(0x25427a)), 0, -1, 0);
  cyl(ISLAND_R - 2, ISLAND_R - 9, 6, 18, mat(0x2b2a63), 0, -5, 0);
  mesh(new THREE.ConeGeometry(ISLAND_R - 9, 24, 12), mat(0x1c1b45), 0, -20, 0).rotation.x = Math.PI;
  const flat = (geo, material, x, y, z) => { const m = mesh(geo, material, x, y, z); m.rotation.x = -Math.PI / 2; return m; };
  const neon = (color) => noLine(lit(color));
  for (const [r, w, y] of [[ISLAND_R - 0.3, 0.45, 0.04], [ISLAND_R - 2.2, 0.1, 0.04], [ISLAND_R - 9, 0.07, 0.015]]) flat(new THREE.RingGeometry(r - w, r, 128), neon(CYAN), 0, y, 0);
  // Ô lục giác trang trí mặt đất
  const hexMats = [0x2c5286, 0x284a80, 0x31598c].map((c) => noLine(grain(mat(c))));
  const hexGeo = new THREE.CircleGeometry(1.9, 6);
  for (let ix = -12; ix <= 12; ix++) for (let iz = -12; iz <= 12; iz++) {
    const x = ix * 3.5, z = iz * 4 + (ix & 1) * 2;
    if (Math.hypot(x, z) < ISLAND_R - 3.5 && rand() < 0.45) flat(hexGeo, hexMats[Math.abs(ix + iz) % 3], x, 0.01, z);
  }

  // Quảng trường với logo Q và các vòng quay
  cyl(8, 8.4, 0.12, 64, grain(mat(0x39448c)), 0, 0.02, 0);
  flat(new THREE.RingGeometry(7.6, 7.85, 64), neon(CYAN), 0, 0.1, 0);
  flat(new THREE.RingGeometry(2.5, 3.1, 64), neon(CYAN), 0, 0.1, 0);
  box(2.4, 0.04, 0.6, neon(CYAN), 2.7, 0.1, 2.7, scene).rotation.y = -Math.PI / 4;
  const dials = [[4.4, 8, 0.5, BLUE], [5.8, 24, 0.28, 0x7b7fe6]].map(([r, n, len, color]) => {
    const g = new THREE.Group();
    for (let i = 0; i < n; i++) g.add(flat(new THREE.RingGeometry(r, r + 0.18, 6, 1, (i / n) * Math.PI * 2, (Math.PI * 2 / n) * len), neon(color), 0, 0.1, 0));
    scene.add(g);
    return g;
  });

  // Đường dẫn: mặt đường tối, viền neon, mũi sáng chạy từ giữa ra từng khu
  const flows = [];
  const arrowGeo = new THREE.CircleGeometry(0.45, 3, 0).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2);
  const road = grain(mat(0x303a7c));
  for (const q of ZONES) {
    const len = Math.hypot(q.x, q.z), ux = q.x / len, uz = q.z / len, angle = Math.atan2(q.x, q.z);
    const from = 8, to = len - ZONE_R + 0.6, mid = (from + to) / 2;
    box(3, 0.08, to - from, road, ux * mid, 0.03, uz * mid, scene).rotation.y = angle;
    for (const side of [-1.62, 1.62]) box(0.12, 0.1, to - from, neon(q.color), ux * mid - uz * side, 0.05, uz * mid + ux * side, scene).rotation.y = angle;
    for (let i = 0; i < 4; i++) {
      const m = mesh(arrowGeo, neon(q.color), 0, 0.09, 0);
      m.rotation.y = angle;
      flows.push({ m, ux, uz, from, to, phase: i / 4 });
    }
    // Bệ lục giác của khu
    cyl(ZONE_R - 0.2, ZONE_R + 0.4, 0.1, 6, grain(mat(0x39448c)), q.x, 0.02, q.z);
    cyl(ZONE_R - 1.6, ZONE_R - 1.4, 0.14, 6, grain(mat(0x444f9c)), q.x, 0.03, q.z);
    flat(new THREE.RingGeometry(ZONE_R - 0.45, ZONE_R - 0.25, 6, 1, Math.PI / 6), neon(q.color), q.x, 0.11, q.z);
  }

  // Đảo nhỏ bay xung quanh
  const islets = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3, r = 58 + rand() * 16, s = 2 + rand() * 3;
    const g = new THREE.Group();
    cyl(s, s * 0.8, 0.8, 10, mat(0x25427a), 0, 0, 0, g);
    mesh(new THREE.ConeGeometry(s * 0.8, s * 2, 8), mat(0x2b2a63), 0, -s - 0.3, 0, g).rotation.x = Math.PI;
    mesh(new THREE.ConeGeometry(s * 0.35, s * 0.9, 7), mat(0x4fc3a1), 0, s * 0.45 + 0.4, 0, g);
    halo(i % 2 ? CYAN : 0xffc857, 2.5, s * 0.6, 1, 0, g);
    g.position.set(Math.cos(a) * r, -4 + rand() * 12, Math.sin(a) * r);
    scene.add(g);
    islets.push({ g, y: g.position.y, phase: rand() * 6 });
  }

  /* ---------- Vật cản, hồ sen, góc trà ---------- */
  const obstacles = [];
  const distToPath = (x, z) => Math.min(...ZONES.map((q) => {
    const t = Math.max(0, Math.min(1, (x * q.x + z * q.z) / (q.x * q.x + q.z * q.z)));
    return Math.hypot(x - q.x * t, z - q.z * t);
  }));
  function freeSpot(minR, maxR, gap) {
    for (let i = 0; i < 300; i++) {
      const a = rand() * Math.PI * 2, r = minR + rand() * (maxR - minR);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (distToPath(x, z) < 3.2) continue;
      if (PETS.some((q) => Math.hypot(x - q.x, z - q.z) < q.reach + 0.5)) continue;
      if (ZONES.some((q) => Math.hypot(x - q.x, z - q.z) < ZONE_R + 1.5)) continue;
      if (obstacles.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + gap)) continue;
      return { x, z };
    }
    return null;
  }

  // Hồ sen
  const PX = 20, PZ = 20;
  cyl(6.4, 6.4, 0.3, 36, mat(0xa9aedd), PX, 0.1, PZ);
  cyl(5.7, 5.7, 0.32, 36, noLine(mat(0x35c6dd, { emissive: 0x0f6f9a, emissiveIntensity: 0.5 })), PX, 0.12, PZ);
  const water = new Reflector(new THREE.CircleGeometry(5.7, 48), {
    textureWidth: 768, textureHeight: 768, multisample: 0, clipBias: 0.003, color: 0x1b7f9c,
    shader: {
      name: 'PondWater',
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 } },
      vertexShader: `uniform mat4 textureMatrix; varying vec4 vMirror; varying vec2 vPos;
        void main(){ vPos = position.xy; vMirror = textureMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; uniform float time; varying vec4 vMirror; varying vec2 vPos;
        void main(){
          vec2 wave = vec2(sin(vPos.y * 3.1 + time * 1.6) + sin((vPos.x + vPos.y) * 5.3 - time * 2.1),
                           cos(vPos.x * 2.7 - time * 1.3) + sin((vPos.x - vPos.y) * 4.6 + time * 1.8));
          vec4 uv = vMirror; uv.xy += wave * 0.006 * uv.w;
          vec3 mirror = texture2DProj(tDiffuse, uv).rgb;
          float edge = smoothstep(4.2, 5.7, length(vPos));
          float glint = pow(max(0.0, sin(length(vPos) * 4.0 - time * 2.0 + wave.x)), 14.0);
          vec3 c = mix(color * 0.45, mirror, 0.7) + color * 0.3 * edge + vec3(0.25, 0.8, 0.9) * glint * 0.12;
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    },
  });
  noLine(water.material);
  water.rotation.x = -Math.PI / 2;
  water.position.set(PX, 0.285, PZ);
  scene.add(water);
  for (let i = 0; i < 9; i++) {
    const a = rand() * Math.PI * 2, r = rand() * 4.6, x = PX + Math.cos(a) * r, z = PZ + Math.sin(a) * r;
    cyl(0.55, 0.55, 0.04, 9, mat(0x2f9a6a), x, 0.3, z);
    if (i % 2) mesh(new THREE.ConeGeometry(0.28, 0.4, 6), mat(0xff9ecb, { emissive: 0xff5fa8, emissiveIntensity: 0.5 }), x, 0.52, z);
  }
  const fish = [0xff8a3d, 0xffffff, 0xff5a5a].map((c, i) => ({ m: mesh(new THREE.ConeGeometry(0.18, 0.8, 5), lit(c), PX, 0.31, PZ), r: 1.6 + i * 1.3, speed: 0.9 - i * 0.2 }));
  obstacles.push({ x: PX, z: PZ, r: 6.2 });

  // Góc trà
  const wood = mat(0x7a5238);
  cyl(1.3, 1.3, 0.15, 16, wood, -20, 0.85, 20);
  cyl(0.2, 0.3, 0.8, 8, wood, -20, 0.4, 20);
  mesh(new THREE.SphereGeometry(0.35, 10, 8), mat(0x6fd3c4), -20, 1.2, 20);
  for (const [dx, dz] of [[-2, 0], [2, 0], [0, 2]]) cyl(0.5, 0.45, 0.5, 10, wood, -20 + dx, 0.25, 20 + dz);
  obstacles.push({ x: -20, z: 20, r: 2.4 });

  /* ---------- Cây theo cụm, tinh thể bay, cột đèn ---------- */
  const trunkMat = mat(0x6a558c);
  const leafMats = [mat(0x2fc4b8), mat(0x3f8fe0), mat(0x7b6fe0), mat(0xff8fc4, { emissive: 0x6a2258 })];
  for (let c = 0; c < 16; c++) {
    const centre = freeSpot(14, ISLAND_R - 5, 4);
    if (!centre) continue;
    const kind = c % 4;
    for (const [dx, dz, s] of [[0, 0, 1.35], [2, 0.8, 0.9], [-1.2, 1.8, 0.7]]) {
      const x = centre.x + dx, z = centre.z + dz;
      if (PETS.some((q) => Math.hypot(x - q.x, z - q.z) < q.reach) || distToPath(x, z) < 3 || Math.hypot(x, z) > ISLAND_R - 2 || ZONES.some((q) => Math.hypot(x - q.x, z - q.z) < ZONE_R + 1)) continue;
      const tree = new THREE.Group();
      cyl(0.16, 0.28, 1.5, 6, trunkMat, 0, 0.75, 0, tree);
      if (kind === 3) { // cây hoa đào
        for (const [px, py, pz, r] of [[0, 2.2, 0, 1], [0.7, 1.9, 0.2, 0.7], [-0.6, 2, -0.3, 0.75]]) mesh(new THREE.SphereGeometry(r, 14, 12), leafMats[3], px, py, pz, tree);
      } else {
        for (const [r, h, y] of [[1.35, 1.6, 1.9], [1.05, 1.4, 2.7], [0.7, 1.2, 3.4]]) mesh(new THREE.ConeGeometry(r, h, 10), leafMats[kind], 0, y, 0, tree);
      }
      tree.position.set(x, 0, z);
      tree.scale.setScalar(s);
      scene.add(tree);
      obstacles.push({ x, z, r: 0.5 * s });
    }
  }
  const rockMat = mat(0x4a4f96);
  const floaters = [];
  for (let i = 0; i < 16; i++) {
    const p = freeSpot(11, ISLAND_R - 3, 2);
    if (!p) continue;
    const color = [CYAN, 0xb48cff, 0x5b9bea][i % 3];
    cyl(0.5, 0.7, 0.35, 6, rockMat, p.x, 0.17, p.z);
    const gem = mesh(new THREE.OctahedronGeometry(0.45), mat(color, { emissive: color, emissiveIntensity: 0.7 }), p.x, 1.4, p.z);
    gem.scale.y = 1.7;
    floaters.push({ m: gem, y: 1.4, phase: i });
    halo(color, 2.4, p.x, 1.4, p.z, scene, 0.3);
    obstacles.push({ x: p.x, z: p.z, r: 0.7 });
  }
  for (const q of ZONES) {
    const len = Math.hypot(q.x, q.z), dx = q.x / len, dz = q.z / len;
    for (const d of [11, 18]) for (const side of [-2.5, 2.5]) {
      const x = dx * d - dz * side, z = dz * d + dx * side;
      box(0.22, 2, 0.22, rockMat, x, 1, z, scene);
      box(0.16, 0.8, 0.16, noLine(lit(q.color)), x, 2.4, z, scene);
      halo(q.color, 1.8, x, 2.4, z, scene, 0.3);
      obstacles.push({ x, z, r: 0.25 });
    }
  }
  const flyGeo = new THREE.BufferGeometry(), flyPos = [];
  for (let i = 0; i < 120; i++) flyPos.push((rand() - 0.5) * 80, 0.6 + rand() * 4, (rand() - 0.5) * 80);
  flyGeo.setAttribute('position', new THREE.Float32BufferAttribute(flyPos, 3));
  const flies = new THREE.Points(flyGeo, new THREE.PointsMaterial({ map: dotTex, color: 0xd8ff8a, size: 0.55, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(flies);

  /* ---------- Biển tên và công trình ---------- */
  function label(text, color, width = 9) {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 140;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(14,21,40,.92)';
    g.beginPath(); g.roundRect(4, 4, 632, 132, 28); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#' + color.toString(16).padStart(6, '0'); g.stroke();
    g.fillStyle = '#f2f6ff';
    g.font = '700 64px Oswald, "Be Vietnam Pro", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text.toUpperCase(), 320, 74, 600);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
    s.scale.set(width, width * 140 / 640, 1);
    return s;
  }

  const spinners = [], signs = [], rings = [], auras = [];
  const body = mat(0x414a9e);
  const builders = {
    tiktok(g, color) { // điện thoại khổng lồ và trái tim bay
      box(3.6, 6.2, 0.6, body, 0, 3.2, -3.2, g);
      box(3, 5.4, 0.1, mat(color, { emissive: color, emissiveIntensity: 0.45 }), 0, 3.2, -2.86, g);
      box(1, 0.2, 0.1, body, 0, 5.7, -2.78, g);
      for (const [x, y] of [[-2.8, 2.4], [2.8, 3.6], [2.5, 1.4]]) {
        const h = mesh(new THREE.OctahedronGeometry(0.45), lit(0xff5f93), x, y, -2.6, g);
        spinners.push(h);
      }
      spinners.push(mesh(new THREE.OctahedronGeometry(0.85), lit(0xffffff), 0, 3.2, -2, g));
      return [-1.2, 0, 1.2];
    },
    capcut(g, color) { // ba khung phim
      for (let i = -1; i <= 1; i++) {
        const y = 2.3 + Math.abs(i) * 0.4;
        box(2.3, 3.4, 0.4, body, i * 2.5, y, -3.2, g);
        box(1.8, 2.2, 0.1, lit([0x5b9bea, 0x2ef2ee, 0xb48cff][i + 1]), i * 2.5, y, -2.96, g);
        for (let k = -2; k <= 2; k++) for (const s of [-1.35, 1.35]) box(0.22, 0.22, 0.1, lit(color), i * 2.5 + k * 0.42, y + s, -2.96, g);
      }
      return [-2.8, -1.4, 0, 1.4, 2.8];
    },
    video(g, color) { // rạp chiếu
      box(7, 4.2, 0.4, body, 0, 2.9, -3.3, g);
      box(6.4, 3.6, 0.1, mat(0x3b2c6e, { emissive: 0x6a45d0, emissiveIntensity: 0.9 }), 0, 2.9, -3.05, g);
      mesh(new THREE.ConeGeometry(0.9, 1.4, 3), lit(0xffffff), 0, 2.9, -2.8, g).rotation.z = -Math.PI / 2;
      for (const x of [-3.9, 3.9]) {
        cyl(0.2, 0.2, 5.4, 8, body, x, 2.7, -3.2, g);
        mesh(new THREE.SphereGeometry(0.35, 8, 8), lit(color), x, 5.6, -3.2, g);
        halo(color, 3, x, 5.6, -3.2, g);
      }
      return [-3.4, -1.7, 0, 1.7, 3.4];
    },
    contact(g, color) { // cổng chào, đặt ở lối vào để không che nhân vật
      for (const x of [-3, 3]) {
        cyl(0.35, 0.45, 4.6, 8, mat(0xe4574c), x, 2.3, 3.2, g);
        halo(color, 2.6, x, 4.9, 3.2, g);
        mesh(new THREE.SphereGeometry(0.3, 8, 8), lit(color), x, 4.9, 3.2, g);
      }
      box(7.6, 0.5, 0.9, mat(0xffc24a), 0, 4.6, 3.2, g);
      spinners.push(mesh(new THREE.TorusGeometry(0.6, 0.12, 8, 32), lit(color), 0, 5.7, 3.2, g));
      return [-3, 3];
    },
    temple(g, color) { // am mái cong với chiếc mõ lớn
      const red = mat(0xe4574c), roof = mat(0x7a4fb5);
      box(8, 0.5, 3.6, mat(0xa9aedd), 0, 0.25, -3.6, g);
      for (const x of [-3.2, 3.2]) cyl(0.3, 0.3, 3.6, 10, red, x, 2.2, -2.8, g);
      box(7, 3, 0.3, red, 0, 2, -4.6, g);
      for (const [r, y] of [[5.6, 4.6], [3.6, 6]]) {
        const top = mesh(new THREE.ConeGeometry(r, 1.4, 4), roof, 0, y, -3.6, g);
        top.rotation.y = Math.PI / 4;
        top.scale.z = 0.6;
      }
      const mo = mesh(new THREE.SphereGeometry(1.1, 14, 10), mat(0xd08a3a), 0, 1.6, -3.2, g);
      mo.scale.y = 0.75;
      box(1.5, 0.22, 0.2, mat(0x3a210f), 0, 1.6, -2.15, g);
      for (const x of [-2.3, 2.3]) {
        mesh(new THREE.SphereGeometry(0.45, 10, 8), lit(color), x, 3.2, -2.4, g);
        halo(color, 3, x, 3.2, -2.4, g);
      }
      return [-3, -1.5, 0, 1.5, 3];
    },
    mine(g, color) { // vách đá và cụm tinh thạch
      for (const [x, y, s] of [[-3, 1.2, 2], [0, 1.8, 2.6], [3, 1.2, 2.1], [-1.5, 3.4, 1.4], [1.8, 3.2, 1.3]]) {
        mesh(new THREE.SphereGeometry(s, 10, 8), rockMat, x, y, -4.4, g).scale.y = 0.85;
      }
      const gem = mat(color, { emissive: color, emissiveIntensity: 0.45 });
      for (const [x, h, tilt] of [[-3.4, 2, 0.35], [-1.6, 1.3, -0.2], [0.2, 2.6, 0.1], [2, 1.5, 0.3], [3.4, 2.2, -0.35]]) {
        const c = mesh(new THREE.OctahedronGeometry(0.5), gem, x, h * 0.55, -2.5, g);
        c.scale.y = h;
        c.rotation.z = tilt;
        halo(color, h * 1.8, x, h * 0.6, -2.4, g, 0.45);
      }
      return [-3.4, -1.7, 0, 1.7, 3.4];
    },
  };

  for (const zone of ZONES) {
    const g = new THREE.Group();
    g.position.set(zone.x, 0, zone.z);
    g.rotation.y = Math.atan2(-zone.x, -zone.z); // quay mặt về giữa đảo
    scene.add(g);
    const xs = builders[zone.id](g, zone.color);
    const back = zone.id === 'contact' ? 3.2 : -3.4;
    const sign = label(zone.name, zone.color);
    sign.position.set(0, zone.id === 'temple' ? 8.2 : 7.6, back);
    g.add(sign);
    signs.push(sign);
    const c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y);
    for (const lx of xs) obstacles.push({ x: zone.x + lx * c + back * s, z: zone.z - lx * s + back * c, r: 0.8 });
    const ring = mesh(new THREE.TorusGeometry(ZONE_R - 1.3, 0.12, 6, 64), noLine(lit(zone.color)), zone.x, 0.14, zone.z);
    ring.rotation.x = Math.PI / 2;
    rings.push({ ring, id: zone.id });
    const tint = new THREE.Color(zone.color);
    const beam = mesh(new THREE.CylinderGeometry(ZONE_R - 1.3, ZONE_R - 1.3, 9, 48, 1, true), fxMaterial(`uniform float time, power; uniform vec3 color; varying vec2 vUv;
      void main(){ float fade = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 2.2); float scan = .75 + .25*sin(vUv.y*40.0 - time*3.0);
        gl_FragColor = vec4(color, fade*scan*power); }`, { color: { value: tint }, power: { value: 0.2 } }), zone.x, 4.5, zone.z);
    const holo = mesh(new THREE.TorusGeometry(2.4, 0.06, 6, 64, Math.PI * 1.5), noLine(lit(zone.color)), zone.x, 9.6, zone.z);
    const count = 40, pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * (ZONE_R - 1.2);
      pos.set([zone.x + Math.cos(a) * r, rand() * 7, zone.z + Math.sin(a) * r], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTex, color: zone.color, size: 0.45, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    auras.push({ id: zone.id, beam, holo, geo });
  }

  /* ---------- Nhân vật chibi ---------- */
  function person(hoodieColor, ringColor) {
    const g = new THREE.Group();
    const hoodie = mat(hoodieColor), skin = mat(0xffd9bd), hair = mat(0x2a1c33);
    const ink = noLine(lit(0x1d1230)), white = noLine(lit(0xffffff)), blush = noLine(lit(0xff9a9a));
    const ball = (r, material, x, y, z) => mesh(new THREE.SphereGeometry(r, 20, 16), material, x, y, z, g);
    mesh(new THREE.CapsuleGeometry(0.42, 0.4, 6, 16), hoodie, 0, 1.0, 0, g);
    ball(0.34, hoodie, 0, 1.45, -0.24); // mũ trùm sau lưng
    ball(0.66, skin, 0, 2.02, 0);
    // Tóc: chỏm, gáy và các lọn nhọn
    mesh(new THREE.SphereGeometry(0.71, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2.5), hair, 0, 2.06, -0.02, g);
    ball(0.56, hair, 0, 2.15, -0.22);
    for (const [x, y, z, rx, rz] of [[-0.3, 2.52, 0.45, 2.5, 0.5], [0, 2.56, 0.5, 2.55, 0], [0.3, 2.52, 0.45, 2.5, -0.5], [-0.62, 2.2, 0.05, 3.14, -0.2], [0.62, 2.2, 0.05, 3.14, 0.2], [0.1, 2.82, 0, -0.3, -0.45]]) {
      mesh(new THREE.ConeGeometry(0.17, 0.46, 6), hair, x, y, z, g).rotation.set(rx, 0, rz);
    }
    // Mắt to có đốm sáng, má hồng, miệng cười
    for (const s of [-1, 1]) {
      const eye = ball(0.11, ink, s * 0.24, 2.0, 0.6);
      eye.scale.set(0.9, 1.35, 0.5);
      ball(0.038, white, s * 0.21, 2.07, 0.665);
      box(0.22, 0.04, 0.04, ink, s * 0.24, 2.21, 0.63, g).rotation.z = -s * 0.12;
      ball(0.08, blush, s * 0.41, 1.84, 0.5).scale.set(1.2, 0.6, 0.4);
    }
    mesh(new THREE.TorusGeometry(0.09, 0.022, 6, 12, Math.PI), ink, 0, 1.82, 0.65, g).rotation.z = Math.PI;
    const arms = [-0.52, 0.52].map((x) => mesh(new THREE.CapsuleGeometry(0.13, 0.46, 4, 10), hoodie, x, 1.1, 0, g));
    const legs = [-0.2, 0.2].map((x) => mesh(new THREE.CapsuleGeometry(0.15, 0.26, 4, 10), mat(0x4a63b8), x, 0.34, 0, g));
    const ring = mesh(new THREE.TorusGeometry(0.8, 0.07, 8, 36), noLine(lit(ringColor)), 0, 0.16, 0, g);
    ring.rotation.x = Math.PI / 2;
    scene.add(g);
    return { g, arms, legs };
  }
  const hero = person(0x3fa9ff, CYAN);
  hero.g.position.set(0, 0, 4.5);
  hero.g.rotation.y = Math.PI;

  const npc = person(0x2b2b3a, 0xffc857); // Anh Quân mặc hoodie đen
  npc.g.position.set(4.4, 0, -2.6);
  const npcSign = label('Anh Quân', 0xffc857, 3.2);
  npcSign.position.set(0, 3.7, 0);
  npc.g.add(npcSign);
  obstacles.push({ x: 4.4, z: -2.6, r: 0.6 });

  /* ---------- Pet robot ---------- */
  const zoo = createPets({ scene, mat, lit, noLine, mesh, halo, label });
  for (const [id, r] of [['sweeper', 0.8], ['spider', 2.6], ['cat', 0.7]]) {
    const q = PETS.find((p) => p.id === id);
    obstacles.push({ x: q.x, z: q.z, r });
  }

  /* ---------- Pháo hoa ---------- */
  const bursts = [];
  function firework(x, y, z, color, count = 90, force = 1) {
    const pos = new Float32Array(count * 3), vel = [];
    for (let i = 0; i < count; i++) {
      pos.set([x, y, z], i * 3);
      vel.push(new THREE.Vector3().randomDirection().multiplyScalar((3 + Math.random() * 4) * force));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTex, color, size: 0.8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.frustumCulled = false;
    scene.add(pts);
    bursts.push({ pts, vel, age: 0 });
  }

  const sparks = Array.from({ length: 36 }, () => halo(CYAN, 1, 0, -10, 0, scene, 0));
  let sparkIndex = 0, sparkWait = 0;
  function trail(p, dt) {
    if ((sparkWait -= dt) > 0) return;
    sparkWait = 0.035;
    const s = sparks[sparkIndex++ % sparks.length];
    s.position.set(p.x + (Math.random() - 0.5) * 0.7, p.y + 0.3 + Math.random() * 0.5, p.z + (Math.random() - 0.5) * 0.7);
    s.material.color.set(sparkIndex % 3 ? CYAN : 0xb48cff);
    s.userData.life = 1;
  }
  const waves = [];
  function ripple(p, color = CYAN) {
    const m = mesh(new THREE.RingGeometry(0.85, 1, 48), noLine(new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false })), p.x, 0.18, p.z);
    m.rotation.x = -Math.PI / 2;
    waves.push({ m, age: 0 });
  }

  // Mọi vật khối hoạt hình đều đổ và nhận bóng
  scene.traverse((o) => { if (o.isMesh && o.material.isMeshToonMaterial) o.castShadow = o.receiveShadow = true; });

  /* ---------- Hậu kỳ: phát sáng và chỉnh màu ---------- */
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  const scenePass = new Pass();
  scenePass.needsSwap = false;
  scenePass.render = (r, writeBuffer, readBuffer) => { r.setRenderTarget(readBuffer); r.clear(); outline.render(scene, camera); };
  composer.addPass(scenePass);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.38, 0.4, 0.72);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  // Màu phim: tăng tương phản, vùng tối ngả xanh, vùng sáng ngả ấm, tối nhẹ bốn góc
  composer.addPass(new ShaderPass({
    name: 'ColorGrade',
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = mix(vec3(l), c, 1.1);
        c = mix(c, c * c * (3.0 - 2.0 * c), 0.28);
        c *= mix(vec3(0.91, 1.0, 1.1), vec3(1.09, 1.01, 0.91), smoothstep(0.15, 0.75, l));
        c *= 1.0 - 0.28 * smoothstep(0.35, 0.85, distance(vUv, vec2(0.5)));
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  // Mức 2: đầy đủ. Mức 1: bỏ phát sáng và phản chiếu. Mức 0: bỏ luôn bóng đổ và chỉnh màu.
  let quality = 2, slow = 0, samples = 0;
  function setSize(w, h) {
    renderer.setSize(w, h, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
  }
  function render(rawDt) {
    // Máy yếu (dưới khoảng 35 khung hình/giây) thì tự hạ từng mức cho mượt
    if (quality && !document.hidden && rawDt < 0.5) {
      slow += rawDt;
      if (++samples >= 90) {
        if (slow / samples > 0.029) {
          quality--;
          bloomPass.enabled = water.visible = false;
          moonLight.castShadow = quality > 0;
        }
        slow = samples = 0;
      }
    }
    water.material.uniforms.time.value = clock.value;
    renderer.shadowMap.needsUpdate = true;
    if (quality) composer.render();
    else { renderer.setRenderTarget(null); outline.render(scene, camera); }
  }

  const signPos = new THREE.Vector3();
  function animate(dt, time, visited) {
    zoo.animate(dt, time, hero.g.position);
    for (const s of spinners) s.rotation.y += dt * 1.5;
    for (const { ring, id } of rings) ring.scale.setScalar(visited.has(id) ? 1 : 1 + Math.sin(time * 3) * 0.05);
    for (const i of islets) i.g.position.y = i.y + Math.sin(time * 0.5 + i.phase) * 0.8;
    for (const f of fish) {
      const a = time * f.speed + f.r;
      f.m.position.set(PX + Math.cos(a) * f.r, 0.31, PZ + Math.sin(a) * f.r);
      f.m.rotation.set(Math.PI / 2, 0, -Math.atan2(-Math.sin(a), Math.cos(a)));
    }
    clock.value = time;
    orbit.rotation.z += dt * 0.15;
    dials.forEach((d, i) => { d.rotation.y += dt * (i ? -0.18 : 0.35); });
    for (const f of flows) {
      const t = (time * 0.18 + f.phase) % 1, d = f.from + t * (f.to - f.from);
      f.m.position.set(f.ux * d, 0.09, f.uz * d);
    }
    for (const f of floaters) { f.m.position.y = f.y + Math.sin(time * 1.6 + f.phase) * 0.25; f.m.rotation.y += dt; }
    for (const a of auras) {
      a.beam.material.uniforms.power.value = visited.has(a.id) ? 0.08 : 0.2;
      a.holo.rotation.set(Math.PI / 2 + Math.sin(time) * 0.15, 0, time * 0.8);
      const p = a.geo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, (p.getY(i) + dt * 1.1) % 7);
      p.needsUpdate = true;
    }
    for (const s of sparks) {
      const life = Math.max(0, (s.userData.life || 0) - dt * 1.8);
      s.userData.life = life;
      s.material.opacity = life * 0.8;
      s.scale.setScalar(0.3 + life * 0.6);
      s.position.y += dt * 0.6;
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i];
      w.age += dt;
      w.m.scale.setScalar(1 + w.age * 7);
      w.m.material.opacity = Math.max(0, 1 - w.age / 0.6);
      if (w.age > 0.6) { scene.remove(w.m); w.m.geometry.dispose(); w.m.material.dispose(); waves.splice(i, 1); }
    }
    flies.position.y = Math.sin(time * 0.8) * 0.4;
    flies.rotation.y += dt * 0.02;
    // Biển ở quá gần camera thì mờ dần để không che màn hình
    for (const s of signs) s.material.opacity = THREE.MathUtils.clamp((camera.position.distanceTo(s.getWorldPosition(signPos)) - 12) / 8, 0, 1);
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i], p = b.pts.geometry.attributes.position;
      b.age += dt;
      b.vel.forEach((v, j) => {
        v.y -= 4 * dt;
        p.setXYZ(j, p.getX(j) + v.x * dt, p.getY(j) + v.y * dt, p.getZ(j) + v.z * dt);
      });
      p.needsUpdate = true;
      b.pts.material.opacity = Math.max(0, 1 - b.age / 1.6);
      if (b.age > 1.6) {
        scene.remove(b.pts);
        b.pts.geometry.dispose();
        b.pts.material.dispose();
        bursts.splice(i, 1);
      }
    }
  }

  return { renderer, setSize, render, trail, ripple, scene, camera, hero, npc, pets: zoo.pets, obstacles, firework, animate };
}
