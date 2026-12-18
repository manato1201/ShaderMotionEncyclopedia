/* かかとからつま先への転がり。歩く足は、かかとで着いて足裏を転がし、
   つま先で蹴って離れる。off は足裏全体が平らに着いて平らに離れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const STRIDE = 1.5; // 一歩の長さ
const HIP_Y = 1.62;

type FootPose = { ankle: THREE.Vector3; pitch: number; contact: number; stance: boolean };

/** 歩行周期 u(0..1)での足首位置・足の傾き・接地点(0=かかと,1=つま先) */
function footPose(u: number, on: boolean): FootPose {
  if (u < 0.6) {
    // 接地期: 足は体の下を後ろへ流れ、接地点がかかと→つま先へ移る
    const s = u / 0.6;
    const x = lerp(STRIDE / 2, -STRIDE / 2, s);
    let pitch: number;
    let contact: number;
    if (on) {
      // かかと接地(つま先上がり)→平ら→つま先で蹴る(かかと上がり)
      pitch = s < 0.25
        ? lerp(0.42, 0, smoothstep(0, 0.25, s))
        : lerp(0, -0.62, smoothstep(0.55, 1, s));
      contact = smoothstep(0.05, 0.95, s);
    } else {
      pitch = 0;
      contact = 0.5;
    }
    const heelLift = on ? Math.max(0, -pitch) * 0.16 : 0;
    return { ankle: new THREE.Vector3(x, 0.17 + heelLift, 0), pitch, contact, stance: true };
  }
  // 遊脚期: 足を持ち上げて前へ運ぶ
  const s = (u - 0.6) / 0.4;
  const x = lerp(-STRIDE / 2, STRIDE / 2, smoothstep(0, 1, s));
  const lift = Math.sin(s * Math.PI) * 0.34;
  const pitch = on ? lerp(-0.55, 0.42, smoothstep(0.15, 0.95, s)) : 0;
  return { ankle: new THREE.Vector3(x, 0.17 + lift, 0), pitch, contact: -1, stance: false };
}

