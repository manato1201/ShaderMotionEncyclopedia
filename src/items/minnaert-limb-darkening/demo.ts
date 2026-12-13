/* ミンナートの縁の暗さ(月の縁)。比較の off は「ランバート拡散(k = 1)」、on は「ミンナート(k = 1.35)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import { createMinnaertLimbDarkeningMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "minnaert-limb-darkening",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 35, keyIntensity: 2.4, rim: 0.0, env: 0.04, floor: "plain", focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createMinnaertLimbDarkeningMaterial({ base: "#d8d2c4", accent: "#9a8cff" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const stage = new THREE.Group();
    const hero = new THREE.Mesh(new THREE.SphereGeometry(0.85, 96, 72), mat);
    hero.position.set(-0.3, 1.15, 0);
    const small = new THREE.Mesh(new THREE.SphereGeometry(0.34, 64, 48), mat);
    small.position.set(1.05, 0.62, 0.35);
    stage.add(hero, small);
    const rand = rng(11);
    const starPos = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i++) {
      starPos[i * 3] = (rand() - 0.5) * 11;
      starPos[i * 3 + 1] = rand() * 4.2 + 0.2;
      starPos[i * 3 + 2] = -3.2 - rand() * 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#cfd6de", size: 0.035 }));
    stage.add(stars);
    S.scene.add(stage, S.props.mark(1.45, "violet"));

    S.camera.fov = 30;
    S.camera.position.set(0.3, 1.5, 5.0);
    S.target.set(0, 1.0, 0);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        stage.rotation.y = Math.sin(a) * 0.35; // ±20° の揺れ
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "ミンナート:(N·L)^k·(N·V)^(k−1)" : "ランバート拡散",
          lines: [
            `k ${fmt.num(u.uK!.value)} · exponent ${fmt.num(u.uK!.value - 1)}`,
            `ambient ${fmt.num(u.uAmbient!.value)}`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uK", label: "指数 k", min: 0.5, max: 2.0, step: 0.05, value: 1.35, digits: 2, apply: (v) => (u.uK!.value = v) },
        { key: "uAmbient", label: "環境光の量", min: 0.0, max: 0.8, step: 0.05, value: 0.12, digits: 2, apply: (v) => (u.uAmbient!.value = v) },
      ],
    };
  },
};
export default demo;
