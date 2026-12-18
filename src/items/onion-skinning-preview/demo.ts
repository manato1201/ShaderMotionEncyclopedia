/* オニオンスキン。アニメーション制作で、前後のコマを薄く重ねて表示し、
   現在のコマの動きのつながりを確認する。off は現在のコマだけが見える。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";
import { limbGeometry, torsoGeometry } from "../../kit/body";

export const LOOP = 10;
const FPS = 24;
const GHOST_FRAMES = 7; // 前後 7 コマ

type Figure = {
  group: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  limbs: { upper: THREE.Mesh; lower: THREE.Mesh; side: number; isArm: boolean }[];
};

function makeFigure(mats: { body: THREE.Material; limb: THREE.Material; head: THREE.Material }): Figure {
  const group = new THREE.Group();
  const torso = new THREE.Mesh(torsoGeometry(0.27, 0.46), mats.body);
  torso.scale.set(1.12, 1, 0.78);
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 26, 18), mats.head);
  head.scale.set(0.92, 1.1, 0.98);
  head.castShadow = true;
  group.add(torso, head);
  const limbs: Figure["limbs"] = [];
  for (const s of [-1, 1]) {
    const thigh = new THREE.Mesh(limbGeometry(0.115, 0.5).rotateX(Math.PI), mats.limb);
    const shin = new THREE.Mesh(limbGeometry(0.09, 0.5).rotateX(Math.PI), mats.limb);
    const upperArm = new THREE.Mesh(limbGeometry(0.08, 0.42).rotateX(Math.PI), mats.limb);
    const forearm = new THREE.Mesh(limbGeometry(0.07, 0.4).rotateX(Math.PI), mats.limb);
    for (const m of [thigh, shin, upperArm, forearm]) {
      m.castShadow = true;
      group.add(m);
    }
    limbs.push({ upper: thigh, lower: shin, side: s, isArm: false });
    limbs.push({ upper: upperArm, lower: forearm, side: s, isArm: true });
  }
  return { group, torso, head, limbs };
}

const placeLimb = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a).normalize();
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
};

/** ハードルを跳ぶ走者の姿勢を位相 u(0..1)で決める */
function poseFigure(fig: Figure, u: number): void {
  const jumpU = clamp((u - 0.32) / 0.36); // 跳躍区間
  const airborne = u > 0.32 && u < 0.68;
  const x = lerp(-2.9, 2.9, u);
  const runBob = airborne ? 0 : Math.abs(Math.sin(u * TAU * 3)) * 0.07;
  const jumpH = airborne ? Math.sin(jumpU * Math.PI) * 0.95 : 0;
  const hipY = 1.42 + runBob + jumpH;
  const lean = airborne ? lerp(0.32, 0.05, jumpU) : 0.22;
  fig.group.position.set(x, 0, 0);
  fig.torso.position.set(Math.sin(lean) * 0.3, hipY + Math.cos(lean) * 0.4, 0);
  fig.torso.rotation.z = -lean;
  fig.head.position.set(Math.sin(lean) * 0.66, hipY + Math.cos(lean) * 0.84 + 0.1, 0);
  const runPhase = u * TAU * 3;
  for (const limb of fig.limbs) {
    const s = limb.side;
    if (!limb.isArm) {
      // 脚: 走行の振り、跳躍中は前脚を伸ばし後脚を畳む
      let hipAngle: number;
      let kneeBend: number;
      if (airborne) {
        if (s > 0) {
          hipAngle = lerp(0.9, 0.55, jumpU);
          kneeBend = lerp(0.25, 0.7, jumpU);
        } else {
          hipAngle = lerp(-0.7, 0.35, jumpU);
          kneeBend = 1.5 - jumpU * 0.5;
        }
      } else {
        hipAngle = Math.sin(runPhase + (s > 0 ? 0 : Math.PI)) * 0.85;
        kneeBend = 0.5 + Math.max(0, -Math.cos(runPhase + (s > 0 ? 0 : Math.PI))) * 1.1;
      }
      const hip = new THREE.Vector3(0, hipY, s * 0.16);
      const knee = hip.clone().add(new THREE.Vector3(Math.sin(hipAngle) * 0.72, -Math.cos(hipAngle) * 0.72, 0));
      const shinAngle = hipAngle - kneeBend;
      const foot = knee.clone().add(new THREE.Vector3(Math.sin(shinAngle) * 0.72, -Math.cos(shinAngle) * 0.72, 0));
      if (!airborne && foot.y < 0.06) foot.y = 0.06;
      placeLimb(limb.upper, hip, knee);
      placeLimb(limb.lower, knee, foot);
    } else {
      const swing = airborne
        ? (s > 0 ? -0.9 : 1.15) * Math.sin(jumpU * Math.PI)
        : Math.sin(runPhase + (s > 0 ? Math.PI : 0)) * 0.8;
      const shoulder = new THREE.Vector3(Math.sin(lean) * 0.55, hipY + Math.cos(lean) * 0.68, s * 0.34);
      const elbow = shoulder.clone().add(new THREE.Vector3(Math.sin(swing) * 0.55, -Math.cos(swing) * 0.55, 0));
      const foreAngle = swing + 1.15;
      const hand = elbow.clone().add(new THREE.Vector3(Math.sin(foreAngle) * 0.5, -Math.cos(foreAngle) * 0.5, 0));
      placeLimb(limb.upper, shoulder, elbow);
      placeLimb(limb.lower, elbow, hand);
    }
  }
}

