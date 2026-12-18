/* ステップ関数のマスク。丘の高さを段々の帯に分ける。比較の off は「なめらかな高さの色」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { STEP_LOOP, createStepMaskMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "step-mask",
  still: 0.8,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 50, focus: new THREE.Vector3(0, 0.5, 0) });
    // 丘: 平面の頂点を持ち上げて地形にする(高さの式は木の配置と共有)
    const heightAt = (x: number, z: number): number => {
      const d1 = Math.hypot(x + 0.55, z + 0.25);
      const d2 = Math.hypot(x - 0.85, z - 0.35);
      return Math.max(0.02, 1.05 * Math.exp(-d1 * d1 * 1.15) + 0.62 * Math.exp(-d2 * d2 * 1.7) - 0.06);
    };
    const geo = new THREE.PlaneGeometry(3.6, 2.6, 110, 80);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
    }
    geo.computeVertexNormals();
    const mat = studio.bind(createStepMaskMaterial());
    const hill = new THREE.Mesh(geo, mat);
    hill.scale.y = 1.25;
    hill.castShadow = true;
    hill.receiveShadow = true;
    S.scene.add(hill);
    // 水面と木
    const water = new THREE.Mesh(new THREE.CircleGeometry(2.15, 48), S.mat.plastic("#2e7d9b"));
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.045;
    water.receiveShadow = true;
    S.scene.add(water);
    const treeSpots: [number, number][] = [[-1.45, 0.7], [1.35, 0.55], [1.45, -0.6], [-1.55, -0.45]];
    for (const [x, z] of treeSpots) {
      const y = heightAt(x, z) * 1.25;
      const pine = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.3, 10), S.mat.matte("#4a3826"));
      trunk.position.y = 0.15;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 14), S.mat.matte("#2e5238"));
      crown.position.y = 0.62;
      crown.castShadow = true;
      pine.add(trunk, crown);
      pine.position.set(x, y, z);
      pine.scale.setScalar(0.8);
      S.scene.add(pine);
    }
    S.camera.fov = 34;
    const basePos = new THREE.Vector3(2.0, 1.75, 3.7);
    S.target.set(0, 0.55, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const sway = Math.sin((t / STEP_LOOP) * TAU) * 0.07;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
      },
      hud(_t, on) {
        return {
          tag: on ? "段々に分かれた帯" : "なめらかな高さの色",
          lines: [
            on ? `steps ${fmt.num(u.uSteps!.value, 0)} · edge ${fmt.num(u.uEdge!.value)}` : "steps なし(連続)",
            `loop ${STEP_LOOP}s`,
          ],
        };
      },
      select: [hill],
      uniforms: [
        { key: "uSteps", label: "段数", min: 3, max: 14, step: 1, value: 5, digits: 0, apply: (v) => (u.uSteps!.value = v) },
        { key: "uEdge", label: "境目の線", min: 0, max: 1, step: 0.05, value: 0.6, digits: 2, apply: (v) => (u.uEdge!.value = v) },
      ],
    };
  },
};
export default demo;
