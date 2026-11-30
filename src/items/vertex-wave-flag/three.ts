// 頂点の波(旗のはためき)(Three.js)
// GLSL は shaders/vertex-wave-flag.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 板は竿の側を x = 0 にずらして作る(createFlagGeometry)。動かすのは uTime だけ。
import * as THREE from "three";
import source from "../../../shaders/vertex-wave-flag.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** 幅 w・高さ h の板。竿の側が x = 0、高さの中央が y = 0。波を細かく出すため分割を多めにする */
export function createFlagGeometry(
  w: number,
  h: number,
  segW = 72,
  segH = 40,
): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(w, h, segW, segH);
  geo.translate(w / 2, 0, 0);
  return geo;
}

export function createFlagMaterial(
  size: { w: number; h: number },
  opts: {
    base?: THREE.ColorRepresentation;
    stripe?: THREE.ColorRepresentation;
    loop?: number;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: opts.loop ?? 4 },
      uAmp: { value: 0.2 },
      uWaves: { value: 1.4 },
      uFlutter: { value: 0.015 },
      uWaveOn: { value: 1 },
      uSize: { value: new THREE.Vector2(size.w, size.h) },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#e4dfd6") },
      uStripeColor: { value: new THREE.Color(opts.stripe ?? "#ff6f61") },
      // 光と霧(舞台に合わせて差し替える)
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
