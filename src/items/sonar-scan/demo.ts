/* ソナースキャン。潜水艦の探知コンソールの丸い画面で、掃引と残光を見せる。
   比較の off は「地形だけの暗い画面」、on は「掃引と残光で探知する」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { pictureTexture, paintValley } from "../../kit/scenery";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "sonar-scan",
  still: 2.4,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.1, env: 0.15, focus: new THREE.Vector3(0, 1.4, 0) });
    const picture = S.track(pictureTexture(paintValley(), false));
    const mat = S.track(createMaterial(picture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    // コンソール: 傾いた操作盤に丸い画面をはめ込む
    const console_ = new THREE.Group();
    const desk = S.props.block(3.4, 0.85, 1.1, S.mat.matte("graphite"));
    desk.position.set(0, 0, -0.25);
    const panel = S.props.block(3.4, 2.5, 0.28, S.mat.ceramic("#232a30"));
    panel.position.set(0, 0.8, -0.72);
    panel.rotation.x = -0.06;
    console_.add(desk, panel);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.07, 20, 96), S.mat.metal("graphite"));
    bezel.position.set(-0.55, 2.05, -0.52);
    const screen = new THREE.Mesh(new THREE.CircleGeometry(1.0, 96), mat);
    screen.position.set(-0.55, 2.05, -0.53);
    console_.add(bezel, screen);
    // つまみ・ランプ・小さな計器
    for (let i = 0; i < 3; i++) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 28), S.mat.plastic("ink"));
      knob.rotation.x = Math.PI / 2;
      knob.position.set(1.15, 2.75 - i * 0.55, -0.5);
      const mark = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.02), S.mat.glow("teal", 2));
      mark.position.set(1.15, 2.82 - i * 0.55, -0.44);
      console_.add(knob, mark);
    }
    for (let i = 0; i < 5; i++) {
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 16, 12),
        S.mat.glow(i === 2 ? "amber" : "teal", 2.4),
      );
      lamp.position.set(0.75 + i * 0.22, 1.05, -0.5);
      console_.add(lamp);
    }
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 40), S.mat.ceramic("bone"));
    gauge.rotation.x = Math.PI / 2;
    gauge.position.set(0.82, 1.48, -0.52);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.19, 0.02), S.mat.plastic("coral"));
    needle.position.set(0.82, 1.53, -0.48);
    needle.rotation.z = -0.7;
    console_.add(gauge, needle);
    S.scene.add(console_);

    S.camera.fov = 36;
    S.camera.position.set(1.5, 2.2, 5.2);
    S.target.set(-0.1, 1.75, -0.4);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        needle.rotation.z = -0.7 + Math.sin((t / LOOP) * Math.PI * 2) * 0.35;
      },
      hud(t, on) {
        return {
          tag: on ? "掃引と残光で探知する" : "地形だけの暗い画面",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 掃引 1 周`,
            on ? `残光 exp(-3.2·年齢) · amount ${fmt.num(u.uAmount!.value)}` : "掃引なし",
          ],
        };
      },
      select: [screen],
      uniforms: [
        // 下限でも残光が見える値にしておく(0 だと掃引の扇だけになり、暗い舞台では画面が沈む)
        { key: "uAmount", label: "残光の強さ", min: 0.5, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uSweep", label: "掃引の速さ(周/ループ)", min: 0.5, max: 3, step: 0.5, value: 1, digits: 1, apply: (v) => (u.uSweep!.value = v) },
      ],
    };
  },
};
export default demo;
