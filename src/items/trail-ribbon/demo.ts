/* 軌跡のリボン(通った道を帯で残す)。比較の off は「細い線だけの軌跡」、on は「幅のある帯の軌跡」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createTrailRibbonMaterial, createTrailRibbonMesh } from "./three";
import type { Demo } from "../../demos/types";


const demo: Demo = {
  id: "trail-ribbon",
  still: 1.8,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 24), S.mat.glow("teal", 2.8));
    head.castShadow = true;
    const ped = S.props.pedestal(0.6, 0.4, "teal");
    S.scene.add(head, ped);
    const mat = studio.bind(S.track(createTrailRibbonMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createTrailRibbonMesh(mat));
    S.scene.add(main);

    S.camera.fov = 34;
    S.camera.position.set(3.0, 2.5, 4.6);
    S.target.set(0, 1.45, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const a = (t / 6) * Math.PI * 2;
        head.position.set(Math.cos(a) * 1.35, 1.45 + 0.55 * Math.sin(2 * a + 0.6), Math.sin(a) * 1.35);
      },
      hud(_t, on) {
        return {
          tag: on ? "幅のある帯の軌跡" : "細い線だけの軌跡",
          lines: [
            `さかのぼる ${fmt.num(u.uSpan!.value, 1)}s · 幅 ${fmt.num(2 * u.uWidth!.value * (on ? 1 : 0.04))}m · 220 区間`,
            on ? "幅と透明度が古さで減る帯" : "幅 0.04 倍の細い線",
          ],
        };
      },
      uniforms: [
        { key: "uSpan", label: "さかのぼる時間(s)", min: 0.6, max: 3.0, step: 0.1, value: 1.8, unit: "s", digits: 1, apply: (v) => (u.uSpan!.value = v) },
        { key: "uWidth", label: "帯の半幅(m)", min: 0.05, max: 0.3, step: 0.01, value: 0.16, unit: "m", digits: 2, apply: (v) => (u.uWidth!.value = v) },
      ],
    };
  },
};
export default demo;
