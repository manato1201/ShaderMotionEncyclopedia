/* フラットシェーディング(面ごとの法線)。比較の off は「滑らかな法線」、on は「面の法線(微分から求める)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createFlatShadingFacetsMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "flat-shading-facets",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, keyIntensity: 2.6, rim: 0.4, env: 0.12, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createFlatShadingFacetsMaterial({ base: "#7fb5a8", accent: "#ff6f61" })),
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
    const hero = new THREE.Mesh(new THREE.IcosahedronGeometry(0.82, 1), mat);
    hero.position.set(-0.35, 0.95, 0);
    hero.castShadow = true;
    const octa = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mat);
    octa.position.set(0.95, 0.55, 0.3);
    octa.castShadow = true;
    stage.add(hero, octa);
    S.scene.add(stage, S.props.mark(1.6, "coral"));

    S.camera.fov = 32;
    S.camera.position.set(0.4, 1.5, 4.8);
    S.target.set(0, 0.85, 0);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        stage.rotation.y = a; // 8 秒で 1 回転
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "面の法線で 1 面 1 明るさ" : "滑らかな法線",
          lines: [
            `spec ${fmt.num(u.uSpecStrength!.value)} · ambient ${fmt.num(u.uAmbient!.value)}`,
            `detail 1 · facets`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uSpecStrength", label: "鏡面の強さ", min: 0.0, max: 1.2, step: 0.05, value: 0.5, digits: 2, apply: (v) => (u.uSpecStrength!.value = v) },
        { key: "uAmbient", label: "環境光の量", min: 0.0, max: 1.0, step: 0.05, value: 0.3, digits: 2, apply: (v) => (u.uAmbient!.value = v) },
      ],
    };
  },
};
export default demo;
