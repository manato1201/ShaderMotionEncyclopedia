/* 辺の色がつながるタイル模様（ワンタイル）（Three.js）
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
  const COLS = 8, ROWS = 6;
  const edgeCols = ["#7d9b63", "#b08954", "#4a86a8"]; // 草・道・川
  const makeTex = (matched: boolean) => {
    const [, g, tex] = cnv(1024, 768);
    const r = rng(matched ? 17 : 23);
    const tw = 1024 / COLS, th = 768 / ROWS;
    // 各タイルの辺の色 [上,右,下,左]
    const tiles: number[][] = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (matched) {
        const top = y > 0 ? tiles[(y - 1) * COLS + x]![2]! : Math.floor(r() * 3);
        const left = x > 0 ? tiles[y * COLS + x - 1]![1]! : Math.floor(r() * 3);
        tiles.push([top, Math.floor(r() * 3), Math.floor(r() * 3), left]);
      } else {
        tiles.push([0, 1, 2, 3].map(() => Math.floor(r() * 3)));
      }
    }
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const e = tiles[y * COLS + x]!;
      const cx = x * tw + tw / 2, cy = y * th + th / 2;
      g.fillStyle = "#86a868"; g.fillRect(x * tw, y * th, tw, th);
      // 中心から各辺へ、辺の色の帯を引く
      const mids: [number, number][] = [[cx, y * th], [x * tw + tw, cy], [cx, y * th + th], [x * tw, cy]];
      e.forEach((c, k) => {
        if (c === 0) return;
        g.strokeStyle = edgeCols[c]!;
        g.lineWidth = c === 2 ? 30 : 24;
        g.lineCap = "round";
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(mids[k]![0], mids[k]![1]); g.stroke();
      });
      const center = e.find((c) => c !== 0);
      if (center !== undefined) {
        g.fillStyle = edgeCols[center]!;
        g.beginPath(); g.arc(cx, cy, 17, 0, TAU); g.fill();
      }
      g.strokeStyle = "rgba(60,70,50,0.35)"; g.lineWidth = 2;
      g.strokeRect(x * tw, y * th, tw, th);
    }
    tex.needsUpdate = true;
    // 一致率を数える
    let ok = 0, total = 0;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (x + 1 < COLS) { total++; if (tiles[y * COLS + x]![1] === tiles[y * COLS + x + 1]![3]) ok++; }
      if (y + 1 < ROWS) { total++; if (tiles[y * COLS + x]![2] === tiles[(y + 1) * COLS + x]![0]) ok++; }
    }
    return { tex, rate: ok / total };
  };
  const onT = makeTex(true), offT = makeTex(false);
  const mat = new THREE.MeshStandardMaterial({ map: onT.tex, roughness: 0.9 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.8), mat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.02; floor.receiveShadow = true;
  group.add(floor);
  group.add(box(6.6, 0.12, 5.0, "#5a4a38", 0, -0.05, 0));
  // 小さな家と木（地図の上の物）
  for (const [hx, hz] of [[-2.2, -1.4], [1.8, 1.2], [2.5, -1.6]] as const) {
    group.add(box(0.5, 0.38, 0.44, "#e8e3d8", hx, 0.21, hz));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.3, 4), std("#a84a36", 0.85));
    roof.position.set(hx, 0.55, hz); roof.rotation.y = Math.PI / 4; roof.castShadow = true;
    group.add(roof);
  }
  const r2 = rng(4);
  for (let i = 0; i < 14; i++) {
    const x = -3 + r2() * 6, z = -2.1 + r2() * 4.2;
    group.add(sph(0.16 + r2() * 0.1, "#3e6b35", x, 0.3, z));
    group.add(cyl(0.025, 0.035, 0.22, "#6b4a2f", x, 0.11, z, 6));
  }
  return { group,
    update(t, on) {
      mat.map = on ? onT.tex : offT.tex;
      group.rotation.y = Math.sin(phase(t) * TAU) * 0.1;
    },
    readout(_t, on) {
      const rate = on ? onT.rate : offT.rate;
      return [`タイル ${COLS}×${ROWS} · 辺の一致率 ${(rate * 100).toFixed(0)}%`,
              on ? "道と川が途切れず続く" : "境目で道が途切れる"];
    } };
}
