/* エネルギーオーラ。比較の off は「オーラなしの立ち姿」、on は「炎のように立ち上るオーラ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { ENERGY_AURA_LOOP, createEnergyAuraMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "energy-aura",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = studio.bind(createEnergyAuraMaterial());
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    mat.blending = THREE.AdditiveBlending; mat.depthWrite = false;
    const aura = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.9), mat);
    aura.position.set(0, 1.42, -0.32); S.scene.add(aura);
    const fig = S.props.figure("ink"); fig.position.set(0, 0, 0); S.scene.add(fig);
    const mark = S.props.mark(0.85, "violet"); S.scene.add(mark);
    for (const [x, z, s] of [[-1.5, -0.5, 0.32], [1.45, -0.4, 0.26], [-1.1, 0.5, 0.18], [1.2, 0.55, 0.2]] as const) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), S.mat.matte("graphite"));
      rock.position.set(x, s * 0.55, z); rock.rotation.set(x, z * 3, 0.4); rock.castShadow = true; S.scene.add(rock);
    }
    const subject = fig;
    S.camera.fov = 36; S.camera.position.set(1.6, 1.7, 4.4); S.target.set(0, 1.25, 0);
    const extraUpdate = (t: number, on: boolean) => {
      const a = (t / 6) * Math.PI * 2;
      fig.position.y = on ? 0.03 + 0.03 * Math.sin(a * 3) : 0;
    };
    const hudLines = (_t: number, on: boolean) => [
      on ? `intensity ${fmt.num(u.uAmount!.value, 1)} · 上昇 主3周期/loop` : "オーラなし",
      `浮き上がり ${fmt.num(fig.position.y, 3)}`,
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
          tag: on ? "炎のように立ち上るオーラ" : "オーラなしの立ち姿",
          lines: [
            `t ${fmt.sec(((t % ENERGY_AURA_LOOP) + ENERGY_AURA_LOOP) % ENERGY_AURA_LOOP)} / ${ENERGY_AURA_LOOP}s`,
            ...hudLines(t, on),
          ],
        };
      },
      select: [subject],
      uniforms: [
        { key: "uAmount", label: "オーラの強さ", min: 0.2, max: 2.5, step: 0.05, value: 1.4, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms as Record<string, THREE.IUniform<number>>).uAmount!.value = v; } },
      ],
    };
  },
};
export default demo;
