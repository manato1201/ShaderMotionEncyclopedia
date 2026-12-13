/* 群れの鳥(向きをそろえて回る)。比較の off は「散らばって向きは固定」、on は「向きをそろえた群れ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createFlockBoidsMaterial, createFlockBoidsMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 180;

const demo: Demo = {
  id: "flock-boids",
  still: 1.4,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.1, 20), S.mat.matte("graphite"));
    pillar.position.y = 0.55;
    const perch = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 10, 48), S.mat.glow("teal", 1.8));
    perch.rotation.x = Math.PI / 2;
    perch.position.y = 1.12;
    pillar.castShadow = true;
    S.scene.add(pillar, perch, S.props.mark(1.6, "teal"));
    const mat = studio.bind(S.track(createFlockBoidsMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createFlockBoidsMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 36;
    S.camera.position.set(3.0, 2.5, 4.8);
    S.target.set(0, 1.5, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "向きをそろえた群れ" : "散らばって向きは固定",
          lines: [
            `広がり ${fmt.num(on ? u.uSpread!.value : 1.5)} 倍 · 体長 ${fmt.num(u.uSize!.value)}m · 180 羽`,
            on ? `向き = 進路の接線 · 広がり ${fmt.num(u.uSpread!.value)} 倍` : "向き固定 · 広がり 1.50 倍",
          ],
        };
      },
      uniforms: [
        { key: "uSpread", label: "群れの広がりの倍率", min: 0.3, max: 1.2, step: 0.01, value: 0.55, digits: 2, apply: (v) => (u.uSpread!.value = v) },
        { key: "uSize", label: "鳥の大きさ(m)", min: 0.14, max: 0.34, step: 0.01, value: 0.24, unit: "m", digits: 2, apply: (v) => (u.uSize!.value = v) },
      ],
    };
  },
};
export default demo;
