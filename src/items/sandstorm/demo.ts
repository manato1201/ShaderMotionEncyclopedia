/* 砂嵐。砂漠の岩と枯れ木の間を、横殴りの砂の筋と砂の壁が吹き抜ける。
   比較の off は「晴れた砂漠」(青空・視界良好)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, mod } from "../../kit/math";
import { LOOP, createSandstormMaterial } from "./three";
import { deadTree, terrain } from "../../kit/dressing";
import { rockGeometry } from "../../kit/nature";
import type { Demo } from "../../demos/types";

const GRAINS = 2200;
const demo: Demo = {
  id: "sandstorm",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -35, keyElevation: 52, keyIntensity: 2.4, rim: 0.7, env: 0.25, fogNear: 9, fogFar: 30, focus: new THREE.Vector3(0, 1, -1) });
    // 風紋のある砂丘
    const dunes = terrain(30, 18, (x, z) => {
      const back = THREE.MathUtils.smoothstep(-z, 1.2, 4.5);
      const ridge = Math.pow(1 - Math.abs(Math.sin(x * 0.42 + z * 0.23 + 1.1)), 1.6);
      return back * (0.25 + ridge * 1.15) + 0.012 * Math.sin(x * 9 + Math.sin(z * 3) * 2) + 0.02 * Math.sin(x * 1.3) * Math.sin(z * 1.7);
    }, "#b8945e");
    S.scene.add(dunes);
    // 岩と枯れ木
    for (const [x, z, s] of [[-1.9, -0.7, 0.55], [2.2, -1.1, 0.8], [1.2, 0.6, 0.35]] as const) {
      const rock = new THREE.Mesh(rockGeometry(Math.round(s * 10), 2), S.mat.matte("#7d6a52"));
      rock.scale.setScalar(s);
      rock.position.set(x, s * 0.42, z);
      rock.rotation.y = z * 2;
      rock.castShadow = true;
      rock.receiveShadow = true;
      S.scene.add(rock);
    }
    const tree = deadTree(2.2, 21, "#4c3a28");
    tree.position.set(-2.7, 0, -1.6);
    S.scene.add(tree);
    // 風に身をかがめる人影
    const figure = S.props.figure("#5d4a30");
    figure.position.set(0.7, 0, 0.2);
    S.scene.add(figure);
    // 砂の筋(インスタンス)と砂の壁(半透明の板 3 枚)
    const grainMat = studio.bind(createSandstormMaterial(0));
    const grains = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.014), grainMat, GRAINS);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < GRAINS; i++) grains.setMatrixAt(i, m4);
    grains.frustumCulled = false;
    S.track(grains);
    S.scene.add(grains);
    const wallMats: THREE.ShaderMaterial[] = [];
    for (const [z, h] of [[-2.8, 4.2], [-1.2, 3.6], [1.1, 3.2]] as const) {
      const wm = studio.bind(createSandstormMaterial(1));
      wallMats.push(wm);
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(11, h), wm);
      wall.position.set(0, h / 2, z);
      wall.renderOrder = 5;
      S.scene.add(wall);
    }
    S.camera.fov = 38;
    S.camera.position.set(0.4, 1.9, 5.6);
    S.target.set(0, 1.15, -1);
    const u = grainMat.uniforms as Record<string, THREE.IUniform<number>>;
    const scene = S.scene;
    const clearBg = new THREE.Color("#87b5d9");
    const stormBg = new THREE.Color("#8a6f45");
    return {
      update(t, on) {
        const phase = (t / LOOP) * TAU;
        const gust = 0.55 + 0.45 * Math.sin(phase * 2);
        for (const m of [grainMat, ...wallMats]) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t;
          mu.uOn!.value = on ? 1 : 0;
          mu.uWind!.value = u.uWind!.value;
          mu.uDensity!.value = u.uDensity!.value;
        }
        // 空と霧も砂色に染まり、視界が落ちる
        const k = on ? 0.55 + 0.45 * gust : 0;
        (scene.background as THREE.Color).copy(clearBg).lerp(stormBg, k);
        const fog = scene.fog as THREE.Fog;
        fog.color.copy(clearBg).lerp(stormBg, k);
        fog.near = 9 - 6.5 * k;
        fog.far = 30 - 19 * k;
        figure.rotation.z = on ? -0.13 - 0.05 * gust : 0;
        figure.rotation.y = on ? -0.7 : -0.2;
      },
      hud(t, on) {
        const gust = 0.55 + 0.45 * Math.sin((t / LOOP) * TAU * 2);
        return {
          tag: on ? "横殴りの砂嵐" : "晴れた砂漠",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s`,
            on ? `風速 ${fmt.num(u.uWind!.value, 1)} · 突風 ${fmt.pct(gust)} · 砂 ${GRAINS} 本` : "視界良好",
          ],
        };
      },
      select: [figure],
      uniforms: [
        { key: "uWind", label: "風速", min: 1, max: 6, step: 0.1, value: 3.5, digits: 1, apply: (v) => (u.uWind!.value = v) },
        { key: "uDensity", label: "砂の濃さ", min: 0, max: 1, step: 0.01, value: 0.8, digits: 2, apply: (v) => (u.uDensity!.value = v) },
      ],
    };
  },
};
export default demo;
