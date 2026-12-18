/* 舞台に置く水面。さざ波と雨の輪で法線を作り、映り込み・深さの色・照り返しを描く。
   時間の項はループ秒数の整数分の 1 の周期なので、頭と尻がつながる。 */
import * as THREE from "three";

export type WaterOptions = {
  deep?: string;
  shallow?: string;
  /** さざ波の強さ */
  wave?: number;
  /** 雨の輪の強さ(0 なら出さない) */
  rain?: number;
  /** 丸い水面にするときの半径(形の局所座標。0 なら切らない) */
  radius?: number;
  opacity?: number;
  loop?: number;
};

export type Water = THREE.ShaderMaterial & {
  uniforms: Record<string, THREE.IUniform> & { uTime: { value: number } };
};

export function createWaterMaterial(o: WaterOptions = {}): Water {
  return new THREE.ShaderMaterial({
    transparent: (o.opacity ?? 1) < 1,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: o.loop ?? 8 },
      uDeep: { value: new THREE.Color(o.deep ?? "#06222b") },
      uShallow: { value: new THREE.Color(o.shallow ?? "#14626a") },
      uWave: { value: o.wave ?? 1 },
      uRain: { value: o.rain ?? 0 },
      uRadius: { value: o.radius ?? 0 },
      uOpacity: { value: o.opacity ?? 1 },
      // 落下の波紋: 中心の x, z と、当たってからの秒数(負なら出さない)
      uImpact: { value: new THREE.Vector3(0, 0, -1) },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vPosW;
      varying vec2 vLocal;
      void main() {
        vLocal = position.xy;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vPosW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uLoop, uWave, uRain, uRadius, uOpacity;
      uniform vec3 uImpact;
      uniform vec3 uDeep, uShallow, uLightDir;
      varying vec3 vPosW;
      varying vec2 vLocal;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      // さざ波の傾き
      vec2 ripples(vec2 p, float ph) {
        vec2 g = vec2(0.0);
        float amp = 0.055;
        for (int i = 0; i < 6; i++) {
          float fi = float(i);
          float a = fi * 2.4;
          vec2 d = vec2(cos(a), sin(a));
          float k = 3.0 * pow(1.55, fi);
          float speed = floor(2.0 + fi); // ループ内の周期数
          g += d * cos(dot(p, d) * k + ph * speed + fi * 1.7) * amp;
          amp *= 0.82;
        }
        return g;
      }
      // 雨粒の輪: 升目ごとに 1 粒。輪は広がりながら消える
      vec2 rings(vec2 p, float u) {
        vec2 g = vec2(0.0);
        vec2 q = p * 3.2;
        vec2 cell = floor(q);
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 c = cell + vec2(float(i), float(j));
            float age = fract(u * 8.0 + h21(c));
            vec2 d = q - (c + 0.2 + 0.6 * vec2(h21(c + 7.3), h21(c + 3.1)));
            float r = length(d) + 1e-4;
            float x = r - age * 1.25;
            float env = exp(-x * x * 90.0) * (1.0 - age) * (1.0 - age);
            g += (d / r) * sin(x * 34.0) * env;
          }
        }
        return g;
      }
      // 暗いスタジオの映り込み(上の大きな面光源と横の帯)
      vec3 envColor(vec3 r) {
        vec3 c = mix(vec3(0.03, 0.04, 0.05), vec3(0.16, 0.22, 0.3), smoothstep(-0.1, 0.9, r.y));
        c += vec3(0.9, 0.95, 1.0) * smoothstep(0.86, 0.97, dot(r, normalize(vec3(0.25, 0.8, -0.55))));
        c += vec3(0.5, 0.6, 0.75) * exp(-pow((r.y - 0.28) * 9.0, 2.0)) * smoothstep(0.2, 0.9, -r.z);
        return c;
      }
      void main() {
        float edge = 1.0;
        if (uRadius > 0.0) {
          float d = length(vLocal);
          if (d > uRadius) discard;
          edge = smoothstep(uRadius, uRadius * 0.8, d);
        }
        float u = uTime / uLoop;
        vec2 g = ripples(vPosW.xz, u * 6.2831853) * uWave;
        if (uRain > 0.0) g += rings(vPosW.xz, u) * uRain * 0.3;
        if (uImpact.z > 0.0) {
          vec2 d = vPosW.xz - uImpact.xy;
          float r = length(d) + 1e-4;
          float front = uImpact.z * 0.85;
          float env = smoothstep(front + 0.05, front - 0.12, r) * exp(-(front - r) * 2.2) * exp(-uImpact.z * 0.8);
          g += (d / r) * sin((r - front) * 26.0) * env * 0.55;
        }
        vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
        vec3 v = normalize(cameraPosition - vPosW);
        float ndv = max(dot(n, v), 0.0);
        float fres = 0.03 + 0.97 * pow(1.0 - ndv, 5.0);
        vec3 body = mix(uShallow, uDeep, edge) * (0.55 + 0.45 * ndv);
        vec3 col = mix(body, envColor(reflect(-v, n)), clamp(fres * 1.6 + 0.08, 0.0, 1.0));
        col += vec3(1.0, 0.95, 0.85) * pow(max(dot(reflect(-v, n), uLightDir), 0.0), 220.0) * 2.5;
        col += vec3(0.5, 0.7, 0.75) * (1.0 - edge) * 0.12;
        gl_FragColor = vec4(col, uOpacity);
      }`,
  }) as Water;
}