const demo: Demo = {
  id: "onion-skinning-preview",
  still: 5.0,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -40, keyElevation: 44, fogNear: 15, fogFar: 38,
      focus: new THREE.Vector3(0, 1.5, 0),
    });
    // アニメーション用紙のような背景とペグバー
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 4.6), S.mat.matte("#e9e4d4"));
    paper.position.set(0, 2.3, -2.2);
    paper.receiveShadow = true;
    S.scene.add(paper);
    const pegBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.1), S.mat.matte("#8a6f52"));
    pegBar.position.set(0, 0.32, 1.65);
    S.scene.add(pegBar);
    for (const x of [-1.2, 0, 1.2]) {
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 12), S.mat.metal("#5a616b"));
      peg.position.set(x, 0.45, 1.65);
      S.scene.add(peg);
    }
    // トラックとハードル
    const track = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.07, 1.9), S.mat.matte("#a34a3c"));
    track.position.y = -0.035;
    track.receiveShadow = true;
    S.scene.add(track);
    for (const z of [-0.62, 0.62]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.012, 0.07), S.mat.ceramic("#f2ede2"));
      line.position.set(0, 0.006, z);
      S.scene.add(line);
    }
    const hurdle = new THREE.Group();
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.06), S.mat.metal("#3a3f47"));
      post.position.set(0, 0.525, s * 0.62);
      post.castShadow = true;
      hurdle.add(post);
      const footBar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.09), S.mat.metal("#3a3f47"));
      footBar.position.set(-0.18, 0.025, s * 0.62);
      hurdle.add(footBar);
    }
    const barMesh = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 1.32), S.mat.ceramic("#f2ede2"));
    barMesh.position.y = 1.02;
    barMesh.castShadow = true;
    hurdle.add(barMesh);
    for (const z of [-0.42, 0, 0.42]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.24, 0.2), S.mat.ceramic("#26303c"));
      stripe.position.set(0, 1.02, z);
      hurdle.add(stripe);
    }
    hurdle.position.set(0, 0, 0);
    S.scene.add(hurdle);

    // 現在のコマ(実体)と前後のゴースト
    const current = makeFigure({
      body: S.mat.ceramic("#2e6fd8"),
      limb: S.mat.ceramic("#26303c"),
      head: S.mat.ceramic("#e0aa84"),
    });
    S.scene.add(current.group);
    const ghostMat = (color: string, opacity: number) =>
      S.track(new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false }));
    const prevGhost = makeFigure({
      body: ghostMat("#e06c60", 0.42),
      limb: ghostMat("#e06c60", 0.42),
      head: ghostMat("#e06c60", 0.42),
    });
    const nextGhost = makeFigure({
      body: ghostMat("#5aa7e8", 0.42),
      limb: ghostMat("#5aa7e8", 0.42),
      head: ghostMat("#5aa7e8", 0.42),
    });
    prevGhost.group.position.z = -0.06;
    nextGhost.group.position.z = 0.06;
    S.scene.add(prevGhost.group, nextGhost.group);

    S.camera.fov = 38;
    S.camera.position.set(0.4, 2.2, 6.4);
    S.target.set(0, 1.55, 0);

    let frameNow = 0;
    return {
      update(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        // 前半で走り抜け、後半はゆっくり戻ってループにつなぐ
        const u = ph < 0.62 ? ph / 0.62 : 1 - (ph - 0.62) / 0.38;
        frameNow = Math.round(u * LOOP * 0.62 * FPS);
        poseFigure(current, u);
        const du = GHOST_FRAMES / FPS / (LOOP * 0.62);
        const dirSign = ph < 0.62 ? 1 : -1;
        poseFigure(prevGhost, clamp(u - du * dirSign, 0.001, 0.999));
        poseFigure(nextGhost, clamp(u + du * dirSign, 0.001, 0.999));
        prevGhost.group.visible = on;
        nextGhost.group.visible = on;
      },
      hud(t, on) {
        return {
          tag: on ? "前後のコマを重ねて動きを確認" : "現在のコマだけが見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on
              ? `現在 ${frameNow} コマ · 前 −${GHOST_FRAMES} コマ(赤)/ 後 +${GHOST_FRAMES} コマ(青)`
              : `現在 ${frameNow} コマ · 前後の表示なし`,
          ],
        };
      },
      select: [current.group],
    };
  },
};
export default demo;
