/* ホログラム。台座の上に投影されたマネキンを、走査線・輪郭の光・下から上へ通る帯・ちらつきで見せる。
   比較の off は「不透明のふつうの陰影」、on は「ホログラム(加算で重ねる)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createHologramMaterial, setHologram } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "hologram-scan",
  still: 0.9,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 45, env: 0.2, focus: new THREE.Vector3(0, 1.1, 0) });
    const ped = S.props.pedestal(0.62, 0.42, "violet");
    const top = ped.userData.top as number;
    const scale = 0.9;
    const mat = studio.bind(S.track(createHologramMaterial({ holo: "#9a8cff", loop: LOOP, height: [top, top + 1.72 * scale] })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const fig = S.props.figure();
    const meshes: THREE.Mesh[] = [];
    fig.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.material = mat; meshes.push(m); }
    });
    fig.scale.setScalar(scale);
    fig.position.y = top;
    // 投影の光源(台座の天面の小さな発光の円)
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.16, 48), S.mat.glow("violet", 2.2));
    lens.rotation.x = -Math.PI / 2;
    lens.position.y = top + 0.002;
    S.scene.add(ped, fig, lens, S.props.mark(1.0, "violet"));

    S.camera.fov = 30;
    S.camera.position.set(0.9, 1.7, 5.0);
    S.target.set(0, top + 0.62, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        setHologram(mat, on);
        for (const m of meshes) m.castShadow = !on; // 光でできた像は影を落とさない
        fig.rotation.y = Math.sin((t / LOOP) * TAU) * 0.35;
      },
      hud(t, on) {
        const scan = ((t / LOOP) * 2) % 1;
        return {
          tag: on ? "走査線+輪郭の光+ちらつき(加算)" : "不透明のふつうの陰影",
          lines: [
            on ? `lines ${fmt.num(u.uLineDensity!.value, 0)} / 単位 · fresnel ^${fmt.num(u.uFresnelPower!.value, 1)} · flicker ${fmt.num(u.uFlicker!.value)}` : "diffuse + spec(深度あり)",
            on ? `scan ${fmt.pct(scan)} · ${LOOP / 2}s / 回` : `t ${fmt.sec(t)}`,
          ],
        };
      },
      select: [ped],
      uniforms: [
        { key: "uLineDensity", label: "縞の本数", min: 10, max: 120, step: 1, value: 48, digits: 0, apply: (v) => (u.uLineDensity!.value = v) },
        { key: "uFresnelPower", label: "輪郭の鋭さ", min: 0.5, max: 6, step: 0.1, value: 2.2, digits: 1, apply: (v) => (u.uFresnelPower!.value = v) },
        { key: "uFlicker", label: "ちらつき", min: 0, max: 1, step: 0.01, value: 0.35, digits: 2, apply: (v) => (u.uFlicker!.value = v) },
      ],
    };
  },
};
export default demo;
