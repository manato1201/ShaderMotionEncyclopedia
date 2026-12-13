// 拍動する膨らみ(Three.js)
// GLSL は shaders/inflate-pulse.glsl をそのまま読み込む。uTime を進めるだけで脈打つ。
import * as THREE from "three";
import source from "../../../shaders/inflate-pulse.glsl?raw";
import { splitStages } from "../../kit/glsl";

const BASE = "#e4dfd6";
const ACCENT = "#ff6f61";

export function createInflatePulseMaterial(
  opts: { base?: THREE.ColorRepresentation; accent?: THREE.ColorRepresentation } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uAmp: { value: 0.09 },
      uBaseColor: { value: new THREE.Color(opts.base ?? BASE) },
      uAccentColor: { value: new THREE.Color(opts.accent ?? ACCENT) },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}

/** 拍の強さ 0..1。周期 2 秒で、t = 0.5s に最大になる */
export function pulseAmount(t: number): number {
  return 0.5 + 0.5 * Math.sin(Math.PI * t);
}
