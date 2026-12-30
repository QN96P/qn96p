// Mô hình và chuyển động của các pet robot.
import * as THREE from 'three';
import { PETS } from './content.js';

export function createPets({ scene, mat, lit, noLine, mesh, halo, label }) {
  const metal = mat(0xc7cbea), dark = mat(0x3b3f6e), black = noLine(lit(0x120c24)), white = noLine(lit(0xffffff));
  const ball = (r, material, x, y, z, g) => mesh(new THREE.SphereGeometry(r, 18, 14), material, x, y, z, g);
  const box = (w, h, d, material, x, y, z, g) => mesh(new THREE.BoxGeometry(w, h, d), material, x, y, z, g);
  const up = new THREE.Vector3(0, 1, 0);
  function strut(a, b, r, material, g) { // thanh nối giữa hai điểm
    const from = new THREE.Vector3(...a), dir = new THREE.Vector3(...b).sub(from);
    const m = mesh(new THREE.CylinderGeometry(r, r, dir.length(), 8), material, 0, 0, 0, g);
    m.position.copy(from).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(up, dir.normalize());
    return m;
  }
  const eyes = (color, x, y, z, r, g) => [-x, x].forEach((px) => { ball(r, noLine(lit(color)), px, y, z, g); ball(r * 0.35, white, px - r * 0.3, y + r * 0.3, z + r * 0.85, g); });

  const builders = {
    dog(g, color) {
      const coat = mat(color);
      box(0.85, 0.65, 1.3, coat, 0, 0.75, 0, g);
      const head = new THREE.Group();
      head.position.set(0, 1.35, 0.7);
      g.add(head);
      box(0.85, 0.7, 0.7, metal, 0, 0, 0, head);
      box(0.45, 0.32, 0.35, metal, 0, -0.14, 0.45, head);
      ball(0.1, black, 0, -0.04, 0.64, head);
      eyes(0x1d1230, 0.22, 0.12, 0.36, 0.11, head);
      for (const x of [-0.45, 0.45]) box(0.18, 0.5, 0.3, coat, x, 0.2, 0, head).rotation.z = x;
      const legs = [[-0.3, 0.45], [0.3, 0.45], [-0.3, -0.45], [0.3, -0.45]].map(([x, z]) => box(0.22, 0.5, 0.22, dark, x, 0.25, z, g));
      const tail = new THREE.Group();
      tail.position.set(0, 1, -0.65);
      g.add(tail);
      strut([0, 0, 0], [0, 0.6, -0.3], 0.07, dark, tail);
      ball(0.14, noLine(lit(0xff5f93)), 0, 0.65, -0.33, tail);
      return { height: 2.4, tick(t, moving) {
        tail.rotation.z = Math.sin(t * 12) * 0.6;
        head.rotation.z = Math.sin(t * 1.7) * 0.15;
        legs.forEach((l, i) => { l.rotation.x = moving ? Math.sin(t * 14 + (i % 3 ? Math.PI : 0)) * 0.7 : 0; });
      } };
    },
    sweeper(g, color) {
      const robe = mat(0x4a6fb5), skin = mat(0xdfe6ff); // đồ lao công và đầu kim loại, cho rõ là robot
      mesh(new THREE.CylinderGeometry(0.35, 0.65, 1.3, 14), robe, 0, 0.75, 0, g);
      ball(0.55, skin, 0, 1.9, 0, g); // đầu trọc bóng loáng
      ball(0.1, white, -0.2, 2.35, 0.2, g).scale.set(1.6, 0.6, 1);
      for (const x of [-0.2, 0.2]) box(0.2, 0.05, 0.05, black, x, 1.95, 0.53, g);
      mesh(new THREE.TorusGeometry(0.14, 0.03, 6, 12, Math.PI), black, 0, 1.72, 0.52, g).rotation.z = Math.PI;
      ball(0.07, noLine(lit(0x2ef2ee)), 0, 2.45, -0.05, g);
      const broom = new THREE.Group();
      broom.position.set(0.55, 1.35, 0.35);
      g.add(broom);
      strut([0, 0.5, -0.2], [0, -1, 0.55], 0.06, mat(0x9a6a52), broom);
      mesh(new THREE.ConeGeometry(0.38, 0.55, 10), mat(0xffd34d), 0, -1.1, 0.6, broom);
      for (const x of [-0.45, 0.5]) strut([x * 0.8, 1.3, 0], [x, 0.95, 0.35], 0.1, metal, g);
      return { height: 3.1, tick(t) { broom.rotation.y = Math.sin(t * 3.2) * 0.7; } };
    },
    spider(g, color) {
      const shell = mat(0x55518f), joint = mat(color, { emissive: color, emissiveIntensity: 0.4 });
      const body = new THREE.Group();
      g.add(body);
      ball(1.7, shell, 0, 2.8, -1.1, body).scale.set(1, 0.85, 1.15);
      ball(1.05, shell, 0, 2.55, 0.9, body);
      mesh(new THREE.TorusGeometry(1.5, 0.1, 8, 40), noLine(lit(color)), 0, 2.8, -1.1, body).rotation.x = Math.PI / 2;
      eyes(0xff4d6d, 0.33, 2.8, 1.85, 0.22, body);
      eyes(0xff4d6d, 0.72, 3.05, 1.6, 0.13, body);
      for (const x of [-0.25, 0.25]) mesh(new THREE.ConeGeometry(0.1, 0.35, 8), white, x, 2.0, 1.75, body).rotation.x = Math.PI;
      const legs = [];
      for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
        const leg = new THREE.Group();
        leg.position.set(side * 0.8, 2.6, 1 - i * 0.65);
        body.add(leg);
        const knee = [side * 1.6, 1.1, (1.5 - i) * 0.55], foot = [side * 2.5, -2.6, (1.5 - i) * 1];
        strut([0, 0, 0], knee, 0.17, shell, leg);
        strut(knee, foot, 0.12, metal, leg);
        ball(0.24, joint, ...knee, leg);
        legs.push({ leg, phase: i * 1.6 + (side > 0 ? 0.8 : 0) });
      }
      halo(color, 5, 0, 2.8, -1.1, body, 0.2);
      return { height: 5.8, tick(t) {
        body.position.y = Math.sin(t * 2) * 0.15;
        for (const l of legs) l.leg.rotation.z = Math.sin(t * 2.5 + l.phase) * 0.07;
      } };
    },
    dragon(g, color) {
      const scale = mat(color), belly = mat(0x2ef2ee, { emissive: 0x108f95, emissiveIntensity: 0.5 }), gold = mat(0xffd34d);
      const parts = Array.from({ length: 22 }, (_, i) => {
        const s = new THREE.Group(), r = i === 0 ? 0 : 0.75 - i * 0.026;
        g.add(s);
        if (i) {
          ball(r, i % 4 === 0 ? belly : scale, 0, 0, 0, s);
          if (i % 2) mesh(new THREE.ConeGeometry(r * 0.3, r, 6), gold, 0, r, 0, s);
        }
        return s;
      });
      const head = parts[0];
      box(1.4, 1.1, 1.3, scale, 0, 0, 0, head);
      box(1, 0.55, 0.9, scale, 0, -0.12, 0.95, head);
      box(0.9, 0.18, 0.85, gold, 0, -0.55, 0.85, head);
      eyes(0xffd34d, 0.38, 0.28, 0.66, 0.2, head);
      for (const x of [-0.45, 0.45]) {
        mesh(new THREE.ConeGeometry(0.17, 1, 8), gold, x, 0.9, -0.3, head).rotation.set(-0.6, 0, -x * 0.6);
        strut([x * 0.8, -0.1, 1.35], [x * 3, 0.3, 0.7], 0.035, gold, head);
        ball(0.09, black, x * 0.5, 0.08, 1.42, head);
      }
      halo(color, 4, 0, 0, 0, head, 0.3);
      return { height: 6.2, tick(t) { // uốn lượn thành vòng tròn
        parts.forEach((s, i) => {
          const a = t * 0.55 - i * 0.17;
          s.position.set(Math.cos(a) * 4, 2.9 + Math.sin(a * 3 + t) * 0.8, Math.sin(a) * 4);
          s.rotation.y = -a;
        });
      } };
    },
    cat(g, color) {
      const fur = mat(color);
      ball(0.55, fur, 0, 0.6, 0, g).scale.set(1, 1.15, 0.95);
      ball(0.62, fur, 0, 1.6, 0.1, g);
      box(0.85, 0.5, 0.1, dark, 0, 1.55, 0.66, g);
      eyes(0x2ef2ee, 0.2, 1.6, 0.72, 0.09, g);
      for (const x of [-0.38, 0.38]) mesh(new THREE.ConeGeometry(0.22, 0.45, 4), fur, x, 2.2, 0.05, g).rotation.z = -x * 0.6;
      const paw = strut([0.35, 0.9, 0.3], [0.7, 1.4, 0.5], 0.14, metal, g);
      mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 20), mat(0xffd34d, { emissive: 0xffa800, emissiveIntensity: 0.5 }), -0.35, 0.7, 0.55, g).rotation.x = Math.PI / 2;
      const tail = strut([0, 0.4, -0.4], [0, 1.3, -1], 0.11, fur, g);
      return { height: 2.9, tick(t) {
        paw.rotation.x = Math.sin(t * 5) * 0.5;
        tail.rotation.z = Math.sin(t * 2.5) * 0.4;
      } };
    },
  };

  const pets = PETS.map((info) => {
    const g = new THREE.Group();
    g.position.set(info.x, 0, info.z);
    scene.add(g);
    const model = new THREE.Group(); // nhảy cẫng khi được trò chuyện
    g.add(model);
    const rig = builders[info.id](model, info.color);
    const tag = label(info.name, info.color, 3.6);
    tag.position.set(0, rig.height, 0);
    g.add(tag);
    return { ...info, g, model, rig, joy: 0, following: false };
  });

  function animate(dt, time, player) {
    for (const p of pets) {
      const dx = player.x - p.g.position.x, dz = player.z - p.g.position.z, dist = Math.hypot(dx, dz);
      let moving = false;
      if (p.following && dist > 3.4) { // chó đi theo chủ mới
        const step = Math.min(dist - 3.4, 11 * dt);
        p.g.position.x += dx / dist * step;
        p.g.position.z += dz / dist * step;
        moving = true;
      }
      if (p.id !== 'dragon') p.g.rotation.y = dist < 12 || p.following ? Math.atan2(dx, dz) : p.g.rotation.y;
      p.joy = Math.max(0, p.joy - dt);
      p.model.position.y = Math.abs(Math.sin(p.joy * 9)) * p.joy * 0.8;
      p.rig.tick(time, moving);
    }
  }

  return { pets, animate };
}
