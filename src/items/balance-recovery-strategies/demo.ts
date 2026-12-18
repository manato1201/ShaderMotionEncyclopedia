/* よろけ回復。横から押される人物が、乱れの大きさに応じて
   足首→股関節と腕→踏み出しと対処を切り替える。
   比較の off は「いつも足首だけで受けて、大きい押しで倒れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { BALANCE_LOOP, balancePose, type Pose } from "./three";
import type { Demo } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

const demo: Demo = {
  id: "balance-recovery-strategies",
  still: 7.3,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1, 0), shadowExtent: 5 });
    const mark = S.props.mark(0.75, "amber");
    S.scene.add(mark);

    // 関節のあるマネキン(腰を原点に組み、脚と腕は付け根で回す)
    const skin = S.mat.ceramic("bone");
    const cloth = S.mat.ceramic("teal");
    const root = new THREE.Group();
    const hips = new THREE.Group();
    hips.position.y = 0.94;
    root.add(hips);
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), cloth);
    pelvis.scale.set(1.2, 0.72, 0.9);
    pelvis.castShadow = true;
    hips.add(pelvis);
    const torso = new THREE.Group();
    hips.add(torso);
    const chest = new THREE.Mesh(torsoGeometry(0.17, 0.34), cloth);
    chest.position.y = 0.3;
    chest.scale.set(1.15, 1, 0.78);
    chest.castShadow = true;
    torso.add(chest);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 28, 20), skin);
    head.scale.set(0.92, 1.12, 1);
    head.position.y = 0.74;
    head.castShadow = true;
    torso.add(head);
    const makeArm = (side: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.24, 0.48, 0);
      const arm = new THREE.Mesh(armGeometry(0.055, 0.5), skin);
      arm.position.y = -0.3;
      arm.castShadow = true;
      pivot.add(arm);
      torso.add(pivot);
      return pivot;
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);
    const makeLeg = (side: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.11, -0.04, 0);
      const leg = new THREE.Mesh(legGeometry(0.075, 0.62, null), cloth);
      leg.position.y = -0.42;
      leg.castShadow = true;
      const foot = S.props.block(0.11, 0.06, 0.27, S.mat.rubber());
      foot.position.set(0, -0.9, 0.06);
      pivot.add(leg, foot);
      hips.add(pivot);
      return pivot;
    };
    const legL = makeLeg(-1);
    const legR = makeLeg(1);
    S.scene.add(root);

    // 押し手: 左から現れて肩を押す手のひらの板
    const hand = S.props.block(0.1, 0.34, 0.3, S.mat.ceramic("coral"));
    hand.position.set(-1.6, 1.42, 0);
    S.scene.add(hand);

    S.camera.fov = 38;
    S.camera.position.set(0.4, 1.75, 4.5);
    S.target.set(0.1, 1.0, 0);

    let pose: Pose = balancePose(0, true);
    return {
      update(t, on) {
        const lt = ((t % BALANCE_LOOP) + BALANCE_LOOP) % BALANCE_LOOP;
        pose = balancePose(lt, on);
        root.position.x = pose.hipX;
        root.rotation.z = -pose.lean;
        hips.position.y = 0.94 - pose.crouch * 0.16 - pose.fall * 0.55;
        torso.rotation.z = pose.lean * 0.45 - pose.crouch * 0.35;
        armL.rotation.z = pose.armL;
        armR.rotation.z = -pose.armR;
        // 踏み出し: 右脚を開いて着地し、左脚は残す
        legR.rotation.z = -pose.step * 0.62;
        legL.rotation.z = pose.step * 0.18 + pose.lean * 0.5;
        legR.rotation.x = -pose.step * 0.25;
        // 押し手は押す瞬間だけ近づく
        let handX = -1.7;
        for (const at of [0.6, 3.6, 6.6]) {
          const u = lt - at;
          if (u > -0.35 && u < 0.55) handX = -0.42 - Math.abs(u - 0.05) * 2.4;
        }
        hand.position.x = handX;
        hand.visible = handX > -1.65;
      },
      hud(t, on) {
        const lt = ((t % BALANCE_LOOP) + BALANCE_LOOP) % BALANCE_LOOP;
        return {
          tag: on ? pose.strategy : pose.pushLevel === 3 ? "足首だけでは倒れる" : "いつも足首だけ",
          lines: [
            `t ${fmt.sec(lt)} / ${BALANCE_LOOP}s`,
            `push ${pose.pushLevel === 0 ? "-" : pose.pushLevel} · lean ${fmt.deg(Math.abs(pose.lean) * 57.3)}`,
          ],
        };
      },
      select: [root],
    };
  },
};
export default demo;
