/* チルトシフト(ミニチュア風ぼかし)。小さな舞台を撮影用カメラで撮り、その絵に効果を掛けて門形の枠に吊った板へ映す。
   比較の off は「全体がくっきり」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract, rng } from "../../kit/math";
import { attachFeed, createFeedTarget, createTiltShiftBlurMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;
const PANEL_W = 2.4;
const PANEL_H = 1.5;

const demo: Demo = {
  id: "tilt-shift-blur",
  still: 1.5,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 44, focus: new THREE.Vector3(-1, 0.9, -0.6) });

    // 撮られる側: 小さな家並み(手前から奥へ 5 列)。中央の通りを光る球が進む
    const subject = new THREE.Group();
    subject.position.set(-2.1, 0, -0.9);
    const base = S.props.block(2.3, 0.08, 2.9, S.mat.matte("graphite"));
    subject.add(base);
    const rand = rng(11);
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 4; col++) {
        if (col === 1 || col === 2) {
          if (row % 2 === 0) continue; // 中央は通りに空ける
        }
        const h = 0.28 + rand() * 0.4;
        const house = S.props.block(0.34, h, 0.34, S.mat.ceramic(rand() < 0.5 ? "bone" : "stone"));
        house.position.set(-0.84 + col * 0.56, 0.08, -1.16 + row * 0.58);
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(0.3, 0.2, 4),
          S.mat.ceramic((row + col) % 3 === 0 ? "teal" : "graphite"),
        );
        roof.position.set(house.position.x, 0.08 + h + 0.1, house.position.z);
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        subject.add(house, roof);
      }
    }
    const car = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 24), S.mat.glow("teal", 2.6));
    car.position.set(0, 0.2, 1.2);
    subject.add(car);
    S.scene.add(subject, S.props.mark(1.55, "teal").translateX(-2.1).translateZ(-0.9));

    // 撮影用カメラと、その位置のカメラの小道具
    const look = new THREE.Vector3(-2.1, 0.25, -1.0);
    const camPos = new THREE.Vector3(-2.1, 2.7, 1.55);
    const feedCam = new THREE.PerspectiveCamera(38, PANEL_W / PANEL_H, 0.1, 40);
    feedCam.position.copy(camPos);
    feedCam.lookAt(look);
    const rig = new THREE.Group();
    rig.position.copy(camPos);
    rig.lookAt(look);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.26), S.mat.matte("ink"));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 32), S.mat.metal("graphite"));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.18;
    const tally = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 8), S.mat.glow("teal", 3));
    tally.position.set(0.07, 0.09, 0.1);
    rig.add(body, lens, tally);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, camPos.y - 0.1, 12), S.mat.metal("graphite"));
    pole.position.set(camPos.x, (camPos.y - 0.1) / 2, camPos.z);
    S.scene.add(rig, pole);

    // 枠に吊った板(ここに効果を掛けた絵が映る)
    const target = S.track(createFeedTarget(320, 200));
    const mat = S.track(createTiltShiftBlurMaterial(target));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const gantry = S.props.gantry(PANEL_W + 0.5, 2.55, "teal");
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
        const ph = fract(t / LOOP);
        car.position.z = 1.25 - (ph < 0.5 ? ph * 2 : 2 - ph * 2) * 2.5; // 往復してループの頭尾を一致させる
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "中央の帯だけくっきり" : "全体がくっきり",
          lines: [
            on ? `focusY ${fmt.num(u.uFocusY!.value, 2)} · band ${fmt.num(u.uBand!.value, 2)} · blur ${fmt.num(u.uBlurPx!.value, 1)} px` : "ぼかしなし",
            "家 14 軒 · 絵 320 × 200",
          ],
        };
      },
      select: [panel],
      uniforms: [
        { key: "uFocusY", label: "くっきりする帯の位置", min: 0.2, max: 0.8, step: 0.01, value: 0.5, digits: 2, apply: (v) => (u.uFocusY!.value = v) },
        { key: "uBand", label: "帯の半分の幅", min: 0.04, max: 0.4, step: 0.01, value: 0.16, digits: 2, apply: (v) => (u.uBand!.value = v) },
        { key: "uBlurPx", label: "最大のぼけ", min: 0, max: 12, step: 0.5, value: 8, unit: "px", digits: 1, apply: (v) => (u.uBlurPx!.value = v) },
      ],
    };
  },
};
export default demo;
