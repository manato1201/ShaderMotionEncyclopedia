/* ロープのたるみ。頂点シェーダーの deform で形を変える。
   比較の off は「ほぼまっすぐ張ったロープ」、on は「中央が垂れるたるみ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createRopeSagCatenaryMaterial, rope_sag_catenaryGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "rope-sag-catenary",
  still: 3.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    for (const x of [-1.5, 1.5]) {
      const post = S.props.block(0.16, 1.7, 0.16, S.mat.metal("graphite"));
      post.position.set(x, 0, 0);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), S.mat.glow("amber", 2.2));
      knob.position.set(x, 1.66, 0);
      S.scene.add(post, knob);
    }
    S.scene.add(S.props.mark(1.9, "amber"));

    const mat = studio.bind(S.track(createRopeSagCatenaryMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(rope_sag_catenaryGeometry(), mat);
    mesh.position.set(0, 1.62, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(0.6, 2.0, 5.4);
    S.target.set(0, 1.3, 0);

    const amountAt = (t: number) => 0.5 - 0.5 * Math.cos((t / LOOP) * TAU);
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "中央が垂れるたるみ" : "ほぼまっすぐ張ったロープ",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "sag = 0.12 + strength · a · 6s / 1 周" : "sag = 0.03 · 6s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "たるみの追加量", min: 0.0, max: 0.75, step: 0.005,
          value: 0.5, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;
