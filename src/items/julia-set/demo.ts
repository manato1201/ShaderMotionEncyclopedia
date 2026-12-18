
/* ジュリア集合。額の中の円盤で模様が形を変え続ける。off は暗い円盤。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { JULIA_LOOP, createJuliaMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "julia-set",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -30, keyElevation: 48, env: 0.28, focus: new THREE.Vector3(0, 1.9, -1) });
    const wall = S.props.block(7.5, 4.2, 0.18, S.mat.matte("#2e333b"));
    wall.position.set(0, 0, -1.55);
    S.scene.add(wall);
    const juliaMat = studio.bind(createJuliaMaterial());
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.35, 72), juliaMat);
    disc.position.set(0, 2.0, -1.44);
    S.scene.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.06, 16, 96), S.mat.metal("#b08a3e"));
    rim.position.set(0, 2.0, -1.42);
    rim.castShadow = true;
    S.scene.add(rim);
    const bench = S.props.block(2.2, 0.14, 0.55, S.mat.matte("#5a4230"));
    bench.position.set(0, 0.42, 1.0);
    S.scene.add(bench);
    for (const x of [-0.95, 0.95]) {
      const leg = S.props.block(0.12, 0.42, 0.45, S.mat.metal("graphite"));
      leg.position.set(x, 0, 1.0);
      S.scene.add(leg);
    }
    const figure = S.props.figure("bone");
    figure.position.set(-1.7, 0, 0.8);
    figure.rotation.y = Math.PI - 0.4;
    S.scene.add(figure);
    S.camera.fov = 38;
    S.target.set(0, 1.9, -1);
    const u = juliaMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const phase = (t / JULIA_LOOP) * TAU;
        S.camera.position.set(Math.sin(phase) * 0.45, 2.0, 4.9);
      },
      hud(t, on) {
        const tt = ((t % JULIA_LOOP) + JULIA_LOOP) % JULIA_LOOP;
        const phase = (t / JULIA_LOOP) * TAU;
        const cx = -0.4 + 0.18 * Math.cos(phase);
        const cy = 0.6 + 0.18 * Math.sin(phase);
        return {
          tag: on ? "渦巻くジュリア集合" : "暗い円盤",
          lines: [`t ${fmt.sec(tt)} / ${JULIA_LOOP}s`, `c = (${fmt.num(cx)}, ${fmt.num(cy)}) · 反復 64`],
        };
      },
      select: [disc],
      uniforms: [
        { key: "uIntensity", label: "模様の明るさ", min: 0.4, max: 1.8, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
