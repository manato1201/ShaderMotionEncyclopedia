/* アルファテストの切り抜き(葉の板)。比較の off は「半透明で重ねる(板の縁が見える)」、on は「しきい値で切り抜く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createAlphaTestCutoutMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "alpha-test-cutout",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const mat = studio.bind(S.track(createAlphaTestCutoutMaterial({ base: "#2f6b4f", accent: "#ffb056" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const group = new THREE.Group();
    for (const x of [-1.0, 0, 1.0]) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 64, 48), S.mat.plastic("amber"));
      ball.position.set(x, 0.62, -0.75);
      ball.castShadow = true;
      group.add(ball);
    }
    const cards: THREE.Mesh[] = [];
    for (const [x, ry] of [[-0.82, -0.34], [0, 0], [0.82, 0.34]] as const) {
      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.32), mat);
      card.position.set(x, 1.12, 0);
      card.rotation.y = ry;
      const stem = S.props.block(0.045, 0.46, 0.045, S.mat.metal("graphite"));
      stem.position.set(x, 0, -0.04);
      group.add(card, stem);
      cards.push(card);
    }
    S.scene.add(group, S.props.mark(1.6, "amber"));
    S.camera.fov = 32;
    S.camera.position.set(0.25, 1.45, 4.8);
    S.target.set(0, 0.95, 0);
    const move = (t: number) => {
      const a = (t / 8) * TAU;
      group.rotation.y = Math.sin(a) * 0.24;
    };
    const select: THREE.Object3D[] = [];

    return {
      update(t, on) {
        move(t);
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "しきい値で切り抜く" : "半透明で重ねる(板の縁が見える)",
          lines: [
            `cutoff ${fmt.num(u.uCutoff!.value, 2)} · 葉の格子 ${fmt.num(u.uLeafScale!.value, 0)}×4`,
            on ? `discard で画素を捨てる` : `半透明 alpha×0.85 で重ねる`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uCutoff", label: "切り抜きのしきい値", min: 0.05, max: 0.95, step: 0.01, value: 0.5, digits: 2, apply: (v) => (u.uCutoff!.value = v) },
        { key: "uLeafScale", label: "葉の数(横)", min: 2, max: 5, step: 1, value: 3, digits: 0, apply: (v) => (u.uLeafScale!.value = v) },
      ],
    };
  },
};
export default demo;
