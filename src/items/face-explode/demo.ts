/* 面ごとに分解。多面体の各面が法線方向へ離れ、中の中身が見える。比較の off は一体のまま。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createFaceExplodeGeometry, createFaceExplodeMaterial, progressAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "face-explode",
  still: 3.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.25, "amber"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createFaceExplodeMaterial());
    const shell = new THREE.Mesh(createFaceExplodeGeometry(0.58, 2), mat);
    shell.position.y = top + 0.78;
    S.scene.add(shell);
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.26, 0),
      S.track(new THREE.MeshStandardMaterial({
        color: "#101317", emissive: "#ffb056", emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.22, flatShading: true,
      })),
    );
    core.castShadow = true;
    core.position.copy(shell.position);
    S.scene.add(core);
    const shadow = studio.contactShadow(0.75, 0.6);
    shadow.position.y = top + 0.004;
    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.2, 3.6);
    S.target.set(0, top + 0.66, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        const p = on ? progressAt(t) : 0;
        u.uExplode!.value = p;
        shell.rotation.y = (t / 6) * TAU * 0.25;
        core.rotation.set((t / 6) * TAU, (t / 6) * TAU * 2, 0);
        (shadow.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - 0.4 * p);
      },
      hud(t, on) {
        return {
          tag: on ? "各面が法線方向へ離れる" : "一体のまま",
          lines: [
            `explode ${fmt.num(on ? progressAt(t) : 0)}`,
            `dist ${fmt.num(u.uDist!.value)} · 面 320`,
          ],
        };
      },
      select: [core],
      uniforms: [
        { key: "uDist", label: "ずらす距離", min: 0, max: 0.6, step: 0.01, value: 0.3, digits: 2, apply: (v) => (u.uDist!.value = v) },
      ],
    };
  },
};
export default demo;
