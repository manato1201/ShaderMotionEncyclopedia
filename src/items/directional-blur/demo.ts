/* 方向ブラー。色とりどりの小舞台を撮影用カメラで撮り、その絵に効果を掛けて板へ映す。比較の off は「ぼかしなし」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { attachFeed, createFeedTarget, createDirectionalBlurMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;
const PANEL_W = 3.3;
const PANEL_H = 2.06;

const demo: Demo = {
  id: "directional-blur",
  still: 1.0,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 46, focus: new THREE.Vector3(-0.6, 0.9, -0.4) });
    // 撮られる側: 回転台の上の果物色の球・マネキン・柱
    const subject = new THREE.Group();
    subject.position.set(-2.35, 0, -0.8);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.99, 0.08, 64), S.mat.matte("graphite"));
    table.position.y = 0.04;
    table.receiveShadow = true;
    const turn = new THREE.Group();
    turn.position.y = 0.08;
    const fig = S.props.figure("#3f7fbf");
    fig.position.set(-0.3, 0, -0.25);
    fig.scale.setScalar(0.82);
    turn.add(fig);
    const fruitColors = ["#d63a2f", "#f08c1e", "#2fae72", "#7a4fd0", "#e8c832"];
    fruitColors.forEach((c, i) => {
      const a = (i / fruitColors.length) * TAU;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 22), S.mat.ceramic(c));
      ball.position.set(Math.cos(a) * 0.55, 0.17, Math.sin(a) * 0.55);
      ball.castShadow = true;
      turn.add(ball);
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 10), S.mat.matte("#2e7d46"));
      leaf.position.set(Math.cos(a) * 0.55, 0.4, Math.sin(a) * 0.55);
      turn.add(leaf);
    });
    const column = S.props.column(1.5, 0.12);
    column.position.set(0.62, 0, -0.45);
    turn.add(column);
    subject.add(table, turn);
    S.scene.add(subject);
    // 撮影用カメラと、その位置のカメラの小道具
    const look = new THREE.Vector3(-2.35, 0.8, -0.8);
    const camPos = new THREE.Vector3(-1.35, 1.25, 0.85);
    const feedCam = new THREE.PerspectiveCamera(36, PANEL_W / PANEL_H, 0.1, 40);
    feedCam.position.copy(camPos);
    feedCam.lookAt(look);
    const rig = new THREE.Group();
    rig.position.copy(camPos);
    rig.lookAt(look);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.26), S.mat.matte("ink"));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 24), S.mat.metal("graphite"));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.18;
    rig.add(body, lens);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, camPos.y - 0.1, 10), S.mat.metal("graphite"));
    pole.position.set(camPos.x, (camPos.y - 0.1) / 2, camPos.z);
    S.scene.add(rig, pole);
    // 枠に吊った板(ここに効果を掛けた絵が映る)
    const target = S.track(createFeedTarget(384, 240));
    const mat = S.track(createDirectionalBlurMaterial(target));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const gantry = S.props.gantry(PANEL_W + 0.5, 2.9, "amber");
    gantry.position.set(0.75, 0, -0.25);
    gantry.rotation.y = -0.2;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W, PANEL_H), mat);
    panel.position.set(0, 1.62, 0.02);
    const back = S.props.block(PANEL_W + 0.08, PANEL_H + 0.08, 0.03, S.mat.matte("ink"));
    back.position.set(0, 1.62 - (PANEL_H + 0.08) / 2, -0.01);
    gantry.add(panel, back);
    S.scene.add(gantry);
    attachFeed(panel, { camera: feedCam, target, hide: [panel, rig] });
    S.camera.fov = 36;
    S.camera.position.set(0.45, 1.85, 5.0);
    S.target.set(0.1, 1.3, -0.4);
    return {
      update(t, on) {
        turn.rotation.y = (t / LOOP) * TAU;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "横方向へ流れる筋" : "ぼかしなし",
          lines: [
            on ? `length ${fmt.num(u.uLengthPx!.value, 0)} px · angle ${fmt.deg(u.uAngle!.value * 180 / Math.PI)}` : "1 点だけ読む",
            "読む点 17 点 · 絵 384 × 240",
          ],
        };
      },
      select: [panel],
      uniforms: [
        { key: "uLengthPx", label: "筋の長さ", min: 0, max: 48, step: 2, value: 42, unit: "px", digits: 0, apply: (v) => (u.uLengthPx!.value = v) },
        { key: "uAngle", label: "方向", min: -1.57, max: 1.57, step: 0.05, value: 0, unit: "rad", digits: 2, apply: (v) => (u.uAngle!.value = v) },
      ],
    };
  },
};
export default demo;
