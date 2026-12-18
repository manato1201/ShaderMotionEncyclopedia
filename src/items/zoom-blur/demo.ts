/* ズームブラー。小さな街の舞台を撮影用カメラで撮り、その絵に放射状のぼかしを掛けて板へ映す。
   強さが脈打って、突進するような勢いが出る。比較の off は「ぼかしなし」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, hash1, mod } from "../../kit/math";
import { LOOP, attachFeed, createFeedTarget, createZoomBlurMaterial } from "./three";
import type { Demo } from "../../demos/types";

const PANEL_W = 2.6;
const PANEL_H = 1.625;
const demo: Demo = {
  id: "zoom-blur",
  still: 0.75,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 44, focus: new THREE.Vector3(-1.6, 0.9, -0.8) });
    // 撮られる側: 街の通り(建物・街灯・走る人影)
    const subject = new THREE.Group();
    subject.position.set(-2.3, 0, -0.9);
    for (let i = 0; i < 8; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const h = 1.1 + hash1(i, 61) * 1.3;
      const b = S.props.block(0.55, h, 0.55, S.mat.matte(i % 3 === 0 ? "#3d4654" : "#2e3540"));
      b.position.set(side * (0.85 + hash1(i, 62) * 0.25), 0, -Math.floor(i / 2) * 0.75 + 0.4);
      subject.add(b);
      for (let w = 0; w < 6; w++) {
        if (hash1(i * 10 + w, 63) < 0.4) continue;
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.12), S.mat.glow("#ffd9a0", 1.6));
        win.position.set(b.position.x - side * 0.29, 0.35 + w * 0.28, b.position.z + (hash1(w, i) - 0.5) * 0.3);
        win.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        subject.add(win);
      }
    }
    for (const z of [0.3, -0.9, -2.1]) {
      for (const x of [-0.62, 0.62]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.15, 8), S.mat.metal("graphite"));
        pole.position.set(x, 0.57, z);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), S.mat.glow("#ffe2b0", 3));
        lamp.position.set(x, 1.18, z);
        subject.add(pole, lamp);
      }
    }
    const runner = S.props.figure("coral");
    runner.scale.setScalar(0.72);
    subject.add(runner);
    S.scene.add(subject);
    // 撮影用カメラと小道具
    const look = new THREE.Vector3(-2.3, 0.85, -1.6);
    const camPos = new THREE.Vector3(-2.3, 0.95, 1.15);
    const feedCam = new THREE.PerspectiveCamera(42, PANEL_W / PANEL_H, 0.1, 40);
    feedCam.position.copy(camPos);
    feedCam.lookAt(look);
    const rig = new THREE.Group();
    rig.position.copy(camPos);
    rig.lookAt(look);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.17, 0.3), S.mat.matte("ink"));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 24), S.mat.metal("graphite"));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.2;
    rig.add(body, lens);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, camPos.y - 0.1, 10), S.mat.metal("graphite"));
    pole.position.set(camPos.x, (camPos.y - 0.1) / 2, camPos.z);
    S.scene.add(rig, pole);
    // 板(効果を掛けた絵)
    const target = S.track(createFeedTarget(480, 300));
    const mat = S.track(createZoomBlurMaterial(target));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const gantry = S.props.gantry(PANEL_W + 0.5, 2.6, "coral");
    gantry.position.set(1.15, 0, -0.2);
    gantry.rotation.y = -0.2;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W, PANEL_H), mat);
    panel.position.set(0, 1.5, 0.02);
    const back = S.props.block(PANEL_W + 0.08, PANEL_H + 0.08, 0.03, S.mat.matte("ink"));
    back.position.set(0, 1.5 - (PANEL_H + 0.08) / 2, -0.01);
    gantry.add(panel, back);
    S.scene.add(gantry);
    attachFeed(panel, { camera: feedCam, target, hide: [panel, rig] });
    S.camera.fov = 36;
    S.camera.position.set(0.6, 1.9, 5.8);
    S.target.set(-0.2, 1.2, -0.5);
    let strengthNow = 0;
    let strengthMax = 0.32;
    return {
      update(t, on) {
        // 強さは 2 周期で脈打つ(突進の勢い)
        const pulse = 0.55 + 0.45 * Math.sin((t / LOOP) * TAU * 2);
        strengthNow = on ? strengthMax * pulse : 0;
        (mat.uniforms.uStrength as THREE.IUniform<number>).value = strengthNow;
        u.uOn!.value = on ? 1 : 0;
        // 走る人影は通りの奥へ進んで戻る(1 周期)
        const run = 0.5 + 0.5 * Math.sin((t / LOOP) * TAU);
        runner.position.set(0, Math.abs(Math.sin((t / LOOP) * TAU * 6)) * 0.05, 0.5 - run * 1.9);
        runner.rotation.x = 0.18;
      },
      hud(t, on) {
        return {
          tag: on ? "放射状に伸びるズームブラー" : "ぼかしなし",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s`,
            on ? `strength ${fmt.num(strengthNow, 3)} · 読む点 24` : "1 点だけ読む",
          ],
        };
      },
      select: [panel],
      uniforms: [
        { key: "uStrength", label: "ぼかしの長さ(最大)", min: 0, max: 0.6, step: 0.01, value: 0.32, digits: 2, apply: (v) => { /* 脈打ちの最大値として update が使う */ strengthMax = v; } },
      ],
    };
  },
};
export default demo;
