/* ディザ半透明(スクリーンドア)。人物をベイヤーディザで透かし、後ろの静物が見えるようにする。
   比較の off は「不透明の人物」、on は「網目状に透ける人物」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { stillLife } from "../../kit/forms";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "screen-door-transparency",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -32, keyElevation: 46, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = studio.bind(S.track(createMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    // 後ろの静物と柱(透けた向こうに見える)
    const ped = S.props.pedestal(0.8, 0.42, "coral");
    ped.position.set(0.55, 0, -0.85);
    const still = stillLife(S.mat);
    still.position.set(0.55, 0.42, -0.85);
    const colA = S.props.column(3.0, 0.19);
    colA.position.set(-1.8, 0, -1.4);
    const colB = S.props.column(3.0, 0.19);
    colB.position.set(2.0, 0, -1.4);
    S.scene.add(ped, still, colA, colB);

    const fig = S.props.figure();
    fig.scale.setScalar(1.08);
    fig.position.set(-0.25, 0, 0.45);
    fig.rotation.y = 0.35;
    const meshes: THREE.Mesh[] = [];
    fig.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) { mesh.material = mat; meshes.push(mesh); }
    });
    S.scene.add(fig, S.props.mark(0.7, "coral").translateX(-0.25).translateZ(0.45));

    S.camera.fov = 34;
    S.camera.position.set(0.8, 1.85, 4.9);
    S.target.set(0.05, 1.15, -0.3);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        fig.rotation.y = 0.35 + Math.sin((t / LOOP) * Math.PI * 2) * 0.22;
        for (const mesh of meshes) mesh.castShadow = true;
      },
      hud(t, on) {
        const opacity = 0.5 - 0.32 * Math.cos((t / LOOP) * Math.PI * 2);
        return {
          tag: on ? "網目状に透ける人物" : "不透明の人物",
          lines: [
            on ? `不透明度 ${fmt.pct(opacity)} · ベイヤー 4 × 4` : `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? "深度は書く · 描画順に依らない" : "discard なし",
          ],
        };
      },
      select: [ped],
      uniforms: [
        { key: "uAmount", label: "不透明度の倍率", min: 0.2, max: 1.6, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
