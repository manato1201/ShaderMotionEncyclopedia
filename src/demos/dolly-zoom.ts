/* 見本: ドリーズーム。立ち位置のマネキンの大きさを保ったまま画角を 58° → 16° に変え、
   後ろの柱の列だけが迫ってくる。比較の off は「ズームだけ(距離は固定)」。 */
import * as THREE from "three";
import { fmt } from "../kit/hud";
import {
  applyDollyZoom,
  applyZoomOnly,
  distanceForFov,
  dollyZoomProgress,
  type DollyZoom,
} from "../methods/dolly-zoom/three";
import type { Demo } from "./types";

const demo: Demo = {
  id: "dolly-zoom",
  still: 2.2,
  setup(S) {
    S.studio({
      keyAzimuth: -50,
      keyElevation: 42,
      fogNear: 10,
      fogFar: 34,
      shadowExtent: 9,
      focus: new THREE.Vector3(0, 0, -4),
    });

    // 主役
    const fig = S.props.figure("bone");
    S.scene.add(fig, S.props.mark(0.55, "amber"));

    // 背景: 左右に並ぶ柱と、奥の門
    for (let k = 0; k < 7; k++) {
      const z = -2.2 - k * 2.4;
      for (const x of [-2.1, 2.1]) {
        const c = S.props.column(3.4);
        c.position.set(x, 0, z);
        S.scene.add(c);
      }
    }
    const lintel = S.props.block(5, 0.35, 0.5, S.mat.matte("graphite"));
    lintel.position.set(0, 3.4, -2.2 - 6 * 2.4);
    S.scene.add(lintel);
    // 奥の目印(遠くの物ほど大きく変わることを見せる)
    const far = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.04, 16, 128),
      S.mat.glow("amber", 2.4),
    );
    far.position.set(0, 1.9, -2.2 - 6 * 2.4 - 0.4);
    S.scene.add(far);

    const dz: DollyZoom = {
      subject: new THREE.Vector3(0, 1.05, 0),
      direction: new THREE.Vector3(0.12, 0.08, 1).normalize(),
      frameHeight: 2.3,
      fovFrom: 58,
      fovTo: 16,
    };
    S.target.copy(dz.subject);
    applyDollyZoom(S.camera, dz, 0);

    return {
      update(t, on) {
        const u = dollyZoomProgress(t);
        if (on) applyDollyZoom(S.camera, dz, u);
        else applyZoomOnly(S.camera, dz, u);
        S.target.copy(dz.subject);
      },
      hud(t, on) {
        const u = dollyZoomProgress(t);
        const fov = THREE.MathUtils.lerp(dz.fovFrom, dz.fovTo, u);
        const d = on
          ? distanceForFov(dz.frameHeight, fov)
          : distanceForFov(dz.frameHeight, dz.fovFrom);
        const visible = 2 * d * Math.tan(THREE.MathUtils.degToRad(fov) / 2);
        return {
          tag: on ? "ドリーズーム(距離と画角を連動)" : "ズームだけ(距離は固定)",
          lines: [
            `FOV ${fmt.deg(fov, 1)} · DIST ${fmt.num(d)}`,
            `被写体の位置の高さ ${fmt.num(visible)}${on ? "(一定)" : ""}`,
          ],
        };
      },
      select: [fig],
      backstage: {
        position: new THREE.Vector3(-9.5, 6.5, 7.5),
        target: new THREE.Vector3(0, 1, -2.5),
      },
    };
  },
};
export default demo;
