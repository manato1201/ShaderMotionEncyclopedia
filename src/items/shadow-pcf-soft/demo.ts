/* PCFの柔らかい影(近傍平均)。比較の off は「1 点判定の硬い影」、on は「3×3 平均の柔らかい影」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createShadowPcfSoftMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "shadow-pcf-soft",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -45, keyElevation: 55, keyIntensity: 2.2, rim: 0.3, env: 0.1, shadowExtent: 5, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createShadowPcfSoftMaterial({ base: "#d9d3c8", accent: "#ff6f61" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const uv = mat.uniforms as unknown as Record<
      string,
      THREE.IUniform<THREE.Vector3>
    >;

    const stage = new THREE.Group();
    const receiver = new THREE.Mesh(new THREE.PlaneGeometry(8, 6, 1, 1), mat);
    receiver.rotation.x = -Math.PI / 2;
    receiver.position.y = 0.01;
    const hero = new THREE.Mesh(new THREE.SphereGeometry(0.55, 64, 48), S.mat.ceramic("coral"));
    hero.position.set(0, 1.05, 0);
    hero.castShadow = true;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.5, 20), S.mat.matte("graphite"));
    post.position.set(0, 0.25, 0);
    stage.add(receiver, hero, post);
    S.scene.add(stage);

    S.camera.fov = 32;
    S.camera.position.set(2.4, 2.7, 4.4);
    S.target.set(0, 0.35, 0);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        // 舞台は止め、光や遮蔽物を動かす
        u.uOn!.value = on ? 1 : 0;
        const ox = Math.sin(a) * 0.7;
        hero.position.x = ox;
        post.position.x = ox;
        uv.uOccCenter!.value.set(ox, 1.05, 0);
      },
      hud(_t, on) {
        return {
          tag: on ? "PCF:3×3 の近傍平均" : "1 点判定の硬い影",
          lines: [
            `radius ${fmt.num(u.uPcfRadius!.value)} · taps 9`,
            `strength ${fmt.num(u.uShadowStrength!.value)}`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uPcfRadius", label: "ぼかし半径", min: 0.0, max: 0.25, step: 0.01, value: 0.09, digits: 2, apply: (v) => (u.uPcfRadius!.value = v) },
        { key: "uShadowStrength", label: "影の強さ", min: 0.0, max: 1.0, step: 0.05, value: 0.85, digits: 2, apply: (v) => (u.uShadowStrength!.value = v) },
      ],
    };
  },
};
export default demo;
