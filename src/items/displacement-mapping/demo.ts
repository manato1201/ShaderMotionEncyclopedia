/* ディスプレイスメントマッピング。比較の off は「平らな板に色だけの模様」、on は「頂点が押し出された地形」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { DISPLACEMENT_MAPPING_LOOP, createDisplacementMappingMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "displacement-mapping",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = studio.bind(createDisplacementMappingMaterial());
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const terrain = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.4, 160, 160), mat);
    terrain.rotation.x = -Math.PI / 2.7; terrain.position.y = 0.55; S.scene.add(terrain);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), S.mat.glow("amber", 2.4));
    sun.position.set(-2.6, 2.6, -2.2); S.scene.add(sun);
    for (const [x, z, s] of [[-2.2, 1.1, 0.3], [2.3, 0.9, 0.38], [1.8, 1.5, 0.22]] as const) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), S.mat.matte("stone"));
      rock.position.set(x, s * 0.5, z); rock.rotation.set(x, z, 0.4); rock.castShadow = true; S.scene.add(rock);
    }
    const subject = terrain;
    S.camera.fov = 38; S.camera.position.set(2.8, 3.1, 5.0); S.target.set(0, 0.7, -0.2);
    const extraUpdate = (_t: number, _on: boolean) => {};
    const hudLines = (_t: number, on: boolean) => [
      on ? `変位の高さ ${fmt.num(u.uAmount!.value)} · 分割 160×160` : "変位 0 · 平らな板",
    ];

    return {
      update(t, on) {
        for (const m of mats) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t;
          mu.uOn!.value = on ? 1 : 0;
        }
        extraUpdate(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "頂点が押し出された地形" : "平らな板に色だけの模様",
          lines: [
            `t ${fmt.sec(((t % DISPLACEMENT_MAPPING_LOOP) + DISPLACEMENT_MAPPING_LOOP) % DISPLACEMENT_MAPPING_LOOP)} / ${DISPLACEMENT_MAPPING_LOOP}s`,
            ...hudLines(t, on),
          ],
        };
      },
      select: [subject],
      uniforms: [
        { key: "uAmount", label: "変位の高さ", min: 0.0, max: 1.0, step: 0.01, value: 0.55, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms as Record<string, THREE.IUniform<number>>).uAmount!.value = v; } },
      ],
    };
  },
};
export default demo;
