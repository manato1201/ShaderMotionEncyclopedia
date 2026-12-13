/* モーションブラー(動きの尾)。小さな舞台を撮影用カメラで撮り、その絵に効果を掛けて門形の枠に吊った板へ映す。
   比較の off は「尾なし(瞬間の絵)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { attachFeed, createFeedTarget, createMotionBlurTrailsMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;
const PANEL_W = 2.4;
const PANEL_H = 1.5;

const demo: Demo = {
  id: "motion-blur-trails",
  still: 0.2,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 44, focus: new THREE.Vector3(-1, 0.9, -0.6) });

    // 撮られる側: レールの上を左右に走る光る球と、止まった柱
    const subject = new THREE.Group();
    subject.position.set(-2.1, 0, -0.9);
    const rail = S.props.block(2.9, 0.07, 0.3, S.mat.metal("graphite"));
    rail.position.y = 0.62;
    subject.add(rail);
    for (const x of [-1.3, 1.3]) {
      const leg = S.props.block(0.12, 0.62, 0.24, S.mat.matte("graphite"));
      leg.position.x = x;
      subject.add(leg);
    }
    for (let i = 0; i < 5; i++) {
      const post = S.props.column(1.15 + (i % 2) * 0.35, 0.1);
      post.position.set(-1.2 + i * 0.6, 0, -0.62);
      subject.add(post);
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.21, 44, 32), S.mat.glow("coral", 2.8));
    ball.position.set(0, 0.95, 0);
    ball.castShadow = true;
    subject.add(ball);
    S.scene.add(subject, S.props.mark(1.55, "coral").translateX(-2.1).translateZ(-0.9));

    // 撮影用カメラと、その位置のカメラの小道具
    const look = new THREE.Vector3(-2.1, 0.85, -0.9);
    const camPos = new THREE.Vector3(-2.1, 1.05, 1.85);
    const feedCam = new THREE.PerspectiveCamera(40, PANEL_W / PANEL_H, 0.1, 40);
    feedCam.position.copy(camPos);
    feedCam.lookAt(look);
    const rig = new THREE.Group();
    rig.position.copy(camPos);
    rig.lookAt(look);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.26), S.mat.matte("ink"));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 32), S.mat.metal("graphite"));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.18;
    const tally = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 8), S.mat.glow("coral", 3));
    tally.position.set(0.07, 0.09, 0.1);
    rig.add(body, lens, tally);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, camPos.y - 0.1, 12), S.mat.metal("graphite"));
    pole.position.set(camPos.x, (camPos.y - 0.1) / 2, camPos.z);
    S.scene.add(rig, pole);

    // 枠に吊った板(ここに効果を掛けた絵が映る)
    const target = S.track(createFeedTarget(320, 200));
    const mat = S.track(createMotionBlurTrailsMaterial(target));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const gantry = S.props.gantry(PANEL_W + 0.5, 2.55, "coral");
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
        const ph = (t / LOOP) * TAU * 2;
        ball.position.x = Math.sin(ph) * 1.15;
        const vel = Math.cos(ph); // -1..1(速さと向き)
        u.uVelocity!.value = vel;
        (mat.uniforms.uDir!.value as THREE.Vector2).set(vel >= 0 ? 1 : -1, 0);
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "進む向きの反対へ読んで平均" : "尾なし",
          lines: [
            on ? `length ${fmt.num(u.uLength!.value, 2)} uv · samples ${fmt.num(u.uSamples!.value, 0)}` : "1 点だけ読む",
            "球 往復 3.0s · 絵 320 × 200",
          ],
        };
      },
      select: [panel],
      uniforms: [
        { key: "uLength", label: "尾の長さ", min: 0, max: 0.3, step: 0.01, value: 0.16, unit: "uv", digits: 2, apply: (v) => (u.uLength!.value = v) },
        { key: "uSamples", label: "読む点の数", min: 2, max: 24, step: 1, value: 12, digits: 0, apply: (v) => (u.uSamples!.value = v) },
      ],
    };
  },
};
export default demo;
