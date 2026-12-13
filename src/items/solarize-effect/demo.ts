/* ソラリゼーション。小さな舞台を撮影用カメラで撮り、その絵に効果を掛けて門形の枠に吊った板へ映す。
   比較の off は「元の色」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { attachFeed, createFeedTarget, createSolarizeEffectMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;
const PANEL_W = 2.4;
const PANEL_H = 1.5;

const demo: Demo = {
  id: "solarize-effect",
  still: 1.0,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 44, focus: new THREE.Vector3(-1, 0.9, -0.6) });

    // 撮られる側: 回転台の上の、明るさの階段と色の球
    const subject = new THREE.Group();
    subject.position.set(-2.1, 0, -0.9);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.04, 0.08, 96), S.mat.matte("graphite"));
    table.position.y = 0.04;
    table.receiveShadow = true;
    const turn = new THREE.Group();
    turn.position.y = 0.08;
    const grays = ["#23262b", "#3c4048", "#5a5f68", "#7d828c", "#a6abb3", "#cfd2d6", "#f0eee8"];
    grays.forEach((hex, i) => {
      const stepBlock = S.props.block(0.2, 0.22 + i * 0.19, 0.42, S.mat.ceramic(hex));
      stepBlock.position.set((i - 3) * 0.22, 0, -0.28);
      turn.add(stepBlock);
    });
    const hues = ["#d94f3d", "#4fae62", "#3a7bd5"];
    hues.forEach((hex, i) => {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 28), S.mat.ceramic(hex));
      ball.position.set((i - 1) * 0.52, 0.3, 0.42);
      ball.castShadow = true;
      turn.add(ball);
    });
    const fig = S.props.figure();
    fig.position.set(0.72, 0, 0.28);
    fig.scale.setScalar(0.72);
    turn.add(fig);
    subject.add(table, turn);
    S.scene.add(subject, S.props.mark(1.25, "amber").translateX(-2.1).translateZ(-0.9));

    // 撮影用カメラと、その位置のカメラの小道具
    const look = new THREE.Vector3(-2.1, 0.9, -0.9);
    const camPos = new THREE.Vector3(-0.7, 1.35, 1.7);
    const feedCam = new THREE.PerspectiveCamera(34, PANEL_W / PANEL_H, 0.1, 40);
    feedCam.position.copy(camPos);
    feedCam.lookAt(look);
    const rig = new THREE.Group();
    rig.position.copy(camPos);
    rig.lookAt(look);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.26), S.mat.matte("ink"));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 32), S.mat.metal("graphite"));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.18;
    const tally = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 8), S.mat.glow("amber", 3));
    tally.position.set(0.07, 0.09, 0.1);
    rig.add(body, lens, tally);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, camPos.y - 0.1, 12), S.mat.metal("graphite"));
    pole.position.set(camPos.x, (camPos.y - 0.1) / 2, camPos.z);
    S.scene.add(rig, pole);

    // 枠に吊った板(ここに効果を掛けた絵が映る)
    const target = S.track(createFeedTarget(320, 200));
    const mat = S.track(createSolarizeEffectMaterial(target));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const gantry = S.props.gantry(PANEL_W + 0.5, 2.55, "amber");
    gantry.position.set(1.0, 0, -0.2);
    gantry.rotation.y = -0.22;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W, PANEL_H), mat);
    panel.position.set(0, 1.5, 0.02);
    const back = S.props.block(PANEL_W + 0.08, PANEL_H + 0.08, 0.03, S.mat.matte("ink"));
    back.position.set(0, 1.5 - (PANEL_H + 0.08) / 2, -0.01);
    gantry.add(panel, back);
    for (const x of [-PANEL_W * 0.4, PANEL_W * 0.4]) {
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 8), S.mat.metal("stone"));
      wire.position.set(x, 1.5 + PANEL_H / 2 + 0.15, 0);
      gantry.add(wire);
    }
    S.scene.add(gantry);
    attachFeed(panel, { camera: feedCam, target, hide: [panel, rig] });

    S.camera.fov = 36;
    S.camera.position.set(0.7, 1.85, 5.7);
    S.target.set(0.0, 1.25, -0.4);

    return {
      update(t, on) {
        turn.rotation.y = (t / LOOP) * TAU;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "明るい成分だけ折り返す" : "元の色",
          lines: [
            on ? `threshold ${fmt.num(u.uThreshold!.value, 2)} · amount ${fmt.num(u.uAmount!.value, 2)}` : "元のまま",
            "回転台 8s / 1 周 · 絵 320 × 200",
          ],
        };
      },
      select: [panel],
      uniforms: [
        { key: "uThreshold", label: "折り返すしきい値", min: 0.2, max: 0.8, step: 0.01, value: 0.5, digits: 2, apply: (v) => (u.uThreshold!.value = v) },
        { key: "uAmount", label: "折り返しの混ぜ具合", min: 0, max: 1, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
