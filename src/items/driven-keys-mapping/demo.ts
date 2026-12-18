/* 連動リグ(ドリブンキー)。手前のレバー1つ(ドライバ)を倒す「握る量」で、
   中央の手の全指の関節がそれぞれの比率で連動し、ボールを握る。
   レバーのノブから手へ伸びる珊瑚色の矢印が「何が何を駆動するか」を示し、
   左右の半透明の手は連動の始点(開いた手)と終点(握り切った手)の段階。
   off は関節を一つずつ手で動かす状態で、指が順にしか曲がらず握れない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { BALL_CENTER, createGrippingHand, driverAt, gripState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "driven-keys-mapping",
  still: 1.5,   // ドライバ50%。開いた手(左)と握り切った手(右)のちょうど中間
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.3, 0), floor: "plain" });

    // 中央が連動する本体の手。左右は段階の目安(ドライバ0と1で固定)
    const hand = createGrippingHand();
    hand.group.scale.setScalar(1.0);
    hand.group.position.set(0, -0.12, 0.25);
    S.scene.add(hand.group);
    const stageHands = [-1, 1].map((side) => {
      const g = createGrippingHand();
      const gm = S.track(new THREE.MeshStandardMaterial({
        color: "#ffb056", transparent: true, opacity: 0.26,
        roughness: 0.8, depthWrite: false,
      }));
      const ballMat = S.track(new THREE.MeshStandardMaterial({
        color: "#2a9d8f", transparent: true, opacity: 0.55, roughness: 0.5, depthWrite: false,
      }));
      g.group.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.material = o.name === "ball" ? ballMat : gm;
          o.castShadow = false;
        }
      });
      g.group.scale.setScalar(0.88);
      g.group.position.set(side * 1.72, -0.12, -0.4);
      g.setDriver(side < 0 ? 0 : 1, true);
      S.scene.add(g.group);
      return g;
    });

    // 3体の手の下に同じ形のスタンドを整列させ、段階の並びとして読めるようにする
    const standAt = (x: number, z: number, scale: number, accent: string): void => {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.48, 0.07, 36),
        S.mat.matte("graphite"),
      );
      base.position.set(x - 0.42 * scale, 0.035, z);
      base.castShadow = true;
      base.receiveShadow = true;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 1.05, 16),
        S.mat.matte("graphite"),
      );
      pole.position.set(x - 0.42 * scale, 0.55, z);
      pole.castShadow = true;
      const ring = S.props.mark(0.55, accent);
      ring.position.set(x - 0.42 * scale, 0.012, z);
      S.scene.add(base, pole, ring);
    };
    standAt(-1.72, -0.4, 0.88, "amber");
    standAt(0, 0.25, 1.0, "coral");
    standAt(1.72, -0.4, 0.88, "amber");

    // ドライバのレバー(手前左)。倒す量がそのまま「握る量」で、全関節が連動する
    const leverBase = S.props.block(0.66, 0.48, 0.66, S.mat.matte("graphite"));
    leverBase.position.set(-0.85, 0, 2.0);
    S.scene.add(leverBase);
    const leverPivot = new THREE.Group();
    leverPivot.position.set(-0.85, 0.46, 2.0);
    const leverArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.68, 8, 16), S.mat.metal("stone"));
    leverArm.position.y = 0.4;
    leverArm.castShadow = true;
    const leverKnob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 18), S.mat.ceramic("coral"));
    leverKnob.position.y = 0.82;
    leverKnob.castShadow = true;
    leverPivot.add(leverArm, leverKnob);
    S.scene.add(leverPivot);

    // 連動の矢印: レバーのノブから本体の手のボールへ。ノブと指先と同じ珊瑚色
    const arrowMat = S.track(new THREE.MeshBasicMaterial({ color: "#ff6f61" }));
    const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 14), arrowMat);
    const arrowShaft2 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 14), arrowMat);
    const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 20), arrowMat);
    S.scene.add(arrowShaft, arrowShaft2, arrowHead);
    const setShaft = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3): void => {
      const dir = b.clone().sub(a);
      m.position.copy(a).addScaledVector(dir, 0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      m.scale.set(1, Math.max(dir.length(), 1e-4), 1);
    };
    const ballWorld = BALL_CENTER.clone().add(new THREE.Vector3(0, -0.12, 0.25));

    // 指の曲がる面が横から読める正面寄りのカメラ(3段階が横に並ぶ)
    S.camera.fov = 37;
    S.camera.position.set(0.25, 1.8, 5.9);
    S.target.set(-0.1, 1.32, 0);
    return {
      update(t, on) {
        const d = driverAt(t);
        hand.update(t, on);
        for (const g of stageHands) g.group.visible = on;
        // レバーの倒れ = ドライバ値。off でも入力は同じで、連動の有無だけが違う
        const tilt = 0.65 - d * 1.3;
        leverPivot.rotation.z = tilt;
        // 矢印はノブの現在位置から掌の上を弧を描いてボールへ結ぶ(on のときだけ)
        arrowShaft.visible = arrowShaft2.visible = arrowHead.visible = on;
        if (on) {
          const knob = new THREE.Vector3(
            leverPivot.position.x - Math.sin(tilt) * 0.82,
            leverPivot.position.y + Math.cos(tilt) * 0.82,
            leverPivot.position.z,
          );
          const over = new THREE.Vector3(-0.5, 2.0, 1.1);
          const end = ballWorld.clone().add(new THREE.Vector3(-0.18, 0.38, 0.1));
          setShaft(arrowShaft, knob, over);
          setShaft(arrowShaft2, over, end);
          const dir = end.clone().sub(over).normalize();
          arrowHead.position.copy(end).addScaledVector(dir, 0.1);
          arrowHead.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        }
      },
      hud(t, on) {
        const s = gripState(t, on);
        return {
          tag: on ? "1 つの入力で全関節が連動" : "関節を一つずつ手で動かす",
          lines: [
            `ドライバ(握る量) ${fmt.pct(s.driver)}`,
            on
              ? `関節角 基節 ${fmt.deg(s.jointDeg[0]!)} · 中節 ${fmt.deg(s.jointDeg[1]!)} · 末節 ${fmt.deg(s.jointDeg[2]!)}`
              : "曲がるのは基節だけ・他は伸びたまま",
          ],
        };
      },
      select: [hand.group],
    };
  },
};
export default demo;
