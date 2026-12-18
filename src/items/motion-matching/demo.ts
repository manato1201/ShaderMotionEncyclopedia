/* モーションマッチング。比較の off は「向きがカクッと切り替わり足が滑る」、on は「軌跡に合う動きを選んで滑らかに曲がる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { stateAt, trajectoryAt } from "./three";
import type { Demo } from "../../demos/types";
import { limbGeometry, torsoGeometry } from "../../kit/body";

const demo: Demo = {
  id: "motion-matching",
  still: 1.5,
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

    S.scene.add(fig);
    // 軌跡の点列(床のドット)
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), S.mat.glow("teal", 0.9));
      dot.rotation.x = -Math.PI / 2;
      dot.position.set(Math.cos(a) * 1.55, 0.012, Math.sin(a) * 0.85);
      S.scene.add(dot);
    }
    // 予測軌跡のマーカー(未来の位置)
    const markers: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const mk = new THREE.Mesh(new THREE.SphereGeometry(0.045 - i * 0.007, 16, 12), S.mat.glow("amber", 2.2));
      S.scene.add(mk);
      markers.push(mk);
    }
    const pillar = S.props.column(2.4, 0.16);
    pillar.position.set(0, 0, 0);
    S.scene.add(pillar);

    S.camera.fov = 40;
    S.camera.position.set(3.2, 3.0, 4.6);
    S.target.set(0, 0.8, 0);
    return {
      update(t, on) {
        const st = stateAt(t, on);
        const D = Math.PI / 180;
        fig.position.set(st.x, 0, st.z);
        fig.rotation.y = st.heading * D;
        const a = st.phase * Math.PI * 2;
        legL.pivot.rotation.x = st.stride * Math.sin(a) * D;
        legR.pivot.rotation.x = st.stride * Math.sin(a + Math.PI) * D;
        legL.joint.rotation.x = -(10 + 26 * Math.max(0, -Math.cos(a))) * D;
        legR.joint.rotation.x = -(10 + 26 * Math.max(0, Math.cos(a))) * D;
        armL.pivot.rotation.x = st.stride * 0.7 * Math.sin(a + Math.PI) * D;
        armR.pivot.rotation.x = st.stride * 0.7 * Math.sin(a) * D;
        armL.joint.rotation.x = -24 * D;
        armR.joint.rotation.x = -24 * D;
        body.position.y = st.bob;
        body.rotation.z = st.lean * D;
        const traj = trajectoryAt(t);
        markers.forEach((mk, i) => {
          mk.position.set(traj[i]!.x, 0.06, traj[i]!.z);
          mk.visible = on;
        });
      },
      hud(t, on) {
        const st = stateAt(t, on);
        return {
          tag: on ? "軌跡に合う動きを選んで滑らかに曲がる" : "向きがカクッと切り替わり足が滑る",
          lines: [
            `速度 ${fmt.num(st.speed)}m/s · 向き ${fmt.num(st.heading, 0)}°`,
            on ? `歩幅の振れ ${fmt.num(st.stride, 0)}° · 足の滑り ${fmt.num(st.slide, 3)}` : `歩幅固定 26° · 足の滑り ${fmt.num(st.slide, 3)}`,
          ],
        };
      },
    };
  },
};
export default demo;
