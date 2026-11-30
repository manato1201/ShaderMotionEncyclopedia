/* 視差遮蔽マッピング。低い台に載せた石畳の板を、低い角度から回り込んで見る。
   比較の off は「法線だけ(位置はずらさない)」、on は「視線に沿って高さの図を探し、ずらした位置を使う」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, deg } from "../../kit/math";
import { createParallaxMaterial, createParallaxSlab } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;
const SIZE = 1.8;

const demo: Demo = {
  id: "parallax-occlusion",
  still: 2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -55, keyElevation: 34, focus: new THREE.Vector3(0, 0.2, 0) });
    const mat = studio.bind(S.track(createParallaxMaterial({ size: SIZE })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    // 低い台(縁は黒い石)と、その上の石畳の板
    const baseH = 0.14;
    const base = S.props.block(SIZE + 0.16, baseH, SIZE + 0.16, S.mat.matte("graphite"));
    const slab = createParallaxSlab(mat, SIZE);
    slab.position.y = baseH + 0.002;
    slab.receiveShadow = true;
    S.scene.add(base, slab, S.props.mark(1.75, "teal"));

    S.camera.fov = 30;
    const radius = 3.25;
    const height = 1.35;
    S.target.set(0, baseH, 0.1);

    const yawAt = (t: number) => 0.6 * Math.sin((t / LOOP) * TAU);
    return {
      update(t, on) {
        const yaw = yawAt(t);
        S.camera.position.set(Math.sin(yaw) * radius, height, Math.cos(yaw) * radius);
        u.uPomOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        const el = deg(Math.atan2(height - baseH, radius));
        return {
          tag: on ? "視差遮蔽(高さの図を段で探す)" : "法線だけ(位置はずらさない)",
          lines: [
            on ? `depth ${fmt.num(u.uDepth!.value, 3)} m · steps ${fmt.num(u.uSteps!.value, 0)}` : `depth ${fmt.num(u.uDepth!.value, 3)} m · 法線のみ`,
            `view ${fmt.deg(el)} · orbit ${fmt.deg(deg(yawAt(t)))}`,
          ],
        };
      },
      select: [slab],
      uniforms: [
        { key: "uDepth", label: "目地の深さ", min: 0, max: 0.12, step: 0.002, value: 0.04, unit: "m", digits: 3, apply: (v) => (u.uDepth!.value = v) },
        { key: "uSteps", label: "探す段の数", min: 1, max: 64, step: 1, value: 24, digits: 0, apply: (v) => (u.uSteps!.value = v) },
        { key: "uScale", label: "石の数(一辺)", min: 3, max: 12, step: 0.5, value: 6, digits: 1, apply: (v) => (u.uScale!.value = v) },
      ],
    };
  },
};
export default demo;
