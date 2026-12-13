/* 六角格子。板に六角セルと縁を描き、光の波が中心から広がる。比較の off は「四角の格子」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createHexGridMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "hex-grid",
  still: 1.5,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1, 0) });
    const mat = S.track(createHexGridMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), mat);
    plate.position.y = 1.05;
    S.scene.add(plate);

    S.camera.fov = 32;
    S.camera.position.set(0, 1.25, 4.4);
    S.target.set(0, 1.05, 0);

    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uPhase!.value = (t / 6) * TAU; // 6 秒で 1 周(頭と尻で一致)
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "六角形のセルと縁" : "四角の格子",
          lines: [
            `phase ${fmt.num((t / 6) * TAU)} rad`,
            `横 ${fmt.num(u.uCells!.value, 0)} セル`,
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uCells", label: "横のセル数", min: 6, max: 32, step: 1, value: 16, digits: 0, apply: (v) => (u.uCells!.value = v) },
      ],
    };
  },
};
export default demo;
