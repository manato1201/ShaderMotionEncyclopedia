/* サインのプラズマ。台座の上の球に sin の和の模様が流れる。比較の off は「単色」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createPlasmaSineMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "plasma-sine",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.25, "teal"));
    const top = ped.userData.top as number;

    const mat = studio.bind(createPlasmaSineMaterial());
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 96, 64), mat);
    ball.position.y = top + 0.8;
    S.scene.add(ball);
    const shadow = studio.contactShadow(0.75, 0.65);
    shadow.position.y = top + 0.004;

    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.2, 3.6);
    S.target.set(0, top + 0.62, 0);

    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uPhase!.value = (t / 6) * TAU; // 6 秒で 1 周(頭と尻で一致)
        u.uOn!.value = on ? 1 : 0;
        ball.rotation.y = (t / 6) * TAU; // 1 周で戻る
      },
      hud(t, on) {
        return {
          tag: on ? "複数の sin を足した模様" : "単色",
          lines: [
            `phase ${fmt.num((t / 6) * TAU)} rad`,
            on ? `scale ${fmt.num(u.uScale!.value, 1)} · sin 3 本` : "模様なし",
          ],
        };
      },
      select: [ball],
      uniforms: [
        { key: "uScale", label: "sin の周波数", min: 1, max: 8, step: 0.1, value: 3.0, digits: 1, apply: (v) => (u.uScale!.value = v) },
      ],
    };
  },
};
export default demo;
