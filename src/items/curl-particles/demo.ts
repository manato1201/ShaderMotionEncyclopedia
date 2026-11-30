/* カールノイズの粒子。台座の天面から粒が立ちのぼり、上がるほど流れに運ばれて横へずれる。
   比較の off は「3 つのノイズをそのままずれにする(散らばる)」、on は「ノイズの回転(curl)をずれにする(渦を巻く)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createCurlMaterial, createParticles } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;
const COUNT = 2600;

const demo: Demo = {
  id: "curl-particles",
  still: 2.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 45, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.75, 0.6, "teal");
    S.scene.add(ped, S.props.mark(1.2, "teal"));
    const top = ped.userData.top as number;

    const mat = S.track(createCurlMaterial({ loop: LOOP, baseY: top + 0.02 }));
    mat.uniforms.uLightDir = studio.uniforms.uLightDir; // 光の向きは舞台と共有
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const parts = S.track(createParticles(mat, COUNT)); // InstancedMesh の行列の資源も破棄する
    S.scene.add(parts);

    S.camera.fov = 34;
    S.camera.position.set(1.3, 3.0, 4.8);
    S.target.set(0, top + 1.0, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uCurlOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "ノイズの回転(curl)で運ぶ" : "ノイズの勾配で押す",
          lines: [
            on ? "offset = curl ψ(p) × amp × age(発散 0)" : "offset = ∇ψx(p) × amp × age(湧き出しあり)",
            `amp ${fmt.num(u.uAmp!.value, 2)} m · freq ${fmt.num(u.uFreq!.value, 2)} · 寿命 ${fmt.num(u.uLife!.value, 0)}s · ${COUNT} 粒`,
          ],
        };
      },
      uniforms: [
        { key: "uAmp", label: "ずれの大きさ", min: 0, max: 1.5, step: 0.01, value: 1.0, unit: "m", digits: 2, apply: (v) => (u.uAmp!.value = v) },
        { key: "uFreq", label: "場の細かさ", min: 0.3, max: 4, step: 0.05, value: 0.9, digits: 2, apply: (v) => (u.uFreq!.value = v) },
        { key: "uSize", label: "粒の大きさ", min: 0.005, max: 0.06, step: 0.001, value: 0.016, unit: "m", digits: 3, apply: (v) => (u.uSize!.value = v) },
      ],
    };
  },
};
export default demo;
