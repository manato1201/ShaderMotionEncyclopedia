/* レンズ歪み補正（樽型に曲がった直線を戻す）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 6 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 6;
export const TAU = Math.PI * 2;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
/** 0→1→0 の往復 */
export const pp = (u: number): number => 1 - Math.abs(1 - 2 * u);
export const sstep = (a: number, b: number, x: number): number => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
/** 固定シードの乱数（絵は時間 t と on だけで決まる） */
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
export const std = (color: string, roughness = 0.8, metalness = 0): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const shadowed = <T extends THREE.Mesh>(m: T): T => {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
export const box = (w: number, h: number, d: number, color: string, x: number, y: number, z: number): THREE.Mesh => {
  const m = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, 0.85)));
  m.position.set(x, y, z);
  return m;
};
export const sph = (r: number, color: string, x: number, y: number, z: number): THREE.Mesh => {
  const m = shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), std(color, 0.7)));
  m.position.set(x, y, z);
  return m;
};
export const cyl = (rt: number, rb: number, h: number, color: string, x: number, y: number, z: number, seg = 24): THREE.Mesh => {
  const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), std(color, 0.85)));
  m.position.set(x, y, z);
  return m;
};
/** canvas テクスチャを作る */
export const cnv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D, THREE.CanvasTexture] => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return [c, g, tex];
};

export type Subject = {
  group: THREE.Group;
  update(t: number, on: boolean): void;
  readout(t: number, on: boolean): string[];
};

export function createSubject(): Subject {
  const group = new THREE.Group();
  // 建物の正面（直線の多い被写体）
  const [, g, tex] = cnv(640, 420);
  g.fillStyle = "#b8c4cc"; g.fillRect(0, 0, 640, 420);
  g.fillStyle = "#9fb0ba"; g.fillRect(0, 0, 640, 46);
  for (let row = 0; row < 5; row++) for (let col = 0; col < 8; col++) {
    const x = 28 + col * 76, y = 66 + row * 68;
    g.fillStyle = "#33505f"; g.fillRect(x, y, 52, 46);
    g.fillStyle = "rgba(190,220,235,0.75)"; g.fillRect(x + 4, y + 4, 20, 18);
    g.strokeStyle = "#e8ecee"; g.lineWidth = 3; g.strokeRect(x, y, 52, 46);
  }
  g.fillStyle = "#7d8b94"; g.fillRect(0, 396, 640, 24);
  tex.needsUpdate = true;
  // 歪みはフラグメントシェーダーで掛ける（写真のポスト処理そのもの）
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTex: { value: tex }, uK: { value: 0 }, uWipe: { value: 0.5 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `
      uniform sampler2D uTex; uniform float uK; uniform float uWipe; varying vec2 vUv;
      void main(){
        vec2 c = vUv - 0.5; c.x *= 1.52;
        float r2 = dot(c, c);
        // 補正の境目: ワイプより右は補正後(直線)、左は樽型のまま。同一建物の中で比べる
        float k = uK * (1.0 - smoothstep(uWipe - 0.07, uWipe + 0.07, vUv.x));
        vec2 src = 0.5 + (vUv - 0.5) * (1.0 + k * r2);
        if (src.x < 0.0 || src.x > 1.0 || src.y < 0.0 || src.y > 1.0) { gl_FragColor = vec4(0.05,0.06,0.07,1.0); return; }
        gl_FragColor = texture2D(uTex, src);
      }`,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(6.3, 4.14), mat);
  screen.position.y = 1.66; group.add(screen);
  let k = 0;
  return { group,
    update(t, on) {
      // on: 補正の境目が建物を横切り、右側が直線に戻る / off: 全体が樽型のまま
      k = -0.32;
      mat.uniforms.uK!.value = k;
      mat.uniforms.uWipe!.value = on ? 0.5 + Math.sin(phase(t) * TAU) * 0.16 : 2.0;
    },
    readout(_t, on) {
      return [`歪み係数 k1 = ${k.toFixed(2)}`,
              on ? "境目の右は直線に戻る" : "端ほど大きく曲がる樽型歪み"];
    } };
}
