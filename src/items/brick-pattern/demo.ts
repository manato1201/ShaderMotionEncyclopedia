/* レンガ模様(段ごとにずらす)。模様は物体の座標で取り、位相で漂わせてループを閉じる。
   比較の off は「ずらしなしの格子」、on は「段ごとに半分ずらす」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createBrickPatternMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;

const demo: Demo = {
  id: "brick-pattern",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const mat = studio.bind(S.track(createBrickPatternMaterial({ a: "#2a2d33", b: "#e4dfd6", accent: "#ffb056" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    // アーチの開いた壁。平らな面が広いので、目地のずれがそのまま読める
    const shape = new THREE.Shape();
    shape.moveTo(-1.15, 0);
    shape.lineTo(-0.42, 0);
    shape.lineTo(-0.42, 0.66);
    shape.absarc(0, 0.66, 0.42, Math.PI, 0, true);
    shape.lineTo(0.42, 0);
    shape.lineTo(1.15, 0);
    shape.lineTo(1.15, 1.55);
    shape.lineTo(-1.15, 1.55);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.34,
      curveSegments: 48,
      bevelEnabled: true,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.17);
    const wall = new THREE.Mesh(geo, mat);
    wall.castShadow = wall.receiveShadow = true;
    const cap = S.props.block(2.5, 0.12, 0.5, S.mat.matte("graphite"));
    cap.position.y = 1.57;
    wall.add(cap);
    S.scene.add(wall);

    S.camera.fov = 30;
    S.camera.position.set(0.6, 1.5, 4.9);
    S.target.set(0, 0.82, 0);

    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        u.uPhase!.value = a;
        u.uOn!.value = on ? 1 : 0;
        wall.rotation.y = Math.sin(a) * 0.45; // 正面と側面の両方を見せる
      },
      hud(t, on) {
        return {
          tag: on ? "段ごとに半分ずらす" : "ずらしなしの格子",
          lines: [
            `scale ${fmt.num(u.uScale!.value, 1)} · phase ${fmt.deg((((t / LOOP) * 360) % 360 + 360) % 360)}`,
          ],
        };
      },
      select: [wall],
      uniforms: [
        { key: "uScale", label: "模様の細かさ", min: 0.96, max: 6.0, step: 0.1, value: 3.6, digits: 1, apply: (v) => (u.uScale!.value = v) },
      ],
    };
  },
};
export default demo;
