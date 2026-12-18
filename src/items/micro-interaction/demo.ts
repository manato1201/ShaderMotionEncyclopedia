/* マイクロインタラクション。スマホの投稿カードのいいねボタンがタップに反応する。
   比較の off は「色だけ切り替わる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract } from "../../kit/math";
import {
  BASE_COUNT, BURST_COUNT, MICRO_LOOP, burstPos, createHeart, microState,
} from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "micro-interaction",
  still: 0.95,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -30, keyElevation: 55, keyIntensity: 2.2,
      rim: 0.7, env: 0.35, fogNear: 10, fogFar: 26,
      focus: new THREE.Vector3(0, 1.5, 0),
    });

    // スマホ本体と画面
    const phone = new THREE.Group();
    const body = S.props.block(1.9, 3.4, 0.16, S.mat.plastic("#22242a"));
    body.position.y = 0;
    phone.add(body);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 3.2), S.mat.matte("#f4f1ea"));
    screen.position.set(0, 1.7, 0.085);
    phone.add(screen);
    // 投稿カード: 写真の代わりの風景ブロックと文章の行
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), S.mat.plastic("#7fa8c4"));
    photo.position.set(0, 2.35, 0.095);
    phone.add(photo);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), S.mat.glow("#ffd76a", 1.6));
    sun.position.set(0.4, 2.75, 0.1);
    phone.add(sun);
    const hill = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), S.mat.plastic("#4a8c6f"));
    hill.position.set(-0.45, 1.72, 0.1);
    hill.scale.y = 0.55;
    phone.add(hill);
    for (let i = 0; i < 3; i++) {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(1.35 - i * 0.3, 0.07, 0.01), S.mat.matte("#b9b3a6"),
      );
      line.position.set(-0.07 - i * 0.15, 1.32 - i * 0.17, 0.095);
      phone.add(line);
    }
    // アバターと名前の行
    const avatar = new THREE.Mesh(new THREE.CircleGeometry(0.14, 32), S.mat.plastic("#e8a13c"));
    avatar.position.set(-0.62, 3.28, 0.095);
    phone.add(avatar);
    const nameLine = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.09, 0.01), S.mat.matte("#8d939b"));
    nameLine.position.set(-0.05, 3.28, 0.095);
    phone.add(nameLine);

    // いいねボタン: ハートと数の点列(数字の代わりの目盛り)
    const heart = createHeart(0.30);
    heart.position.set(-0.52, 0.62, 0.16);
    phone.add(heart);
    const heartMat = heart.material as THREE.MeshStandardMaterial;
    const countDots: THREE.Mesh[] = [];
    for (let i = 0; i < 10; i++) {
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), S.mat.matte("#8d939b"));
      dot.position.set(-0.08 + i * 0.095, 0.62, 0.095);
      phone.add(dot);
      countDots.push(dot);
    }
    // 波紋の輪
    const rippleMat = new THREE.MeshBasicMaterial({
      color: "#ff5a6e", transparent: true, opacity: 0, depthWrite: false,
    });
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 48), rippleMat);
    ripple.position.set(-0.52, 0.62, 0.13);
    phone.add(ripple);
    // 弾ける粒子
    const burstMat = S.mat.glow("#ff5a6e", 2.0);
    const burst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), burstMat, BURST_COUNT);
    S.track(burst); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    phone.add(burst);
    const dummy = new THREE.Object3D();
    // タップする指先の影(半透明の円)
    const fingerMat = new THREE.MeshBasicMaterial({
      color: "#3a3f4a", transparent: true, opacity: 0, depthWrite: false,
    });
    const finger = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), fingerMat);
    finger.position.set(-0.52, 0.62, 0.3);
    phone.add(finger);

    phone.position.set(0, 0.25, 0);
    phone.rotation.x = -0.06;
    S.scene.add(phone);
    const shadow = studio.contactShadow(1.3, 0.45);
    shadow.position.y = 0.003;

    S.camera.fov = 36;
    S.camera.position.set(0.7, 2.2, 5.6);
    S.target.set(0, 1.95, 0);

    const likedColor = new THREE.Color("#e8324a");
    const idleColor = new THREE.Color("#9aa0a8");

    return {
      update(t, on) {
        const st = microState(t, on);
        heart.scale.setScalar(st.scale);
        heartMat.color.copy(st.liked ? likedColor : idleColor);
        heartMat.emissive.copy(st.liked ? likedColor : idleColor);
        heartMat.emissiveIntensity = st.liked ? 0.35 : 0.0;
        // 数の目盛り: いいねで 1 つ増える(129 個目の代わりに末尾が点灯)
        countDots.forEach((dot, i) => {
          const lit = i < 9 || st.liked;
          (dot.material as THREE.MeshStandardMaterial).color.set(lit ? "#5a6068" : "#d8d2c2");
          dot.scale.setScalar(i === 9 && st.liked ? 1.5 : 1);
        });
        ripple.scale.setScalar(0.18 + st.ripple * 0.55);
        rippleMat.opacity = on && st.tapAge >= 0 ? 0.65 * (1 - st.ripple) : 0;
        for (let i = 0; i < BURST_COUNT; i++) {
          const p = burstPos(i, t, on);
          if (p) {
            dummy.position.set(-0.52 + p.x, 0.62 + p.y, 0.16 + p.z);
            dummy.scale.setScalar(0.028 * (1 - st.tapAge / 0.7));
          } else {
            dummy.position.set(0, -2, 0);
            dummy.scale.setScalar(0.0001);
          }
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          burst.setMatrixAt(i, dummy.matrix);
        }
        burst.instanceMatrix.needsUpdate = true;
        // 指先はタップの直前だけ近づく
        const lt = fract(t / MICRO_LOOP) * MICRO_LOOP;
        const near = Math.min(
          Math.abs(lt - 0.6), Math.abs(lt - 2.2),
        );
        fingerMat.opacity = near < 0.35 ? 0.35 * (1 - near / 0.35) : 0;
        finger.scale.setScalar(1 + near * 0.8);
      },
      hud(t, on) {
        const st = microState(t, on);
        return {
          tag: on ? "跳ねて弾けて数が増えるいいねボタン" : "色だけが瞬間に切り替わるボタン",
          lines: [
            `t ${fmt.sec(fract(t / MICRO_LOOP) * MICRO_LOOP)} / ${MICRO_LOOP}s`,
            `liked ${st.liked ? "on" : "off"} · count ${st.count} (base ${BASE_COUNT}) · heart scale ${fmt.num(st.scale)}x`,
          ],
        };
      },
      select: [heart],
    };
  },
};
export default demo;
