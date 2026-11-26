/* 見本: 振り子の波。門形の枠に 12 本の振り子を吊り、長さを少しずつ変えて、12 秒で波 → 二列 → ばらばら → 再びそろう。
   比較の off は「長さをそろえる(全部同じ周期)」。 */
import * as THREE from "three";
import { fmt } from "../kit/hud";
import {
  createPendulumWave,
  pendulumAngle,
  pendulumLength,
  type PendulumWave,
} from "../methods/pendulum-wave/three";
import type { Demo } from "./types";

const P: PendulumWave = {
  count: 12,
  loop: 12,
  baseCycles: 14,
  amplitudeDeg: 22,
  spacing: 0.3,
  longest: 1.6,
};

const demo: Demo = {
  id: "pendulum-wave",
  still: 3.1,
  setup(S) {
    S.studio({
      keyAzimuth: -30,
      keyElevation: 62,
      focus: new THREE.Vector3(0, 0.8, 0),
    });
    const frame = S.props.gantry(P.count * P.spacing + 0.5, 2.45, "teal");
    S.scene.add(frame);
    const barY = frame.userData.barY as number;

    const wave = createPendulumWave(
      P,
      S.mat.ceramic("bone"),
      S.mat.metal("stone"),
      0.085,
    );
    wave.group.position.y = barY;
    S.scene.add(wave.group);
    // 足元の帯(振れる範囲の目安)
    const band = new THREE.Mesh(
      new THREE.PlaneGeometry(P.count * P.spacing + 0.2, 1.3),
      S.mat.matte("graphite"),
    );
    band.rotation.x = -Math.PI / 2;
    band.position.y = 0.004;
    band.receiveShadow = true;
    S.scene.add(band);

    S.camera.fov = 36;
    S.camera.position.set(-2.9, 3.5, 4.6);
    S.target.set(0.2, 1.05, 0);

    return {
      update(t, on) {
        wave.update(t, on ? 1 : 0);
      },
      hud(t, on) {
        const spread = on ? 1 : 0;
        const a0 = pendulumAngle(P, 0, t, spread),
          aN = pendulumAngle(P, P.count - 1, t, spread);
        return {
          tag: on ? "長さを少しずつ変える(波)" : "長さをそろえる(全部同じ周期)",
          lines: [
            on
              ? `f = (${P.baseCycles} + i) / ${P.loop}s · L = ${fmt.num(pendulumLength(P, 0))}〜${fmt.num(pendulumLength(P, P.count - 1))}`
              : `f = ${P.baseCycles} / ${P.loop}s · L = ${fmt.num(P.longest)}`,
            `θ0 ${fmt.deg(THREE.MathUtils.radToDeg(a0), 1)} · θ${P.count - 1} ${fmt.deg(THREE.MathUtils.radToDeg(aN), 1)}`,
          ],
        };
      },
      select: [wave.group],
      backstage: {
        position: new THREE.Vector3(6.5, 4.2, -5.5),
        target: new THREE.Vector3(0.8, 1.2, 1.5),
      },
    };
  },
};
export default demo;
