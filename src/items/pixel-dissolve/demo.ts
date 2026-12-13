/* ピクセル化して消える。升目ごとの乱数で欠けていく。比較の off は透明度で一様に消す。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createPixelDissolveMaterial, progressAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "pixel-dissolve",
  still: 2.15,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.25, "teal"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createPixelDissolveMaterial());
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.58, 128, 96), mat);
    shell.position.y = top + 0.78;
    S.scene.add(shell);
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.26, 0),
      S.track(new THREE.MeshStandardMaterial({
        color: "#101317", emissive: "#3fd8c7", emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.22, flatShading: true,
      })),
    );
    core.castShadow = true;
    core.position.copy(shell.position);
    S.scene.add(core);
    const shadow = studio.contactShadow(0.72, 0.6);
    shadow.position.y = top + 0.004;
    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.2, 3.6);
    S.target.set(0, top + 0.66, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        const p = progressAt(t);
        u.uProgress!.value = p;
        u.uFade!.value = on ? 0 : 1;
        shell.rotation.y = (t / 6) * TAU * 0.25;
        core.rotation.set((t / 6) * TAU, (t / 6) * TAU * 2, 0);
        (shadow.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - 0.6 * p);
      },
      hud(t, on) {
        return {
          tag: on ? "粗い升目ごとに消える" : "透明度で消える",
          lines: [
            `progress ${fmt.num(progressAt(t))}`,
            on ? `cell ${fmt.num(u.uCell!.value, 3)}` : "alpha = 1 − progress",
          ],
        };
      },
      select: [core],
      uniforms: [
        { key: "uCell", label: "升目の大きさ", min: 0.03, max: 0.25, step: 0.005, value: 0.09, digits: 3, apply: (v) => (u.uCell!.value = v) },
      ],
    };
  },
};
export default demo;
