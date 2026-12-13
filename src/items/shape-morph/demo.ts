/* 球と立方体のモーフ。球の頂点位置と立方体表面の位置を混ぜる。比較の off は球のまま。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createShapeMorphMaterial, progressAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "shape-morph",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "violet");
    S.scene.add(ped, S.props.mark(1.25, "violet"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createShapeMorphMaterial());
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.58, 128, 96), mat);
    body.position.y = top + 0.78;
    S.scene.add(body);
    const shadow = studio.contactShadow(0.72, 0.6);
    shadow.position.y = top + 0.004;
    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.2, 3.6);
    S.target.set(0, top + 0.66, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uMorph!.value = on ? progressAt(t) : 0;
        body.rotation.y = (t / 6) * TAU * 0.25;
      },
      hud(t, on) {
        return {
          tag: on ? "立方体へなめらかに変わる" : "球のまま",
          lines: [
            `morph ${fmt.num(on ? progressAt(t) : 0)}`,
            "球 r 0.58 · 立方体 半辺 0.50",
          ],
        };
      },
      select: [body],
    };
  },
};
export default demo;
