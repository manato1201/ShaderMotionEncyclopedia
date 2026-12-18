
/* ベルベット。深紅のカーテンの折り目をシーン光が移る。off はつや消しの布。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { VELVET_LOOP, createVelvetMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "velvet-cloth",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -42, keyElevation: 42, keyIntensity: 2.4, env: 0.22, focus: new THREE.Vector3(0, 1.6, -0.6) });
    // 折り目のあるカーテン布
    const geo = new THREE.PlaneGeometry(3.6, 2.9, 160, 40);
    const p = geo.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const u = x / 3.6 + 0.5;
      const hang = 0.75 + 0.25 * ((y / 2.9) + 0.5);
      p.setZ(i, Math.sin(u * TAU * 7) * 0.14 * hang + Math.sin(u * TAU * 13 + 1.3) * 0.035);
    }
    geo.computeVertexNormals();
    const clothMat = studio.bind(createVelvetMaterial());
    const cloth = new THREE.Mesh(geo, clothMat);
    cloth.position.set(0, 1.75, -0.9);
    cloth.castShadow = true;
    cloth.receiveShadow = true;
    S.scene.add(cloth);
    // カーテンレールと房飾り、舞台の袖
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.4, 20), S.mat.metal("stone"));
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, 3.32, -0.9);
    rod.castShadow = true;
    S.scene.add(rod);
    for (const x of [-2.25, 2.25]) {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), S.mat.glow("#ffb056", 1.4));
      finial.position.set(x, 3.32, -0.9);
      S.scene.add(finial);
      const column = S.props.column(3.3, 0.2);
      column.position.set(x, 0, -0.7);
      S.scene.add(column);
    }
    const figure = S.props.figure("bone");
    figure.position.set(1.7, 0, 0.7);
    figure.rotation.y = -0.6;
    S.scene.add(figure);
    S.camera.fov = 38;
    S.target.set(0, 1.7, -0.8);
    const u = clothMat.uniforms as Record<string, THREE.IUniform<number>>;
    let camX = 0;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const phase = (t / VELVET_LOOP) * TAU;
        camX = Math.sin(phase) * 1.5;
        S.camera.position.set(camX, 1.95 + Math.sin(phase * 2) * 0.08, 4.6);
      },
      hud(t, on) {
        const tt = ((t % VELVET_LOOP) + VELVET_LOOP) % VELVET_LOOP;
        return {
          tag: on ? "毛羽が光るベルベット" : "つや消しの布",
          lines: [`t ${fmt.sec(tt)} / ${VELVET_LOOP}s`, `視点 x ${fmt.num(camX)} · シーン指数 3.0`],
        };
      },
      select: [cloth],
      uniforms: [
        { key: "uIntensity", label: "シーン光の強さ", min: 0.2, max: 2.2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
