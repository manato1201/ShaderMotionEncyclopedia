
/* リングウェーブ。結晶から輪が広がって消える。off は止まった輪1つ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { RING_COUNT, ringAge, ringRadius, ringState } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "ring-wave", still: 1.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.5, 0) });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), S.mat.glow("teal", 2.2));
    crystal.position.y = 0.75; crystal.castShadow = true; S.scene.add(crystal);
    const pedestal = S.props.pedestal(0.55, 0.35, "teal"); S.scene.add(pedestal);
    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < RING_COUNT; i++) {
      const m = S.track(new THREE.MeshStandardMaterial({ color: "#0c2a28", emissive: new THREE.Color("#3fd8c7"),
        emissiveIntensity: 2.0, transparent: true, opacity: 0.8, roughness: 0.6 }));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 10, 96), m);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; S.scene.add(ring); rings.push(ring);
    }
    const N = 120;
    const pos = new Float32Array(N * 3);
    const seeds = Array.from({ length: N }, (_, i) => ({ a: (i / N) * Math.PI * 2 + (i % 7) * 0.13, s: (i * 37 % 100) / 100 }));
    const geo = S.track(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(geo, S.track(new THREE.PointsMaterial({ color: "#ffb056", size: 0.055 })));
    S.scene.add(points);
    S.camera.fov = 38; S.camera.position.set(3.0, 3.2, 5.0); S.target.set(0, 0.45, 0);
    return {
      update(t, on) {
        const s = ringState(t, on);
        crystal.scale.setScalar(s.pulse);
        crystal.rotation.y = on ? (t / 6) * Math.PI * 2 : 0;
        rings.forEach((ring, i) => {
          const m = ring.material as THREE.MeshStandardMaterial;
          if (!on) { ring.visible = i === 0; ring.scale.set(1.3, 1.3, 1); m.opacity = 0.85; return; }
          ring.visible = true;
          const age = ringAge(t, i);
          const r = ringRadius(age);
          ring.scale.set(r, r, 1);
          ring.position.y = 0.05 + (1 - age) * 0.12;
          m.opacity = (1 - age) * 0.9;
        });
        seeds.forEach((seed, i) => {
          const age = on ? ((t / 2 + seed.s) % 1 + 1) % 1 : seed.s;
          const r = 0.35 + age * 2.3;
          pos[i * 3] = Math.cos(seed.a) * r;
          pos[i * 3 + 1] = 0.12 + Math.sin(age * Math.PI) * 0.55 * (on ? 1 : 0.3);
          pos[i * 3 + 2] = Math.sin(seed.a) * r;
        });
        (geo.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
      },
      hud(t, on) {
        const s = ringState(t, on);
        return { tag: on ? "広がって消える輪の連なり" : "止まった1つの輪",
          lines: [`先頭の輪 半径 ${fmt.num(s.frontRadius)}`, on ? `輪 ${RING_COUNT}本 · 周期 2s` : "輪 1本 · 静止"] };
      },
      select: [crystal],
    };
  },
};
export default demo;
