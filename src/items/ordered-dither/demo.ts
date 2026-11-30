/* 網点・ディザ。回転台の上のマネキンと柱を三脚のカメラで撮り、その絵に Bayer のディザを掛けて門形の枠に吊った板へ映す。
   比較の off は「なめらかな階調(白黒の濃淡)」、on は「4×4 の Bayer で白と黒の 2 値」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { attachFeed, createDitherMaterial, createFeedTarget } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;
const PANEL_W = 2.4;
const PANEL_H = 1.5;

const demo: Demo = {
  id: "ordered-dither",
  still: 1.0,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 42, focus: new THREE.Vector3(-0.8, 1, -0.4) });

    // 撮られる側: 回転台の上のマネキンと 2 本の柱
    const subject = new THREE.Group();
    subject.position.set(-2.1, 0, -0.9);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.04, 0.08, 96), S.mat.matte("graphite"));
    table.position.y = 0.04;
    table.receiveShadow = true;
    const turn = new THREE.Group();
    turn.position.y = 0.08;
    const fig = S.props.figure();
    const c1 = S.props.column(1.7, 0.14);
    c1.position.set(-0.55, 0, -0.45);
    const c2 = S.props.column(1.2, 0.12);
    c2.position.set(0.55, 0, -0.35);
    turn.add(fig, c1, c2);
    subject.add(table, turn);
    S.scene.add(subject, S.props.mark(1.25, "coral").translateX(-2.1).translateZ(-0.9));

    // 三脚のカメラ(小道具)と、その位置の撮影用カメラ
    const look = new THREE.Vector3(-2.1, 0.95, -0.9);
    const camPos = new THREE.Vector3(-0.7, 1.4, 1.7);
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
    const tally = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 8), S.mat.glow("coral", 3));
    tally.position.set(0.07, 0.09, 0.1);
    rig.add(body, lens, tally);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, camPos.y - 0.1, 12), S.mat.metal("graphite"));
    pole.position.set(camPos.x, (camPos.y - 0.1) / 2, camPos.z);
    S.scene.add(rig, pole);

    // 枠に吊った板(ここにディザを掛けた絵が映る)
    const target = S.track(createFeedTarget(240, 150));
    const mat = S.track(createDitherMaterial(target));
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
        turn.rotation.y = (t / LOOP) * TAU;
        u.uDitherOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "4×4 の Bayer で 2 値に" : "なめらかな階調",
          lines: [
            on ? `v = floor(l·${fmt.num(u.uLevels!.value - 1, 0)} + (B[i] + 0.5) / 16)` : "v = l(白黒の濃淡)",
            `cell ${fmt.num(u.uCell!.value, 0)} px · 絵 240 × 150 · levels ${fmt.num(u.uLevels!.value, 0)}`,
          ],
        };
      },
      select: [panel],
      // 細かい白黒の点に色収差が掛かると縁が紫ににじむので、この項目だけ初期値を 0 にする
      lab: { ca: 0 },
      uniforms: [
        { key: "uCell", label: "升目の大きさ", min: 1, max: 6, step: 1, value: 2, unit: "px", digits: 0, apply: (v) => (u.uCell!.value = v) },
        { key: "uLevels", label: "階調の数", min: 2, max: 6, step: 1, value: 2, digits: 0, apply: (v) => (u.uLevels!.value = v) },
        { key: "uExposure", label: "明るさの露出", min: 0.5, max: 6, step: 0.1, value: 1.4, digits: 1, apply: (v) => (u.uExposure!.value = v) },
      ],
    };
  },
};
export default demo;
