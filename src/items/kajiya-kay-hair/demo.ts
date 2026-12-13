/* カジヤ・ケイの髪のハイライト。比較の off は「法線の丸いハイライト」、on は「接線の帯(2 ローブ)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import { createKajiyaKayHairMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "kajiya-kay-hair",
  still: 1.4,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -50, keyElevation: 14, keyIntensity: 2.8, rim: 0.7, env: 0.1, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createKajiyaKayHairMaterial({ base: "#4a3428", accent: "#ffb056" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const stage = new THREE.Group();
    const gantry = S.props.gantry(3.2, 2.5, "amber");
    stage.add(gantry);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 48, 36), S.mat.ceramic("stone"));
    head.position.set(0, 2.02, -0.22);
    head.castShadow = true;
    stage.add(head);
    const strandGeo = new THREE.CylinderGeometry(0.013, 0.009, 1.72, 6, 1);
    const rand = rng(7);
    for (let i = 0; i < 72; i++) {
      const ang = (i / 72) * TAU;
      const rr = 0.25 + 0.75 * rand();
      const x = Math.cos(ang) * 0.46 * rr;
      const z = Math.sin(ang) * 0.2 * rr + 0.05;
      const strand = new THREE.Mesh(strandGeo, mat);
      strand.position.set(x, 1.42, z);
      strand.rotation.z = x * 0.14;
      strand.rotation.x = -z * 0.1;
      stage.add(strand);
    }
    const hero: THREE.Object3D = stage;
    S.scene.add(stage, S.props.mark(1.15, "amber"));

    S.camera.fov = 32;
    S.camera.position.set(0.6, 1.65, 4.5);
    S.target.set(0, 1.35, 0);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        stage.rotation.y = Math.sin(a) * 0.24; // ±14° の揺れ
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "接線の帯:主ローブ+副ローブ" : "法線の丸いハイライト",
          lines: [
            `shininess ${fmt.num(u.uShininess!.value, 0)} · shift ${fmt.num(u.uShift!.value)}`,
            `spec ${fmt.num(u.uSpecStrength!.value)} · strands 72`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uShininess", label: "帯の鋭さ", min: 10.0, max: 240.0, step: 2.0, value: 90.0, digits: 0, apply: (v) => (u.uShininess!.value = v) },
        { key: "uShift", label: "接線のずらし", min: -0.3, max: 0.3, step: 0.01, value: 0.12, digits: 2, apply: (v) => (u.uShift!.value = v) },
        { key: "uSpecStrength", label: "帯の強さ", min: 0.0, max: 1.8, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uSpecStrength!.value = v) },
      ],
    };
  },
};
export default demo;
