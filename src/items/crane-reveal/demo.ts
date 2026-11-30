/* クレーンで見せる: 正面の壁の向こうに、台座の上の作品と柱の半円が隠れている。
   on はカメラが上がりながら俯き、壁越しに全体を見せる。off は高さを変えずに見る点だけを移す(壁しか見えない)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  applyCrane,
  applyTiltOnly,
  craneProgress,
  depressionDeg,
  type Crane,
} from "./three";
import type { Demo } from "../../demos/types";

const C: Crane = {
  from: new THREE.Vector3(0, 1.05, 4.4),
  to: new THREE.Vector3(0, 5.4, 4.8),
  lookFrom: new THREE.Vector3(0, 1.2, 1.6),
  lookTo: new THREE.Vector3(0, 0.9, -0.6),
};

const demo: Demo = {
  id: "crane-reveal",
  still: 3.0,
  setup(S) {
    S.studio({
      keyAzimuth: -35,
      keyElevation: 55,
      shadowExtent: 8,
      focus: new THREE.Vector3(0, 0, -0.6),
    });

    // 手前の壁(天端に細い光の線)
    const wall = S.props.block(7, 2.2, 0.35, S.mat.matte("graphite"));
    wall.position.z = 1.6;
    const crest = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.03, 0.03),
      S.mat.glow("amber", 1.8),
    );
    crest.position.set(0, 2.2, 1.79);
    S.scene.add(wall, crest);

    // 壁の向こう: 台座の上の作品
    const ped = S.props.pedestal(0.7, 0.55, "amber");
    ped.position.z = -0.6;
    const top = ped.userData.top as number;
    const work = new THREE.Group();
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 48, 32),
      S.mat.ceramic("bone"),
    );
    ball.position.y = 0.42;
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.02, 12, 128),
      S.mat.glow("amber", 2.6),
    );
    hoop.position.y = 0.55;
    hoop.rotation.y = 0.6;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.05, 0.12, 16),
      S.mat.metal("stone"),
    );
    stem.position.y = 0.06;
    for (const m of [ball, hoop, stem]) m.castShadow = true;
    work.add(stem, ball, hoop);
    work.position.set(0, top, -0.6);
    const mark = S.props.mark(1.4, "amber");
    mark.position.z = -0.6;
    S.scene.add(ped, work, mark);

    // 作品を囲む柱の半円
    for (let k = 0; k < 7; k++) {
      const a = THREE.MathUtils.degToRad(200 + k * (140 / 6));
      const c = S.props.column(2.9, 0.18);
      c.position.set(Math.cos(a) * 3.2, 0, -0.6 + Math.sin(a) * 3.2);
      S.scene.add(c);
    }

    S.camera.fov = 42;
    applyCrane(S.camera, S.target, C, 0);

    return {
      update(t, on) {
        const u = craneProgress(t);
        if (on) applyCrane(S.camera, S.target, C, u);
        else applyTiltOnly(S.camera, S.target, C, u);
        hoop.rotation.y = 0.6 + (t / 8) * Math.PI * 2;
      },
      hud(t, on) {
        const u = craneProgress(t);
        const cam = new THREE.Vector3().lerpVectors(C.from, C.to, on ? u : 0);
        const look = new THREE.Vector3().lerpVectors(C.lookFrom, C.lookTo, u);
        return {
          tag: on ? "クレーン(上がりながら俯く)" : "高さはそのまま(ティルトだけ)",
          lines: [
            `高さ ${fmt.num(cam.y)} · u ${fmt.num(u)}`,
            `俯角 ${fmt.deg(depressionDeg(cam, look), 1)}`,
          ],
        };
      },
      select: [work],
      backstage: {
        position: new THREE.Vector3(-12, 6.5, 5),
        target: new THREE.Vector3(0, 1.8, 3.5),
      },
    };
  },
};
export default demo;
