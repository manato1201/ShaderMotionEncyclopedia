/* 宝石のファセット。台座の上で回るサファイアが、面ごとに光を返して閃く。
   比較の off は「未カットの原石」(くすんだ石)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, mod } from "../../kit/math";
import { LOOP, createGemGeometry, createGemMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "gem-facet",
  still: 0.8,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 50, keyIntensity: 2.2, rim: 1.4, env: 0.5, fogNear: 9, fogFar: 26, focus: new THREE.Vector3(0, 1.3, 0) });
    const pedestal = S.props.pedestal(0.95, 0.85, "violet");
    S.scene.add(pedestal);
    const topY = 0.85 + 0.012;
    // カット済みの宝石(主役)と原石
    const gemMat = studio.bind(createGemMaterial());
    const gem = new THREE.Mesh(createGemGeometry(0.62), gemMat);
    gem.position.set(0, topY + 0.52, 0);
    gem.castShadow = true;
    const rough = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58, 1), S.mat.matte("#4a5566"));
    rough.position.copy(gem.position);
    rough.scale.set(1, 0.88, 0.94);
    rough.castShadow = true;
    rough.visible = false;
    S.scene.add(gem, rough);
    // 周りの小さな宝石
    const smallMats: THREE.ShaderMaterial[] = [];
    for (const [x, z, c, s] of [[-1.15, 0.55, "#e83a5a", 0.26], [1.2, 0.45, "#2ee6a8", 0.22], [0.95, -0.75, "#ffb02e", 0.19]] as const) {
      const m = studio.bind(createGemMaterial(c));
      smallMats.push(m);
      const small = new THREE.Mesh(createGemGeometry(s), m);
      small.position.set(x, 0.32, z);
      small.castShadow = true;
      const stand = S.props.block(0.34, 0.1, 0.34, S.mat.matte("graphite"));
      stand.position.set(x, 0, z);
      S.scene.add(small, stand);
    }
    // 閃光を受けるスポット
    const spot = new THREE.SpotLight("#ffffff", 60, 20, 0.5, 0.6, 1.6);
    spot.position.set(-2.5, 4.5, 3.5);
    spot.target.position.set(0, 1.4, 0);
    S.scene.add(spot, spot.target);
    S.camera.fov = 36;
    S.camera.position.set(1.4, 2.0, 4.9);
    S.target.set(0, 1.3, 0);
    const u = gemMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        const rot = (t / LOOP) * TAU;   // 1 周/ループ
        gem.rotation.y = rot;
        gem.position.y = topY + 0.52 + Math.sin(rot * 2) * 0.03;
        rough.rotation.y = rot * 0.5;
        gem.visible = on;
        rough.visible = !on;
        for (const m of [gemMat, ...smallMats]) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t;
          mu.uOn!.value = on ? 1 : 0;
          mu.uSparkle!.value = u.uSparkle!.value;
        }
      },
      hud(t, on) {
        const deg = Math.round(mod(t / LOOP, 1) * 360);
        return {
          tag: on ? "カット済みの宝石" : "未カットの原石",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 回転 ${deg}°`,
            on ? `sparkle ${fmt.num(u.uSparkle!.value, 2)} · 三角形 32枚` : "ファセットなし",
          ],
        };
      },
      select: [gem],
      uniforms: [
        { key: "uSparkle", label: "閃光の強さ", min: 0, max: 2.5, step: 0.05, value: 1.3, digits: 2, apply: (v) => (u.uSparkle!.value = v) },
      ],
    };
  },
};
export default demo;
