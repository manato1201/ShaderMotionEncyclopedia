/* 二重振り子: 門形の枠から二関節の腕を吊り、先端の残像でうねりを見せる。
   比較の off は関節を固定した単振り子。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { doubleAngles, doublePoints, type DoublePendulum } from "./three";
import type { Demo } from "../../demos/types";

const P: DoublePendulum = { arm: 0.85, loop: 6 };
const TRAIL = 24;

const demo: Demo = {
  id: "double-pendulum",
  still: 1.7,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 58, focus: new THREE.Vector3(0, 1.1, 0) });
    const frame = S.props.gantry(2.6, 2.5, "violet");
    S.scene.add(frame, S.props.mark(1.15, "violet"));
    const barY = frame.userData.barY as number;

    const rodGeo = new THREE.CylinderGeometry(0.016, 0.016, 1, 10);
    rodGeo.translate(0, -0.5, 0);
    const rod1 = new THREE.Mesh(rodGeo, S.mat.metal("stone"));
    const rod2 = new THREE.Mesh(rodGeo, S.mat.metal("stone"));
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.075, 32, 24), S.mat.ceramic("stone"));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 40, 28), S.mat.ceramic("bone"));
    rod1.castShadow = rod2.castShadow = joint.castShadow = tip.castShadow = true;
    rod1.position.set(0, barY, 0);
    S.scene.add(rod1, rod2, joint, tip);
    const trail: THREE.Mesh[] = [];
    for (let k = 0; k < TRAIL; k++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 10), S.mat.glow("violet", 1.7));
      S.scene.add(dot);
      trail.push(dot);
    }

    S.camera.fov = 34;
    S.camera.position.set(1.6, 1.9, 5.4);
    S.target.set(0, 1.25, 0);
    return {
      update(t, on) {
        const { a1, a2 } = doubleAngles(t, P, on);
        const pts = doublePoints(t, P, on);
        rod1.rotation.z = a1;
        rod1.scale.y = P.arm;
        rod2.position.set(pts.joint[0], barY + pts.joint[1], 0);
        rod2.rotation.z = a2;
        rod2.scale.y = P.arm;
        joint.position.set(pts.joint[0], barY + pts.joint[1], 0);
        tip.position.set(pts.tip[0], barY + pts.tip[1], 0);
        trail.forEach((dot, k) => {
          const past = doublePoints(t - (k + 1) * 0.07, P, on);
          dot.position.set(past.tip[0], barY + past.tip[1], 0);
        });
      },
      hud(t, on) {
        const { a1, a2 } = doubleAngles(t, P, on);
        return {
          tag: on ? "関節が自由に振れる" : "関節を固定する(単振り子)",
          lines: [
            `θ1 ${fmt.deg((a1 * 180) / Math.PI, 0)} · θ2 ${fmt.deg((a2 * 180) / Math.PI, 0)}`,
            "モード 5回 / 12回 (6s)",
          ],
        };
      },
      select: [tip],
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 1.2, 0) },
    };
  },
};
export default demo;
