/* 歩行の上下動。その場で歩くマネキンと、後ろへ流れる床の帯。off は滑って進む姿。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { gaitPhase, poseAt } from "./three";
import type { Demo } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

const demo: Demo = {
  id: "walk-cycle-bob",
  still: 0.5, /* 脚が前後に開き、体が一番低い瞬間 */
  setup(S) {
    S.studio({ keyAzimuth: -32, keyElevation: 52, focus: new THREE.Vector3(0, 0.9, 0) });
    const stripes: THREE.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 1.1), S.mat.matte(i % 2 ? "graphite" : "stone"));
      st.position.y = 0.01;
      S.scene.add(st);
      stripes.push(st);
    }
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
    const limb = (x: number, y: number, r: number, len: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, 0);
      const m = new THREE.Mesh(r > 0.07 ? legGeometry(r, len, "z") : armGeometry(r, len), S.mat.ceramic("bone"));
      m.position.y = -(len / 2 + r * 0.4);
      m.castShadow = true;
      pivot.add(m);
      body.add(pivot);
      return pivot;
    };
    const legL = limb(-0.11, 0.84, 0.075, 0.6);
    const legR = limb(0.11, 0.84, 0.075, 0.6);
    const armL = limb(-0.3, 1.34, 0.055, 0.48);
    const armR = limb(0.3, 1.34, 0.055, 0.48);
    fig.rotation.y = Math.PI / 2.6;
    S.scene.add(fig);
    S.camera.fov = 38;
    S.camera.position.set(2.4, 1.8, 4.6);
    S.target.set(0, 0.95, 0);
    return {
      update(t, on) {
        const p = poseAt(t, on);
        legL.rotation.x = THREE.MathUtils.degToRad(p.legL);
        legR.rotation.x = THREE.MathUtils.degToRad(p.legR);
        armL.rotation.x = THREE.MathUtils.degToRad(p.armL);
        armR.rotation.x = THREE.MathUtils.degToRad(p.armR);
        body.position.y = p.bob;
        body.rotation.z = THREE.MathUtils.degToRad(p.sway);
        /* 床の流れる速さ 0.63 は歩幅(脚の振れ ±28°・脚長約 0.68 から約 0.63/歩)×1 歩/s に合わせる。間隔も 0.63 にしてループでつなぐ */
        const flow = on ? (t * 0.63) % 0.63 : 0;
        stripes.forEach((st, i) => { st.position.x = -2.52 + i * 0.63 - flow; });
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "脚と腕と上下動がそろう" : "脚も体も止まったまま滑る",
          lines: [
            `位相 ${fmt.num(gaitPhase(t))} · 上下 ${fmt.num(p.bob, 3)}`,
            on ? "脚 ±28° · 腕は逆位相 ±22°" : "上下動 0 · 脚の振れ 0°",
          ],
        };
      },
      select: [fig],
      backstage: { position: new THREE.Vector3(-4.4, 3.2, 4.2), target: new THREE.Vector3(0, 0.9, 0) },
    };
  },
};
export default demo;
