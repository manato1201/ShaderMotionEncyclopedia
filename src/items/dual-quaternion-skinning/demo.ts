/* ねじれた腕の太さを保つ。袖の腕を大きくねじると、行列平均(off)では
   関節付近の断面が潰れ、デュアルクォータニオン(on)では太さが保たれる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;

const demo: Demo = {
  id: "dual-quaternion-skinning",
  still: 3.4,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 42,
      focus: new THREE.Vector3(0, 1.7, 0),
    });

    // 袖の縞テクスチャ(ねじれが目で追える)
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const g = c.getContext("2d")!;
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#3f6d8e" : "#7fb3d5";
      g.fillRect(i * 32, 0, 32, 64);
    }
    g.fillStyle = "#e4572e";
    g.fillRect(0, 0, 10, 64);
    const stripeTex = S.track(new THREE.CanvasTexture(c));
    stripeTex.colorSpace = THREE.SRGBColorSpace;
    stripeTex.wrapS = THREE.RepeatWrapping;

    // 腕: X 軸方向の筒。頂点を毎フレーム回してスキニングを再現する
    const RINGS = 48;
    const SIDES = 28;
    const armGeo = new THREE.CylinderGeometry(0.42, 0.34, 3.6, SIDES, RINGS, false);
    armGeo.rotateZ(Math.PI / 2); // 軸を X へ
    const armBase = armGeo.getAttribute("position").array.slice();
    const arm = new THREE.Mesh(armGeo, S.track(new THREE.MeshStandardMaterial({
      map: stripeTex, roughness: 0.85,
    })));
    arm.position.set(0, 1.75, 0);
    arm.castShadow = true;
    arm.receiveShadow = true;
    S.scene.add(arm);

    // 肩(固定側)と手(ねじれる側)
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 22), S.mat.ceramic("bone"));
    shoulder.position.set(-2.0, 1.75, 0);
    shoulder.castShadow = true;
    S.scene.add(shoulder);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 1.2, 10, 28), S.mat.ceramic("bone"));
    torso.position.set(-2.75, 1.45, -0.1);
    torso.castShadow = true;
    S.scene.add(torso);
    const hand = new THREE.Group();
    const palm = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 24, 18),
      S.track(new THREE.MeshStandardMaterial({ color: "#e8bfa5", roughness: 0.65 })),
    );
    palm.scale.set(1.25, 0.85, 0.5);
    palm.castShadow = true;
    hand.add(palm);
    for (let i = 0; i < 4; i++) {
      const finger = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.07, 0.34, 6, 12),
        palm.material as THREE.Material,
      );
      finger.position.set(0.55, -0.18 + i * 0.12, 0);
      finger.rotation.z = Math.PI / 2;
      finger.castShadow = true;
      hand.add(finger);
    }
    hand.position.set(2.15, 1.75, 0);
    S.scene.add(hand);

    S.camera.fov = 38;
    S.camera.position.set(0.4, 2.6, 6.2);
    S.target.set(0, 1.7, 0);

    // ねじれ角: 0→160°→0 を 1 周期で往復
    const twistAt = (t: number) => {
      const u = ((t / LOOP) % 1 + 1) % 1;
      return lerp(0, THREE.MathUtils.degToRad(160), 0.5 - 0.5 * Math.cos(u * TAU));
    };

    return {
      update(t, on) {
        const twist = twistAt(t);
        const posAttr = armGeo.getAttribute("position");
        for (let i = 0; i < posAttr.count; i++) {
          const x = armBase[i * 3]!;
          const y = armBase[i * 3 + 1]!;
          const z = armBase[i * 3 + 2]!;
          // 肩側 s=0、手側 s=1。重みは滑らかに移る
          const s = THREE.MathUtils.clamp((x + 1.8) / 3.6, 0, 1);
          const w = s * s * (3 - 2 * s);
          let ny: number, nz: number;
          if (on) {
            // 剛体回転として補間: 角度だけが進み、半径は保たれる
            const a = twist * w;
            ny = y * Math.cos(a) - z * Math.sin(a);
            nz = y * Math.sin(a) + z * Math.cos(a);
          } else {
            // 行列平均: 単位行列と回転行列を混ぜるため中間で半径が縮む
            const cy = y * Math.cos(twist) - z * Math.sin(twist);
            const cz = y * Math.sin(twist) + z * Math.cos(twist);
            ny = lerp(y, cy, w);
            nz = lerp(z, cz, w);
          }
          posAttr.setXYZ(i, x, ny, nz);
        }
        posAttr.needsUpdate = true;
        armGeo.computeVertexNormals();
        hand.rotation.x = twist;
      },
      hud(t, on) {
        const twist = twistAt(t);
        // 中間断面(w=0.5)の半径比: on は 1、off は cos(twist/2)
        const ratio = on ? 1 : Math.cos(twist / 2);
        return {
          tag: on ? "ねじっても腕の太さが保たれる" : "ねじると関節付近が潰れる",
          lines: [
            `ねじれ ${fmt.deg(THREE.MathUtils.radToDeg(twist))} · 中間断面の半径比 ${fmt.num(ratio)}`,
            `断面の面積比 ${fmt.pct(ratio * ratio)} · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [arm],
    };
  },
};
export default demo;
