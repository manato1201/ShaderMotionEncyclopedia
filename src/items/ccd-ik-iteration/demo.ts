/* CCD IK。ロボットアームが、末端の関節から順に回す反復で移動する目標へ
   グリッパーを届かせる。off は反復 1 回だけで、先端が目標に届かない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const SEG = [1.05, 0.9, 0.75, 0.6];
const BASE = new THREE.Vector2(-1.75, 1.05);
const INIT = [0.95, 0.35, -0.15, -0.7]; // 各節の絶対角(初期姿勢)

/** CCD: 末端側の関節から順に、先端が目標を向くよう回す。反復回数だけ繰り返す */
function solveCCD(target: THREE.Vector2, iterations: number): { joints: THREE.Vector2[]; angles: number[] } {
  const angles = [...INIT];
  const jointsOf = (): THREE.Vector2[] => {
    const pts = [BASE.clone()];
    for (let i = 0; i < SEG.length; i++) {
      const prev = pts[i]!;
      pts.push(new THREE.Vector2(
        prev.x + Math.cos(angles[i]!) * SEG[i]!,
        prev.y + Math.sin(angles[i]!) * SEG[i]!,
      ));
    }
    return pts;
  };
  for (let it = 0; it < iterations; it++) {
    for (let j = SEG.length - 1; j >= 0; j--) {
      const pts = jointsOf();
      const joint = pts[j]!;
      const tip = pts[SEG.length]!;
      const toTip = Math.atan2(tip.y - joint.y, tip.x - joint.x);
      const toTarget = Math.atan2(target.y - joint.y, target.x - joint.x);
      let delta = toTarget - toTip;
      while (delta > Math.PI) delta -= TAU;
      while (delta < -Math.PI) delta += TAU;
      for (let k = j; k < SEG.length; k++) angles[k]! += delta;
    }
  }
  return { joints: jointsOf(), angles };
}

