/* プラスチック。比較の off は「つや消しで色あせた樹脂」、on は「鮮やかな色と白いハイライト」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createPlasticToyMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "plastic-toy",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });

    const mat = studio.bind(S.track(createPlasticToyMaterial()));
    const group = new THREE.Group();
    const colors: [string, string][] = [
      ["#e23b3b", "#8a2020"], ["#2b6fe2", "#173f7d"], ["#f2b705", "#9c7403"], ["#2fbf71", "#176b3e"],
    ];
    const mats: THREE.ShaderMaterial[] = [mat];
    const mkMat = (i: number) => {
      if (i === 0) return mat;
      const m = studio.bind(S.track(createPlasticToyMaterial({ colorA: colors[i]![0], colorB: colors[i]![1] })));
      mats.push(m);
      return m;
    };
    // 積み木の塔とボールと輪
    const blockAt = (i: number, x: number, y: number, z: number, ry: number) => {
      const b = S.props.block(0.62, 0.62, 0.62, mkMat(i % 4));
      b.position.set(x, y, z);
      b.rotation.y = ry;
      group.add(b);
    };
    blockAt(0, -0.45, 0.32, 0, 0.2);
    blockAt(1, 0.25, 0.32, -0.15, -0.15);
    blockAt(2, -0.12, 0.94, -0.05, 0.45);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 36), mkMat(3));
    ball.position.set(0.95, 0.74, 0.35);
    ball.castShadow = true;
    group.add(ball);
    const ringToy = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.13, 24, 56), mkMat(1));
    ringToy.position.set(-1.05, 0.65, 0.4);
    ringToy.rotation.x = Math.PI / 2.4;
    ringToy.castShadow = true;
    group.add(ringToy);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.66, 40), mkMat(2));
    cone.position.set(0.15, 1.9, -0.05);
    cone.castShadow = true;
    group.add(cone);
    group.position.y = 0.02;
    S.scene.add(group);
    S.scene.add(S.props.mark(1.65, "amber"));

    S.camera.fov = 36;
    S.camera.position.set(2.0, 2.0, 4.4);
    S.target.set(0, 1.0, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        group.rotation.y = (t / LOOP) * Math.PI * 2;
        for (const m of mats) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t;
          mu.uOn!.value = on ? 1 : 0;
          mu.uAmount!.value = u.uAmount!.value;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "鮮やかな色と白いハイライト" : "つや消しで色あせた樹脂",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `つや ${fmt.num(u.uAmount!.value)} · ハイライト指数 ${fmt.num(90 * (0.5 + 0.5 * u.uAmount!.value), 0)}` : "粗さ大 · 彩度 25%",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "つやの強さ", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
