
/* 油絵風。額に入った夕景の絵が、筆の跡の集まりに描き直される。off は元の絵。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { OIL_LOOP, createOilPaintingMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "oil-painting-style",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -30, keyElevation: 48, env: 0.3, focus: new THREE.Vector3(0, 1.8, -1) });
    const wall = S.props.block(7.5, 4.2, 0.18, S.mat.matte("#3a3f47"));
    wall.position.set(0, 0, -1.55);
    S.scene.add(wall);
    const paintMat = studio.bind(createOilPaintingMaterial());
    const canvas = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.3), paintMat);
    canvas.position.set(0, 2.0, -1.44);
    S.scene.add(canvas);
    // 金の額縁
    const frameMat = S.mat.metal("#b08a3e");
    for (const [x, y, w, h] of [[0, 3.22, 3.7, 0.16], [0, 0.78, 3.7, 0.16], [-1.78, 2.0, 0.16, 2.6], [1.78, 2.0, 0.16, 2.6]] as const) {
      const bar = S.props.block(w, h, 0.1, frameMat);
      bar.position.set(x, y - h / 2, -1.42);
      S.scene.add(bar);
    }
    const bench = S.props.block(2.2, 0.14, 0.55, S.mat.matte("#5a4230"));
    bench.position.set(0, 0.42, 0.9);
    S.scene.add(bench);
    for (const x of [-0.95, 0.95]) {
      const leg = S.props.block(0.12, 0.42, 0.45, S.mat.metal("graphite"));
      leg.position.set(x, 0, 0.9);
      S.scene.add(leg);
    }
    const figure = S.props.figure("bone");
    figure.position.set(1.65, 0, 0.75);
    figure.rotation.y = Math.PI + 0.35;
    S.scene.add(figure);
    S.camera.fov = 38;
    S.target.set(0, 1.85, -1);
    const u = paintMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const phase = (t / OIL_LOOP) * TAU;
        S.camera.position.set(Math.sin(phase) * 0.55, 2.0 + Math.sin(phase * 2) * 0.06, 4.9);
      },
      hud(t, on) {
        const tt = ((t % OIL_LOOP) + OIL_LOOP) % OIL_LOOP;
        return {
          tag: on ? "筆跡の残る油絵" : "元の絵",
          lines: [`t ${fmt.sec(tt)} / ${OIL_LOOP}s`, on ? "筆 3 段(大・中・細部) · 向きは輪郭に沿う" : "筆跡なし"],
        };
      },
      select: [canvas],
      uniforms: [
        { key: "uIntensity", label: "筆跡の強さ", min: 0.2, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
