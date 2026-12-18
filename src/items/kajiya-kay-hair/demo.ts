/* 髪の帯状ハイライト(カジヤ・ケイ)。胸像の髪束 72 本に、ワールドY方向に固定した接線に
   沿った帯状のハイライトが 2 本(主ローブと色の付いた副ローブ)走る。
   off は法線ベースの丸いハイライトで、髪らしくならない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import { createKajiyaKayHairMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "kajiya-kay-hair",
  still: 1.4,
  setup(S) {
    const studio = S.studio({
      keyAzimuth: -50, keyElevation: 14, keyIntensity: 2.8, rim: 0.7, env: 0.1,
      floor: "plain", focus: new THREE.Vector3(0, 1.2, 0),
    });
    const mat = studio.bind(
      S.track(createKajiyaKayHairMaterial({ base: "#4a3428", accent: "#ffb056" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const stage = new THREE.Group();
    const pedestal = S.props.pedestal(0.8, 0.42, "amber");
    stage.add(pedestal);
    const top = pedestal.userData.top as number;
    // 肩と首(髪が垂れる土台)
    const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.4, 10, 32), S.mat.ceramic("stone"));
    shoulders.scale.set(1.35, 1, 0.8);
    shoulders.position.y = top + 0.42;
    shoulders.castShadow = true;
    stage.add(shoulders);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.3, 20), S.mat.ceramic("bone"));
    neck.position.y = top + 0.92;
    stage.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 48, 36), S.mat.ceramic("bone"));
    head.scale.set(0.9, 1.1, 0.96);
    head.position.set(0, top + 1.32, 0.02);
    head.castShadow = true;
    stage.add(head);

    // 髪束: 頭の周りから肩へ垂れる 72 本
    const strandGeo = new THREE.CylinderGeometry(0.014, 0.009, 1.55, 6, 1);
    const rand = rng(7);
    for (let i = 0; i < 72; i++) {
      const ang = (i / 72) * TAU;
      const rr = 0.35 + 0.65 * rand();
      const x = Math.cos(ang) * 0.44 * rr;
      const z = Math.sin(ang) * 0.34 * rr - 0.08;
      const strand = new THREE.Mesh(strandGeo, mat);
      strand.position.set(x, top + 0.95, z);
      strand.rotation.z = x * 0.16;
      strand.rotation.x = -z * 0.12;
      stage.add(strand);
    }
    // 前髪の塊
    const fringe = new THREE.Mesh(
      new THREE.SphereGeometry(0.375, 44, 24, 0, TAU, 0, Math.PI / 2.1), mat,
    );
    fringe.scale.set(0.92, 1.05, 0.98);
    fringe.position.set(0, top + 1.36, 0.0);
    fringe.rotation.x = -0.18;
    stage.add(fringe);
    S.scene.add(stage);

    S.camera.fov = 34;
    S.camera.position.set(1.4, 1.9, 4.4);
    S.target.set(0, 1.45, 0);
    return {
      update(t, on) {
        stage.rotation.y = Math.sin((t / 8) * TAU) * 0.24;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "接線の帯:主ローブ+副ローブ" : "法線の丸いハイライト",
          lines: [
            `帯の鋭さ ${fmt.num(u.uShininess!.value, 0)} · 接線のずらし ${fmt.num(u.uShift!.value)}`,
            `帯の強さ ${fmt.num(u.uSpecStrength!.value)} · 髪束 72 本`,
          ],
        };
      },
      select: [stage],
      uniforms: [
        { key: "uShininess", label: "帯の鋭さ", min: 10.0, max: 240.0, step: 2.0, value: 90.0, digits: 0, apply: (v) => (u.uShininess!.value = v) },
        { key: "uShift", label: "接線のずらし", min: -0.3, max: 0.3, step: 0.01, value: 0.12, digits: 2, apply: (v) => (u.uShift!.value = v) },
        { key: "uSpecStrength", label: "帯の強さ", min: 0.0, max: 1.8, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uSpecStrength!.value = v) },
      ],
    };
  },
};
export default demo;
