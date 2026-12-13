/* 正弦の波紋。頂点シェーダーの deform で形を変える。
   比較の off は「平らな板」、on は「中心から輪が広がる波紋」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSineRippleVertexMaterial, sine_ripple_vertexGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 5;

const demo: Demo = {
  id: "sine-ripple-vertex",
  still: 1.25,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 0.55, 0) });
    const sh = studio.contactShadow(1.45, 0.6);
    sh.position.set(0, 0.003, 0);
    S.scene.add(S.props.mark(1.6, "teal"));

    const mat = studio.bind(S.track(createSineRippleVertexMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(sine_ripple_vertexGeometry(), mat);
    mesh.position.set(0, 0.62, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.6, 2.4, 4.2);
    S.target.set(0, 0.55, 0);

    const amountAt = (t: number) => ((t / LOOP) % 1 + 1) % 1;
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "中心から輪が広がる波紋" : "平らな板",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 3)}`,
            on ? "y = sin(9r − 4πt/5) · strength · exp(−0.55r) · 5s / 1 周" : "y = 0 · 5s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "波の振幅", min: 0.0, max: 0.18, step: 0.005,
          value: 0.1, digits: 3,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;
