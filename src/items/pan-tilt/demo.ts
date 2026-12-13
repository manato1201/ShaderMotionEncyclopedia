/* 見本: パンとチルト。カメラ位置 (0, 1.7, 7) を固定したまま、見る向きだけを
   パン ±28°・チルト ±12° で振り、横に広い舞台を見渡す。比較の off は「固定」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPanTilt, panTiltAngles, type PanTilt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "pan-tilt",
  still: 1.5,
  setup(S) {
    S.studio({
      keyAzimuth: -50,
      keyElevation: 42,
      fogNear: 12,
      fogFar: 34,
      shadowExtent: 9,
      focus: new THREE.Vector3(0, 1, -2),
    });

    // 横に広い舞台: 左右に並ぶ柱の列と、その上の横梁
    for (const x of [-6.6, -4.4, -2.2, 2.2, 4.4, 6.6]) {
      const c = S.props.column(3.6);
      c.position.set(x, 0, -3);
      S.scene.add(c);
    }
    for (const x of [-5.5, -3.3, 3.3, 5.5]) {
      const c = S.props.column(4.2);
      c.position.set(x, 0, -6);
      S.scene.add(c);
    }
    const beam = S.props.block(13.5, 0.35, 0.5, S.mat.matte("graphite"));
    beam.position.set(0, 3.6, -3);
    S.scene.add(beam);

    // 左右のマネキン(パンで順に画面へ入ってくる)
    const figures: THREE.Group[] = [];
    for (const x of [-3.4, 3.4]) {
      const fig = S.props.figure("bone");
      fig.position.set(x, 0, -0.8);
      const mark = S.props.mark(0.55, "amber");
      mark.position.set(x, 0.003, -0.8);
      S.scene.add(fig, mark);
      figures.push(fig);
    }

    // 手前左右の台(向きが振れても奥との重なりが変わらないことを見せる)
    for (const x of [-5.2, 5.2]) {
      const block = S.props.block(1.6, 0.8, 0.8, S.mat.matte("graphite"));
      block.position.set(x, 0, 1.5);
      S.scene.add(block);
    }

    // 奥中央上の目印
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.04, 16, 128),
      S.mat.glow("amber", 2.4),
    );
    ring.position.set(0, 3.1, -7.5);
    S.scene.add(ring);

    const pt: PanTilt = {
      position: new THREE.Vector3(0, 1.7, 7),
      center: new THREE.Vector3(0, 1.2, -2),
      panDeg: 28,
      tiltDeg: 12,
      tiltPhase: -Math.PI / 2,
      fov: 42,
      loop: 6,
    };
    applyPanTilt(S.camera, S.target, 0, pt, true);

    return {
      update(t, on) {
        applyPanTilt(S.camera, S.target, t, pt, on);
      },
      hud(t, on) {
        const angles = on ? panTiltAngles(t, pt) : { pan: 0, tilt: 0 };
        return {
          tag: on ? "首を振るように向きだけ変える" : "固定",
          lines: [
            `パン角 ${fmt.deg(angles.pan, 1)} · チルト角 ${fmt.deg(angles.tilt, 1)}`,
            "カメラ位置 (0, 1.7, 7) 固定",
          ],
        };
      },
      select: figures,
      backstage: {
        position: new THREE.Vector3(-10, 7, 9),
        target: new THREE.Vector3(0, 1, -2),
      },
    };
  },
};
export default demo;
