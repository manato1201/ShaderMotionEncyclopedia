/* インターレース。ブラウン管テレビの画面に夕景と車が映る。比較の off は「プログレッシブ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract } from "../../kit/math";
import { INTERLACE_LOOP, createInterlacingMaterial, interlaceField } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "interlacing",
  still: 1.0,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 48, keyIntensity: 1.8,
      rim: 0.6, env: 0.2, fogNear: 9, fogFar: 24,
      focus: new THREE.Vector3(0, 1.3, 0),
    });

    // テレビ台
    const stand = S.props.block(3.4, 0.14, 1.3, S.mat.matte("#4a3b2c"));
    stand.position.y = 0.62;
    S.scene.add(stand);
    for (const x of [-1.5, 1.5]) {
      const leg = S.props.block(0.14, 0.62, 1.0, S.mat.matte("#3a2e22"));
      leg.position.set(x, 0, 0);
      S.scene.add(leg);
    }

    // テレビ本体(箱)と画面の板、つまみ、アンテナ
    const tv = new THREE.Group();
    const body = S.props.block(3.0, 2.1, 1.1, S.mat.plastic("#3c3f45"));
    body.position.y = 0.69;
    tv.add(body);
    const screenMat = studio.bind(createInterlacingMaterial());
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.52, 1.89), screenMat);
    screen.position.set(-0.22, 1.74, 0.56);
    tv.add(screen);
    const bezelMat = S.mat.plastic("#2a2d33");
    for (const [w, h, x, y] of [[2.62, 0.08, 0, 0.97], [2.62, 0.08, 0, -0.97], [0.08, 1.95, -1.29, 0], [0.08, 1.95, 1.29, 0]] as const) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), bezelMat);
      bar.position.set(-0.22 + x, 1.74 + y, 0.57);
      bar.castShadow = true;
      tv.add(bar);
    }
    for (let i = 0; i < 2; i++) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 24), S.mat.plastic("#8d939b"));
      knob.rotation.x = Math.PI / 2;
      knob.position.set(1.28, 2.25 - i * 0.42, 0.56);
      knob.castShadow = true;
      tv.add(knob);
    }
    for (const dir of [-1, 1] as const) {
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 8), S.mat.chrome());
      antenna.position.set(dir * 0.55, 3.35, -0.2);
      antenna.rotation.z = dir * 0.6;
      tv.add(antenna);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), S.mat.chrome());
      tip.position.set(dir * 0.97, 3.98, -0.2);
      tv.add(tip);
    }
    S.scene.add(tv);
    const shadow = studio.contactShadow(2.2, 0.45);
    shadow.position.y = 0.003;

    S.camera.fov = 36;
    S.camera.position.set(0.45, 2.0, 4.95);
    S.target.set(0, 1.7, 0);
    const u = screenMat.uniforms as Record<string, THREE.IUniform<number>>;

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "偶数行・奇数行を交互に描くフィールド" : "全行を一度に描くプログレッシブ",
          lines: [
            `t ${fmt.sec(fract(t / INTERLACE_LOOP) * INTERLACE_LOOP)} / ${INTERLACE_LOOP}s`,
            on
              ? `scan lines ${fmt.num(u.uScanLines!.value, 0)} · field ${interlaceField(t) === 0 ? "even" : "odd"} · combing on car`
              : `scan lines ${fmt.num(u.uScanLines!.value, 0)} · progressive`,
          ],
        };
      },
      select: [screen],
      uniforms: [
        { key: "uScanLines", label: "走査線の本数", min: 80, max: 480, step: 20, value: 160, digits: 0,
          apply: (v) => (u.uScanLines!.value = v) },
      ],
    };
  },
};
export default demo;
