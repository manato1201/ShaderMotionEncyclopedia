/* VHSエフェクト。ブラウン管テレビの画面で夕景の映像が乱れて再生される。
   比較の off は「きれいな元の映像」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { VHS_EFFECT_LOOP, createVhsEffectMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "vhs-effect",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -32, keyElevation: 42, keyIntensity: 1.5, env: 0.2, focus: new THREE.Vector3(0, 1.3, -0.4) });
    // テレビ本体と画面
    const body = S.props.block(2.5, 1.85, 0.85, S.mat.plastic("#3a3d42"));
    body.position.set(0, 0.55, -0.75);
    S.scene.add(body);
    const screenMat = studio.bind(createVhsEffectMaterial());
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.5), screenMat);
    screen.position.set(-0.12, 1.52, -0.31);
    S.scene.add(screen);
    // つまみとスピーカーの穴
    for (let i = 0; i < 3; i++) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 24), S.mat.plastic("stone"));
      knob.rotation.x = Math.PI / 2;
      knob.position.set(1.02, 1.95 - i * 0.34, -0.30);
      S.scene.add(knob);
    }
    for (let i = 0; i < 5; i++) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.02), S.mat.matte("ink"));
      slit.position.set(1.02, 0.95 - i * 0.09, -0.31);
      S.scene.add(slit);
    }
    // アンテナ
    for (const dir of [-1, 1]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 8), S.mat.chrome());
      rod.position.set(dir * 0.42, 3.05, -0.85);
      rod.rotation.z = dir * 0.62;
      S.scene.add(rod);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), S.mat.plastic("coral"));
      tip.position.set(dir * 0.86, 3.66, -0.85);
      S.scene.add(tip);
    }
    // テレビ台とビデオテープ
    const stand = S.props.block(2.9, 0.55, 1.0, S.mat.matte("#5a4632"));
    stand.position.set(0, 0, -0.7);
    S.scene.add(stand);
    const tape = S.props.block(0.62, 0.10, 0.36, S.mat.plastic("ink"));
    tape.position.set(-1.15, 0.55, -0.25);
    tape.rotation.y = 0.4;
    const tapeLabel = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.012, 0.22), S.mat.ceramic("bone"));
    tapeLabel.position.set(-1.15, 0.61, -0.25);
    tapeLabel.rotation.y = 0.4;
    S.scene.add(tape, tapeLabel);
    // 画面の明かり
    const glow = new THREE.PointLight("#cfe0ff", 5, 6, 1.7);
    glow.position.set(0, 1.5, 0.5);
    S.scene.add(glow);

    S.camera.fov = 37;
    S.camera.position.set(0.8, 1.8, 4.3);
    S.target.set(0, 1.55, -0.5);
    const u = screenMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const frame = Math.floor(((t % VHS_EFFECT_LOOP) / VHS_EFFECT_LOOP) * 30);
        glow.intensity = 4.2 + ((frame * 37) % 10) * 0.12;
      },
      hud(t, on) {
        const ph = ((t % VHS_EFFECT_LOOP) + VHS_EFFECT_LOOP) % VHS_EFFECT_LOOP / VHS_EFFECT_LOOP;
        return {
          tag: on ? "VHSの再生画面" : "きれいな元の映像",
          lines: [
            `t ${fmt.sec(t % VHS_EFFECT_LOOP)} / ${VHS_EFFECT_LOOP}s · frame ${Math.floor(ph * 30)}`,
            on ? `noise ${fmt.pct(u.uNoiseAmt!.value)} · tracking ${fmt.pct(u.uTrackingAmt!.value)} · 帯 y ${fmt.num(((ph + 0.15) % 1))}` : "色ずれもノイズもなし",
          ],
        };
      },
      select: [screen],
      uniforms: [
        { key: "uNoiseAmt", label: "ノイズの量", min: 0, max: 1, step: 0.05, value: 0.7, digits: 2, apply: (v) => (u.uNoiseAmt!.value = v) },
        { key: "uTrackingAmt", label: "トラッキングの乱れ", min: 0, max: 1, step: 0.05, value: 0.8, digits: 2, apply: (v) => (u.uTrackingAmt!.value = v) },
      ],
    };
  },
};
export default demo;
