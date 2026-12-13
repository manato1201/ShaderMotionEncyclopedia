/* フォン鏡面反射(反射ベクトルの山)。比較の off は「拡散だけ」、on は「フォン鏡面(指数 48)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createPhongSpecularMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "phong-specular",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, keyIntensity: 2.6, rim: 0.5, env: 0.12, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createPhongSpecularMaterial({ base: "#b8574d", accent: "#ffb056" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const stage = new THREE.Group();
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.95, 0.08, 96), S.mat.matte("graphite"));
    disk.position.y = 0.04;
    disk.receiveShadow = true;
    const edge = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.008, 8, 160), S.mat.glow("amber", 1.6));
    edge.rotation.x = Math.PI / 2;
    edge.position.y = 0.082;
    stage.add(disk, edge);
    const hero = new THREE.Mesh(new THREE.SphereGeometry(0.58, 72, 54), mat);
    hero.position.set(-0.45, 0.78, 0);
    hero.castShadow = true;
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.3, 0.1, 220, 32, 2, 3), mat);
    knot.position.set(0.85, 0.62, -0.2);
    knot.castShadow = true;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 48, 36), mat);
    orb.position.set(0.75, 0.34, 0.55);
    orb.castShadow = true;
    stage.add(hero, knot, orb);
    S.scene.add(stage, S.props.mark(1.6, "amber"));

    S.camera.fov = 32;
    S.camera.position.set(0.4, 1.45, 4.9);
    S.target.set(0, 0.75, 0);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        stage.rotation.y = Math.sin(a) * 0.35; // ±20° の揺れ
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "フォン鏡面:(R·V)^shininess" : "拡散だけ",
          lines: [
            `shininess ${fmt.num(u.uShininess!.value, 0)} · spec ${fmt.num(u.uSpecStrength!.value)}`,
            `ambient 0.30`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uShininess", label: "指数 shininess", min: 4.0, max: 256.0, step: 1.0, value: 48.0, digits: 0, apply: (v) => (u.uShininess!.value = v) },
        { key: "uSpecStrength", label: "鏡面の強さ", min: 0.0, max: 1.6, step: 0.05, value: 0.8, digits: 2, apply: (v) => (u.uSpecStrength!.value = v) },
      ],
    };
  },
};
export default demo;
