/* 中心だけ時間が遅い。光る球体の内側を通るボールと時計だけが
   ゆっくり進み、外側は通常の速さのまま。off はどこでも同じ速さ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const K = 0.84; // 中心での減速の強さ(速度比 1-K)

/** 位相 u→位置の割合。中心(u=0.5)で傾きが最小になる */
function warp(u: number, on: boolean): number {
  if (!on) return u;
  return u + (K / TAU) * Math.sin(TAU * (u - 0.5));
}
function warpSpeed(u: number, on: boolean): number {
  if (!on) return 1;
  return 1 + K * Math.cos(TAU * (u - 0.5));
}

const demo: Demo = {
  id: "local-time-dilation-field",
  still: 3.0,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -40, keyElevation: 44, fogNear: 15, fogFar: 38,
      focus: new THREE.Vector3(0, 1.9, 0),
    });
    // 実験室の壁と床のレーン
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.2), S.mat.matte("#39424e"));
    wall.position.set(0, 2.6, -2.4);
    wall.receiveShadow = true;
    S.scene.add(wall);
    const lanes = [
      { y: 3.05, z: -0.85, color: "#8ecae6" },
      { y: 1.95, z: 0, color: "#ffb056" },
      { y: 0.85, z: 0.85, color: "#a3d97e" },
    ];
    for (const lane of lanes) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.05, 0.3), S.mat.metal("#5a616b"));
      rail.position.set(0, lane.y - 0.24, lane.z);
      rail.receiveShadow = true;
      S.scene.add(rail);
      for (const x of [-4.4, 4.4]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, lane.y - 0.2, 0.09), S.mat.metal("#3a3f47"));
        post.position.set(x, (lane.y - 0.2) / 2, lane.z);
        S.scene.add(post);
      }
    }

    // 時間の遅れる球体(中心レーンを包む)
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: "#7fd4ff", transparent: true, opacity: 0.16, roughness: 0.08,
      metalness: 0, side: THREE.DoubleSide, depthWrite: false,
    });
    S.track(bubbleMat);
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(1.28, 44, 30), bubbleMat);
    bubble.position.set(0, 1.95, 0);
    bubble.renderOrder = 3;
    S.scene.add(bubble);
    const ringMat = S.mat.glow("#3fd8c7", 1.8);
    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.016, 8, 72), ringMat);
      ring.position.copy(bubble.position);
      ring.rotation.set(i * 1.05, i * 0.7, 0);
      rings.push(ring);
      S.scene.add(ring);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), S.mat.glow("#bffcff", 2.6));
    core.position.copy(bubble.position);
    S.scene.add(core);
    // 装置の台座
    const device = S.props.pedestal(0.55, 0.5, "teal");
    device.position.set(0, 0, -1.55);
    S.scene.add(device);
    const emitter = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.55, 20), S.mat.metal("#8d939b"));
    emitter.position.set(0, 0.82, -1.55);
    emitter.rotation.x = 0.5;
    S.scene.add(emitter);

    // ボール(レーンごとに 4 個)。中心レーンだけ球体で遅れる
    type Ball = { mesh: THREE.Mesh; lane: number; offset: number };
    const balls: Ball[] = [];
    for (let li = 0; li < lanes.length; li++) {
      const lane = lanes[li]!;
      for (let i = 0; i < 4; i++) {
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.19, 26, 18),
          li === 1 ? S.mat.glow(lane.color, 1.15) : S.mat.ceramic(lane.color),
        );
        mesh.castShadow = true;
        balls.push({ mesh, lane: li, offset: i / 4 });
        S.scene.add(mesh);
      }
    }

    // 時計: 球体の中(遅い)と外(通常)
    const makeClock = (x: number, y: number, z: number, scale: number) => {
      const g = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 12, 40), S.mat.metal("#c9a24a"));
      const face = new THREE.Mesh(
        new THREE.CircleGeometry(0.34, 40),
        new THREE.MeshBasicMaterial({ color: "#f7f2e2", fog: false }),
      );
      face.position.z = -0.01;
      g.add(rim, face);
      for (let i = 0; i < 12; i++) {
        const tick = new THREE.Mesh(
          new THREE.BoxGeometry(0.02, i % 3 === 0 ? 0.075 : 0.045, 0.01),
          new THREE.MeshBasicMaterial({ color: "#26303c", fog: false }),
        );
        const a = (i / 12) * TAU;
        tick.position.set(Math.sin(a) * 0.27, Math.cos(a) * 0.27, 0.005);
        tick.rotation.z = -a;
        g.add(tick);
      }
      const hour = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.18, 0.012), new THREE.MeshBasicMaterial({ color: "#26303c", fog: false }));
      hour.geometry.translate(0, 0.07, 0);
      hour.position.z = 0.012;
      const minute = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.27, 0.012), new THREE.MeshBasicMaterial({ color: "#26303c", fog: false }));
      minute.geometry.translate(0, 0.11, 0);
      minute.position.z = 0.016;
      const second = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.3, 0.012), new THREE.MeshBasicMaterial({ color: "#c9553e", fog: false }));
      second.geometry.translate(0, 0.1, 0);
      second.position.z = 0.02;
      g.add(hour, minute, second);
      g.position.set(x, y, z);
      g.scale.setScalar(scale);
      S.scene.add(g);
      return { group: g, hour, minute, second };
    };
    const innerClock = makeClock(0, 2.62, 0.62, 0.82);
    const outerClock = makeClock(-3.55, 3.55, -1.9, 1.15);
    const outerClock2 = makeClock(3.55, 3.55, -1.9, 1.15);

    S.camera.fov = 38;
    S.camera.position.set(0.6, 2.5, 6.6);
    S.target.set(0, 1.95, 0);

    let centerSpeed = 1;
    let innerSec = 0;
    let outerSec = 0;
    return {
      update(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        bubble.visible = on;
        core.visible = on;
        for (let i = 0; i < rings.length; i++) {
          rings[i]!.visible = on;
          rings[i]!.rotation.z = t * (0.25 + i * 0.13);
          rings[i]!.rotation.x = i * 1.05 + Math.sin(t * 0.6 + i) * 0.2;
        }
        bubbleMat.opacity = 0.13 + Math.sin(t * (TAU / LOOP) * 3) * 0.035;
        for (const ball of balls) {
          const lane = lanes[ball.lane]!;
          const u = (ph + ball.offset) % 1;
          const isCenter = ball.lane === 1;
          const f = warp(u, on && isCenter);
          const x = -4.5 + f * 9;
          ball.mesh.position.set(x, lane.y, lane.z);
          ball.mesh.rotation.z = -x / 0.19;
          if (isCenter && ball.offset === 0) centerSpeed = warpSpeed(u, on);
        }
        // 時計: 内側は warp した時間で進む
        outerSec = ph * 60;
        innerSec = warp(ph, on) * 60;
        const setClock = (clock: ReturnType<typeof makeClock>, sec: number) => {
          clock.second.rotation.z = -(sec / 60) * TAU;
          clock.minute.rotation.z = -(((sec / 60) % 60) / 60) * TAU - 2.2;
          clock.hour.rotation.z = -(((sec / 3600) % 12) / 12) * TAU - 0.6;
        };
        setClock(innerClock, innerSec);
        setClock(outerClock, outerSec);
        setClock(outerClock2, outerSec);
      },
      hud(t, on) {
        return {
          tag: on ? "球体の中だけ時間が遅い" : "どこでも同じ速さ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on
              ? `中心ボールの速度比 ×${fmt.num(centerSpeed)} · 内側の時計 ${fmt.num(innerSec, 1)}秒 / 外側 ${fmt.num(outerSec, 1)}秒`
              : `速度比 ×1.00 · 時計は内も外も ${fmt.num(outerSec, 1)}秒`,
          ],
        };
      },
      select: [bubble],
    };
  },
};
export default demo;
