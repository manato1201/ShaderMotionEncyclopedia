/* 立ちのぼる煙。台座の上の火鉢から、板に描いた煙の塊 24 個が上がって広がり薄れる。比較の off は「動かない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createSmokeMaterial, SMOKE_LOOP, SMOKE_PUFFS } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "smoke-rise",
  still: 3.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.7, 0.5, "amber");
    S.scene.add(ped, S.props.mark(1.15, "amber"));
    const top = ped.userData.top as number;

    // 火鉢と熾火(煙の出どころ)
    const brazier = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.18, 48), S.mat.matte("graphite"));
    bowl.position.y = 0.09;
    bowl.castShadow = true;
    const ember = new THREE.Mesh(new THREE.CircleGeometry(0.28, 48), S.mat.glow("amber", 1.6));
    ember.rotation.x = -Math.PI / 2;
    ember.position.y = 0.175;
    brazier.add(bowl, ember);
    brazier.position.y = top;
    S.scene.add(brazier);

    // 煙の板(1.6 × 2.2)。下端を熾火の少し下に置く
    const smokeMat = studio.bind(createSmokeMaterial({ base: "#cfd4da", ember: "#ffb056" }));
    const smoke = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), smokeMat);
    smoke.position.y = top + 0.18 + 1.02;
    smoke.renderOrder = 10; // 透明な煙は後から描く
    S.scene.add(smoke);

    const shadow = studio.contactShadow(0.6, 0.55);
    shadow.position.y = top + 0.004;

    S.camera.fov = 32;
    S.camera.position.set(1.7, 1.95, 4.8);
    S.target.set(0, 1.5, 0);
    const basePos = S.camera.position.clone();

    const u = smokeMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uAnimate!.value = on ? 1 : 0; // off は年齢を固定分布にして静止
        // カメラはごくわずかに回り込み、板はカメラの方を向く(ビルボード)
        const sway = Math.sin((t / SMOKE_LOOP) * TAU) * 0.06;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
        smoke.rotation.y = Math.atan2(S.camera.position.x, S.camera.position.z);
      },
      hud(_t, on) {
        return {
          tag: on ? "上昇しながら広がり薄れる" : "動かない(年齢を固定)",
          lines: [
            `puffs ${SMOKE_PUFFS} · loop ${fmt.num(SMOKE_LOOP, 1)}s`,
            on ? "age = fract(t/8 + seed)" : "age = seed(固定)",
            `density ${fmt.num(u.uDensity!.value)} · sway ${fmt.num(u.uSway!.value)}`,
          ],
        };
      },
      select: [brazier],
      uniforms: [
        { key: "uDensity", label: "煙の濃さ", min: 0, max: 1, step: 0.01, value: 0.55, digits: 2, apply: (v) => (u.uDensity!.value = v) },
        { key: "uSway", label: "横への流れ", min: 0, max: 0.3, step: 0.01, value: 0.08, digits: 2, apply: (v) => (u.uSway!.value = v) },
      ],
    };
  },
};
export default demo;
