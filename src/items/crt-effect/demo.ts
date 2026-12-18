/* CRTエフェクト。比較の off は「きれいなフラット画面」、on は「走査線と湾曲のあるブラウン管」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createCrtEffectMaterial, createCrtPicture } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "crt-effect",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });

    const picture = createCrtPicture();
    S.track(picture.texture);
    const mat = studio.bind(S.track(createCrtEffectMaterial({ picture: picture.texture })));
    // テレビ筐体
    const bodyTv = S.props.block(2.7, 2.1, 1.1, S.mat.ceramic("bone"));
    bodyTv.position.set(0, 0.55, -0.55);
    S.scene.add(bodyTv);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 1.68), mat);
    screen.position.set(-0.12, 1.62, 0.02);
    S.scene.add(screen);
    for (let i = 0; i < 2; i++) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 24), S.mat.plastic("graphite"));
      knob.rotation.x = Math.PI / 2;
      knob.position.set(1.18, 2.25 - i * 0.42, 0.02);
      S.scene.add(knob);
    }
    for (let i = 0; i < 5; i++) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.02), S.mat.matte("ink"));
      slit.position.set(1.18, 1.35 - i * 0.09, 0.01);
      S.scene.add(slit);
    }
    for (const sx of [-1, 1]) {
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 8), S.mat.chrome());
      antenna.position.set(sx * 0.42, 3.25, -0.55);
      antenna.rotation.z = sx * 0.55;
      S.scene.add(antenna);
    }
    const stand = S.props.block(2.2, 0.5, 0.9, S.mat.matte("graphite"));
    stand.position.set(0, 0.02, -0.4);
    S.scene.add(stand);
    const pad = S.props.block(0.85, 0.14, 0.42, S.mat.plastic("graphite"));
    pad.position.set(0.7, 0.02, 1.15);
    pad.rotation.y = -0.3;
    S.scene.add(pad);
    for (const [x, c] of [[0.95, "coral"], [1.12, "amber"]] as const) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 20), S.mat.plastic(c));
      btn.position.set(x, 0.18, 1.08);
      S.scene.add(btn);
    }

    S.camera.fov = 36;
    S.camera.position.set(1.7, 2.1, 4.6);
    S.target.set(0, 1.55, -0.3);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        picture.draw(t);
      },
      hud(t, on) {
        return {
          tag: on ? "走査線と湾曲のあるブラウン管" : "きれいなフラット画面",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `CRT 強さ ${fmt.num(u.uAmount!.value)} · 走査線+RGB縞+湾曲` : "走査線なし · 平面",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "CRT の強さ", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
