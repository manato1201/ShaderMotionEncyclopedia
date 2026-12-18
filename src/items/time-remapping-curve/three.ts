// タイムリマップ(スローと早送り)(Three.js)
// 跳ねるボールの映像を、再生時刻から素材時刻への写像で再生する。
// on は着地の直前でほぼ止まるスロー、そこから早送り、少し巻き戻し、
// 最後は2.75倍で素材の終わりへ追いつく。残像の間隔でも速度の変化が読める。
// off は素材時刻がそのまま流れる通常再生。
import * as THREE from "three";
import { clamp, ease, keyframes, phase } from "../../kit/math";

export const LOOP = 4;

/** 再生時刻 → 素材時刻の写像(区分線形)。傾きが再生速度 */
const remapCurve = keyframes([
  [0, 0], [1.0, 1.0, ease.linear],
  [2.2, 1.14, ease.linear],   // スロー(0.12 倍)
  [2.8, 2.7, ease.linear],    // 早送り(2.6 倍)
  [3.4, 2.35, ease.linear],   // 巻き戻し(-0.58 倍)
  [4.0, 4.0, ease.linear],    // 2.75倍で素材の終わりへ追いつく
]);

export function sourceTime(t: number, on: boolean): number {
  const lt = phase(t, LOOP) * LOOP;
  return on ? remapCurve(lt) : lt;
}
export function playSpeed(t: number, on: boolean): number {
  if (!on) return 1;
  const e = 0.01;
  const lt = phase(t, LOOP) * LOOP;
  const a = remapCurve(clamp(lt - e, 0, LOOP));
  const b = remapCurve(clamp(lt + e, 0, LOOP));
  return (b - a) / (2 * e);
}

/** 素材の中のボールの位置(1 秒ごとに跳ねる) */
export function ballPos(tau: number): THREE.Vector3 {
  const x = -2.1 + (tau / LOOP) * 4.2;
  const bounce = Math.abs(Math.sin(tau * Math.PI));
  return new THREE.Vector3(x, 0.32 + bounce * 1.55, 0);
}

export function createRemapBall() {
  const group = new THREE.Group();
  // 跳ねる床と目盛りの柱
  const floorMat = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.85 });
  const runway = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.5), floorMat);
  runway.position.y = 0.07;
  runway.castShadow = runway.receiveShadow = true;
  group.add(runway);
  for (let i = 0; i <= 4; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.07),
      new THREE.MeshStandardMaterial({
        color: "#16181c", emissive: new THREE.Color("#3fd8c7"), emissiveIntensity: 1.2, roughness: 0.6,
      }));
    post.position.set(-2.1 + i * 1.05, 0.39, -0.62);
    group.add(post);
  }
  // スタート台
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 1.1),
    new THREE.MeshStandardMaterial({ color: "#6b4a33", roughness: 0.8 }));
  ramp.position.set(-2.75, 0.75, 0);
  ramp.rotation.z = -0.5;
  group.add(ramp);

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 44, 32),
    new THREE.MeshStandardMaterial({ color: "#ff6f61", roughness: 0.35 }),
  );
  ball.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.025, 10, 48),
    new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.5 }));
  stripe.rotation.x = Math.PI / 2.4;
  ball.add(stripe);
  group.add(ball);

  // 残像(素材時刻を少しずつ戻した位置)
  const ghosts: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const ghost = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 28, 20),
      new THREE.MeshStandardMaterial({
        color: "#ff9a8a", roughness: 0.6, transparent: true, opacity: 0.36 - i * 0.026,
      }),
    );
    group.add(ghost);
    ghosts.push(ghost);
  }

  return {
    group,
    update(t: number, on: boolean) {
      const tau = sourceTime(t, on);
      const p = ballPos(tau);
      ball.position.copy(p);
      ball.rotation.z = -tau * 2.2;
      const squash = 1 - Math.max(0, 1 - Math.abs(Math.sin(tau * Math.PI)) * 4) * 0.35;
      ball.scale.set(2 - squash > 1 ? 1.18 : 1, squash, 1);
      ghosts.forEach((ghost, i) => {
        // 残像は再生時刻を等間隔で戻す。スロー区間では密に、早送りでは疎に並ぶ
        const gt = sourceTime(t - (i + 1) * 0.09, on);
        ghost.visible = t - (i + 1) * 0.09 >= 0;
        if (ghost.visible) ghost.position.copy(ballPos(gt));
      });
    },
  };
}
