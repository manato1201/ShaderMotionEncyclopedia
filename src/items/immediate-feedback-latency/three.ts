// 押した瞬間の反応・即時フィードバック(Three.js)
// スマホの送信ボタン。押下から完了まで 3 秒かかる処理でも、
// on は押した瞬間にボタンが沈み、波紋と進行バーで「受理」を即座に返す。
// off は完了のチェックが出るまで無反応で、押せたかどうか分からない。
import * as THREE from "three";
import { clamp, ease, keyframes, phase, smoothstep } from "../../kit/math";

export const LOOP = 6;
export const PRESS_T = 0.6;
export const DONE_T = 3.6;

export type FeedbackState = { progress: number; acceptedMs: number; phaseLabel: string };
export function feedbackState(t: number, on: boolean): FeedbackState {
  const lt = phase(t, LOOP) * LOOP;
  const progress = clamp((lt - PRESS_T) / (DONE_T - PRESS_T));
  return {
    progress: on ? progress : lt >= DONE_T ? 1 : 0,
    acceptedMs: on ? 16 : (DONE_T - PRESS_T) * 1000,
    phaseLabel: lt < PRESS_T ? "押下前" : lt < DONE_T ? "処理中" : lt < 5.2 ? "完了" : "リセット",
  };
}

function roundedPanel(w: number, h: number, r: number, mat: THREE.Material): THREE.Mesh {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function createPhoneUi() {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: "#1c1f24", roughness: 0.4, metalness: 0.4 });
  const screenMat = new THREE.MeshStandardMaterial({ color: "#eef1f4", roughness: 0.35 });
  const inkMat = new THREE.MeshStandardMaterial({ color: "#3a4149", roughness: 0.6 });
  const faintMat = new THREE.MeshStandardMaterial({ color: "#c3cad2", roughness: 0.6 });

  const phone = roundedPanel(1.7, 3.3, 0.18, bodyMat);
  phone.position.y = 1.75;
  group.add(phone);
  const screen = roundedPanel(1.52, 3.12, 0.13, screenMat);
  screen.position.set(0, 1.75, 0.095);
  group.add(screen);

  // 本文の行(テキストの代わりのバー)
  for (let i = 0; i < 4; i++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(1.15 - (i % 2) * 0.35, 0.07, 0.02), faintMat);
    line.position.set(-0.08 - (i % 2) * 0.17, 2.95 - i * 0.24, 0.2);
    group.add(line);
  }
  const title = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.11, 0.02), inkMat);
  title.position.set(-0.32, 3.28, 0.2);
  group.add(title);

  // 送信ボタン
  const buttonMat = new THREE.MeshStandardMaterial({
    color: "#2563eb", roughness: 0.4, emissive: new THREE.Color("#2563eb"), emissiveIntensity: 0.25,
  });
  const button = roundedPanel(1.24, 0.42, 0.21, buttonMat);
  button.position.set(0, 1.28, 0.2);
  group.add(button);
  const buttonLabel = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.02),
    new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 }));
  buttonLabel.position.set(0, 1.28, 0.31);
  group.add(buttonLabel);

  // 押下の波紋
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.3, 0.36, 48),
    new THREE.MeshBasicMaterial({ color: "#2563eb", transparent: true, opacity: 0, side: THREE.DoubleSide }),
  );
  ripple.position.set(0, 1.28, 0.34);
  group.add(ripple);

  // 進行バー
  const barBg = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.07, 0.02), faintMat);
  barBg.position.set(0, 0.92, 0.2);
  group.add(barBg);
  const barGeo = new THREE.BoxGeometry(1.24, 0.07, 0.025);
  barGeo.translate(0.62, 0, 0);
  const bar = new THREE.Mesh(barGeo, new THREE.MeshStandardMaterial({
    color: "#3fd8c7", roughness: 0.4, emissive: new THREE.Color("#3fd8c7"), emissiveIntensity: 0.7,
  }));
  bar.position.set(-0.62, 0.92, 0.2);
  bar.scale.x = 0.0001;
  group.add(bar);

  // 完了チェック
  const check = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.21, 40),
    new THREE.MeshStandardMaterial({
      color: "#1f9d66", roughness: 0.4, emissive: new THREE.Color("#1f9d66"), emissiveIntensity: 0.6,
    }));
  check.add(disc);
  const tickMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 });
  const tick1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.02), tickMat);
  tick1.rotation.z = -0.7; tick1.position.set(-0.06, -0.03, 0.02);
  const tick2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.02), tickMat);
  tick2.rotation.z = 0.65; tick2.position.set(0.05, 0.02, 0.02);
  check.add(tick1, tick2);
  check.position.set(0, 1.28, 0.36);
  check.scale.setScalar(0.0001);
  group.add(check);

  // タップする指先の輪
  const cursor = new THREE.Mesh(
    new THREE.RingGeometry(0.09, 0.115, 36),
    new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.95, side: THREE.DoubleSide }),
  );
  cursor.position.set(0.55, 1.9, 0.45);
  group.add(cursor);

  const pressDepth = keyframes([
    [0, 0], [PRESS_T, 0], [PRESS_T + 0.09, 1, ease.outCubic],
    [PRESS_T + 0.45, 0.25], [DONE_T, 0.25], [DONE_T + 0.2, 0],
  ]);
  return {
    group,
    update(t: number, on: boolean) {
      const lt = phase(t, LOOP) * LOOP;
      const s = feedbackState(t, on);
      // 指先: ボタンへ近づいてタップし、離れる
      const approach = smoothstep(0, PRESS_T, lt);
      const leave = smoothstep(PRESS_T + 0.15, PRESS_T + 0.8, lt);
      cursor.position.set(
        0.55 * (1 - approach) + 0.35 * leave,
        1.9 - 0.62 * approach + 0.5 * leave,
        0.45 - 0.12 * Math.sin(Math.min(1, Math.max(0, (lt - PRESS_T + 0.1) / 0.2)) * Math.PI),
      );
      (cursor.material as THREE.MeshBasicMaterial).opacity = lt > 5.2 ? 0 : 0.95;

      const depth = on ? pressDepth(lt) : 0;
      button.scale.set(1 - depth * 0.045, 1 - depth * 0.1, 1);
      button.position.z = 0.2 - depth * 0.035;
      buttonLabel.position.z = 0.31 - depth * 0.035;
      buttonMat.emissiveIntensity = 0.25 + depth * 0.9;

      const rip = clamp((lt - PRESS_T) / 0.7);
      ripple.scale.setScalar(on && lt >= PRESS_T ? 0.5 + rip * 2.4 : 0.0001);
      (ripple.material as THREE.MeshBasicMaterial).opacity = on ? (1 - rip) * 0.75 : 0;

      bar.scale.x = Math.max(0.0001, s.progress);
      bar.visible = on ? lt >= PRESS_T && lt < 5.2 : lt >= DONE_T && lt < 5.2;

      const donePop = lt >= DONE_T && lt < 5.2
        ? ease.outBack(clamp((lt - DONE_T) / 0.35)) : 0.0001;
      check.scale.setScalar(Math.max(0.0001, donePop));
      button.visible = buttonLabel.visible = lt < DONE_T || lt >= 5.2;
    },
  };
}
