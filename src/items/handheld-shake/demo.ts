/* 手持ちの揺れ。マネキンの胸から上に寄ったカメラに、周期的な fBm で位置・向き・傾きの小さな揺れを足す。
   後ろの水平な光の帯で傾き(ロール)が、柱で位置の揺れ(手前と奥のずれ)が読める。off は三脚(止まる)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyHandheld, handheldShake, type Handheld } from "./three";
import type { Demo } from "../../demos/types";

const H: Handheld = {
  loop: 8,
  freq: 1.5,
  seed: 7,
  position: new THREE.Vector3(0.018, 0.014, 0.01),
  yaw: 0.5,
  pitch: 0.4,
  roll: 0.8,
  breath: 0.006,
  breathPeriod: 4,
};

const demo: Demo = {
  id: "handheld-shake",
  still: 2.6,
  setup(S) {
    S.studio({
      keyAzimuth: -45,
      keyElevation: 40,
      fogNear: 6,
      fogFar: 22,
      focus: new THREE.Vector3(0, 0, -1),
    });

    const fig = S.props.figure("bone");
    fig.rotation.y = 0.35;
    S.scene.add(fig);
    // 背景: 柱の列と、水平の目安になる光の帯
    for (let k = 0; k < 5; k++) {
      const c = S.props.column(3.4);
      c.position.set(-2.6 + k * 1.3, 0, -3.2 - (k % 2) * 0.9);
      S.scene.add(c);
    }
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(9, 0.035, 0.035),
      S.mat.glow("amber", 2.2),
    );
    bar.position.set(0, 1.62, -5.2);
    S.scene.add(bar);
    const wall = S.props.block(10, 3.2, 0.2, S.mat.matte("graphite"));
    wall.position.set(0, 0, -5.45);
    S.scene.add(wall);

    const base = {
      position: new THREE.Vector3(0.55, 1.5, 2.05),
      target: new THREE.Vector3(0, 1.38, 0),
    };
    S.camera.fov = 30;
    S.camera.position.copy(base.position);
    S.target.copy(base.target);

    return {
      update(t, on) {
        applyHandheld(S.camera, S.target, base, H, t, on ? 1 : 0);
      },
      hud(t, on) {
        const s = handheldShake(H, t);
        const k = on ? 1 : 0;
        const mm = (v: number) => `${(v * 1000 * k).toFixed(1)}mm`;
        return {
          tag: on ? "手持ち(周期的な fBm の小さな揺れ)" : "三脚(止まる)",
          lines: [
            `ΔX ${mm(s.offset.x)} · ΔY ${mm(s.offset.y)} · ΔZ ${mm(s.offset.z)}`,
            `YAW ${fmt.deg(THREE.MathUtils.radToDeg(s.yaw * k), 2)} · PITCH ${fmt.deg(THREE.MathUtils.radToDeg(s.pitch * k), 2)} · ROLL ${fmt.deg(THREE.MathUtils.radToDeg(s.roll * k), 2)}`,
          ],
        };
      },
      select: [fig],
      backstage: {
        position: new THREE.Vector3(4.5, 3.2, 4.2),
        target: new THREE.Vector3(0, 1.1, -1),
      },
    };
  },
};
export default demo;
