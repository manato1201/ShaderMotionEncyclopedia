
/* 魂の炎。台座のろうそくの上に青い炎が浮かぶ。off は小さな橙の炎。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, fract, rng } from "../../kit/math";
import { SOUL_LOOP, createSoulFlameMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "soul-flame",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 46, keyIntensity: 1.1, env: 0.18, focus: new THREE.Vector3(0, 1.2, 0) });
    const pedestal = S.props.pedestal(0.85, 0.55, "violet");
    S.scene.add(pedestal);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.55, 32), S.mat.ceramic("#e8e2d4"));
    candle.position.y = 0.55 + 0.28;
    candle.castShadow = true;
    S.scene.add(candle);
    const flameMat = studio.bind(createSoulFlameMaterial());
    const flame = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.5), flameMat);
    flame.position.y = 1.12 + 0.72;
    S.scene.add(flame);
    const flame2 = flame.clone();
    flame2.rotation.y = Math.PI / 2;
    S.scene.add(flame2);
    const light = new THREE.PointLight("#4da3ff", 6, 7, 1.6);
    light.position.set(0, 1.9, 0.4);
    S.scene.add(light);
    // 墓石と枯れ木の影で霊的な場にする
    for (const [x, z, ry] of [[-1.7, -0.9, 0.3], [1.8, -1.1, -0.25], [-2.5, -1.6, 0.15]] as const) {
      const stone = S.props.block(0.55, 0.95, 0.14, S.mat.matte("stone"));
      stone.position.set(x, 0, z);
      stone.rotation.y = ry;
      stone.rotation.z = 0.05;
      S.scene.add(stone);
    }
    const figure = S.props.figure("bone");
    figure.scale.setScalar(0.92);
    figure.position.set(1.35, 0, 0.55);
    figure.rotation.y = -0.9;
    S.scene.add(figure);
    // 火の粉
    const N = 60;
    const rand = rng(777);
    const seeds = Array.from({ length: N }, () => [rand(), rand(), rand()] as const);
    const pos = new Float32Array(N * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const sparks = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#9fd4ff", size: 0.035, transparent: true, opacity: 0.9, depthWrite: false }));
    S.scene.add(sparks);
    S.camera.fov = 38;
    S.camera.position.set(0.7, 1.9, 5.0);
    S.target.set(0, 1.45, 0);
    const u = flameMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const phase = (t / SOUL_LOOP) * TAU;
        const flicker = 0.88 + 0.12 * Math.sin(phase * 4) + 0.06 * Math.sin(phase * 7);
        light.color.set(on ? "#4da3ff" : "#ff9a3c");
        light.intensity = (on ? 7 : 2.5) * flicker;
        flame.position.y = 1.84 + (on ? Math.sin(phase * 2) * 0.05 : 0);
        flame2.position.y = flame.position.y;
        for (let i = 0; i < N; i++) {
          const [a, b, c] = seeds[i]!;
          const rise = fract(b + (t / SOUL_LOOP) * 2);
          pos[i * 3] = Math.sin(a * TAU + rise * 5) * 0.22 * rise;
          pos[i * 3 + 1] = 1.25 + rise * (on ? 1.5 : 0.5);
          pos[i * 3 + 2] = Math.cos(a * TAU) * 0.18 * rise + (c - 0.5) * 0.1;
        }
        geo.attributes.position!.needsUpdate = true;
        (sparks.material as THREE.PointsMaterial).color.set(on ? "#9fd4ff" : "#ffb056");
      },
      hud(t, on) {
        const tt = ((t % SOUL_LOOP) + SOUL_LOOP) % SOUL_LOOP;
        const phase = (t / SOUL_LOOP) * TAU;
        const flicker = 0.88 + 0.12 * Math.sin(phase * 4) + 0.06 * Math.sin(phase * 7);
        return {
          tag: on ? "青く揺れる魂の炎" : "ろうそくの小さな炎",
          lines: [`t ${fmt.sec(tt)} / ${SOUL_LOOP}s`, `明滅 ${fmt.num(flicker)} · 火の粉 ${N} 個`],
        };
      },
      select: [flame],
      uniforms: [
        { key: "uIntensity", label: "炎の明るさ", min: 0.4, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
