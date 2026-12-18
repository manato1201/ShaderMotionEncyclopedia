/* 水中から見た水面。見上げると真上だけに空と太陽が見え(スネルの窓)、
   周りの水面は鏡になって水中の景色を映す。魚と泡が横切る。
   比較の off は「角度によらず水面の向こうが見える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, rng } from "../../kit/math";
import { CRITICAL_DEG, TIR_LOOP, surfaceMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "total-internal-reflection",
  still: 2.6,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.0, rim: 0.6, env: 0.1, fogNear: 8, fogFar: 24, focus: new THREE.Vector3(0, 2.2, -1) });
    // 水面(頭上)
    const surfaceMat = surfaceMaterial();
    const surface = new THREE.Mesh(new THREE.PlaneGeometry(13, 9), surfaceMat);
    surface.rotation.x = Math.PI / 2;
    surface.position.set(0, 3.6, -1.2);
    S.scene.add(surface);
    // 水中の岩と海藻
    const rockMat = S.mat.matte("#2c3e42");
    const rand = rng(9);
    for (let i = 0; i < 9; i++) {
      const rock = new THREE.Mesh(new THREE.SphereGeometry(0.5 + rand() * 0.7, 20, 14), rockMat);
      rock.scale.y = 0.55;
      rock.position.set(-4.5 + i * 1.15 + rand() * 0.4, -0.25, -2.6 + rand() * 1.6);
      rock.castShadow = true;
      S.scene.add(rock);
    }
    const weedMat = S.mat.matte("#1e5d43");
    const weeds: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const weed = new THREE.Mesh(new THREE.ConeGeometry(0.07, 1.5 + rand(), 7), weedMat);
      weed.position.set(-4.6 + rand() * 9.2, 0.7, -2.8 + rand() * 2.2);
      weeds.push(weed);
      S.scene.add(weed);
    }
    // 魚の群れ(シルエット)
    const fishMat = S.mat.plastic("#12333d");
    const fishes: THREE.Group[] = [];
    for (let i = 0; i < 9; i++) {
      const fish = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), fishMat);
      body.scale.set(1.9, 0.75, 0.4);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 4), fishMat);
      tail.rotation.z = Math.PI / 2;
      tail.scale.z = 0.25;
      tail.position.x = -0.36;
      fish.add(body, tail);
      fish.userData = { offset: rand(), lane: 1.7 + rand() * 1.1, z: -2.4 + rand() * 1.8, speed: 0.05 + rand() * 0.03 };
      fishes.push(fish);
      S.scene.add(fish);
    }
    // 泡
    const bubbles: THREE.Mesh[] = [];
    const bubbleMat = new THREE.MeshPhysicalMaterial({ color: "#cfeeff", transparent: true, opacity: 0.55, roughness: 0.1 });
    for (let i = 0; i < 36; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.025 + rand() * 0.04, 12, 8), bubbleMat);
      b.userData = { x: -4 + rand() * 8, z: -2.6 + rand() * 2.4, speed: 0.3 + rand() * 0.45, phase: rand() };
      bubbles.push(b);
      S.scene.add(b);
    }
    // 光の柱
    const shaftMat = new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (const x of [-1.4, 0.2, 1.7]) {
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 3.8), shaftMat);
      shaft.position.set(x, 1.8, -1.6);
      shaft.rotation.z = 0.28;
      S.scene.add(shaft);
    }

    S.camera.fov = 46;
    S.camera.position.set(0, 1.15, 3.9);
    S.target.set(0, 2.7, -1.4);

    return {
      update(t, on) {
        const u = phase(t, TIR_LOOP);
        surfaceMat.uniforms.uTime!.value = t;
        surfaceMat.uniforms.uOn!.value = on ? 1 : 0;
        shaftMat.opacity = on ? 0.05 : 0.015;
        for (const fish of fishes) {
          const d = fish.userData as { offset: number; lane: number; z: number; speed: number };
          const k = (u + d.offset) % 1;
          fish.position.set(-5.2 + k * 10.4, d.lane + Math.sin(t * 2.2 + d.offset * 20) * 0.08, d.z);
          fish.rotation.y = Math.sin(t * 6 + d.offset * 30) * 0.18;
        }
        for (const b of bubbles) {
          const d = b.userData as { x: number; z: number; speed: number; phase: number };
          const y = ((d.phase + t * d.speed * 0.14) % 1) * 3.4;
          b.position.set(d.x + Math.sin(t * 2.4 + d.phase * 20) * 0.06, y, d.z);
        }
        weeds.forEach((weed, i) => {
          weed.rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.14;
        });
        S.camera.position.x = Math.sin(u * Math.PI * 2) * 0.35;
      },
      hud(t, on) {
        return {
          tag: on ? "真上だけ空、周りは鏡" : "水面の向こうが全部見える",
          lines: [
            `t ${fmt.sec(phase(t, TIR_LOOP) * TIR_LOOP)} / ${TIR_LOOP}s`,
            `critical angle ${fmt.deg(CRITICAL_DEG, 1)}`,
          ],
        };
      },
      select: fishes.slice(0, 3),
    };
  },
};
export default demo;
