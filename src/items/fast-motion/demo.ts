/* ファストモーション。走り手・壁の時計・流れる柱がそろって倍速になる。
   比較の off は「通常の速さ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { FAST_MOTION_LOOP, fastMotionState } from "./three";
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
  id: "fast-motion",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 44, env: 0.22, focus: new THREE.Vector3(0, 1.1, -0.4) });
    // 背景の壁と時計
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), S.mat.matte("#39404a"));
    wall.position.set(0, 2.2, -2.7);
    wall.receiveShadow = true;
    S.scene.add(wall);
    const clockGroup = new THREE.Group();
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.07, 44), S.mat.ceramic("bone"));
    face.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 12, 48), S.mat.metal("graphite"));
    clockGroup.add(face, rim);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.09, 0.02), S.mat.matte("ink"));
      tick.position.set(Math.sin(a) * 0.43, Math.cos(a) * 0.43, 0.045);
      tick.rotation.z = -a;
      clockGroup.add(tick);
    }
    const minuteHand = new THREE.Group();
    const minuteMesh = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.42, 0.02), S.mat.matte("ink"));
    minuteMesh.position.y = 0.17;
    minuteHand.add(minuteMesh);
    minuteHand.position.z = 0.055;
    const hourHand = new THREE.Group();
    const hourMesh = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.02), S.mat.matte("ink"));
    hourMesh.position.y = 0.10;
    hourHand.add(hourMesh);
    hourHand.position.z = 0.065;
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), S.mat.plastic("coral"));
    pin.position.z = 0.07;
    clockGroup.add(minuteHand, hourHand, pin);
    clockGroup.position.set(2.15, 2.55, -2.55);
    S.scene.add(clockGroup);
    // 走り手と残像
    const runner = makeRig(S, "#2e6ba8", "#e4c9a8");
    runner.group.position.set(-0.4, 0.02, 0);
    S.scene.add(runner.group);
    const ghostMat = new THREE.MeshBasicMaterial({ color: "#5a9ad8", transparent: true, opacity: 0.20, depthWrite: false });
    const ghosts: THREE.Group[] = [];
    for (let i = 0; i < 2; i++) {
      const ghost = makeRig(S, "#2e6ba8", "#e4c9a8");
      ghost.group.traverse((c) => { if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).material = ghostMat; });
      ghosts.push(ghost.group);
      S.scene.add(ghost.group);
    }
    // 流れる柱と地面の縞
    const pillars: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) {
      const col = S.props.column(3.3, 0.20);
      col.position.z = -1.9;
      pillars.push(col);
      S.scene.add(col);
    }
    const stripes: THREE.Mesh[] = [];
    for (let i = 0; i < 14; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 2.4), S.mat.matte("#8a8f96"));
      stripe.position.y = 0.006;
      stripes.push(stripe);
      S.scene.add(stripe);
    }

    S.camera.fov = 37;
    S.camera.position.set(0.5, 1.65, 4.8);
    S.target.set(0, 1.2, -0.5);
    let speedScale = 4;
    let ghostAmt = 0.7;
    const pose = (rig: Rig, phase: number, lean: number) => {
      const swing = Math.sin(phase);
      const swing2 = Math.sin(phase + Math.PI);
      rig.legL.rotation.z = swing * 0.95;
      rig.legR.rotation.z = swing2 * 0.95;
      rig.armL.rotation.z = swing2 * 0.85 - 0.2;
      rig.armR.rotation.z = swing * 0.85 - 0.2;
      rig.torso.rotation.z = -lean;
      rig.torso.position.y = 0.88 + Math.abs(Math.sin(phase)) * 0.07;
    };
    // 残像用の rig 参照を取り直す
    const ghostRigs = ghosts.map((g) => ({
      group: g,
      torso: g.children[0] as THREE.Group,
      head: g.children[0]!.children[2] as THREE.Mesh,
      armL: g.children[0]!.children[3] as THREE.Group,
      armR: g.children[0]!.children[4] as THREE.Group,
      legL: g.children[1] as THREE.Group,
      legR: g.children[2] as THREE.Group,
    })) as Rig[];
    return {
      update(t, on) {
        const st = fastMotionState(t, on, speedScale);
        pose(runner, st.gaitPhase, 0.28);
        ghosts.forEach((ghost, i) => {
          ghost.visible = on && ghostAmt > 0.02;
          ghost.position.set(-0.4 - (i + 1) * 0.34, 0.02, 0);
          pose(ghostRigs[i]!, st.gaitPhase - (i + 1) * 0.85, 0.28);
        });
        ghostMat.opacity = 0.28 * ghostAmt;
        minuteHand.rotation.z = st.minuteAngle;
        hourHand.rotation.z = st.hourAngle;
        for (let i = 0; i < pillars.length; i++) {
          pillars[i]!.position.x = ((i * 3.4 - st.distance * 0.55) % 20.4 + 20.4) % 20.4 - 10.2;
        }
        for (let i = 0; i < stripes.length; i++) {
          stripes[i]!.position.x = ((i * 0.8 - st.distance) % 11.2 + 11.2) % 11.2 - 5.6;
        }
      },
      hud(t, on) {
        const st = fastMotionState(t, on, speedScale);
        return {
          tag: on ? `${fmt.num(st.scale, 0)}倍速の世界` : "通常の速さ",
          lines: [
            `t ${fmt.sec(t % FAST_MOTION_LOOP)} / ${FAST_MOTION_LOOP}s · 倍率 ${fmt.num(st.scale, 1)}倍`,
            `脚 ${fmt.num(st.stepsPerSecond, 1)}歩/秒 · 時計の分針 ${fmt.num(st.scale, 0)}周/loop · 残像 ${fmt.pct(ghostAmt)}`,
          ],
        };
      },
      select: [runner.group],
      uniforms: [
        { key: "speedScale", label: "速さの倍率", min: 1, max: 8, step: 0.5, value: 4, digits: 1, apply: (v) => (speedScale = v) },
        { key: "ghostAmt", label: "残像の強さ", min: 0, max: 1, step: 0.05, value: 0.7, digits: 2, apply: (v) => (ghostAmt = v) },
      ],
    };
  },
};
export default demo;
