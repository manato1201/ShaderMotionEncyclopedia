/* ヒットストップ。剣が当たった瞬間だけ時間が止まり、衝撃が目に焼き付く。
   off は当たっても止まらず、衝撃が一瞬に過ぎて軽く見える。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, ease, lerp, rng, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const CONTACT = 1.35; // 剣が当たるアクション時刻
const FREEZE = 0.62; // 止まる長さ(実時間)

/** 実時間→アクション時間。on は接触の瞬間に止まり、その後少し速く追いつく */
function actionTime(local: number, on: boolean): { at: number; scale: number } {
  if (!on) return { at: local, scale: 1 };
  if (local < CONTACT) return { at: local, scale: 1 };
  if (local < CONTACT + FREEZE) return { at: CONTACT, scale: 0 };
  const rest = 3 - CONTACT - FREEZE;
  const at = CONTACT + ((local - CONTACT - FREEZE) / rest) * (3 - CONTACT);
  return { at, scale: (3 - CONTACT) / rest };
}

const demo: Demo = {
  id: "hit-stop-freeze-impact",
  still: 1.65,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -45, keyElevation: 42, fogNear: 14, fogFar: 36,
      focus: new THREE.Vector3(0, 1.3, 0),
    });
    // 道場の床と背景の柱
    const mat1 = S.props.block(7.2, 0.08, 3.4, S.mat.matte("#8a6f52"));
    mat1.position.set(0, 0, 0);
    S.scene.add(mat1);
    for (const x of [-3.4, 3.4]) {
      const pillar = S.props.column(3.6, 0.24);
      pillar.position.set(x, 0, -1.7);
      S.scene.add(pillar);
    }
    const banner = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.3, 0.05), S.mat.ceramic("#a34a3c"));
    banner.position.set(0, 2.15, -2.15);
    S.scene.add(banner);
    const bannerStripe = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.055), S.mat.ceramic("#f2ede2"));
    bannerStripe.position.set(0, 3.05, -2.15);
    S.scene.add(bannerStripe);

    // 剣士
    const hero = new THREE.Group();
    const skin = S.mat.ceramic("#e0aa84");
    const gi = S.mat.ceramic("#2e4a6e");
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.5, 8, 24), gi);
    torso.position.y = 1.32;
    torso.scale.set(1.15, 1, 0.8);
    torso.castShadow = true;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.13, 20), S.mat.ceramic("#c9553e"));
    belt.position.y = 1.06;
    belt.scale.set(1.1, 1, 0.82);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), skin);
    head.position.y = 2.0;
    head.scale.set(0.92, 1.1, 0.98);
    head.castShadow = true;
    const headband = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.09, 24, 1, true), S.mat.ceramic("#c9553e"));
    headband.position.y = 2.08;
    hero.add(torso, belt, head, headband);
    const legs: THREE.Mesh[] = [];
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.62, 6, 16), S.mat.ceramic("#26303c"));
      leg.castShadow = true;
      leg.userData.side = s;
      legs.push(leg);
      hero.add(leg);
    }
    // 剣を持つ腕(肩を軸に回る)
    const armPivot = new THREE.Group();
    armPivot.position.set(0.3, 1.62, 0.12);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.5, 6, 16), skin);
    arm.position.y = -0.32;
    arm.castShadow = true;
    armPivot.add(arm);
    const sword = new THREE.Group();
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 10), S.mat.matte("#2c2118"));
    grip.position.y = -0.72;
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 18), S.mat.metal("#c9a24a"));
    guard.position.y = -0.9;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.015, 1.25, 0.075), S.mat.chrome());
    blade.position.y = -1.55;
    blade.castShadow = true;
    sword.add(grip, guard, blade);
    armPivot.add(sword);
    hero.add(armPivot);
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.52, 6, 16), skin);
    leftArm.position.set(-0.42, 1.3, 0);
    leftArm.rotation.z = 0.35;
    hero.add(leftArm);
    hero.position.set(-1.55, 0.08, 0);
    hero.rotation.y = 0.35;
    S.scene.add(hero);

    // 斬撃の軌跡(半透明の弧)
    const slashMat = new THREE.MeshBasicMaterial({
      color: "#cfe8ff", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, fog: false,
    });
    S.track(slashMat);
    const slash = new THREE.Mesh(new THREE.RingGeometry(1.15, 2.05, 40, 1, 0, 1.5), slashMat);
    slash.position.set(-1.15, 1.55, 0.28);
    slash.rotation.z = -0.4;
    S.scene.add(slash);

    // 相手: 藁人形の標的
    const dummy = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.15, 12), S.mat.matte("#4a3626"));
    post.position.y = 0.57;
    post.castShadow = true;
    const strawBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.75, 8, 20), S.mat.ceramic("#c9a86a"));
    strawBody.position.y = 1.55;
    strawBody.castShadow = true;
    dummy.add(post, strawBody);
    for (let i = 0; i < 4; i++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.028, 8, 28), S.mat.matte("#7a5636"));
      band.rotation.x = Math.PI / 2;
      band.position.y = 1.15 + i * 0.28;
      dummy.add(band);
    }
    const dummyHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), S.mat.ceramic("#c9a86a"));
    dummyHead.position.y = 2.28;
    dummyHead.castShadow = true;
    dummy.add(dummyHead);
    const targetMark = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 28), S.mat.ceramic("#a34a3c"));
    targetMark.position.set(0, 1.62, 0.33);
    dummy.add(targetMark);
    dummy.position.set(1.05, 0.08, 0);
    S.scene.add(dummy);

    // 衝撃の閃光と藁くず
    const flashMat = new THREE.MeshBasicMaterial({
      color: "#ffe9a8", transparent: true, opacity: 0, fog: false, depthWrite: false,
    });
    S.track(flashMat);
    const flash = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.62, 6), flashMat);
      const a = (i / 6) * TAU;
      spike.position.set(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0);
      spike.rotation.z = a - Math.PI / 2;
      flash.add(spike);
    }
    const flashCore = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 12), flashMat);
    flash.add(flashCore);
    flash.position.set(0.72, 1.68, 0.38);
    S.scene.add(flash);
    const debrisRand = rng(31);
    const debris: { mesh: THREE.Mesh; vel: THREE.Vector3; rot: number }[] = [];
    for (let i = 0; i < 26; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.025, 0.025),
        S.mat.ceramic(i % 3 === 0 ? "#a8843e" : "#c9a86a"),
      );
      m.castShadow = true;
      debris.push({
        mesh: m,
        vel: new THREE.Vector3(0.6 + debrisRand() * 1.9, 0.8 + debrisRand() * 1.7, (debrisRand() - 0.5) * 1.6),
        rot: debrisRand() * 9,
      });
      S.scene.add(m);
    }

    S.camera.fov = 38;
    const baseCam = new THREE.Vector3(0.3, 2.1, 6.0);
    S.camera.position.copy(baseCam);
    S.target.set(-0.1, 1.45, 0);

    let scaleNow = 1;
    let atNow = 0;
    return {
      update(t, on) {
        const local = ((t % 3) + 3) % 3; // 3 秒で一太刀、ループで 2 回
        const { at, scale } = actionTime(local, on);
        atNow = at;
        scaleNow = scale;
        // 構え(0–1.0)→振り下ろし(1.0–1.35)→接触→戻り(1.35–3)
        const windup = smoothstep(0.15, 1.0, at);
        const swing = smoothstep(1.0, CONTACT, at);
        const recover = smoothstep(1.9, 2.85, at);
        const armAngle = lerp(lerp(0.25, 2.55, ease.outCubic(windup)), -0.95, ease.inCubic(swing));
        armPivot.rotation.z = lerp(armAngle, 0.25, recover);
        const lunge = smoothstep(0.9, CONTACT, at) * (1 - recover);
        hero.position.x = -1.55 + lunge * 0.85;
        hero.position.y = 0.08 + Math.sin(clamp(at / 3) * Math.PI) * 0.05;
        hero.rotation.z = -lunge * 0.16;
        for (const leg of legs) {
          const s = leg.userData.side as number;
          leg.position.set(s * (0.17 + lunge * 0.14), 0.48, s * 0.05);
          leg.rotation.z = s * (0.1 + lunge * 0.34);
        }
        slashMat.opacity = swing > 0 && swing < 1 ? 0.5 * Math.sin(swing * Math.PI) : 0;
        slash.rotation.z = lerp(0.9, -1.1, swing);
        slash.position.x = hero.position.x + 0.4;

        // 標的: 接触後に大きくしなる(止まっている間は接触の形のまま)
        const hit = clamp((at - CONTACT) / 0.55);
        const wobble = hit > 0 ? Math.sin(hit * Math.PI * 2.2) * (1 - hit) * 0.34 : 0;
        dummy.rotation.z = -(hit > 0 ? 0.1 * Math.sin(hit * Math.PI) : 0) - wobble * 0.4;
        dummy.position.x = 1.05 + hit * 0.22 * Math.sin(hit * Math.PI);
        strawBody.scale.set(1 + wobble * 0.3, 1 - Math.abs(wobble) * 0.18, 1);

        // 閃光: 接触の瞬間に最大、止まっている間ずっと焼き付く
        const flashAge = at - CONTACT;
        const frozen = on && scale === 0;
        const flashAmt = frozen ? 1 : flashAge >= 0 ? Math.max(0, 1 - flashAge / 0.22) : 0;
        flashMat.opacity = flashAmt * 0.95;
        flash.scale.setScalar(0.7 + flashAmt * 0.9);
        flash.rotation.z = at * 2.2;
        flash.visible = flashAmt > 0.01;

        // 藁くず: アクション時間で飛ぶので、止まれば空中で止まる
        for (const d of debris) {
          const dt = at - CONTACT;
          if (dt < 0 || dt > 1.5) {
            d.mesh.visible = false;
          } else {
            d.mesh.visible = true;
            d.mesh.position.set(
              0.78 + d.vel.x * dt,
              1.68 + d.vel.y * dt - 2.6 * dt * dt,
              0.3 + d.vel.z * dt,
            );
            d.mesh.rotation.set(d.rot * dt, d.rot * 0.7 * dt, 0);
          }
        }
        // 再開直後のカメラの揺れ
        const shake = on && local > CONTACT + FREEZE && local < CONTACT + FREEZE + 0.35
          ? Math.sin((local - CONTACT - FREEZE) * 55) * 0.035
          : 0;
        S.camera.position.set(baseCam.x + shake, baseCam.y + shake * 0.6, baseCam.z);
      },
      hud(t, on) {
        return {
          tag: on ? "当たった瞬間に時間が止まる" : "止まらず衝撃が過ぎる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            scaleNow === 0
              ? `時間倍率 ×0.00(静止中)· アクション時刻 ${fmt.sec(atNow)}`
              : `時間倍率 ×${fmt.num(scaleNow)} · アクション時刻 ${fmt.sec(atNow)}`,
          ],
        };
      },
      select: [hero],
    };
  },
};
export default demo;
