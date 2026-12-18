/* ノックバック。左の攻撃者の拳を受けて右の被弾者が後ろへ弾き飛ばされる。
   比較の off は「踏みとどまる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract, hash1 } from "../../kit/math";
import {
  HIT_T, KNOCK_DISTANCE, KNOCK_LOOP, createFigure, knockState, poseAttacker, poseVictim,
} from "./three";
import type { Demo } from "../../demos/types";

const DUST = 48;

const demo: Demo = {
  id: "knockback",
  still: 1.35,
  setup(S) {
    const studio = S.studio({
      floor: "grid", keyAzimuth: -35, keyElevation: 52, keyIntensity: 2.4,
      rim: 0.9, env: 0.3, fogNear: 10, fogFar: 26,
      focus: new THREE.Vector3(0.3, 1.0, 0),
    });

    // 道場の床のマットと後ろの壁
    const mat = S.props.block(6.4, 0.08, 2.6, S.mat.matte("#7a5a44"));
    mat.position.set(0.3, 0, 0);
    S.scene.add(mat);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(13, 4.5), S.mat.matte("#4d4a42"));
    wall.position.set(0, 2.25, -2.6);
    wall.receiveShadow = true;
    S.scene.add(wall);

    const attacker = createFigure();
    attacker.group.position.set(-0.95, 0.08, 0);
    attacker.group.rotation.y = Math.PI / 2;    // +X を向く
    S.scene.add(attacker.group);

    const victim = createFigure();
    victim.group.position.set(0.15, 0.08, 0);
    victim.group.rotation.y = -Math.PI / 2;     // −X(攻撃者)を向く
    S.scene.add(victim.group);
    const victimBaseX = 0.15;

    // 打撃の閃光(星型の板 2 枚)
    const flashMat = new THREE.MeshBasicMaterial({
      color: "#ffd76a", transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const flash = new THREE.Group();
    for (let i = 0; i < 2; i++) {
      const star = new THREE.Mesh(new THREE.CircleGeometry(0.34, 8), flashMat);
      star.rotation.z = (i * Math.PI) / 8;
      flash.add(star);
    }
    flash.position.set(-0.25, 1.45, 0.15);
    S.scene.add(flash);

    // 足元の土煙
    const dustMat = new THREE.MeshStandardMaterial({
      color: "#cbb493", roughness: 1, transparent: true, opacity: 0.5,
    });
    const dust = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), dustMat, DUST);
    S.track(dust); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    S.scene.add(dust);
    const dummy = new THREE.Object3D();
    const shadow = studio.contactShadow(1.6, 0.4);
    shadow.position.set(0.3, 0.085, 0);

    S.camera.fov = 38;
    S.camera.position.set(0.5, 2.0, 5.6);
    S.target.set(0.35, 1.05, 0);

    return {
      update(t, on) {
        poseAttacker(attacker, t);
        const st = poseVictim(victim, t, on);
        victim.group.position.x = victimBaseX + st.displacement;
        const lt = fract(t / KNOCK_LOOP) * KNOCK_LOOP;
        const dt = lt - HIT_T;
        const flashAmt = dt > 0 && dt < 0.35 ? 1 - dt / 0.35 : 0;
        flashMat.opacity = flashAmt * 0.9;
        flash.scale.setScalar(0.5 + (1 - flashAmt) * 1.3);
        flash.visible = flashAmt > 0.01;
        // 土煙は滑っている間(速度が大きい間)だけ
        const slide = Math.min(1, Math.abs(st.velocity) / 2.5);
        for (let i = 0; i < DUST; i++) {
          const age = fract(hash1(i, 3) + lt * 1.4);
          dummy.position.set(
            victimBaseX + st.displacement - age * 0.7 + (hash1(i, 5) - 0.5) * 0.4,
            0.12 + age * 0.3,
            (hash1(i, 7) - 0.5) * 0.55,
          );
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar((0.04 + age * 0.13) * slide);
          dummy.updateMatrix();
          dust.setMatrixAt(i, dummy.matrix);
        }
        dust.instanceMatrix.needsUpdate = true;
      },
      hud(t, on) {
        const st = knockState(t, on);
        return {
          tag: on ? "後ろへ弾き飛ばされて滑って止まる" : "打撃を受けても踏みとどまる",
          lines: [
            `t ${fmt.sec(fract(t / KNOCK_LOOP) * KNOCK_LOOP)} / ${KNOCK_LOOP}s · hit ${HIT_T}s`,
            `displacement ${fmt.num(st.displacement)} m / ${KNOCK_DISTANCE} m · velocity ${fmt.num(st.velocity, 1)} m/s`,
          ],
        };
      },
      select: [victim.group],
    };
  },
};
export default demo;
