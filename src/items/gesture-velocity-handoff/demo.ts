/* フリックの慣性スクロール。指を速く弾いて離すと、その速度のまま
   カード列が滑って減速する。off は離した瞬間に決まった遅い速度へ落ちる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, ease, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const RELEASE_T = 1.6;
const FLICK_V = 3.4; // 弾いた直後の速度(単位/秒)
const FIXED_V = 0.55; // off で決まっている初速
const FRICTION = 0.85;

/** スクロール量と速度。ドラッグ→離す→慣性→戻す、を時間だけで決める */
function scrollAt(t: number, on: boolean): { offset: number; velocity: number; phase: string } {
  const dragEnd = 1.15;
  if (t < RELEASE_T) {
    const u = clamp(t / RELEASE_T);
    // 指が加速しながら弾く(終わりほど速い)
    return { offset: dragEnd * u * u, velocity: (2 * dragEnd * u) / RELEASE_T, phase: "フリック中" };
  }
  const v0 = on ? FLICK_V : FIXED_V;
  const glide = (dt: number) => dragEnd + (v0 / FRICTION) * (1 - Math.exp(-FRICTION * dt));
  if (t < 7.6) {
    const dt = t - RELEASE_T;
    return { offset: glide(dt), velocity: v0 * Math.exp(-FRICTION * dt), phase: "慣性で滑走" };
  }
  // 先頭へ戻してループにつなぐ
  const endOffset = glide(7.6 - RELEASE_T);
  const u = smoothstep(7.6, 9.7, t);
  return { offset: lerp(endOffset, 0, ease.inOutCubic(u)), velocity: 0, phase: "先頭へ戻る" };
}

