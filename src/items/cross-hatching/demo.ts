/* クロスハッチング。静物(球・円錐・壺・箱)を斜線陰影で描く。比較の off は「なめらかな陰影」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, fract } from "../../kit/math";
import { HATCH_LOOP, createCrossHatchingMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "cross-hatching",
  still: 1.5,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 50, keyIntensity: 2.2,
      rim: 0.5, env: 0.25, fogNear: 10, fogFar: 26,
      focus: new THREE.Vector3(0, 0.9, 0),
    });

    // 紙の背景と台
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), S.mat.matte("#e9e0ca"));
    paper.position.set(0, 2.2, -2.4);
    paper.receiveShadow = true;
    S.scene.add(paper);
    const table = S.props.block(5.2, 0.16, 2.0, S.mat.matte("#8a7a5f"));
    table.position.y = 0.42;
    S.scene.add(table);
    for (const x of [-2.3, 2.3]) {
      const leg = S.props.block(0.16, 0.42, 1.6, S.mat.matte("#6e604a"));
      leg.position.set(x, 0, 0);
      S.scene.add(leg);
    }
    const tableTop = 0.58;

    // 静物: 球・円錐・壺・箱。材質は色違いの斜線シェーダー
    const mats: THREE.ShaderMaterial[] = [];
    const mk = (tint: string) => {
      const m = createCrossHatchingMaterial({ tint });
      mats.push(m);
      return m;
    };
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.52, 48, 32), mk("#c96f4a"));
    sphere.position.set(-1.55, tableTop + 0.52, 0.1);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.15, 48), mk("#4a7a8c"));
    cone.position.set(-0.45, tableTop + 0.575, -0.15);
    const vaseProfile = [
      [0.001, 0], [0.30, 0], [0.42, 0.18], [0.46, 0.5], [0.34, 0.85],
      [0.20, 1.05], [0.22, 1.25], [0.30, 1.32],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const vase = new THREE.Mesh(new THREE.LatheGeometry(vaseProfile, 48), mk("#7a9a52"));
    vase.position.set(0.75, tableTop, -0.1);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), mk("#b5a642"));
    box.position.set(1.85, tableTop + 0.425, 0.15);
    box.rotation.y = 0.5;
    for (const o of [sphere, cone, vase, box]) {
      o.castShadow = o.receiveShadow = true;
      S.scene.add(o);
    }
    const shadow = studio.contactShadow(2.6, 0.4);
    shadow.position.y = 0.003;

    S.camera.fov = 36;
    S.camera.position.set(0.2, 2.0, 5.2);
    S.target.set(0, 1.25, 0);

    const lightDir = new THREE.Vector3();
    return {
      update(t, on) {
        const a = fract(t / HATCH_LOOP) * TAU;
        // 光が左右に往復し、斜線の領域が表面を移動する
        lightDir.set(Math.sin(a) * 0.85, 0.65, 0.62).normalize();
        for (const m of mats) {
          const u = m.uniforms as Record<string, THREE.IUniform>;
          (u.uTime as THREE.IUniform<number>).value = t;
          (u.uOn as THREE.IUniform<number>).value = on ? 1 : 0;
          (u.uLightDir as THREE.IUniform<THREE.Vector3>).value.copy(lightDir);
        }
        vase.rotation.y = Math.sin(a) * 0.25;
        box.rotation.y = 0.5 + Math.sin(a * 2) * 0.06;
      },
      hud(t, on) {
        const deg = Math.round(THREE.MathUtils.radToDeg(Math.atan2(lightDir.x, lightDir.z)));
        return {
          tag: on ? "斜線の重なりで描くペン画の陰影" : "なめらかな陰影の静物",
          lines: [
            `t ${fmt.sec(fract(t / HATCH_LOOP) * HATCH_LOOP)} / ${HATCH_LOOP}s`,
            on ? `light azimuth ${deg}° · lines 45°/-45°/0° · 4 levels` : "smooth shading · no lines",
          ],
        };
      },
      select: [sphere],
      uniforms: [
        { key: "uLineFreq", label: "線の細かさ", min: 40, max: 160, step: 2, value: 90, digits: 0,
          apply: (v) => mats.forEach((m) => ((m.uniforms.uLineFreq as THREE.IUniform<number>).value = v)) },
      ],
    };
  },
};
export default demo;
