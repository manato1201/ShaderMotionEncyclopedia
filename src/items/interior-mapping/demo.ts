/* インテリアマッピング。夕方のビルの窓の奥に部屋が見える。視点を振ると奥行きがずれる。
   比較の off は「平らに光る窓」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { hash1, mod } from "../../kit/math";
import {
  LOOP, createInteriorMappingMaterial, skyDome,
} from "./three";
import type { Demo } from "../../demos/types";
import { bushGeometry } from "../../kit/nature";

const demo: Demo = {
  id: "interior-mapping",
  still: 1.7,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -55, keyElevation: 24, keyIntensity: 1.5, rim: 0.5, env: 0.18, fogNear: 13, fogFar: 34, focus: new THREE.Vector3(0, 2.2, 0) });
    S.scene.add(S.track(skyDome("#4d5f86", "#e8b98a")));
    S.scene.fog = new THREE.Fog("#c9a98c", 13, 34);
    // ビル本体(正面と側面に同じシェーダー、列数だけ変える)
    const frontMat = studio.bind(S.track(createInteriorMappingMaterial()));
    const sideMat = studio.bind(S.track(createInteriorMappingMaterial()));
    (sideMat.uniforms.uCols as THREE.IUniform<number>).value = 3;
    const u = frontMat.uniforms as Record<string, THREE.IUniform<number>>;
    const uSide = sideMat.uniforms as Record<string, THREE.IUniform<number>>;
    const front = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.2), frontMat);
    front.position.set(0, 2.6, 0);
    const side = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.2), sideMat);
    side.rotation.y = Math.PI / 2;
    side.position.set(3.6, 2.6, -1.8);
    const roof = new THREE.Mesh(new RoundedBoxGeometry(7.5, 0.22, 3.9, 2, 0.04), S.mat.matte("#3a3a40"));
    roof.position.set(0, 5.31, -1.8);
    roof.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.2, 0.2), S.mat.matte("#2c2c32"));
    back.position.set(0, 2.6, -3.6);
    S.scene.add(front, side, roof, back);
    // 屋上の小物(給水タンクとアンテナ)
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.8, 14), S.mat.matte("#5a5148"));
    tank.position.set(-2.4, 5.82, -2.2);
    tank.castShadow = true;
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.5, 6), S.mat.metal("stone"));
    antenna.position.set(2.6, 6.1, -2.6);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), S.mat.glow("#ff5040", 2.4));
    beacon.position.set(2.6, 6.88, -2.6);
    S.scene.add(tank, antenna, beacon);
    // 歩道と道路
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(13, 0.12, 2.2), S.mat.matte("#5c5c60"));
    sidewalk.position.set(0, 0.06, 1.35);
    sidewalk.receiveShadow = true;
    const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 5).rotateX(-Math.PI / 2), S.mat.matte("#2e2e34"));
    road.position.set(0, 0.005, 5.2);
    road.receiveShadow = true;
    S.scene.add(sidewalk, road);
    for (let i = 0; i < 6; i++) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.13).rotateX(-Math.PI / 2), S.mat.matte("#c8c4b8"));
      dash.position.set(-5 + i * 2, 0.012, 5.2);
      S.scene.add(dash);
    }
    // 街灯と街路樹
    const lampMat = S.mat.glow("#ffd9a0", 2.8);
    for (const x of [-3.4, 3.4]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 2.9, 8), S.mat.metal("graphite"));
      pole.position.set(x, 1.45, 2.1);
      pole.castShadow = true;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 6), S.mat.metal("graphite"));
      arm.rotation.z = Math.PI / 2.4;
      arm.position.set(x + (x < 0 ? 0.32 : -0.32), 2.95, 2.1);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), lampMat);
      lamp.position.set(x + (x < 0 ? 0.62 : -0.62), 3.08, 2.1);
      const light = new THREE.PointLight("#ffc98a", 6, 7, 1.9);
      light.position.copy(lamp.position);
      S.scene.add(pole, arm, lamp, light);
    }
    const leafMat = S.track(new THREE.MeshStandardMaterial({ color: "#2e4d2a", roughness: 0.95, flatShading: true }));
    for (const x of [-2.2, 0.4, 2.6]) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.15, 8), S.mat.matte("#4a3826"));
      trunk.position.set(x, 0.68, 1.7);
      trunk.castShadow = true;
      S.scene.add(trunk);
      for (let i = 0; i < 3; i++) {
        const blob = new THREE.Mesh(S.track(bushGeometry(70 + i * 2)), leafMat);
        const s = 0.52 - i * 0.11;
        blob.scale.set(s, s * 0.85, s);
        blob.position.set(x + (hash1(i, 161) - 0.5) * 0.3, 1.55 + i * 0.34, 1.7);
        blob.castShadow = true;
        S.scene.add(blob);
      }
      studio.contactShadow(0.75, 0.45).position.set(x, 0.13, 1.7);
    }
    // 隣のビルのシルエット
    for (const [x, z, w, h] of [[-7.6, -3.4, 3.6, 7.5], [7.9, -4.2, 4.2, 9], [-6.8, -7.5, 5, 11]] as const) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3), S.mat.matte("#33333c"));
      b.position.set(x, h / 2, z);
      S.scene.add(b);
    }
    S.camera.fov = 38;
    S.target.set(0.3, 2.45, 0);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        uSide.uTime!.value = t;
        uSide.uOn!.value = on ? 1 : 0;
        // 視点を左右に振って視差を見せる
        const sway = Math.sin((t / LOOP) * Math.PI * 2);
        S.camera.position.set(sway * 2.3, 2.75 + Math.cos((t / LOOP) * Math.PI * 2) * 0.22, 9.3);
        beacon.visible = mod(t, 1.5) < 0.9;
      },
      hud(t, on) {
        return {
          tag: on ? "奥行きのある部屋が見える" : "平らに光る窓",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 窓 6×4 + 側面 3×4`,
            on ? `奥行き ${fmt.num(u.uDepth!.value)}m · 点灯率 ${fmt.pct(u.uLit!.value)}` : "視差なし",
          ],
        };
      },
      select: [front],
      uniforms: [
        { key: "uDepth", label: "部屋の奥行き", min: 0.25, max: 1.8, step: 0.05, value: 0.9, unit: "m", digits: 2, apply: (v) => { u.uDepth!.value = v; uSide.uDepth!.value = v; } },
        { key: "uLit", label: "点灯している窓の割合", min: 0.1, max: 1, step: 0.05, value: 0.65, digits: 2, apply: (v) => { u.uLit!.value = v; uSide.uLit!.value = v; } },
      ],
    };
  },
};
export default demo;
