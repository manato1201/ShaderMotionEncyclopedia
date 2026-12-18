/* 皮膚の表面下散乱(SSS)。横からの光で顔の明暗境界が赤くにじみ、
   後ろの光で耳が透けて赤く光る。比較の off は「境界のはっきりした陰影」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase } from "../../kit/math";
import { SCATTER_MM, SSS_LOOP, skinMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "dipole-bssrdf",
  still: 1.8,
  setup(S) {
    S.studio({ keyAzimuth: -58, keyElevation: 30, keyIntensity: 2.0, rim: 0.7, env: 0.18, focus: new THREE.Vector3(0, 1.5, 0) });
    const skin = skinMaterial();
    const bust = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 56, 40), skin);
    head.scale.set(0.86, 1.08, 0.94);
    head.position.y = 1.78;
    head.castShadow = true;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.55, 28), skin);
    neck.position.y = 1.02;
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.78, 44, 28), skin);
    shoulders.scale.set(1.25, 0.62, 0.8);
    shoulders.position.y = 0.62;
    shoulders.castShadow = true;
    bust.add(head, neck, shoulders);
    // 耳: 薄い部分。後ろの光が透ける主役
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 20), skin);
      ear.scale.set(0.32, 1, 0.62);
      ear.position.set(side * 0.54, 1.8, 0.02);
      ear.rotation.z = side * 0.15;
      bust.add(ear);
    }
    // 鼻と唇のふくらみ(顔らしく読める最小限)
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), S.mat.plastic("ink"));
      eye.position.set(side * 0.2, 1.92, 0.54);
      bust.add(eye);
    }
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 20), skin);
    nose.rotation.x = Math.PI / 2 + 0.35;
    nose.position.set(0, 1.72, 0.6);
    bust.add(nose);
    S.scene.add(bust);
    const pedestal = S.props.pedestal(1.05, 0.3, "coral");
    pedestal.position.y = -0.3;
    S.scene.add(pedestal);

    // 後ろの光源(耳を透かす)
    const backLamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), S.mat.glow("amber", 3.2));
    backLamp.position.set(1.7, 2.1, -2.2);
    const backLight = new THREE.PointLight("#ffb056", 14, 9, 1.8);
    backLight.position.copy(backLamp.position);
    S.scene.add(backLamp, backLight);

    S.camera.fov = 36;
    S.camera.position.set(0.7, 1.95, 4.6);
    S.target.set(0, 1.55, 0);

    return {
      update(t, on) {
        const u = phase(t, SSS_LOOP);
        skin.uniforms.uTime!.value = t;
        skin.uniforms.uOn!.value = on ? 1 : 0;
        // 顔がゆっくり左右を向き、境界と耳の透けが見える
        bust.rotation.y = Math.sin(u * Math.PI * 2) * 0.42;
        backLight.intensity = on ? 14 : 5;
      },
      hud(t, on) {
        return {
          tag: on ? "境界が赤くにじみ耳が透ける" : "境界のはっきりした陰影",
          lines: [
            `t ${fmt.sec(phase(t, SSS_LOOP) * SSS_LOOP)} / ${SSS_LOOP}s`,
            on ? `scatter ${fmt.num(SCATTER_MM, 1)}mm · wrap 0.55` : "wrap 0 · no transmission",
          ],
        };
      },
      select: [head],
    };
  },
};
export default demo;
