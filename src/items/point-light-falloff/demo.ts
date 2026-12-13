/* 点光源の距離減衰(逆二乗)。比較の off は「距離によらない平行光」、on は「1/d² の距離減衰」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createPointLightFalloffMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "point-light-falloff",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, keyIntensity: 1.3, rim: 0.5, env: 0.16, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createPointLightFalloffMaterial({ base: "#d9d3c8", accent: "#ffb056" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const uv = mat.uniforms as unknown as Record<
      string,
      THREE.IUniform<THREE.Vector3>
    >;

    const stage = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.4), mat);
    wall.position.set(0, 1.7, -1.15);
    stage.add(wall);
    let hero: THREE.Object3D = stage;
    [-1.25, 0, 1.25].forEach((x, i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.42, 64, 48), mat);
      s.position.set(x, 0.55, 0.1);
      s.castShadow = true;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.22, 24), S.mat.matte("graphite"));
      post.position.set(x, 0.11, 0.1);
      stage.add(s, post);
      if (i === 1) hero = s;
    });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 32, 24), S.mat.glow("amber", 3.2));
    orb.position.set(0, 1.7, 1.3);
    stage.add(orb);
    S.scene.add(stage);

    S.camera.fov = 34;
    S.camera.position.set(0, 1.7, 5.4);
    S.target.set(0, 1.15, -0.3);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        // 舞台は止め、光や遮蔽物を動かす
        u.uOn!.value = on ? 1 : 0;
        const lx = Math.sin(a) * 1.4;
        orb.position.set(lx, 1.7, 1.3);
        uv.uLightPos!.value.set(lx, 1.7, 1.3);
      },
      hud(t, on) {
        return {
          tag: on ? "点光源:1/d² で減衰する" : "平行光:距離によらない",
          lines: [
            `intensity ${fmt.num(u.uIntensity!.value, 1)} · ambient ${fmt.num(u.uAmbient!.value)}`,
            `light x ${fmt.num(Math.sin((t / 8) * Math.PI * 2) * 1.4)}`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uIntensity", label: "光源の強さ", min: 1.6, max: 8.0, step: 0.1, value: 3.0, digits: 1, apply: (v) => (u.uIntensity!.value = v) },
        { key: "uAmbient", label: "環境光の量", min: 0.0, max: 0.8, step: 0.05, value: 0.02, digits: 2, apply: (v) => (u.uAmbient!.value = v) },
      ],
    };
  },
};
export default demo;