const demo: Demo = {
  id: "ccd-ik-iteration",
  still: 1.6,
  setup(S) {
    S.studio({
      keyAzimuth: -40, keyElevation: 46, fogNear: 14, fogFar: 36,
      focus: new THREE.Vector3(0, 1.4, 0),
    });
    // 作業台と台座
    const bench = S.props.block(6.4, 0.32, 2.2, S.mat.matte("#3a3f47"));
    bench.position.set(0, 0, 0);
    S.scene.add(bench);
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 0.75, 24), S.mat.metal("#5a616b"));
    column.position.set(BASE.x, 0.32 + 0.375, 0);
    column.castShadow = true;
    S.scene.add(column);
    const turntable = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 28), S.mat.metal("#c9a24a"));
    turntable.position.set(BASE.x, BASE.y - 0.07, 0);
    turntable.castShadow = true;
    S.scene.add(turntable);
    // 台の上の部品箱
    for (const [x, z, c] of [[-2.9, 0.55, "#a34a3c"], [2.75, 0.6, "#3c6e8f"], [2.2, -0.65, "#5d7a4e"]] as const) {
      const box = S.props.block(0.62, 0.42, 0.62, S.mat.ceramic(c));
      box.position.set(x, 0.32, z);
      box.rotation.y = x * 0.2;
      S.scene.add(box);
    }

    // アームの節と関節
    const armMats = [S.mat.metal("#d8dde3"), S.mat.ceramic("#e07b39"), S.mat.metal("#d8dde3"), S.mat.ceramic("#e07b39")];
    const segs: THREE.Mesh[] = [];
    for (let i = 0; i < SEG.length; i++) {
      const seg = new THREE.Mesh(new THREE.CapsuleGeometry(0.14 - i * 0.018, 1, 6, 18), armMats[i]!);
      seg.castShadow = true;
      segs.push(seg);
      S.scene.add(seg);
    }
    const jointMeshes: THREE.Mesh[] = [];
    for (let i = 0; i <= SEG.length; i++) {
      const j = new THREE.Mesh(
        new THREE.SphereGeometry(0.19 - Math.min(i, 3) * 0.02, 24, 16),
        S.mat.metal("#3a3f47"),
      );
      j.castShadow = true;
      jointMeshes.push(j);
      S.scene.add(j);
    }
    // グリッパー(2 本の爪)
    const gripper = new THREE.Group();
    for (const s of [-1, 1]) {
      const prong = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.09), S.mat.metal("#3a3f47"));
      prong.position.set(0.17, s * 0.13, 0);
      prong.castShadow = true;
      const tipHook = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.09), S.mat.metal("#3a3f47"));
      tipHook.position.set(0.34, s * 0.07, 0);
      gripper.add(prong, tipHook);
    }
    S.scene.add(gripper);

    // 目標: 光る部品を運ぶ小型ドローン
    const drone = new THREE.Group();
    const droneBody = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), S.mat.ceramic("#2e5e8f"));
    droneBody.scale.set(1.25, 0.75, 1);
    droneBody.castShadow = true;
    drone.add(droneBody);
    const rotors: THREE.Mesh[] = [];
    for (const [x, z] of [[-0.26, -0.2], [0.26, -0.2], [-0.26, 0.2], [0.26, 0.2]] as const) {
      const armBar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.06), S.mat.metal("#3a3f47"));
      armBar.position.set(x * 0.6, 0.06, z);
      armBar.rotation.y = Math.atan2(z, x);
      drone.add(armBar);
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.015, 24),
        new THREE.MeshBasicMaterial({ color: "#cfd8e0", transparent: true, opacity: 0.4 }));
      rotor.position.set(x, 0.11, z);
      rotors.push(rotor);
      drone.add(rotor);
    }
    const cargo = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), S.mat.glow("#ffb056", 2.4));
    cargo.position.y = -0.3;
    drone.add(cargo);
    S.scene.add(drone);

    S.camera.fov = 38;
    S.camera.position.set(0.2, 2.5, 6.6);
    S.target.set(-0.1, 1.65, 0);

    let tipDist = 0;
    let iterations = 14;
    const up = new THREE.Vector3(0, 1, 0);
    const dirV = new THREE.Vector3();
    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        // ドローンは円を描いて移動し、光る部品が目標になる
        const target = new THREE.Vector2(
          0.85 + Math.cos(a) * 1.05,
          2.05 + Math.sin(a * 2) * 0.62,
        );
        drone.position.set(target.x, target.y + 0.3 + Math.sin(a * 4) * 0.04, 0);
        drone.rotation.z = Math.sin(a) * 0.14;
        for (const r of rotors) r.rotation.y = a * 14;

        iterations = on ? 14 : 1;
        const { joints, angles } = solveCCD(target, iterations);
        for (let i = 0; i < SEG.length; i++) {
          const p0 = joints[i]!;
          const p1 = joints[i + 1]!;
          const seg = segs[i]!;
          seg.position.set((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, 0);
          dirV.set(p1.x - p0.x, p1.y - p0.y, 0).normalize();
          seg.quaternion.setFromUnitVectors(up, dirV);
          seg.scale.set(1, SEG[i]! / 1.28, 1);
        }
        for (let i = 0; i <= SEG.length; i++) {
          jointMeshes[i]!.position.set(joints[i]!.x, joints[i]!.y, 0);
        }
        const tip = joints[SEG.length]!;
        gripper.position.set(tip.x, tip.y, 0);
        gripper.rotation.z = angles[SEG.length - 1]!;
        tipDist = tip.distanceTo(target);
      },
      hud(t, on) {
        return {
          tag: on ? "末端から順に回して届く(CCD反復)" : "反復1回では届かない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `反復 ${iterations} 回 · 先端と目標の距離 ${fmt.num(tipDist)}`,
          ],
        };
      },
      select: segs,
    };
  },
};
export default demo;
