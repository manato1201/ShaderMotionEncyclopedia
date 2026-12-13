/* ロープの揺れ: 門形の枠から重りつきロープを吊り、しなりを見せる。
   比較の off は棒のようにまっすぐ振れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { ropePoint, type RopeSwing } from "./three";
import type { Demo } from "../../demos/types";

const R: RopeSwing = { length: 1.8, ampDeg: 32, lag: 0.9, loop: 4 };
const SEG = 28;

const demo: Demo = {
  id: "rope-swing",
  still: 1.05,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 56, focus: new THREE.Vector3(0, 1.2, 0) });
    const frame = S.props.gantry(2.7, 2.5, "amber");
    S.scene.add(frame, S.props.mark(1.2, "amber"));
    const barY = frame.userData.barY as number;

    const linePos = new Float32Array((SEG + 1) * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    const rope = new THREE.Line(lineGeo, S.mat.line("bone"));
    rope.frustumCulled = false;
    const weight = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 28), S.mat.ceramic("amber"));
    weight.castShadow = true;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 14), S.mat.metal("stone"));
    knot.position.set(0, barY, 0);
    S.scene.add(rope, weight, knot);

    S.camera.fov = 34;
    S.camera.position.set(1.7, 2.0, 5.3);
    S.target.set(0, 1.35, 0);
    return {
      update(t, on) {
        for (let k = 0; k <= SEG; k++) {
          const p = ropePoint(k / SEG, t, R, on, SEG);
          linePos.set([p[0], barY + p[1], 0], k * 3);
        }
        lineGeo.attributes.position!.needsUpdate = true;
        const end = ropePoint(1, t, R, on, SEG);
        weight.position.set(end[0], barY + end[1] - 0.1, 0);
      },
      hud(t, on) {
        const w = (2 * Math.PI) / R.loop;
        const amp = (R.ampDeg * Math.PI) / 180;
        const root = amp * Math.cos(w * t);
        const tip = amp * Math.cos(w * t - (on ? R.lag : 0));
        return {
          tag: on ? "ロープがしなって遅れる" : "棒のようにまっすぐ振れる",
          lines: [
            `支点の角度 ${fmt.deg((root * 180) / Math.PI, 0)} · 先端 ${fmt.deg((tip * 180) / Math.PI, 0)}`,
            on ? `位相の遅れ ${fmt.num(R.lag)} rad` : "位相の遅れ 0 rad",
          ],
        };
      },
      select: [weight],
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 1.3, 0) },
    };
  },
};
export default demo;
