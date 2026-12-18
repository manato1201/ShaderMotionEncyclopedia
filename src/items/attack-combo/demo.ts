/* 攻撃コンボ。比較の off は「同じ斬撃の繰り返し」、on は「向きの変わる 3 段コンボ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { poseAt } from "./three";
import type { Demo } from "../../demos/types";
import { limbGeometry, torsoGeometry } from "../../kit/body";

const demo: Demo = {
  id: "attack-combo",
  still: 1.1,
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

    fig.position.set(-0.55, 0, 0);
    fig.rotation.y = Math.PI / 2.15;
    S.scene.add(fig);
    // 剣(右手の先)
    const sword = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.85, 0.09), S.mat.chrome());
    blade.position.y = -0.62;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.12), S.mat.metal("amber"));
    guard.position.y = -0.18;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.2, 12), S.mat.matte("ink"));
    grip.position.y = -0.08;
    sword.add(blade, guard, grip);
    sword.position.y = -0.52;
    armR.joint.add(sword);
    // 斬撃の軌跡(弧)
    const trailMat = new THREE.MeshBasicMaterial({ color: "#bdf3ff", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const trail = new THREE.Mesh(new THREE.RingGeometry(0.55, 1.35, 40, 1, 0, Math.PI * 0.85), trailMat);
    trail.position.set(-0.1, 1.25, 0.15);
    S.scene.add(trail);
    // 相手の案山子
    const dummy = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.5, 14), S.mat.matte("graphite"));
    post.position.y = 0.75;
    const dummyBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.55, 8, 24), S.mat.ceramic("#c96f4a"));
    dummyBody.position.y = 1.15;
    dummyBody.castShadow = true;
    const dummyHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), S.mat.ceramic("bone"));
    dummyHead.position.y = 1.72;
    dummy.add(post, dummyBody, dummyHead);
    dummy.position.set(0.95, 0, 0);
    S.scene.add(dummy);
    S.scene.add(S.props.mark(1.9, "coral"));

    S.camera.fov = 38;
    S.camera.position.set(2.4, 2.0, 4.8);
    S.target.set(0.1, 1.1, 0);
    return {
      update(t, on) {
        const p = poseAt(t, on);
        const D = Math.PI / 180;
        armR.pivot.rotation.x = p.armAngle * D;
        armR.pivot.rotation.z = -0.35;
        armR.joint.rotation.x = -18 * D;
        armL.pivot.rotation.x = -p.twist * 0.7 * D;
        armL.joint.rotation.x = -40 * D;
        legL.pivot.rotation.x = 22 * D;
        legL.joint.rotation.x = -18 * D;
        legR.pivot.rotation.x = -16 * D;
        legR.joint.rotation.x = -26 * D;
        body.rotation.y = p.twist * D;
        body.position.y = -p.crouch;
        fig.position.x = -0.55 + p.step;
        trailMat.opacity = p.trail * 0.55;
        trail.rotation.z = (p.stage === 1 && on ? 2.4 : 0.4) - p.swing * 1.6;
        trail.rotation.y = -0.5;
        trail.scale.setScalar(on && p.stage === 2 ? 1.25 : 1);
        dummy.rotation.z = -p.hit * 0.16;
        dummy.position.x = 0.95 + p.hit * 0.07;
        dummyBody.scale.setScalar(1 + p.hit * 0.06);
      },
      hud(t, on) {
        const p = poseAt(t, on);
        const names = ["横薙ぎ", "逆薙ぎ", "叩き込み"];
        return {
          tag: on ? "向きの変わる 3 段コンボ" : "同じ斬撃の繰り返し",
          lines: [
            `${p.stage + 1} 段目 ${on ? names[p.stage] : "横薙ぎ"} · 腕 ${fmt.num(p.armAngle, 0)}°`,
            `踏み込み ${fmt.num(p.step)}m · 軌跡 ${fmt.pct(p.trail)}`,
          ],
        };
      },
    };
  },
};
export default demo;
