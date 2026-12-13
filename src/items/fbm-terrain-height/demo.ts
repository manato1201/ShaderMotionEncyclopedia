/* fBm の地形(重ねたノイズで高さを作る)。模様は物体の座標で取り、位相で漂わせてループを閉じる。
   比較の off は「ノイズ 1 段だけ」、on は「5 段重ねる(fBm)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createFbmTerrainHeightMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;

const demo: Demo = {
  id: "fbm-terrain-height",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.7, 0) });
    const mat = studio.bind(S.track(createFbmTerrainHeightMaterial({ a: "#2a2d33", b: "#e4dfd6", accent: "#ffb056" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.1, 160, 160), mat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.02;
    ground.castShadow = ground.receiveShadow = true;
    S.scene.add(ground);

    S.camera.fov = 30;
    S.camera.position.set(0.4, 3.1, 3.6);
    S.target.set(0, 0.1, 0);

    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        u.uPhase!.value = a;
        u.uOn!.value = on ? 1 : 0;
        ground.rotation.z = Math.sin(a) * 0.18;
      },
      hud(t, on) {
        return {
          tag: on ? "5 段重ねる(fBm)" : "ノイズ 1 段だけ",
          lines: [
            `scale ${fmt.num(u.uScale!.value, 1)} · phase ${fmt.deg((((t / LOOP) * 360) % 360 + 360) % 360)}`,
          ],
        };
      },
      select: [ground],
      uniforms: [
        { key: "uScale", label: "模様の細かさ", min: 0.64, max: 4.0, step: 0.1, value: 1.6, digits: 1, apply: (v) => (u.uScale!.value = v) },
      ],
    };
  },
};
export default demo;
