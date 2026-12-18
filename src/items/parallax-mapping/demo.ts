
/* パララックスマッピング。レンガ壁の前をカメラが横に移動する。off は平らな柄。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { PARALLAX_LOOP, createParallaxMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "parallax-mapping",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -38, keyElevation: 44, keyIntensity: 2.6, env: 0.3, focus: new THREE.Vector3(0, 1.7, -1) });
    const wallMat = studio.bind(createParallaxMaterial());
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.1), wallMat);
    wall.position.set(0, 1.75, -1.2);
    wall.receiveShadow = true;
    S.scene.add(wall);
    // 壁の枠と実物の柱・ランプで奥行きの手がかりを置く
    for (const x of [-2.5, 2.5]) {
      const column = S.props.column(3.4, 0.22);
      column.position.set(x, 0, -1.05);
      S.scene.add(column);
    }
    const lintel = S.props.block(5.4, 0.28, 0.4, S.mat.matte("graphite"));
    lintel.position.set(0, 3.32, -1.1);
    S.scene.add(lintel);
    for (const x of [-1.9, 1.9]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), S.mat.glow("#ffb056", 3));
      lamp.position.set(x, 2.95, -0.85);
      S.scene.add(lamp);
      const arm = S.props.block(0.05, 0.05, 0.4, S.mat.metal("graphite"));
      arm.position.set(x, 3.05, -1.05);
      S.scene.add(arm);
    }
    const figure = S.props.figure("bone");
    figure.position.set(2.1, 0, 0.9);
    figure.rotation.y = -0.7;
    S.scene.add(figure);
    S.camera.fov = 40;
    S.target.set(0, 1.7, -1.2);
    const u = wallMat.uniforms as Record<string, THREE.IUniform<number>>;
    let camX = 0;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const phase = (t / PARALLAX_LOOP) * TAU;
        camX = Math.sin(phase) * 1.6;
        S.camera.position.set(camX, 1.85, 3.9);
      },
      hud(t, on) {
        const tt = ((t % PARALLAX_LOOP) + PARALLAX_LOOP) % PARALLAX_LOOP;
        const angle = Math.atan2(Math.abs(camX), 5.1) * 180 / Math.PI;
        return {
          tag: on ? "凹凸して見えるレンガ壁" : "平らなレンガ柄",
          lines: [`t ${fmt.sec(tt)} / ${PARALLAX_LOOP}s`, `視点 x ${fmt.num(camX)} · 斜め角 ${fmt.deg(angle)}`],
        };
      },
      select: [wall],
      uniforms: [
        { key: "uIntensity", label: "視差の強さ", min: 0.2, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
