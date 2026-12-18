/* 掴む前に手の形が決まる。リンゴへ近づく間に指の開きが用意される(on)。
   off は閉じたまま触れてから開くので、リンゴが揺れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;

const demo: Demo = {
  id: "reach-grasp-preshaping",
  still: 2.6,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 48,
      focus: new THREE.Vector3(0, 1.5, 0),
    });

    // テーブルとリンゴ
    const table = S.props.block(4.6, 0.16, 2.2, S.mat.ceramic("#8a6a4e"));
    table.position.set(0.3, 1.02, 0);
    S.scene.add(table);
    for (const [x, z] of [[-1.7, -0.85], [2.3, -0.85], [-1.7, 0.85], [2.3, 0.85]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.02, 0.16), S.mat.matte("graphite"));
      leg.position.set(x, 0.51, z);
      S.scene.add(leg);
    }
    const apple = new THREE.Group();
    const appleBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 36, 28),
      S.track(new THREE.MeshPhysicalMaterial({ color: "#c0392b", roughness: 0.28, clearcoat: 0.8 })),
    );
    appleBody.scale.y = 0.92;
    appleBody.castShadow = true;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.035, 0.24, 8),
      S.track(new THREE.MeshStandardMaterial({ color: "#5a4230", roughness: 1 })),
    );
    stem.position.y = 0.38;
    stem.rotation.z = 0.25;
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 16, 10),
      S.track(new THREE.MeshStandardMaterial({ color: "#3f7a44", roughness: 0.9 })),
    );
    leaf.scale.set(1.5, 0.35, 0.7);
    leaf.position.set(0.16, 0.44, 0);
    leaf.rotation.z = -0.5;
    apple.add(appleBody, stem, leaf);
    const appleHome = new THREE.Vector3(1.15, 1.44, 0);
    apple.position.copy(appleHome);
    S.scene.add(apple);
    // 皿
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.4, 0.07, 36), S.mat.ceramic("bone"));
    plate.position.set(1.15, 1.14, 0);
    plate.receiveShadow = true;
    S.scene.add(plate);

    // 腕と手。手首のグループが近づき、指の関節が開閉する
    const skin = S.track(new THREE.MeshStandardMaterial({ color: "#e8bfa5", roughness: 0.65 }));
    const hand = new THREE.Group();
    S.scene.add(hand);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 1.7, 8, 20), S.mat.ceramic("teal"));
    forearm.rotation.z = Math.PI / 2 - 0.18;
    forearm.position.set(-1.25, 0.18, 0);
    forearm.castShadow = true;
    hand.add(forearm);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 20), skin);
    palm.scale.set(1.15, 0.72, 1.0);
    palm.castShadow = true;
    hand.add(palm);

    type Finger = { joints: THREE.Group[]; spread: number; thumb: boolean };
    const fingers: Finger[] = [];
    const makeFinger = (
      basePos: [number, number, number],
      spread: number,
      lenScale: number,
      thumb = false,
    ) => {
      const joints: THREE.Group[] = [];
      let parent: THREE.Object3D = hand;
      let pos = new THREE.Vector3(...basePos);
      for (let j = 0; j < 3; j++) {
        const joint = new THREE.Group();
        joint.position.copy(pos);
        parent.add(joint);
        const segLen = (0.34 - j * 0.06) * lenScale;
        const seg = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.075 - j * 0.012, segLen, 6, 14),
          skin,
        );
        seg.rotation.z = -Math.PI / 2; // +X 方向へ伸ばす
        seg.position.x = segLen / 2 + 0.05;
        seg.castShadow = true;
        joint.add(seg);
        joints.push(joint);
        parent = joint;
        pos = new THREE.Vector3(segLen + 0.1, 0, 0);
      }
      fingers.push({ joints, spread, thumb });
    };
    // 4 本指(上側から回り込む)と親指(下側)
    makeFinger([0.3, 0.14, -0.24], -0.5, 0.95);
    makeFinger([0.34, 0.16, -0.08], -0.17, 1.05);
    makeFinger([0.34, 0.16, 0.08], 0.17, 1.0);
    makeFinger([0.3, 0.14, 0.24], 0.5, 0.82);
    makeFinger([0.12, -0.2, 0.3], 0.9, 0.8, true);

    S.camera.fov = 38;
    S.camera.position.set(0.5, 2.7, 5.8);
    S.target.set(0.2, 1.55, 0);

    // 時間割(10s): 接近 0-3.5 / 閉じて掴む 3.5-4.5 / 持ち上げ 4.5-6.5 / 戻す 6.5-8.5 / 退く 8.5-10
    const state = (t: number, on: boolean) => {
      const tt = ((t % LOOP) + LOOP) % LOOP;
      const approach = smoothstep(0, 3.5, tt) - smoothstep(8.5, 10, tt);
      const lift = smoothstep(4.5, 6.5, tt) - smoothstep(6.5, 8.5, tt);
      // 指の開き: on は接近中に開いて掴むときに閉じる。
      // off は閉じたまま触れ(3.5)、遅れて開いてから閉じ直す
      let aperture: number;
      if (on) {
        aperture = smoothstep(0.4, 2.6, tt) - smoothstep(3.5, 4.5, tt)
          + smoothstep(8.5, 9.6, tt);
      } else {
        aperture = smoothstep(3.6, 4.4, tt) - smoothstep(4.6, 5.4, tt)
          + smoothstep(8.5, 9.6, tt);
      }
      aperture = clamp(aperture, 0, 1);
      const grasp = smoothstep(3.9, 4.6, tt) - smoothstep(8.2, 8.9, tt);
      // off は接触の衝撃でリンゴが揺れる
      const wobble = on ? 0 : Math.exp(-Math.pow((tt - 3.55) / 0.28, 2)) * 0.16
        * Math.sin((tt - 3.55) * 22);
      return { tt, approach, lift, aperture, grasp, wobble };
    };

    return {
      update(t, on) {
        const { approach, lift, aperture, grasp, wobble } = state(t, on);
        // 手の位置: 左からリンゴの上へ
        const handX = lerp(-1.55, 0.62, approach);
        const handY = lerp(1.95, 1.78, approach) + lift * 0.85;
        hand.position.set(handX, handY, 0);
        hand.rotation.z = lerp(0.12, -0.28, approach);
        // 指: 開きで広がり、掴みで巻き付く
        for (const finger of fingers) {
          const curl = finger.thumb
            ? lerp(0.55, -0.35, aperture) + grasp * 0.75
            : lerp(0.85, -0.12, aperture) + grasp * 1.05;
          finger.joints.forEach((joint, j) => {
            joint.rotation.z = -curl * (j === 0 ? 0.55 : 0.42);
            joint.rotation.y = finger.spread * aperture * 0.55;
          });
        }
        // リンゴ: 掴まれたら手と一緒に持ち上がる
        apple.position.set(
          appleHome.x + wobble,
          appleHome.y + lift * 0.85 * clamp(grasp + 0.15, 0, 1),
          appleHome.z,
        );
        apple.rotation.z = wobble * 1.6;
      },
      hud(t, on) {
        const { approach, aperture } = state(t, on);
        const dist = Math.max(0, (1 - approach) * 2.17);
        // 指先の開口(リンゴ直径 0.68m と比べる)
        const opening = lerp(0.32, 0.95, aperture);
        return {
          tag: on ? "近づく間に指の開きが用意される" : "閉じたまま触れてから開く",
          lines: [
            `リンゴまで ${fmt.num(dist)} m · 指の開口 ${fmt.num(opening)} m`,
            `リンゴ直径 0.68 m · 開口/直径 ${fmt.num(opening / 0.68)}`,
          ],
        };
      },
      select: [hand, apple],
    };
  },
};
export default demo;