const demo: Demo = {
  id: "gesture-velocity-handoff",
  still: 1.78,   // 指を離した直後。指先と軌跡が離れた位置に残り、カード列が初速で滑る瞬間
  setup(S) {
    S.studio({
      keyAzimuth: -35, keyElevation: 44, fogNear: 14, fogFar: 36,
      focus: new THREE.Vector3(0, 1.9, 0),
    });
    // スマートフォン型のパネル
    const phone = new THREE.Group();
    const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(2.15, 3.9, 0.14), S.mat.matte("#22262c"));
    bodyMesh.castShadow = true;
    phone.add(bodyMesh);
    const screenBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.95, 3.66),
      new THREE.MeshBasicMaterial({ color: "#eef1f4", fog: false }),
    );
    screenBg.position.z = 0.075;
    phone.add(screenBg);
    // ヘッダーバー
    const header = new THREE.Mesh(
      new THREE.PlaneGeometry(1.95, 0.34),
      new THREE.MeshBasicMaterial({ color: "#2e6fd8", fog: false }),
    );
    header.position.set(0, 1.66, 0.16);
    phone.add(header);
    const headerDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.07, 20),
      new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }),
    );
    headerDot.position.set(-0.78, 1.66, 0.165);
    phone.add(headerDot);
    phone.position.set(-0.45, 2.05, 0);
    phone.rotation.y = -0.14;
    S.scene.add(phone);

    // カード列(写真・見出し・本文の帯で記事らしく)
    const cardCols = ["#e07b39", "#3c6e8f", "#5d7a4e", "#a34a3c", "#7a4e7e", "#c9a24a"];
    const cards: THREE.Group[] = [];
    const CARD_H = 0.92;
    const GAP = 0.14;
    const COUNT = 7;
    for (let i = 0; i < COUNT; i++) {
      const card = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(1.74, CARD_H, 0.03),
        new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }),
      );
      card.add(base);
      const photo = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 0.68),
        new THREE.MeshBasicMaterial({ color: cardCols[i % cardCols.length]!, fog: false }),
      );
      photo.position.set(-0.5, 0, 0.02);
      card.add(photo);
      const sunDot = new THREE.Mesh(
        new THREE.CircleGeometry(0.11, 20),
        new THREE.MeshBasicMaterial({ color: "#ffe9c4", fog: false }),
      );
      sunDot.position.set(-0.62, 0.16, 0.025);
      card.add(sunDot);
      for (let line = 0; line < 3; line++) {
        const barMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(line === 0 ? 0.78 : 0.62 - line * 0.12, line === 0 ? 0.11 : 0.07),
          new THREE.MeshBasicMaterial({ color: line === 0 ? "#26303c" : "#aab3bd", fog: false }),
        );
        barMesh.position.set(0.38, 0.24 - line * 0.22, 0.02);
        card.add(barMesh);
      }
      card.position.z = 0.1;
      cards.push(card);
      phone.add(card);
    }
    // カードの速度残像(進行方向の後ろへ伸びる半透明の帯)
    const streaks: THREE.Mesh[] = [];
    for (let i = 0; i < COUNT; i++) {
      const streak = new THREE.Mesh(
        new THREE.PlaneGeometry(1.74, 1),
        new THREE.MeshBasicMaterial({ color: cardCols[i % cardCols.length]!, transparent: true, opacity: 0, depthWrite: false, fog: false }),
      );
      streak.position.z = 0.09;
      streaks.push(streak);
      phone.add(streak);
    }
    // カード自体の残像2層(速度に比例して進行方向の後ろへずれるモーションブラー)
    const cardGhosts: THREE.Mesh[][] = [];
    for (let i = 0; i < COUNT; i++) {
      const layers: THREE.Mesh[] = [];
      for (let k = 0; k < 2; k++) {
        const g = new THREE.Mesh(
          new THREE.PlaneGeometry(1.74, CARD_H),
          new THREE.MeshBasicMaterial({
            color: cardCols[i % cardCols.length]!, transparent: true,
            opacity: 0, depthWrite: false, fog: false,
          }),
        );
        g.position.z = 0.085 - k * 0.004;
        layers.push(g);
        phone.add(g);
      }
      cardGhosts.push(layers);
    }
    // 上下の覆い(画面の外へ出たカードを隠す)
    for (const s of [-1, 1]) {
      const cover = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.5, 0.2), S.mat.matte("#22262c"));
      cover.position.set(0, s * 2.05, 0.05);
      phone.add(cover);
    }
    // 指(右上から伸びる指先と軌跡の残像)。離した位置が読める大きさにする
    const finger = new THREE.Group();
    const fingerTip = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), S.mat.ceramic("#e0aa84"));
    fingerTip.scale.set(0.92, 1.3, 0.92);
    fingerTip.castShadow = true;
    finger.add(fingerTip);
    const fingerBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.85, 8, 20), S.mat.ceramic("#e8b48e"));
    fingerBody.position.set(0.34, 0.52, -0.04);
    fingerBody.rotation.z = -0.62;
    fingerBody.castShadow = true;
    finger.add(fingerBody);
    const nail = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 12), S.mat.ceramic("#f4d7c3"));
    nail.scale.set(0.85, 1.15, 0.45);
    nail.position.set(0.03, 0.1, 0.13);
    finger.add(nail);
    S.scene.add(finger);
    // 離した位置に広がる輪(タッチが終わった印)
    const rippleMat = S.track(new THREE.MeshBasicMaterial({
      color: "#ffb056", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide,
    }));
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.37, 48), rippleMat);
    ripple.position.set(-0.17, 3.2, 0.34);
    S.scene.add(ripple);
    const ghosts: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const ghost = new THREE.Mesh(
        new THREE.SphereGeometry(0.11 - i * 0.014, 16, 12),
        new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.4 - i * 0.07, fog: false }),
      );
      ghosts.push(ghost);
      S.scene.add(ghost);
    }
    // 台座
    const stand = S.props.pedestal(0.85, 0.32, "teal");
    stand.position.set(-0.45, 0, -0.15);
    S.scene.add(stand);

    S.camera.fov = 40;
    S.camera.position.set(0.55, 2.35, 5.7);
    S.target.set(-0.25, 2.0, 0);

    const span = COUNT * (CARD_H + GAP);
    let velocity = 0;
    let phaseLabel = "";
    return {
      update(t, on) {
        const local = ((t % LOOP) + LOOP) % LOOP;
        const sc = scrollAt(local, on);
        velocity = sc.velocity;
        phaseLabel = sc.phase;
        for (let i = 0; i < COUNT; i++) {
          // カードは下から上へ流れ、上端を過ぎたら下へ回る
          let y = 1.05 - i * (CARD_H + GAP) + sc.offset;
          y = ((y + span / 2) % span + span) % span - span / 2;
          cards[i]!.position.y = y;
          cards[i]!.visible = Math.abs(y) < 1.95;
          // 残像の長さと濃さは実速度に比例する(off の遅い初速では短い)
          const len = Math.min(Math.abs(sc.velocity) * 0.3, 1.35);
          const streak = streaks[i]!;
          streak.scale.y = Math.max(len, 0.001);
          streak.position.y = y - CARD_H / 2 - len / 2 + 0.06;
          (streak.material as THREE.MeshBasicMaterial).opacity =
            Math.min(Math.abs(sc.velocity) / FLICK_V, 1) * 0.5;
          streak.visible = cards[i]!.visible && len > 0.03;
          // 残像カードは速度ぶんだけ後ろ(下)へずれ、速いほど濃い
          const blur = Math.min(Math.abs(sc.velocity) * 0.16, 0.55);
          cardGhosts[i]!.forEach((g, k) => {
            g.position.y = y - blur * (k + 1);
            (g.material as THREE.MeshBasicMaterial).opacity =
              Math.min(Math.abs(sc.velocity) / FLICK_V, 1) * (k === 0 ? 0.34 : 0.18);
            g.visible = cards[i]!.visible && blur > 0.04;
          });
        }
        // 指はフリックの間だけ画面に触れ、離れると横へ退く
        if (local < RELEASE_T) {
          const u = clamp(local / RELEASE_T);
          const fy = lerp(-0.9, 1.15, u * u) + 2.05;
          finger.position.set(-0.17, fy, 0.42);
          finger.visible = true;
          for (let i = 0; i < ghosts.length; i++) {
            const gu = clamp(u - (i + 1) * 0.045);
            ghosts[i]!.visible = true;
            (ghosts[i]!.material as THREE.MeshBasicMaterial).opacity = 0.42 - i * 0.07;
            ghosts[i]!.position.set(-0.17, lerp(-0.9, 1.15, gu * gu) + 2.05, 0.4);
          }
          rippleMat.opacity = 0;
        } else {
          // 離した直後は指先がその場近くに残り、軌跡の残像と輪が離した位置を示す
          const away = smoothstep(RELEASE_T + 0.25, RELEASE_T + 1.1, local);
          finger.position.set(-0.17 + away * 1.7, 3.2 - away * 0.45, 0.42 + away * 0.45);
          finger.visible = away < 1;
          const trailFade = Math.max(0, 1 - (local - RELEASE_T) / 1.1);
          ghosts.forEach((g, i) => {
            const gu = clamp(1 - (i + 1) * 0.045);
            g.visible = trailFade > 0.02;
            g.position.set(-0.17, lerp(-0.9, 1.15, gu * gu) + 2.05, 0.4);
            (g.material as THREE.MeshBasicMaterial).opacity = (0.42 - i * 0.07) * trailFade;
          });
          const rip = clamp((local - RELEASE_T) / 0.9);
          ripple.scale.setScalar(0.5 + rip * 1.7);
          rippleMat.opacity = (1 - rip) * 0.85;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "離した速度が初速になる(慣性)" : "離すと決まった遅い速度に落ちる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `${phaseLabel} · スクロール速度 ${fmt.num(velocity)} /s`,
          ],
        };
      },
      select: [phone],
    };
  },
};
export default demo;
