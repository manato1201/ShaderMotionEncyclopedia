/* 影のバイアスとアクネ(縞の除去)。比較の off は「バイアスなし(全面に縞)」、on は「右半分だけバイアス 0.18 で縞を消す」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createShadowBiasAcneMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "shadow-bias-acne",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -60, keyElevation: 18, keyIntensity: 2.8, rim: 0.2, env: 0.08, shadowExtent: 5, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createShadowBiasAcneMaterial({ base: "#d9d3c8", accent: "#9a8cff" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const uv = mat.uniforms as unknown as Record<
      string,
      THREE.IUniform<THREE.Vector3>
    >;

    const stage = new THREE.Group();
    const receiver = new THREE.Mesh(new THREE.PlaneGeometry(7, 5, 1, 1), mat);
    receiver.rotation.x = -Math.PI / 2;
    receiver.position.y = 0.01;
    const hero = new THREE.Mesh(new THREE.SphereGeometry(0.55, 64, 48), S.mat.ceramic("violet"));
    hero.position.set(0, 1.05, 0);
    hero.castShadow = true;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.5, 20), S.mat.matte("graphite"));
    post.position.set(0, 0.25, 0);
    // 左右の境目(x=0)の印。左がバイアスなし、右がバイアスあり
    const divider = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 5), S.mat.glow("violet", 1.2));
    divider.position.set(0, 0.02, 0);
    stage.add(receiver, hero, post, divider);
    S.scene.add(stage);

    S.camera.fov = 32;
    S.camera.position.set(2.0, 2.6, 5.9);
    S.target.set(0.3, 0.1, -0.4);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        // 舞台は止め、光や遮蔽物を動かす
        u.uOn!.value = on ? 1 : 0;
        const ox = -0.95 + Math.sin(a) * 0.45;
        hero.position.x = ox;
        post.position.x = ox;
        uv.uOccCenter!.value.set(ox, 1.05, 0);
      },
      hud(_t, on) {
        return {
          tag: on ? "右半分だけバイアス:縞が消える" : "バイアスなし:全面に縞が出る",
          lines: [
            `bias ${fmt.num(u.uBias!.value, 3)} · texel ${fmt.num(u.uTexel!.value)}`,
            `elevation 18°`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uBias", label: "深度バイアス", min: 0.0, max: 0.24, step: 0.005, value: 0.18, digits: 3, apply: (v) => (u.uBias!.value = v) },
        { key: "uTexel", label: "テクセルの大きさ", min: 0.03, max: 0.16, step: 0.01, value: 0.10, digits: 2, apply: (v) => (u.uTexel!.value = v) },
      ],
    };
  },
};
export default demo;
