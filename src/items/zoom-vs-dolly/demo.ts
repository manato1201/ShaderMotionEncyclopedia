/* ズームとドリーの違い。被写体の倍率 ×1.70 を両方で揃え、前後の柱の育ち方の差を見せる。
   比較の off は「ズーム(距離は固定)」、on は「ドリー(画角は固定)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  apparentRatio,
  applyDolly,
  applyZoom,
  cameraState,
  zoomVsDollyProgress,
  type ZoomVsDolly,
} from "./three";
import type { Demo } from "../../demos/types";

/** 手前の柱と奥の柱の奥行き(HUD の倍率もこの位置で計算する) */
const FRONT_Z = 1.0;
const BACK_Z = -4.0;

const demo: Demo = {
  id: "zoom-vs-dolly",
  still: 3.2,
  setup(S) {
    S.studio({
      keyAzimuth: -50,
      keyElevation: 42,
      fogNear: 9,
      fogFar: 30,
      shadowExtent: 8,
      focus: new THREE.Vector3(0, 0, -1.5),
    });

    // 主役
    const fig = S.props.figure("bone");
    S.scene.add(fig, S.props.mark(0.55, "teal"));

    // 前後の柱: 柱を手前と奥に置き、大きさの比の変化を読ませる(奥は少し背が高い)
    for (const x of [-0.9, 0.9]) {
      const c = S.props.column(3.0);
      c.position.set(x, 0, FRONT_Z);
      S.scene.add(c);
    }
    for (const z of [-2.0, BACK_Z]) {
      for (const x of [-1.25, 1.25]) {
        const c = S.props.column(3.2);
        c.position.set(x, 0, z);
        S.scene.add(c);
      }
    }
    // 奥の目印(遠い物ほどドリーで育ちにくいことを見せる)
    const far = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.035, 16, 128),
      S.mat.glow("teal", 2.4),
    );
    far.position.set(0, 1.6, -5.2);
    S.scene.add(far);

    const cfg: ZoomVsDolly = {
      subject: new THREE.Vector3(0, 0.95, 0),
      direction: new THREE.Vector3(0, 0.07, 1).normalize(),
      fovDeg: 46,
      frameHeight: 3.0,
      magnification: 1.7,
    };
    S.target.copy(cfg.subject);
    applyDolly(S.camera, cfg, 0);

    return {
      update(t, on) {
        const u = zoomVsDollyProgress(t);
        if (on) applyDolly(S.camera, cfg, u);
        else applyZoom(S.camera, cfg, u);
        S.target.copy(cfg.subject);
      },
      hud(t, on) {
        const u = zoomVsDollyProgress(t);
        const s = cameraState(cfg, u, on);
        return {
          tag: on ? "ドリー(画角は固定、カメラが寄る)" : "ズーム(距離は固定、画角を狭める)",
          lines: [
            `FOV ${fmt.deg(s.fov, 1)} · DIST ${fmt.num(s.distance)} · 被写体 ×${fmt.num(s.magnification)}`,
            `手前の柱 ×${fmt.num(apparentRatio(cfg, FRONT_Z, u, on))} · 奥の柱 ×${fmt.num(apparentRatio(cfg, BACK_Z, u, on))}`,
          ],
        };
      },
      select: [fig],
      backstage: {
        position: new THREE.Vector3(-8.5, 5.5, 7.5),
        target: new THREE.Vector3(0, 1, -1.5),
      },
    };
  },
};
export default demo;
