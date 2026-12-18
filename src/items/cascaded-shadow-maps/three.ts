/* カスケードシャドウ（近い影は細かく、遠い影は粗く）（Three.js）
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
  // 地面テクスチャに影を描く（手前ほど細かく描けるかを比べる）
  const W = 512, H = 512;
  const [cv, g, tex] = cnv(W, H);
  const trees: { x: number; z: number; s: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const z = 2.6 - i * 2.5;
    trees.push({ x: -2.3, z, s: 1 - i * 0.05 }, { x: 2.3, z: z - 0.7, s: 1 - i * 0.05 });
  }
  const drawGround = (on: boolean) => {
    // 粗い影地図の再現: 小さいキャンバスに描いて拡大する
    const small = document.createElement("canvas");
    const res = on ? 512 : 48;
    small.width = res; small.height = res;
    const sg = small.getContext("2d")!;
    sg.fillStyle = "#7d9b63"; sg.fillRect(0, 0, res, res);
    sg.fillStyle = "#c9b18a";
    sg.fillRect(res * 0.42, 0, res * 0.16, res); // 道
    const px = (x: number) => (x + 5) / 10 * res;
    const pz = (z: number) => (z + 14.5) / 19 * res;
    for (const tr of trees) {
      // 低い太陽の長い影: 道を横切るほど伸ばし、解像度差が輪郭に出るようにする
      sg.fillStyle = "rgba(24,38,28,0.62)";
      sg.beginPath();
      sg.ellipse(px(tr.x + 1.15), pz(tr.z + 0.55), res * 0.115 * tr.s, res * 0.034 * tr.s, -0.62, 0, TAU);
      sg.fill();
      sg.strokeStyle = "rgba(24,38,28,0.55)";
      sg.lineWidth = Math.max(1, res * 0.012);
      sg.beginPath();
      sg.moveTo(px(tr.x), pz(tr.z));
      sg.lineTo(px(tr.x + 1.5), pz(tr.z + 0.85));
      sg.stroke();
    }
    g.imageSmoothingEnabled = on;
    g.clearRect(0, 0, W, H);
    g.drawImage(small, 0, 0, W, H);
    if (on) {
      // 手前（画面下）の影だけ高解像度で描き直す = 近い帯
      g.fillStyle = "rgba(24,38,28,0.55)";
      for (const tr of trees.slice(0, 8)) {
        g.beginPath();
        g.ellipse((tr.x + 1.15 + 5) / 10 * W, (tr.z + 0.55 + 14.5) / 19 * H, W * 0.115 * tr.s, H * 0.034 * tr.s, -0.62, 0, TAU);
        g.fill();
        g.strokeStyle = "rgba(24,38,28,0.5)";
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo((tr.x + 5) / 10 * W, (tr.z + 14.5) / 19 * H);
        g.lineTo((tr.x + 1.5 + 5) / 10 * W, (tr.z + 0.85 + 14.5) / 19 * H);
        g.stroke();
      }
    }
    tex.needsUpdate = true;
    void cv;
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 19),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -5);
  ground.receiveShadow = true; group.add(ground);
  for (const tr of trees) {
    const tree = new THREE.Group();
    tree.add(cyl(0.07, 0.1, 1.1, "#6b4a2f", 0, 0.55, 0, 8));
    const crown = sph(0.62, "#3e6b35", 0, 1.55, 0);
    crown.scale.y = 1.15; tree.add(crown);
    tree.add(sph(0.42, "#4a7c40", 0.35, 1.25, 0.15));
    tree.position.set(tr.x, 0, tr.z); tree.scale.setScalar(tr.s);
    tree.traverse((o) => { (o as THREE.Mesh).castShadow = false; });
    group.add(tree);
  }
  let lastOn: boolean | null = null;
  return { group,
    update(t, on) {
      if (on !== lastOn) { drawGround(on); lastOn = on; }
      group.rotation.y = Math.sin(phase(t) * TAU) * 0.05;
    },
    readout(_t, on) {
      return [on ? "512²で描き手前の影を描き直す" : "48²の影地図を拡大",
              on ? "遠くの帯は粗くても目立たない" : "手前の影が階段状に崩れる"];
    } };
}
