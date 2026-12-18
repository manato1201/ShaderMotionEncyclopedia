/* 挿入画(手元の寄り)。部屋の全景の途中で、机の上の懐中時計と鍵へ
   カットして寄り、細部と時刻を伝えてから全景へ戻る。off は寄らず細部が見えない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 6;

const demo: Demo = {
  id: "insert-cutaway-detail",
  still: 3.1,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 44, fogNear: 15, fogFar: 38,
      focus: new THREE.Vector3(0, 1.4, 0),
    });
    // 部屋: 壁・窓・本棚・ドア
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.4), S.mat.matte("#b8a888"));
    backWall.position.set(0, 2.2, -2.6);
    backWall.receiveShadow = true;
    S.scene.add(backWall);
    const winGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 2.2),
      new THREE.MeshBasicMaterial({ color: "#ffe9c4", fog: false }),
    );
    winGlow.position.set(-2.9, 2.35, -2.56);
    S.scene.add(winGlow);
    const frameMat = S.mat.matte("#4a3626");
    for (const dx of [-3.78, -2.02]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.3, 0.08), frameMat);
      post.position.set(dx, 2.35, -2.52);
      S.scene.add(post);
    }
    const door = new THREE.Group();
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.7, 0.09), S.mat.matte("#5d4630"));
    doorPanel.position.y = 1.35;
    doorPanel.castShadow = true;
    door.add(doorPanel);
    for (const y of [0.75, 1.95]) {
      const inset = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.95, 0.03), S.mat.matte("#4c3826"));
      inset.position.set(0, y, 0.055);
      door.add(inset);
    }
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), S.mat.metal("#c9a24a"));
    knob.position.set(-0.42, 1.25, 0.1);
    door.add(knob);
    const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 12), S.mat.metal("#22262c"));
    keyhole.rotation.x = Math.PI / 2;
    keyhole.position.set(-0.42, 1.08, 0.06);
    door.add(keyhole);
    door.position.set(3.05, 0, -2.5);
    S.scene.add(door);

    // 机と椅子、人物
    const desk = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.09, 1.15), frameMat);
    top.position.y = 1.02;
    top.castShadow = true;
    top.receiveShadow = true;
    desk.add(top);
    for (const [x, z] of [[-1.15, -0.45], [1.15, -0.45], [-1.15, 0.45], [1.15, 0.45]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.02, 0.09), frameMat);
      leg.position.set(x, 0.51, z);
      desk.add(leg);
    }
    desk.position.set(-0.35, 0, -0.85);
    S.scene.add(desk);
    const chair = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 0.55), frameMat);
    seat.position.y = 0.62;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.85, 0.06), frameMat);
    back.position.set(0, 1.1, 0.27);
    chair.add(seat, back);
    for (const [x, z] of [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.06), frameMat);
      leg.position.set(x, 0.31, z);
      chair.add(leg);
    }
    chair.position.set(-0.75, 0, 0.05);
    S.scene.add(chair);

    const person = new THREE.Group();
    const skin = S.mat.ceramic("#e0aa84");
    const coat = S.mat.ceramic("#44586e");
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.48, 8, 24), coat);
    torso.position.y = 1.28;
    torso.scale.set(1.15, 1, 0.8);
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), skin);
    head.position.y = 1.95;
    head.scale.set(0.92, 1.1, 0.98);
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 14, 0, TAU, 0, 1.7), S.mat.matte("#3a2c1e"));
    hair.position.y = 1.99;
    hair.scale.copy(head.scale);
    person.add(torso, head, hair);
    for (const s of [-1, 1]) {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.42, 6, 16), S.mat.ceramic("#2c3138"));
      thigh.position.set(s * 0.17, 0.66, -0.22);
      thigh.rotation.x = Math.PI / 2.25;
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.45, 6, 16), S.mat.ceramic("#2c3138"));
      shin.position.set(s * 0.17, 0.34, -0.44);
      person.add(thigh, shin);
    }
    // 机へ伸ばす右腕(寄りで手が鍵へ触れる)
    const armPivot = new THREE.Group();
    armPivot.position.set(0.36, 1.52, -0.05);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.52, 6, 16), coat);
    arm.position.y = -0.32;
    arm.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 12), skin);
    hand.position.y = -0.68;
    hand.scale.set(0.9, 1.25, 0.9);
    armPivot.add(arm, hand);
    person.add(armPivot);
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.52, 6, 16), coat);
    leftArm.position.set(-0.42, 1.22, -0.12);
    leftArm.rotation.set(-0.7, 0, 0.25);
    person.add(leftArm);
    person.position.set(-0.75, 0.12, 0.02);
    person.rotation.y = Math.PI + 0.32; // 机(奥)へ向く
    S.scene.add(person);

    // 机の上: 手紙・本・懐中時計・鍵(挿入画の主役)
    const letter = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 0.44), S.mat.ceramic("#f4efe2"));
    letter.position.set(-0.95, 1.075, -0.95);
    letter.rotation.y = 0.28;
    S.scene.add(letter);
    for (let i = 0; i < 3; i++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.52 - i * 0.05, 0.075, 0.38),
        S.mat.ceramic(["#a34a3c", "#3c6e8f", "#5d7a4e"][i]!),
      );
      book.position.set(0.55, 1.1 + i * 0.078, -1.12);
      book.rotation.y = i * 0.16 - 0.1;
      book.castShadow = true;
      S.scene.add(book);
    }
    const watch = new THREE.Group();
    const caseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.055, 36), S.mat.metal("#c9a24a"));
    caseMesh.castShadow = true;
    watch.add(caseMesh);
    const dial = new THREE.Mesh(
      new THREE.CircleGeometry(0.185, 36),
      new THREE.MeshBasicMaterial({ color: "#f7f2e2", fog: false }),
    );
    dial.rotation.x = -Math.PI / 2;
    dial.position.y = 0.03;
    watch.add(dial);
    for (let i = 0; i < 12; i++) {
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.006, i % 3 === 0 ? 0.045 : 0.026),
        new THREE.MeshBasicMaterial({ color: "#26303c", fog: false }),
      );
      const a = (i / 12) * TAU;
      tick.position.set(Math.sin(a) * 0.155, 0.033, -Math.cos(a) * 0.155);
      tick.rotation.y = a;
      watch.add(tick);
    }
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, 0.1), new THREE.MeshBasicMaterial({ color: "#26303c", fog: false }));
    hourHand.geometry.translate(0, 0, -0.04);
    hourHand.position.y = 0.037;
    const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.008, 0.15), new THREE.MeshBasicMaterial({ color: "#26303c", fog: false }));
    minuteHand.geometry.translate(0, 0, -0.06);
    minuteHand.position.y = 0.04;
    const secondHand = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.008, 0.16), new THREE.MeshBasicMaterial({ color: "#c9553e", fog: false }));
    secondHand.geometry.translate(0, 0, -0.055);
    secondHand.position.y = 0.043;
    watch.add(hourHand, minuteHand, secondHand);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 14), S.mat.metal("#c9a24a"));
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 0, -0.24);
    watch.add(crown);
    const watchPos = new THREE.Vector3(-0.18, 1.1, -0.72);
    watch.position.copy(watchPos);
    watch.rotation.y = 0.5;
    S.scene.add(watch);

    const key = new THREE.Group();
    const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 10, 28), S.mat.metal("#c9a24a"));
    keyRing.rotation.x = Math.PI / 2;
    key.add(keyRing);
    const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 10), S.mat.metal("#c9a24a"));
    keyShaft.rotation.z = Math.PI / 2;
    keyShaft.position.x = 0.22;
    key.add(keyShaft);
    for (const [dx, len] of [[0.32, 0.075], [0.38, 0.055]] as const) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, len), S.mat.metal("#c9a24a"));
      tooth.position.set(dx, 0, len / 2);
      key.add(tooth);
    }
    key.position.set(0.28, 1.09, -0.58);
    key.rotation.y = -0.6;
    S.scene.add(key);

    // ランプ
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.05, 18), S.mat.metal("#2c3138"));
    lampBase.position.set(-1.45, 1.09, -1.2);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 10), S.mat.metal("#2c3138"));
    lampStem.position.set(-1.45, 1.42, -1.2);
    lampStem.rotation.z = 0.22;
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.3, 24, 1, true), S.mat.ceramic("#3d6e4a"));
    lampShade.position.set(-1.31, 1.76, -1.2);
    lampShade.rotation.z = 0.35;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), S.mat.glow("#ffe9c4", 2.6));
    bulb.position.set(-1.28, 1.68, -1.2);
    S.scene.add(lampBase, lampStem, lampShade, bulb);

    const wideCam = new THREE.Vector3(1.7, 2.5, 5.2);
    const wideTarget = new THREE.Vector3(-0.1, 1.45, -0.9);
    const insertCam = new THREE.Vector3(0.62, 1.78, 0.32);
    const insertTarget = new THREE.Vector3(0.02, 1.08, -0.66);
    S.camera.fov = 40;
    S.camera.position.copy(wideCam);
    S.target.copy(wideTarget);

    let shot = "全景";
    let camDist = 0;
    return {
      update(t, on) {
        const local = ((t % LOOP) + LOOP) % LOOP;
        // 時計は進み続ける(挿入画で時刻が読める)
        const clockSec = 11 * 3600 + 58 * 60 + local * 9; // 11:58 から速回し
        secondHand.rotation.y = -((clockSec % 60) / 60) * TAU;
        minuteHand.rotation.y = -(((clockSec / 60) % 60) / 60) * TAU;
        hourHand.rotation.y = -(((clockSec / 3600) % 12) / 12) * TAU;
        // 人物: 手紙を読む→鍵へ手を伸ばす→ドアを見る
        const reach = smoothstep(1.9, 2.7, local) * (1 - smoothstep(4.3, 5.1, local));
        armPivot.rotation.set(-0.55 - reach * 0.75, 0, -0.15 - reach * 0.3);
        head.rotation.y = smoothstep(4.4, 5.2, local) * 0.85;
        head.rotation.x = 0.32 * (1 - smoothstep(4.4, 5.2, local));
        key.position.y = 1.09 + reach * 0.035;
        key.rotation.y = -0.6 + reach * 0.5;

        // カット: 2.0–4.3 秒だけ手元へ寄る
        const insert = on && local >= 2.0 && local < 4.3;
        if (insert) {
          shot = "挿入画(手元の寄り)";
          // 寄りの間もわずかに寄り続ける
          const push = smoothstep(2.0, 4.3, local);
          S.camera.position.copy(insertCam).lerp(insertTarget, push * 0.16);
          S.target.copy(insertTarget);
        } else {
          shot = "全景";
          S.camera.position.copy(wideCam);
          S.target.copy(wideTarget);
        }
        camDist = S.camera.position.distanceTo(watchPos);
      },
      hud(t, on) {
        return {
          tag: on ? "挿入画で時計と鍵の細部を見せる" : "寄らないので細部が見えない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `${shot} · 時計までの距離 ${fmt.num(camDist)}`,
          ],
        };
      },
      select: [watch],
    };
  },
};
export default demo;
