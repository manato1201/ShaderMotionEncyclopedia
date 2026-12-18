/* ブレンドスペース。走り手がその場で速度を上げ下げし、地面の縞と柱が距離に合わせて流れる。
   on は滑らかに混ざる動き、off は速度で切り替わる動き。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { BLEND_SPACE_LOOP, blendSpaceState } from "./three";
import type { Demo, Stage } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

type Rig = {
  group: THREE.Group; torso: THREE.Group; head: THREE.Mesh;
  armL: THREE.Group; armR: THREE.Group; legL: THREE.Group; legR: THREE.Group;
};
function makeRig(S: Stage, suit: string, skin: string): Rig {
  const group = new THREE.Group();
  const torso = new THREE.Group();
  torso.position.y = 0.88;
  const chest = new THREE.Mesh(torsoGeometry(0.19, 0.36), S.mat.ceramic(suit));
  chest.position.y = 0.30;
  chest.scale.set(1.05, 1, 0.78);
  const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), S.mat.ceramic(suit));
  hips.scale.set(1.15, 0.72, 0.85);
  hips.position.y = 0.02;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 24), S.mat.ceramic(skin));
  head.position.y = 0.72;
  head.scale.set(0.92, 1.1, 0.95);
  torso.add(chest, hips, head);
  const limb = (x: number, y: number, r: number, len: number, mat: THREE.Material) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(r > 0.07 ? legGeometry(r, len, "x") : armGeometry(r, len), mat);
    mesh.position.y = -len / 2 - r * 0.4;
    pivot.add(mesh);
    return pivot;
  };
  const armMat = S.mat.ceramic(suit);
  const legMat = S.mat.ceramic("#3c4148");
  const armL = limb(-0.05, 0.50, 0.062, 0.46, armMat); armL.position.z = 0.20;
  const armR = limb(-0.05, 0.50, 0.062, 0.46, armMat); armR.position.z = -0.20;
  const legL = limb(0, 0.88, 0.082, 0.62, legMat); legL.position.z = 0.11;
  const legR = limb(0, 0.88, 0.082, 0.62, legMat); legR.position.z = -0.11;
  torso.add(armL, armR);
  group.add(torso, legL, legR);
  group.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return { group, torso, head, armL, armR, legL, legR };
}

const demo: Demo = {
  id: "blend-space",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 44, env: 0.22, focus: new THREE.Vector3(0, 1.0, 0) });
    const runner = makeRig(S, "#d86a2e", "#e4c9a8");
    runner.group.position.set(0, 0.02, 0);
    S.scene.add(runner.group);
    // 低速と高速の姿勢を残像として左右に置き、速度の混合の両端を実景の中で示す
    const ghosts: Rig[] = [];
    for (const [gx, opacity] of [[-1.85, 0.34], [1.85, 0.34]] as const) {
      const ghost = makeRig(S, "#7fb2d9", "#e4c9a8");
      ghost.group.position.set(gx, 0.02, -0.85);
      ghost.group.scale.setScalar(0.94);
      ghost.group.traverse((c) => {
        const mesh = c as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = false;
          const m = (mesh.material as THREE.Material).clone();
          m.transparent = true;
          m.opacity = opacity;
          mesh.material = m;
        }
      });
      ghosts.push(ghost);
      S.scene.add(ghost.group);
    }
    // 流れる地面の縞(トレッドミル)
    const stripes: THREE.Mesh[] = [];
    const stripeMat = S.mat.matte("#8a8f96");
    for (let i = 0; i < 14; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 2.6), stripeMat);
      stripe.position.y = 0.006;
      stripes.push(stripe);
      S.scene.add(stripe);
    }
    const belt = new THREE.Mesh(new THREE.BoxGeometry(9, 0.05, 2.6), S.mat.matte("#2c2f34"));
    belt.position.y = -0.028;
    belt.receiveShadow = true;
    S.scene.add(belt);
    // 背景の柱(距離で流れる)
    const pillars: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) {
      const col = S.props.column(3.2, 0.20);
      col.position.z = -2.2;
      pillars.push(col);
      S.scene.add(col);
    }
    S.camera.fov = 37;
    S.camera.position.set(0.4, 1.65, 5.5);
    S.target.set(0, 1.05, 0);
    let maxSpeed = 3.2;
    let blendWidth = 0.9;
    return {
      update(t, on) {
        const st = blendSpaceState(t, on, maxSpeed, blendWidth);
        const swing = Math.sin(st.gaitPhase);
        const swing2 = Math.sin(st.gaitPhase + Math.PI);
        runner.legL.rotation.z = swing * st.legSwing;
        runner.legR.rotation.z = swing2 * st.legSwing;
        runner.armL.rotation.z = swing2 * st.armSwing - 0.15;
        runner.armR.rotation.z = swing * st.armSwing - 0.15;
        runner.torso.rotation.z = -st.lean;
        runner.torso.position.y = 0.88 + Math.abs(Math.sin(st.gaitPhase)) * st.bob;
        runner.head.rotation.z = st.lean * 0.6;
        // 残像は低速(左)と高速(右)の姿勢。係数は blendSpaceState と同じ補間式
        const poseGhost = (rig: Rig, blendN: number, phaseOff: number) => {
          const sw = Math.sin(st.gaitPhase + phaseOff);
          const sw2 = Math.sin(st.gaitPhase + phaseOff + Math.PI);
          rig.legL.rotation.z = sw * blendN * 0.95;
          rig.legR.rotation.z = sw2 * blendN * 0.95;
          rig.armL.rotation.z = sw2 * blendN * 0.85 - 0.15;
          rig.armR.rotation.z = sw * blendN * 0.85 - 0.15;
          rig.torso.rotation.z = -blendN * 0.30;
          rig.torso.position.y = 0.88 + Math.abs(sw) * blendN * 0.075;
          rig.head.rotation.z = blendN * 0.30 * 0.6;
        };
        poseGhost(ghosts[0]!, 0.22, 1.4);
        poseGhost(ghosts[1]!, 0.98, -1.1);
        // 地面と柱は距離の剰余で流す
        for (let i = 0; i < stripes.length; i++) {
          const x = ((i * 0.8 - st.distance) % 11.2 + 11.2) % 11.2 - 5.6;
          stripes[i]!.position.x = x;
        }
        for (let i = 0; i < pillars.length; i++) {
          const x = ((i * 3.4 - st.distance * 0.55) % 20.4 + 20.4) % 20.4 - 10.2;
          pillars[i]!.position.x = x;
        }
      },
      hud(t, on) {
        const st = blendSpaceState(t, on, maxSpeed, blendWidth);
        const w = st.weights;
        return {
          tag: on ? "滑らかに混ざる動き" : "速度で切り替わる動き",
          lines: [
            `t ${fmt.sec(t % BLEND_SPACE_LOOP)} / ${BLEND_SPACE_LOOP}s · 速度 ${fmt.num(st.speed)}m/s`,
            `止まる ${fmt.pct(w.idle)} · 歩く ${fmt.pct(w.walk)} · 走る ${fmt.pct(w.run)}`,
          ],
        };
      },
      select: [runner.group],
      uniforms: [
        { key: "maxSpeed", label: "最高速度(m/s)", min: 1.5, max: 5, step: 0.1, value: 3.2, digits: 1, apply: (v) => (maxSpeed = v) },
        { key: "blendWidth", label: "混ぜ幅", min: 0.3, max: 1.6, step: 0.05, value: 0.9, digits: 2, apply: (v) => (blendWidth = v) },
      ],
    };
  },
};
export default demo;
