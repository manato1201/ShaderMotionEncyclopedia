/* 砕けて飛び散る。前もって 24 個に分けておいた角丸の箱が 1.0s に破裂し、破片が放物線で飛んで回りながら落ち、平らに着いて滑って止まる。
   6.0〜7.5s で巻き戻して元の箱に戻る(8s)。off は同じ勢いで箱が一体のまま跳ね、平らに着いて止まる。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { smoothstep } from "../../kit/math";
import { pieceState, splitBox, type Piece, type Shatter } from "./three";
import type { Demo } from "../../demos/types";

const BURST = 1.0;
const SH: Shatter = {
  size: new THREE.Vector3(0.9, 0.9, 0.9),
  count: 24,
  seed: 5,
  gravity: 9.8,
  origin: new THREE.Vector3(0, 0.2, 0),
  speed: [1.4, 2.6],
  lift: 2.2,
  slide: 0.3,
  friction: 5,
};
/** 破裂からの経過時間。6.0〜7.5s で 0 へ巻き戻す */
const tauAt = (t: number) => {
  const full = 6.0 - BURST;
  if (t < BURST) return 0;
  if (t < 6.0) return t - BURST;
  return full * (1 - smoothstep(6.0, 7.5, t));
};

const demo: Demo = {
  id: "shatter-burst",
  still: 1.32,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 55, shadowExtent: 6, focus: new THREE.Vector3(0, 0, 0) });
    const pieces = splitBox(SH);
    const mat = S.mat.ceramic("bone");
    const meshes = pieces.map((p) => {
      const m = new THREE.Mesh(new RoundedBoxGeometry(p.half.x * 2 - 0.006, p.half.y * 2 - 0.006, p.half.z * 2 - 0.006, 2, 0.012), mat);
      m.castShadow = m.receiveShadow = true;
      S.scene.add(m);
      return m;
    });
    // off: 箱が一体のまま(同じ勢いで真上寄りに跳ね、90° 回って着地)
    const whole: Piece = {
      center: new THREE.Vector3(0, SH.size.y / 2, 0),
      half: SH.size.clone().multiplyScalar(0.5),
      velocity: new THREE.Vector3(0.6, SH.lift + 0.6, 0.2),
      axis: 2,
      turns: 1,
    };
    const body = S.props.block(SH.size.x, SH.size.y, SH.size.z, mat);
    body.geometry.translate(0, -SH.size.y / 2, 0); // 中心を原点に
    S.scene.add(body);
    // 破裂の瞬間に床に広がる輪
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 96).rotateX(-Math.PI / 2), S.track(new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true })));
    ring.position.y = 0.004;
    S.scene.add(ring);
    const pos = new THREE.Vector3(), q = new THREE.Quaternion();

    S.camera.fov = 38;
    S.camera.position.set(2.6, 2.4, 4.6);
    S.target.set(0, 0.45, 0);

    return {
      update(t, on) {
        const tau = tauAt(t);
        meshes.forEach((m, i) => {
          pieceState(SH, pieces[i]!, tau, pos, q);
          m.position.copy(pos);
          m.quaternion.copy(q);
          m.visible = on;
        });
        pieceState(SH, whole, tau, pos, q);
        body.position.copy(pos);
        body.quaternion.copy(q);
        body.visible = !on;
        const u = THREE.MathUtils.clamp((t - BURST) / 0.6, 0, 1);
        ring.visible = on && u > 0 && u < 1;
        ring.scale.setScalar(0.3 + u * 2.4);
        (ring.material as THREE.MeshBasicMaterial).opacity = 1 - u;
      },
      hud(t, on) {
        const tau = tauAt(t);
        return {
          tag: on ? "前もって分けた破片が放物線で飛ぶ" : "一体のまま跳ねる",
          lines: [`破裂から ${fmt.sec(tau)} · g ${SH.gravity}`, on ? `破片 ${SH.count} 個 · 初速 ${SH.speed[0]}〜${SH.speed[1]} + 上 ${SH.lift}` : "1 個 · 着地で 90° 回る"],
        };
      },
      backstage: { position: new THREE.Vector3(-4.8, 4.2, 4.6), target: new THREE.Vector3(0, 0.4, 0) },
    };
  },
};
export default demo;
