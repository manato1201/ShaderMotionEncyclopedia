/* 継ぎ目のない質感生成（イメージキルティング）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 4 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 4;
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
  // 見本の石壁（小さなキャンバス）
  const [srcCv, sg] = cnv(256, 256);
  const r = rng(31);
  sg.fillStyle = "#6e6257"; sg.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 130; i++) {
    const x = r() * 256, y = r() * 256, rad = 14 + r() * 30;
    const tone = 0.75 + r() * 0.5;
    sg.fillStyle = `rgb(${Math.round(150 * tone)},${Math.round(138 * tone)},${Math.round(120 * tone)})`;
    sg.beginPath();
    sg.ellipse(x, y, rad, rad * (0.6 + r() * 0.4), r() * TAU, 0, TAU);
    sg.fill();
    sg.strokeStyle = "rgba(60,52,44,0.55)"; sg.lineWidth = 2.5; sg.stroke();
  }
  // 大きな壁
  const [, g, tex] = cnv(768, 384);
  const drawWall = (on: boolean) => {
    if (!on) {
      for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) g.drawImage(srcCv, x * 192, y * 192, 192, 192);
    } else {
      const rr = rng(97);
      g.fillStyle = "#6e6257"; g.fillRect(0, 0, 768, 384);
      for (let py = 0; py < 3; py++) for (let px = 0; px < 5; px++) {
        const sx = rr() * 110, sy = rr() * 110;
        const dx = px * 160 - 14, dy = py * 136 - 14;
        const w2 = 188, h2 = 164;
        const [pc, pg2] = cnv(w2, h2);
        if (rr() > 0.5) { pg2.translate(w2, 0); pg2.scale(-1, 1); pg2.drawImage(srcCv, sx, sy, 146, 146, 0, 0, w2, h2); }
        else pg2.drawImage(srcCv, sx, sy, 146, 146, 0, 0, w2, h2);
        // 継ぎ目をぼかす: 縁のアルファを落とす
        pg2.globalCompositeOperation = "destination-in";
        const fade = (x0: number, y0: number, x1: number, y1: number) => {
          const gr = pg2.createLinearGradient(x0, y0, x1, y1);
          gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,1)");
          pg2.fillStyle = gr; pg2.fillRect(0, 0, w2, h2);
        };
        fade(0, 0, 34, 0); fade(w2, 0, w2 - 34, 0); fade(0, 0, 0, 30); fade(0, h2, 0, h2 - 30);
        g.drawImage(pc, dx, dy);
      }
    }
    tex.needsUpdate = true;
  };
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
  wall.position.y = 1.6; wall.receiveShadow = true; group.add(wall);
  group.add(box(6.6, 0.16, 0.3, "#4a443c", 0, 3.28, 0));
  // 手前の植木鉢
  for (const x of [-2.4, 2.4]) {
    group.add(cyl(0.26, 0.2, 0.42, "#a85b3f", x, 0.21, 1.1, 18));
    group.add(sph(0.34, "#4a7c40", x, 0.72, 1.1));
  }
  let lastOn: boolean | null = null;
  return { group,
    update(t, on) {
      if (on !== lastOn) { drawWall(on); lastOn = on; }
      group.rotation.y = Math.sin(phase(t) * TAU) * 0.07;
    },
    readout(_t, on) {
      return [on ? "断片 15 枚 · 継ぎ目は波形に隠す" : "同じ見本を 4×2 回繰り返し",
              on ? "周期が見えず大きな壁になる" : "同じ石の並びが目につく"];
    } };
}
