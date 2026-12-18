/* スライム。比較の off は「硬い不透明な球」、on は「半透明で震え、縁が光る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createSlimeBodyMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "slime-body",
  still: 0.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });

    const mat = studio.bind(S.track(createSlimeBodyMaterial()));
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 2.8), mat);
    body.position.set(0, 0.82, 0);
    S.scene.add(body);
    // 目と口(体に追従)
    const face = new THREE.Group();
    const eyeMat = S.mat.matte("ink");
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), eyeMat);
      eye.scale.set(0.8, 1.25, 0.5);
      eye.position.set(sx * 0.26, 0.12, 0.70);
      face.add(eye);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), S.mat.ceramic("#ff9d8a"));
      cheek.scale.set(1.2, 0.55, 0.3);
      cheek.position.set(sx * 0.44, -0.08, 0.62);
      face.add(cheek);
    }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 24, Math.PI), eyeMat);
    mouth.position.set(0, -0.06, 0.74);
    mouth.rotation.z = Math.PI;
    face.add(mouth);
    face.position.copy(body.position);
    S.scene.add(face);
    const base = S.props.pedestal(1.15, 0.28, "teal");
    S.scene.add(base);
    // 小さな子スライム
    const childMat = studio.bind(S.track(createSlimeBodyMaterial({ colorA: "#7fd8ff", colorB: "#2a6fb0", amount: 1.3 })));
    const child = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 2.8), childMat);
    child.scale.setScalar(0.42);
    child.position.set(1.05, 0.62, 0.35);
    S.scene.add(child);
    const mats = [mat, childMat];
    // 箱は影を落とさないので、接地の影を敷く
    const shade = studio.contactShadow(1.15, 0.55);
    shade.position.y = 0.283;

    S.camera.fov = 36;
    S.camera.position.set(1.8, 1.7, 4.2);
    S.target.set(0.1, 0.95, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        for (const m of mats) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t + (m === childMat ? 0.7 : 0);
          mu.uOn!.value = on ? 1 : 0;
        }
        const ph = ((t / LOOP) * 2) % 1;
        const squash = on ? Math.sin(ph * Math.PI * 2) * 0.18 * u.uAmount!.value : 0;
        const hop = on ? Math.abs(Math.sin(ph * Math.PI)) * 0.22 : 0;
        face.position.y = 0.82 + hop;
        face.scale.set(1 + squash * 0.55, 1 - squash, 1);
      },
      hud(t, on) {
        return {
          tag: on ? "半透明で震え、縁が光る" : "硬い不透明な球",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `柔らかさ ${fmt.num(u.uAmount!.value)} · 潰れ ±${fmt.num(18 * u.uAmount!.value, 0)}%` : "潰れ 0% · 不透明",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "柔らかさ", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
