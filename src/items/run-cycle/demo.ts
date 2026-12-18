/* ランニングサイクル。比較の off は「脚が止まったまま滑る」、on は「滞空期のある走り」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { poseAt, runPhase } from "./three";
import type { Demo } from "../../demos/types";
import { limbGeometry, torsoGeometry } from "../../kit/body";

const demo: Demo = {
  id: "run-cycle",
  still: 0.2,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.0, 0) });

    // 関節のあるマネキン(腰・膝・肩・肘)
    const fig = new THREE.Group();
    const body = new THREE.Group();
    fig.add(body);
    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), S.mat.ceramic("stone"));
    hips.scale.set(1.2, 0.7, 0.9);
    hips.position.y = 0.86;
    const torso = new THREE.Mesh(torsoGeometry(0.17, 0.34), S.mat.ceramic("bone"));
    torso.scale.set(1.15, 1, 0.78);
    torso.position.y = 1.16;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 22), S.mat.ceramic("bone"));
    head.scale.set(0.92, 1.12, 1);
    head.position.y = 1.62;
    head.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), S.mat.glow("teal", 1.6));
    cap.position.y = 1.64;
    body.add(hips, torso, head, cap);
    const limb = (x: number, y: number, r1: number, len1: number, r2: number, len2: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, 0);
      const upper = new THREE.Mesh(limbGeometry(r1, len1), S.mat.ceramic("bone"));
      upper.position.y = -(len1 / 2 + r1 * 0.4);
      upper.castShadow = true;
      pivot.add(upper);
      const joint = new THREE.Group();
      joint.position.y = -(len1 + r1 * 0.8);
      const lower = new THREE.Mesh(limbGeometry(r2, len2, r1 > 0.07 ? "z" : null), S.mat.ceramic("bone"));
      lower.position.y = -(len2 / 2 + r2 * 0.4);
      lower.castShadow = true;
      joint.add(lower);
      pivot.add(joint);
      body.add(pivot);
      return { pivot, joint };
    };
    const legL = limb(-0.11, 0.84, 0.075, 0.30, 0.06, 0.30);
    const legR = limb(0.11, 0.84, 0.075, 0.30, 0.06, 0.30);
    const armL = limb(-0.30, 1.34, 0.055, 0.24, 0.045, 0.22);
    const armR = limb(0.30, 1.34, 0.055, 0.24, 0.045, 0.22);

    fig.rotation.y = Math.PI / 2.6;
    S.scene.add(fig);
    const stripes: THREE.Mesh[] = [];
    for (let i = 0; i < 11; i++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.015, 1.2), S.mat.matte(i % 2 ? "graphite" : "stone"));
      st.position.y = 0.01;
      S.scene.add(st);
      stripes.push(st);
    }
    S.scene.add(S.props.mark(0.85, "teal"));

    S.camera.fov = 38;
    S.camera.position.set(2.6, 1.9, 4.6);
    S.target.set(0, 0.95, 0);
    return {
      update(t, on) {
        const p = poseAt(t, on);
        const D = Math.PI / 180;
        legL.pivot.rotation.x = p.legL * D;
        legR.pivot.rotation.x = p.legR * D;
        legL.joint.rotation.x = -p.kneeL * D;
        legR.joint.rotation.x = -p.kneeR * D;
        armL.pivot.rotation.x = p.armL * D;
        armR.pivot.rotation.x = p.armR * D;
        armL.joint.rotation.x = -p.elbowL * D;
        armR.joint.rotation.x = -p.elbowR * D;
        body.position.y = p.bob;
        body.rotation.x = p.lean * D;
        body.rotation.z = p.sway * D;
        /* 床の流速: 歩幅約 1.35m × 2.5 歩/s。帯の間隔 1.35 でループ一致 */
        const flow = on ? (t * 3.375) % 1.35 : (t * 3.375) % 1.35;
        stripes.forEach((st, i) => { st.position.x = -6.75 + i * 1.35 - flow; });
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "滞空期のある走り" : "脚が止まったまま滑る",
          lines: [
            `位相 ${fmt.num(runPhase(t))} · 上下 ${fmt.num(p.bob, 3)}m`,
            on ? `脚 ±52° · 膝 最大 ${fmt.num(Math.max(p.kneeL, p.kneeR), 0)}° · 前傾 12°` : "脚の振れ 0° · 前傾 0°",
          ],
        };
      },
    };
  },
};
export default demo;
