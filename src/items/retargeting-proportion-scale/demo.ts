/* 体格差リターゲット。同じ歩行モーションを背の高い人と低い人へ移すとき、
   歩幅と回転数を体格に合わせて直すと両方とも足が地面に合う。
   off はそのまま移すので、低い人は大股で滑り、高い人は小股で刻む。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp } from "../../kit/math";
import type { Demo } from "../../demos/types";
import { armGeometry, limbGeometry, torsoGeometry } from "../../kit/body";

export const LOOP = 10;
const GROUND_SPEED = 1.55; // 地面の流れる速さ(両者共通)

type Walker = {
  group: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  limbs: { thigh: THREE.Mesh; shin: THREE.Mesh; shoe: THREE.Mesh; arm: THREE.Mesh; side: number }[];
  legLen: number;
  hipY: number;
  torsoLen: number;
  z: number;
  shirtColor: string;
};

const demo: Demo = {
  id: "retargeting-proportion-scale",
  still: 2.2,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -42, keyElevation: 44, fogNear: 14, fogFar: 36,
      focus: new THREE.Vector3(0, 1.5, 0),
    });
    // 遊歩道と流れる白線・街路樹
    const path = new THREE.Mesh(new THREE.BoxGeometry(12, 0.06, 3.4), S.mat.matte("#4c5258"));
    path.position.y = -0.03;
    path.receiveShadow = true;
    S.scene.add(path);
    const stripes: THREE.Mesh[] = [];
    for (let i = 0; i < 13; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 3.1), S.mat.ceramic("#e8e2d4"));
      stripe.position.y = 0.006;
      stripes.push(stripe);
      S.scene.add(stripe);
    }
    const trees: THREE.Group[] = [];
    for (let i = 0; i < 5; i++) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.2, 10), S.mat.matte("#4a3626"));
      trunk.position.y = 0.6;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 14), S.mat.ceramic("#3d6e4a"));
      crown.position.y = 1.75;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.z = -2.5;
      trees.push(tree);
      S.scene.add(tree);
    }

    const buildWalker = (legLen: number, torsoLen: number, bulk: number, shirt: string, z: number): Walker => {
      const group = new THREE.Group();
      const skin = S.mat.ceramic("#e0aa84");
      const torso = new THREE.Mesh(
        torsoGeometry(0.27 * bulk, torsoLen * 0.62),
        S.mat.ceramic(shirt),
      );
      torso.scale.set(1.15, 1, 0.8);
      torso.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.19 * (0.85 + bulk * 0.15), 26, 18), skin);
      head.scale.set(0.92, 1.1, 0.98);
      head.castShadow = true;
      group.add(torso, head);
      const limbs: Walker["limbs"] = [];
      for (const s of [-1, 1]) {
        const thigh = new THREE.Mesh(limbGeometry(0.115 * bulk, legLen * 0.36).rotateX(Math.PI), S.mat.ceramic("#33404e"));
        const shin = new THREE.Mesh(limbGeometry(0.09 * bulk, legLen * 0.36).rotateX(Math.PI), skin);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.4 * bulk, 0.1, 0.16 * bulk), S.mat.ceramic("#f2ede2"));
        const arm = new THREE.Mesh(armGeometry(0.08 * bulk, torsoLen * 0.55).rotateX(Math.PI), skin);
        for (const m of [thigh, shin, shoe, arm]) {
          m.castShadow = true;
          group.add(m);
        }
        limbs.push({ thigh, shin, shoe, arm, side: s });
      }
      group.position.z = z;
      S.scene.add(group);
      return { group, torso, head, limbs, legLen, hipY: legLen, torsoLen, z, shirtColor: shirt };
    };
    // 背の高い人(脚が長い)と低い人(脚が短く体格がよい)
    const tall = buildWalker(1.62, 0.95, 0.92, "#2e6fd8", 0.72);
    const short = buildWalker(1.02, 0.72, 1.18, "#c9553e", -0.72);

    S.camera.fov = 38;
    S.camera.position.set(0.6, 2.2, 6.2);
    S.target.set(0, 1.5, 0);

    const placeLimb = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      const dir = b.clone().sub(a).normalize();
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    };
    let tallStride = 0;
    let shortStride = 0;
    const poseWalker = (w: Walker, t: number, stride: number, cadence: number, skate: number) => {
      const phase = t * cadence * TAU;
      const bob = Math.abs(Math.sin(phase)) * 0.045 * (w.legLen / 1.3);
      const hipY = w.hipY + bob;
      w.torso.position.set(0.04, hipY + w.torsoLen * 0.48, 0);
      w.torso.rotation.z = -0.07;
      w.head.position.set(0.1, hipY + w.torsoLen + 0.22, 0);
      for (const limb of w.limbs) {
        const s = limb.side;
        const u = ((phase / TAU + (s > 0 ? 0 : 0.5)) % 1 + 1) % 1;
        // 接地期(前半)は足が後ろへ流れ、遊脚期(後半)は持ち上がって前へ
        let footX: number;
        let footY: number;
        if (u < 0.55) {
          const k = u / 0.55;
          footX = (0.5 - k) * stride;
          footY = 0.06;
        } else {
          const k = (u - 0.55) / 0.45;
          footX = (-0.5 + k) * stride;
          footY = 0.06 + Math.sin(k * Math.PI) * 0.24 * (w.legLen / 1.3);
        }
        // 足滑り: 接地中も足が前後にずれる
        if (u < 0.55) footX += Math.sin(u * TAU * 2) * skate;
        const hip = new THREE.Vector3(0, hipY, s * 0.16);
        const foot = new THREE.Vector3(footX, footY, s * 0.18);
        const L1 = w.legLen * 0.52;
        const L2 = w.legLen * 0.52;
        const d = clamp(hip.distanceTo(foot), 0.2, L1 + L2 - 0.015);
        const dir = foot.clone().sub(hip).normalize();
        const a1 = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
        const h = Math.sqrt(Math.max(0, L1 * L1 - a1 * a1));
        const perp = new THREE.Vector3(-dir.y, dir.x, 0).normalize();
        if (perp.x < 0) perp.multiplyScalar(-1);
        const knee = hip.clone().addScaledVector(dir, a1).addScaledVector(perp, h);
        placeLimb(limb.thigh, hip, knee);
        placeLimb(limb.shin, knee, foot);
        limb.shoe.position.set(foot.x + 0.07, footY - 0.01, foot.z);
        const swing = Math.sin(phase + (s > 0 ? Math.PI : 0)) * 0.5;
        const shoulder = new THREE.Vector3(0.06, hipY + w.torsoLen * 0.82, s * 0.34);
        const hand = shoulder.clone().add(new THREE.Vector3(
          Math.sin(swing) * w.torsoLen * 0.78,
          -Math.cos(swing) * w.torsoLen * 0.78,
          0,
        ));
        placeLimb(limb.arm, shoulder, hand);
      }
    };
    return {
      update(t, on) {
        const flow = (t * GROUND_SPEED) % 1.1;
        for (let i = 0; i < stripes.length; i++) stripes[i]!.position.x = -6.6 + i * 1.1 - flow;
        const treeFlow = (t * GROUND_SPEED) % 3.6;
        for (let i = 0; i < trees.length; i++) trees[i]!.position.x = -7.2 + i * 3.6 - treeFlow;

        if (on) {
          // 歩幅は脚の長さに比例、回転数は地面速度に合うよう逆比例
          tallStride = tall.legLen * 0.92;
          shortStride = short.legLen * 0.92;
          poseWalker(tall, t, tallStride, GROUND_SPEED / tallStride / 1.1, 0);
          poseWalker(short, t, shortStride, GROUND_SPEED / shortStride / 1.1, 0);
        } else {
          // 元のモーション(中背向け)をそのまま移す
          tallStride = 1.28;
          shortStride = 1.28;
          const cadence = GROUND_SPEED / 1.28 / 1.1;
          poseWalker(tall, t, tallStride, cadence, 0.05);
          poseWalker(short, t, shortStride, cadence, 0.16);
        }
      },
      hud(t, on) {
        return {
          tag: on ? "歩幅と回転数を体格に合わせて直す" : "そのまま移すと足が滑る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `歩幅/脚長: 高い人 ${fmt.num(tallStride / tall.legLen)} · 低い人 ${fmt.num(shortStride / short.legLen)}`,
          ],
        };
      },
      select: [tall.group, short.group],
    };
  },
};
export default demo;
