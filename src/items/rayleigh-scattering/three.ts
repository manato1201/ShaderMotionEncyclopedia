/* 青空と夕日（レイリー散乱）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 8 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 8;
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
  select: THREE.Object3D[];
  update(t: number, on: boolean): void;
  readout(t: number, on: boolean): string[];
};

export function createSubject(): Subject {
  const group = new THREE.Group();
  // 空（大きな曲面にグラデーションのシェーダー）
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: 0.7 }, uOn: { value: 1 } },
    vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `
      uniform float uSun; uniform float uOn; varying vec3 vDir;
      void main(){
        float h = clamp(vDir.y, -0.08, 1.0);
        float day = smoothstep(-0.05, 0.55, uSun);
        vec3 zenDay = vec3(0.05, 0.30, 0.85);
        vec3 horDay = vec3(0.72, 0.85, 0.95);
        vec3 zenSet = vec3(0.06, 0.10, 0.38);
        vec3 horSet = vec3(1.25, 0.36, 0.05);
        vec3 zen = mix(zenSet, zenDay, day);
        vec3 hor = mix(horSet, horDay, day);
        vec3 col = mix(hor, zen, pow(max(h, 0.0), 0.55));
        // 太陽の周りのにじみ
        vec3 sunDir = normalize(vec3(0.35, uSun, -1.0));
        float d = max(dot(normalize(vDir), sunDir), 0.0);
        vec3 glow = mix(vec3(1.0, 0.42, 0.14), vec3(1.0, 0.96, 0.88), day);
        col += glow * (pow(d, 220.0) * 1.6 + pow(d, 8.0) * 0.35 * (1.0 - day * 0.6));
        vec3 flatCol = mix(vec3(0.72, 0.85, 0.95), vec3(0.16, 0.42, 0.78), pow(max(h, 0.0), 0.55));
        flatCol += vec3(1.0, 0.98, 0.94) * pow(d, 220.0) * 1.6;
        gl_FragColor = vec4(mix(flatCol, col, uOn), 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 20), skyMat);
  group.add(sky);
  // 海
  const seaMat = new THREE.MeshStandardMaterial({ color: "#2e6b8a", roughness: 0.18, metalness: 0.1 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(40, 22, 60, 30), seaMat);
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, -6);
  group.add(sea);
  const seaBase = (sea.geometry.attributes.position as THREE.BufferAttribute).array.slice();
  // 岬のシルエットと灯台
  const cape = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.7, 7), std("#33413a", 1));
  cape.position.set(-4.6, 0.55, -4.5); cape.scale.set(1.3, 1, 0.8); group.add(cape);
  const tower = cyl(0.16, 0.22, 1.15, "#e8e3d8", -4.6, 1.85, -4.5, 14);
  group.add(tower);
  group.add(cyl(0.17, 0.17, 0.22, "#c8553d", -4.6, 2.05, -4.5, 14));
  const lamp = sph(0.11, "#ffd166", -4.6, 2.52, -4.5);
  (lamp.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#ffb056");
  (lamp.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
  group.add(lamp);
  let elev = 0;
  return { group, select: [tower],
    update(t, on) {
      const ph = phase(t);
      const sunY = Math.cos(ph * TAU) * 0.72 - 0.02; // 昼→夕→夜明け前→昼
      elev = Math.asin(clamp(sunY, -1, 1)) * 180 / Math.PI;
      skyMat.uniforms.uSun!.value = sunY;
      skyMat.uniforms.uOn!.value = on ? 1 : 0;
      const day = clamp((sunY + 0.05) / 0.6);
      const seaCol = new THREE.Color("#8a3b2e").lerp(new THREE.Color("#2e6b8a"), on ? day : 1);
      seaMat.color.copy(seaCol);
      (lamp.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? (1 - day) * 2.4 : 0;
      // 海面のさざ波
      const pos = sea.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = seaBase[i * 3]!, y = seaBase[i * 3 + 1]!;
        pos.setZ(i, Math.sin(x * 0.9 + ph * TAU * 2) * 0.05 + Math.cos(y * 1.3 - ph * TAU * 2) * 0.04);
      }
      pos.needsUpdate = true;
      sea.geometry.computeVertexNormals();
    },
    readout(_t, on) {
      return [`太陽の仰角 ${elev.toFixed(0)}°`,
              on ? (elev > 18 ? "青が散って空が青い" : "青を失って夕日が赤い") : "色の変わらない白い太陽"];
    } };
}
