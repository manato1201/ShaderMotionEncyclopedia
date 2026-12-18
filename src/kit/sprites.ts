/* CPU で位置を決める粒の板。球や箱を並べる代わりに、柔らかい煙・光の粒・筋・薄片をカメラ向きの板で描く。
   向き(dir)を渡すと、その向きに伸ばした帯になる。 */
import * as THREE from "three";

export type SpriteShape = "puff" | "glow" | "streak" | "flake";

export type Sprites = THREE.InstancedMesh & {
  /** i 番の粒を置く。size は半径、dir を渡すと長さ size × stretch の帯になる */
  put(i: number, p: THREE.Vector3 | readonly [number, number, number], size: number, color: THREE.Color, alpha?: number, turn?: number, dir?: THREE.Vector3, stretch?: number): void;
  done(): void;
};

const SHAPE: Record<SpriteShape, number> = { puff: 0, glow: 1, streak: 2, flake: 3 };

export function createSprites(count: number, shape: SpriteShape, o: { additive?: boolean } = {}): Sprites {
  const geo = new THREE.PlaneGeometry(2, 2);
  const attr = (name: string, size: number) => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(count * size), size);
    a.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute(name, a);
    return a;
  };
  const iPos = attr("iPos", 3), iShape = attr("iShape", 4), iColor = attr("iColor", 4), iDir = attr("iDir", 3);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: shape === "flake",
    blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    side: THREE.DoubleSide,
    defines: { SHAPE: SHAPE[shape] },
    vertexShader: /* glsl */ `
      attribute vec3 iPos;
      attribute vec4 iShape; // 半径, 伸び, 回転, 番号
      attribute vec4 iColor;
      attribute vec3 iDir;
      varying vec2 vUv;
      varying vec4 vColor;
      varying float vSeed;
      void main() {
        vUv = position.xy;
        vColor = iColor;
        vSeed = fract(sin(iShape.w * 91.3458) * 47453.5453);
        vec4 view = viewMatrix * modelMatrix * vec4(iPos, 1.0);
        float size = iShape.x;
        if (dot(iDir, iDir) > 0.0) {
          vec3 axis = normalize(mat3(viewMatrix) * mat3(modelMatrix) * iDir);
          vec3 across = normalize(cross(view.xyz, axis));
          view.xyz += axis * position.y * size * iShape.y + across * position.x * size;
        } else {
          float c = cos(iShape.z), s = sin(iShape.z);
          view.xy += mat2(c, -s, s, c) * position.xy * size;
        }
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying vec4 vColor;
      varying float vSeed;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) { return 0.55 * noise(p) + 0.3 * noise(p * 2.1 + 7.0) + 0.15 * noise(p * 4.3 + 3.0); }
      void main() {
        float r = length(vUv);
        vec3 col = vColor.rgb;
        float a = vColor.a;
        #if SHAPE == 0
          // 煙・霧: 縁を雑音で崩し、上側を少し明るくする
          vec2 q = vUv * 2.3 + vSeed * 40.0;
          float n = fbm(q);
          float d = smoothstep(1.0, 0.15, r + (n - 0.5) * 0.9);
          a *= d * (0.55 + 0.6 * n);
          col *= 0.78 + 0.34 * clamp(vUv.y * 0.6 + (fbm(q + vec2(0.0, -0.5)) - n) * 2.0 + 0.5, 0.0, 1.0);
        #elif SHAPE == 1
          float core = exp(-r * r * 16.0);
          float halo = exp(-r * r * 3.2) * max(1.0 - r * r, 0.0);
          col = col * halo + mix(col, vec3(1.0), 0.6) * core * 1.2;
          a *= clamp(halo + core, 0.0, 1.0);
        #elif SHAPE == 2
          float body = exp(-vUv.x * vUv.x * 4.0);
          float tail = pow(clamp(vUv.y * 0.5 + 0.5, 0.0, 1.0), 1.5) * smoothstep(1.0, 0.8, vUv.y);
          col += vec3(0.3) * body * tail * tail;
          a *= body * tail;
        #else
          // 薄片: 角の欠けた不定形
          float ang = atan(vUv.y, vUv.x);
          float edge = 0.55 + 0.45 * noise(vec2(ang * 2.2, vSeed * 20.0));
          if (r > edge) discard;
          col *= 0.7 + 0.5 * fbm(vUv * 3.0 + vSeed * 9.0) + 0.15 * vUv.y;
        #endif
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
      }`,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count) as unknown as Sprites;
  mesh.frustumCulled = false;
  for (let i = 0; i < count; i++) iShape.setW(i, i);
  mesh.put = (i, p, size, color, alpha = 1, turn = 0, dir, stretch = 1) => {
    if (Array.isArray(p)) iPos.setXYZ(i, p[0]!, p[1]!, p[2]!);
    else iPos.setXYZ(i, (p as THREE.Vector3).x, (p as THREE.Vector3).y, (p as THREE.Vector3).z);
    iShape.setXYZ(i, size, stretch, turn);
    iColor.setXYZW(i, color.r, color.g, color.b, alpha);
    if (dir) iDir.setXYZ(i, dir.x, dir.y, dir.z);
    else iDir.setXYZ(i, 0, 0, 0);
  };
  mesh.done = () => {
    iPos.needsUpdate = iShape.needsUpdate = iColor.needsUpdate = iDir.needsUpdate = true;
  };
  return mesh;
}
