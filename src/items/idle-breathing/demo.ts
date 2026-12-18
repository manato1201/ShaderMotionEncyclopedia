/* 待機中の呼吸。マネキンの胸と肩が小さく上下する。off は完全に止まった姿。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { breathAt } from "./three";
import type { Demo } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

const demo: Demo = {
  id: "idle-breathing",
  still: 1.6,
  setup(S) {
    S.studio({ keyAzimuth: -28, keyElevation: 50, focus: new THREE.Vector3(0, 1.0, 0) });
    S.scene.add(S.props.mark(0.55, "coral"));
    const fig = new THREE.Group();
    for (const x of [-0.11, 0.11]) {
      const leg = new THREE.Mesh(legGeometry(0.085, 0.62, "z"), S.mat.ceramic("bone"));
      leg.position.set(x, 0.42, 0);
      leg.castShadow = true;
      fig.add(leg);
    }
    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), S.mat.ceramic("stone"));
    hips.scale.set(1.2, 0.7, 0.9);
    hips.position.y = 0.86;
    fig.add(hips);
    const chest = new THREE.Group();
    chest.position.y = 0.92;
    const torso = new THREE.Mesh(torsoGeometry(0.18, 0.32), S.mat.ceramic("bone"));
    torso.scale.set(1.18, 1, 0.8);
    torso.position.y = 0.26;
    torso.castShadow = true;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.018, 10, 48), S.mat.glow("coral", 1.9));
    band.rotation.x = Math.PI / 2;
    band.scale.set(1.15, 0.8, 1);
    band.position.y = 0.34;
    chest.add(torso, band);
    const shoulders = new THREE.Group();
    shoulders.position.y = 0.44;
    for (const x of [-0.3, 0.3]) {
      const arm = new THREE.Mesh(armGeometry(0.06, 0.5), S.mat.ceramic("bone"));
      arm.position.set(x, -0.3, 0);
      arm.castShadow = true;
      shoulders.add(arm);
    }
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 22), S.mat.ceramic("bone"));
    head.scale.set(0.92, 1.12, 1);
    head.position.y = 0.3;
    head.castShadow = true;
    shoulders.add(head);
    chest.add(shoulders);
    fig.add(chest);
    S.scene.add(fig);
    S.camera.fov = 38;
    S.camera.position.set(1.5, 1.8, 4.4);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        const b = breathAt(t, on);
        chest.scale.set(1 + 0.06 * b, 1 + 0.015 * b, 1 + 0.05 * b);
        shoulders.position.y = 0.44 + 0.025 * b;
        shoulders.rotation.x = -0.02 * b;
      },
      hud(t, on) {
        const b = breathAt(t, on);
        return {
          tag: on ? "呼吸で胸と肩が動く" : "完全に止まっている",
          lines: [
            `膨らみ ${fmt.pct(b)} · 胸 横 ${fmt.num(1 + 0.06 * b, 3)} 倍`,
            on ? "吸う 1.6s · 吐く 2.4s · 肩 最大 +0.025" : "膨らみ 0% のまま",
          ],
        };
      },
      select: [fig],
      backstage: { position: new THREE.Vector3(-4.2, 3.2, 4.0), target: new THREE.Vector3(0, 1, 0) },
    };
  },
};
export default demo;
