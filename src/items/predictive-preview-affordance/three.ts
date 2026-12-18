/* 次のカードが覗くUI（横スクロールの予告）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 6 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";
import { paintPhoto, type PhotoKind } from "../../kit/flat-picture-redraw";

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
  // スマートフォン（画面は canvas に描く実UI）
  const phone = new THREE.Group();
  phone.add(box(2.3, 4.3, 0.16, "#1c1f24", 0, 0, -0.09));
  const W = 412, H = 804;
  const [, g, tex] = cnv(W, H);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.06, 4.02),
    new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.z = 0.005;
  phone.add(screen);
  phone.position.y = 2.05;
  group.add(phone);
  const scenes: [PhotoKind, string][] = [
    ["valley-forest", "里山"], ["dusk", "夕日"], ["sea", "灯台"],
    ["night", "夜景"], ["dusk-rocks", "岩場"]];
  // 写真は先に描いておく(送るたびに描き直さない)
  const photos = scenes.map(([kind]) => paintPhoto(kind, 636, 1040));
  const card = (x: number, y: number, w: number, h: number, i: number) => {
    const label = scenes[i]![1];
    g.save();
    g.beginPath();
    g.roundRect(x, y, w, h, 26);
    g.clip();
    g.drawImage(photos[i]!, x, y, w, h);
    const band = g.createLinearGradient(0, y + h - 130, 0, y + h);
    band.addColorStop(0, "rgba(10,14,20,0)");
    band.addColorStop(1, "rgba(10,14,20,0.78)");
    g.fillStyle = band;
    g.fillRect(x, y + h - 130, w, 130);
    const gloss = g.createLinearGradient(x, y, x + w, y + h);
    gloss.addColorStop(0, "rgba(255,255,255,0.16)");
    gloss.addColorStop(0.4, "rgba(255,255,255,0)");
    g.fillStyle = gloss;
    g.fillRect(x, y, w, h);
    g.fillStyle = "#ffffff"; g.font = "bold 44px sans-serif"; g.textAlign = "left";
    g.fillText(label, x + 24, y + h - 28);
    g.restore();
    g.strokeStyle = "rgba(255,255,255,0.35)";
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(x + 1, y + 1, w - 2, h - 2, 25);
    g.stroke();
  };
  let index = 0, lastKey = "";
  const draw = (f: number, on: boolean) => {
    const key = `${on ? 1 : 0}:${Math.round(f * 60)}`;
    if (key === lastKey) return;
    lastKey = key;
    g.fillStyle = "#101418"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#f3ead8"; g.font = "bold 40px sans-serif"; g.textAlign = "left";
    g.fillText("おすすめの景色", 28, 66);
    g.fillStyle = "#8d939b"; g.font = "27px sans-serif";
    g.fillText("横に送って見る", 28, 108);
    const i0 = Math.floor(f) % scenes.length;
    const local = f - Math.floor(f);
    const slide = sstep(0.62, 0.95, local);
    index = i0;
    const cardW = on ? 318 : 356, cardH = 520, gap = on ? 342 : 412;
    const x0 = on ? 28 : 28;
    for (let k = -1; k <= 2; k++) {
      const i = ((i0 + k) % scenes.length + scenes.length) % scenes.length;
      card(x0 + (k - slide) * gap, 150, cardW, cardH, i);
    }
    for (let i = 0; i < scenes.length; i++) {
      g.fillStyle = i === i0 ? "#f3ead8" : "#5a6068";
      g.beginPath(); g.arc(W / 2 - 64 + i * 32, 724, 8, 0, TAU); g.fill();
    }
    tex.needsUpdate = true;
  };
  return { group,
    update(t, on) {
      draw(phase(t) * scenes.length, on);
      phone.rotation.y = Math.sin(phase(t) * TAU) * 0.08;
    },
    readout(_t, on) {
      return [`カード ${index + 1} / ${scenes.length} · 覗き幅 ${on ? "約 14%" : "0%"}`,
              on ? "次が見えて送れることが分かる" : "送れるかどうか分からない"];
    } };
}
