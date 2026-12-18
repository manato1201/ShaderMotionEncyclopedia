/* 皮膚の表面下散乱(SSS, Three.js)
   光は皮膚の表面で跳ね返るだけでなく、少し中へ入って散乱し、入った場所から
   ずれた場所から出てくる。明暗の境界がぼけて赤みを帯び、耳のような薄い部分は
   後ろからの光が透けて赤く光る。wrap lighting と透過項で近似する。 */
import * as THREE from "three";

export const SSS_LOOP = 5;
/** 散乱で光がにじむ幅の目安 [mm] */
export const SCATTER_MM = 2.4;

export function skinMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uLightDir: { value: new THREE.Vector3(-0.5, 0.4, 0.6).normalize() },
      uBackDir: { value: new THREE.Vector3(0.3, 0.2, -1).normalize() },
      uBase: { value: new THREE.Color(0.91, 0.71, 0.56) },
      uScatter: { value: new THREE.Color(0.79, 0.23, 0.16) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      void main() {
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uOn;
      uniform vec3 uLightDir;
      uniform vec3 uBackDir;
      uniform vec3 uBase;
      uniform vec3 uScatter;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(cameraPosition - vWorldPos);
        float ndl = dot(n, uLightDir);
        // off: 通常のランバート(境界がはっきり)。on: wrap で境界を回り込ませる
        float wrap = mix(0.0, 0.55, uOn);
        float diffuse = clamp((ndl + wrap) / (1.0 + wrap), 0.0, 1.0);
        diffuse = pow(diffuse, mix(1.0, 1.35, uOn));
        // 明暗境界の少し影側で赤くにじむ散乱光
        float bleed = smoothstep(0.45, -0.05, ndl) * smoothstep(-0.85, -0.1, ndl);
        vec3 col = uBase * (0.14 + diffuse * 0.95);
        col += uScatter * bleed * 0.3 * uOn;
        // 後ろからの光の透過。視線と光が向かい合う薄い部分で強くなる
        float through = pow(clamp(dot(v, -uBackDir) * 0.5 + 0.5, 0.0, 1.0), 3.0);
        float thin = pow(1.0 - abs(dot(n, v)), 1.5);
        col += uScatter * through * (0.14 + thin * 0.85) * uOn * (0.85 + 0.15 * sin(uTime * 1.2566));
        // つや
        vec3 h = normalize(uLightDir + v);
        col += vec3(1.0, 0.92, 0.85) * pow(clamp(dot(n, h), 0.0, 1.0), 42.0) * 0.28;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}