const demo: Demo = {
  id: "foot-rocker-heel-to-toe",
  still: 1.1,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -42, keyElevation: 42, fogNear: 14, fogFar: 36,
      focus: new THREE.Vector3(0, 1.1, 0),
    });
    // 遊歩道: 白線が後ろへ流れて歩行速度が分かる
    const path = new THREE.Mesh(new THREE.BoxGeometry(11, 0.06, 1.9), S.mat.matte("#4c5258"));
    path.position.y = -0.03;
    path.receiveShadow = true;
    S.scene.add(path);
    const stripes: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 1.7), S.mat.ceramic("#e8e2d4"));
      stripe.position.y = 0.006;
      stripes.push(stripe);
      S.scene.add(stripe);
    }
    // 背景の街路樹とベンチ(横に流れる)
    const trees: THREE.Group[] = [];
    for (let i = 0; i < 5; i++) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.1, 10), S.mat.matte("#4a3626"));
      trunk.position.y = 0.55;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), S.mat.ceramic("#3d6e4a"));
      crown.position.y = 1.55;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.z = -1.9;
      trees.push(tree);
      S.scene.add(tree);
    }

    const skin = S.mat.ceramic("#e0aa84");
    const shirt = S.mat.ceramic("#c9553e");
    const pants = S.mat.ceramic("#33404e");
    // 上半身
    const body = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.48, 8, 24), shirt);
    torso.position.y = HIP_Y + 0.48;
    torso.scale.set(1.15, 1, 0.78);
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), skin);
    head.position.y = HIP_Y + 1.12;
    head.scale.set(0.92, 1.1, 0.98);
    head.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 12, 0, TAU, 0, 1.5), S.mat.ceramic("#2e5e8f"));
    cap.position.y = HIP_Y + 1.16;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20), S.mat.ceramic("#2e5e8f"));
    brim.scale.set(1, 1, 1.5);
    brim.position.set(0, HIP_Y + 1.2, 0.16);
    body.add(torso, head, cap, brim);
    S.scene.add(body);
    // 腕(脚と逆位相で振る)
    const arms: THREE.Mesh[] = [];
    for (const s of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.55, 6, 16), skin);
      arm.castShadow = true;
      arm.userData.side = s;
      arms.push(arm);
      S.scene.add(arm);
    }

    // 脚: 太もも・すね・靴を両脚分
    type Leg = { thigh: THREE.Mesh; shin: THREE.Mesh; shoe: THREE.Group; contactDot: THREE.Mesh; z: number };
    const legs: Leg[] = [];
    for (const [z, shoeColor] of [[0.16, "#e07b39"], [-0.16, "#b85c28"]] as const) {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.55, 6, 16), pants);
      thigh.castShadow = true;
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.55, 6, 16), skin);
      shin.castShadow = true;
      const shoe = new THREE.Group();
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.17), S.mat.ceramic("#f2ede2"));
      sole.position.set(0.05, -0.1, 0);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), S.mat.ceramic(shoeColor));
      upper.scale.set(1.55, 0.72, 0.58);
      upper.position.set(0.04, -0.02, 0);
      upper.castShadow = true;
      const heelCup = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.17, 0.16), S.mat.ceramic(shoeColor));
      heelCup.position.set(-0.13, 0.0, 0);
      shoe.add(sole, upper, heelCup);
      const contactDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 14, 10),
        S.mat.glow("#ffd166", 2.2),
      );
      S.scene.add(thigh, shin, shoe, contactDot);
      legs.push({ thigh, shin, shoe, contactDot, z });
    }

    S.camera.fov = 37;
    S.camera.position.set(0.4, 1.75, 5.6);
    S.target.set(0, 1.35, 0);

    const L1 = 0.78;
    const L2 = 0.78;
    const placeLimb = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      const dir = b.clone().sub(a).normalize();
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    };
    let contactNow = 0;
    let pitchNow = 0;
    return {
      update(t, on) {
        const cycles = 4; // ループで 4 歩行周期
        const ph = ((t / LOOP) * cycles) % 1;
        const bob = Math.abs(Math.sin(ph * TAU * 2)) * 0.045;
        body.position.y = bob;
        body.rotation.z = Math.sin(ph * TAU) * 0.03;
        // 地面の流れ(接地期の足の速度に合わせる)
        const groundSpeed = (STRIDE / 0.6) * (cycles / LOOP);
        const flow = (t * groundSpeed) % 1.1;
        for (let i = 0; i < stripes.length; i++) {
          stripes[i]!.position.x = -6 + i * 1.1 - flow;
        }
        const treeFlow = (t * groundSpeed) % 3.4;
        for (let i = 0; i < trees.length; i++) {
          trees[i]!.position.x = -6.8 + i * 3.4 - treeFlow;
        }
        for (let li = 0; li < 2; li++) {
          const leg = legs[li]!;
          const u = (ph + li * 0.5) % 1;
          const pose = footPose(u, on);
          const hip = new THREE.Vector3(0, HIP_Y + bob, leg.z);
          const ankle = pose.ankle.clone();
          ankle.z = leg.z;
          // 2 関節 IK で膝位置を決める(膝は前へ)
          const d = clamp(hip.distanceTo(ankle), 0.2, L1 + L2 - 0.02);
          const dir = ankle.clone().sub(hip).normalize();
          const a1 = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
          const h = Math.sqrt(Math.max(0, L1 * L1 - a1 * a1));
          const perp = new THREE.Vector3(-dir.y, dir.x, 0).normalize();
          if (perp.x < 0) perp.multiplyScalar(-1);
          const knee = hip.clone().addScaledVector(dir, a1).addScaledVector(perp, h);
          placeLimb(leg.thigh, hip, knee);
          placeLimb(leg.shin, knee, ankle);
          leg.shoe.position.copy(ankle);
          leg.shoe.rotation.z = pose.pitch;
          // 接地点の光: かかとからつま先へ移る
          if (pose.stance) {
            leg.contactDot.visible = true;
            const cx = ankle.x + lerp(-0.18, 0.28, pose.contact);
            leg.contactDot.position.set(cx, 0.035, leg.z);
            leg.contactDot.scale.set(on ? 1 : 3.2, 0.55, 1);
          } else {
            leg.contactDot.visible = false;
          }
          if (li === 0) {
            contactNow = pose.contact;
            pitchNow = pose.pitch;
          }
        }
        for (const arm of arms) {
          const s = arm.userData.side as number;
          const swing = Math.sin(ph * TAU + (s > 0 ? Math.PI : 0)) * 0.42;
          const shoulder = new THREE.Vector3(0, HIP_Y + 0.82 + bob, s * 0.36);
          const handPos = new THREE.Vector3(Math.sin(swing) * 0.68, HIP_Y + 0.82 + bob - Math.cos(swing) * 0.68, s * 0.38);
          placeLimb(arm, shoulder, handPos);
        }
      },
      hud(t, on) {
        return {
          tag: on ? "かかと→つま先へ転がる足" : "足裏全体が平らに着く",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            contactNow >= 0
              ? `接地点 ${fmt.pct(contactNow)}(かかと 0% → つま先 100%)· 足の傾き ${fmt.deg(THREE.MathUtils.radToDeg(pitchNow))}`
              : `遊脚中 · 足の傾き ${fmt.deg(THREE.MathUtils.radToDeg(pitchNow))}`,
          ],
        };
      },
      select: [legs[0]!.shoe],
    };
  },
};
export default demo;
