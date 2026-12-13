/* 粗い面の拡散(オーレン・ネイヤー)。比較の off は「ランバート拡散」、on は「オーレン・ネイヤー(σ = 0.60)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createOrenNayarDiffuseMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "oren-nayar-diffuse",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -55, keyElevation: 38, keyIntensity: 2.7, rim: 0.3, env: 0.1, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createOrenNayarDiffuseMaterial({ base: "#d9c8b4", accent: "#ff6f61" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const stage = new THREE.Group();
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.95, 0.08, 96), S.mat.matte("graphite"));
    disk.position.y = 0.04;
    disk.receiveShadow = true;
    const edge = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.008, 8, 160), S.mat.glow("coral", 1.6));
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
    S.scene.add(stage, S.props.mark(1.6, "coral"));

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
          tag: on ? "オーレン・ネイヤーで境目を持ち上げる" : "ランバート拡散",
          lines: [
            `sigma ${fmt.num(u.uSigma!.value)} rad`,
            `ambient ${fmt.num(u.uAmbient!.value)}`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uSigma", label: "粗さ σ(rad)", min: 0.0, max: 1.2, step: 0.05, value: 0.6, digits: 2, apply: (v) => (u.uSigma!.value = v) },
        { key: "uAmbient", label: "環境光の量", min: 0.0, max: 1.0, step: 0.05, value: 0.3, digits: 2, apply: (v) => (u.uAmbient!.value = v) },
      ],
    };
  },
};
export default demo;
