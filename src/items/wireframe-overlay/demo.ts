/* ワイヤーフレーム表示。結び目の立体に、三角形の辺を重ねて分割を見せる。
   比較の off は「陰影だけの結び目」、on は「三角形の辺を重ねる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createMaterial, knotGeometry } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "wireframe-overlay",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -32, keyElevation: 46, focus: new THREE.Vector3(0, 1.4, 0) });
    const mat = studio.bind(S.track(createMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const ped = S.props.pedestal(0.95, 0.42, "amber");
    const top = ped.userData.top as number;
    const knot = new THREE.Mesh(knotGeometry(), mat);
    knot.position.y = top + 0.95;
    knot.castShadow = true;
    knot.receiveShadow = true;
    S.scene.add(ped, knot, S.props.mark(1.15, "amber"));

    S.camera.fov = 34;
    S.camera.position.set(1.4, 2.1, 4.7);
    S.target.set(0, 1.4, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        knot.rotation.y = (t / LOOP) * Math.PI * 2;
        knot.rotation.x = Math.sin((t / LOOP) * Math.PI * 2) * 0.18;
      },
      hud(t, on) {
        return {
          tag: on ? "三角形の辺を重ねる" : "陰影だけの結び目",
          lines: [
            `回転 ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `重心座標 + fwidth · 線 amount ${fmt.num(u.uAmount!.value)}` : "辺を描かない",
          ],
        };
      },
      select: [ped],
      uniforms: [
        { key: "uAmount", label: "線の濃さ", min: 0, max: 1, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
