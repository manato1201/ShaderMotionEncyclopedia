/* 曲げても潰れない腕(補正シェイプ)。ダンベルカールで肘を曲げると、
   上腕二頭筋が盛り上がって腕の太さが保たれる。off は曲げるほど細く潰れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

export const LOOP = 10;

const demo: Demo = {
  id: "corrective-pose-space",
  still: 2.6,
  setup(S) {
    S.studio({
      keyAzimuth: -38, keyElevation: 44, fogNear: 13, fogFar: 34,
      focus: new THREE.Vector3(0, 1.4, 0),
    });
    const skin = S.mat.ceramic("#e0aa84");
    const shirt = S.mat.ceramic("#3c6e8f");
    const pants = S.mat.ceramic("#3a3f47");
    const hairMat = S.mat.matte("#2c2118");

    const person = new THREE.Group();
    // 脚と靴
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(legGeometry(0.13, 0.62, null), pants);
      leg.position.set(s * 0.17, 0.52, 0);
      leg.castShadow = true;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 0.36), S.mat.ceramic("#e8e2d4"));
      shoe.position.set(s * 0.17, 0.05, 0.07);
      shoe.castShadow = true;
      person.add(leg, shoe);
    }
    // 胴(シャツ)と頭
    const torso = new THREE.Mesh(torsoGeometry(0.3, 0.5), shirt);
    torso.position.y = 1.32;
    torso.scale.set(1.18, 1, 0.8);
    torso.castShadow = true;
    person.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 28, 20), skin);
    head.position.y = 2.02;
    head.scale.set(0.92, 1.1, 0.98);
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.215, 28, 16, 0, TAU, 0, 1.65), hairMat);
    hair.position.y = 2.05;
    hair.scale.copy(head.scale);
    person.add(head, hair);
    // 左腕(下ろしたまま)
    const leftArm = new THREE.Mesh(armGeometry(0.1, 0.62), skin);
    leftArm.position.set(-0.46, 1.28, 0);
    leftArm.rotation.z = 0.14;
    leftArm.castShadow = true;
    const leftSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.2, 6, 16), shirt);
    leftSleeve.position.set(-0.43, 1.56, 0);
    leftSleeve.rotation.z = 0.14;
    person.add(leftArm, leftSleeve);
    person.position.set(-0.55, 0, 0);
    person.rotation.y = 0.5;
    S.scene.add(person);

    // 右腕: 肩→肘→手首。肘の曲げ角で上腕の形が変わる
    const shoulder = new THREE.Vector3(0.42, 1.62, 0.1);
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.4, 8, 20), skin);
    upperArm.castShadow = true;
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.18, 8, 20), shirt);
    sleeve.castShadow = true;
    // 二頭筋の盛り上がり(補正シェイプそのもの)
    const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18), skin);
    bicep.castShadow = true;
    const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 14), skin);
    elbowBall.castShadow = true;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.38, 8, 20), skin);
    forearm.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 12), skin);
    hand.castShadow = true;
    const armGroup = new THREE.Group();
    armGroup.add(upperArm, sleeve, bicep, elbowBall, forearm, hand);
    armGroup.position.copy(person.position);
    armGroup.rotation.y = person.rotation.y;
    S.scene.add(armGroup);

    // ダンベル
    const dumbbell = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.52, 12), S.mat.metal("#8d939b"));
    bar.rotation.x = Math.PI / 2;
    dumbbell.add(bar);
    for (const s of [-1, 1]) {
      for (const [off, r] of [[0.17, 0.17], [0.24, 0.14]] as const) {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.055, 28), S.mat.metal("#2a2d33"));
        plate.rotation.x = Math.PI / 2;
        plate.position.z = s * off;
        plate.castShadow = true;
        dumbbell.add(plate);
      }
    }
    armGroup.add(dumbbell);

    // ジムの小物: ラックと予備ダンベル、マット
    const mat1 = S.props.block(2.6, 0.05, 1.7, S.mat.matte("#37424e"));
    mat1.position.set(-0.4, 0, 0.25);
    S.scene.add(mat1);
    const rack = new THREE.Group();
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.5), S.mat.metal("#3a3f47"));
      post.position.set(s * 0.95, 0.425, 0);
      post.castShadow = true;
      rack.add(post);
    }
    for (const y of [0.38, 0.78]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 0.42), S.mat.metal("#3a3f47"));
      rail.position.y = y;
      rack.add(rail);
    }
    for (let i = 0; i < 4; i++) {
      const spare = new THREE.Group();
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.44, 10), S.mat.metal("#8d939b"));
      b.rotation.x = Math.PI / 2;
      spare.add(b);
      for (const s of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13 - i * 0.012, 0.13 - i * 0.012, 0.05, 24), S.mat.metal("#2a2d33"));
        p.rotation.x = Math.PI / 2;
        p.position.z = s * 0.16;
        p.castShadow = true;
        spare.add(p);
      }
      spare.position.set(-0.72 + i * 0.48, i < 2 ? 0.94 : 0.54, 0);
      rack.add(spare);
    }
    rack.position.set(1.85, 0, -1.15);
    rack.rotation.y = -0.35;
    S.scene.add(rack);

    S.camera.fov = 38;
    S.camera.position.set(1.9, 2.0, 4.6);
    S.target.set(-0.15, 1.35, 0);

    const UP_LEN = 0.52;
    const FORE_LEN = 0.5;
    let elbowDeg = 0;
    let bicepScale = 1;
    const place = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      const dir = b.clone().sub(a).normalize();
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    };
    return {
      update(t, on) {
        // カール: 2.5 秒で上げ、2.5 秒で下ろす(ループ 10 秒で 2 回)
        const ph = ((t / LOOP) % 1 + 1) % 1;
        const curl = smoothstep(0, 1, 0.5 - 0.5 * Math.cos(ph * TAU * 2));
        elbowDeg = lerp(14, 128, curl);
        const bend = THREE.MathUtils.degToRad(elbowDeg);
        // 上腕はほぼ真下(わずかに前)、前腕が肘から巻き上がる
        const upperDir = new THREE.Vector3(0.12, -1, 0.1).normalize();
        const elbow = shoulder.clone().addScaledVector(upperDir, UP_LEN);
        const foreDir = new THREE.Vector3(
          Math.sin(bend) * 0.82,
          -Math.cos(bend),
          0.18 + Math.sin(bend) * 0.25,
        ).normalize();
        const wrist = elbow.clone().addScaledVector(foreDir, FORE_LEN);

        // 補正の有無: on は二頭筋が盛り上がり太さを保つ、off は細く潰れる
        const pinch = curl;
        bicepScale = on ? 1 + 0.55 * pinch : 1 - 0.52 * pinch;
        place(upperArm, shoulder, elbow);
        upperArm.scale.set(on ? 1 + 0.16 * pinch : 1 - 0.34 * pinch, 1, on ? 1 + 0.16 * pinch : 1 - 0.34 * pinch);
        place(sleeve, shoulder.clone().add(new THREE.Vector3(0.02, 0.1, 0)), shoulder.clone().addScaledVector(upperDir, 0.3));
        const bicepPos = shoulder.clone().addScaledVector(upperDir, UP_LEN * 0.42)
          .add(new THREE.Vector3(0.05, 0.02, 0.09));
        bicep.position.copy(bicepPos);
        bicep.scale.set(bicepScale, 1.45 * (on ? 1 - 0.18 * pinch : 1), bicepScale);
        bicep.quaternion.copy(upperArm.quaternion);
        elbowBall.position.copy(elbow);
        elbowBall.scale.setScalar(on ? 1 : 1 - 0.42 * pinch);
        place(forearm, elbow, wrist);
        forearm.scale.set(on ? 1 : 1 - 0.26 * pinch, 1, on ? 1 : 1 - 0.26 * pinch);
        hand.position.copy(wrist);
        dumbbell.position.copy(wrist).add(new THREE.Vector3(0, 0.02, 0));
        dumbbell.rotation.set(0, 0.3, bend * 0.35);
        // 体のわずかな反動
        person.position.y = Math.sin(ph * TAU * 2) * 0.015;
        armGroup.position.y = person.position.y;
      },
      hud(t, on) {
        return {
          tag: on ? "曲げると二頭筋が盛り上がる(補正あり)" : "曲げるほど腕が細く潰れる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `肘の曲げ ${fmt.deg(elbowDeg)} · 二頭筋の太さ ×${fmt.num(bicepScale)}`,
          ],
        };
      },
      select: [bicep],
    };
  },
};
export default demo;
