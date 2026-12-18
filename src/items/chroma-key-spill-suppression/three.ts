/* クロマキー合成と緑の色被り除去(Three.js) — 実物の場面を組み、update(t, on) だけで絵を決める。
   位相は t / 8 の小数部で、時間の係数は整数周期なのでループの頭と尻が一致する。 */

import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { seeded } from "../../kit/painting";
import { limbGeometry, torsoGeometry } from "../../kit/body";

export const LOOP = 8;
export const TAU = Math.PI * 2;
export const ph = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;
export const smooth = (a: number, b: number, x: number): number => {
  const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u);
};
export const seg = (u: number, a: number, b: number): number => smooth(a, b, u);
export const ping = (u: number): number => 1 - Math.abs(1 - 2 * (((u % 1) + 1) % 1));
export const easeIO = (u: number): number => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
export const wave = (t: number, cycles = 1): number => Math.sin(ph(t) * TAU * cycles);

export type Subject = {
  group: THREE.Group;
  update(t: number, on: boolean): void;
  hud(t: number, on: boolean): { tag: string; lines: string[] };
};

export function mat(color: string, roughness = 0.65, metalness = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}
export function phys(color: string, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.4, ...extra });
}
export function glowMat(color: string, intensity = 2.2): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: "#14161a", emissive: color, emissiveIntensity: intensity, roughness: 0.6 });
}
export function put(parent: THREE.Object3D, m: THREE.Object3D, x = 0, y = 0, z = 0): typeof m {
  m.position.set(x, y, z); parent.add(m); return m;
}
export function mesh(geo: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(geo, material); m.castShadow = true; m.receiveShadow = true; return m;
}
export function box(w: number, h: number, d: number, material: THREE.Material): THREE.Mesh {
  return mesh(new THREE.BoxGeometry(w, h, d), material);
}
export function sph(r: number, material: THREE.Material, w = 32, h = 24): THREE.Mesh {
  return mesh(new THREE.SphereGeometry(r, w, h), material);
}
export function cyl(rt: number, rb: number, h: number, material: THREE.Material, segN = 28): THREE.Mesh {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, segN), material);
}
export function cap(r: number, len: number, material: THREE.Material): THREE.Mesh {
  return mesh(new THREE.CapsuleGeometry(r, len, 8, 24), material);
}
export function cone(r: number, h: number, material: THREE.Material, segN = 28): THREE.Mesh {
  return mesh(new THREE.ConeGeometry(r, h, segN), material);
}
/** 関節ピボット。子メッシュは下向き(-Y)に伸びる */
export function limb(parent: THREE.Object3D, x: number, y: number, z: number, r: number, len: number, material: THREE.Material): THREE.Group {
  const pivot = new THREE.Group(); pivot.position.set(x, y, z); parent.add(pivot);
  const m = mesh(limbGeometry(r, Math.max(len - r * 1.2, 0.02)), material); m.position.y = -len / 2; pivot.add(m);
  const joint = sph(r * 0.78, material); pivot.add(joint);
  return pivot;
}
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); if (!g) throw new Error("2D canvas が使えない");
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}
export function shaderPlane(w: number, h: number, fragment: string, uniforms: Record<string, THREE.IUniform>): THREE.Mesh {
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: fragment,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.castShadow = false; m.receiveShadow = false;
  return m;
}
export type Person = {
  group: THREE.Group; hips: THREE.Group; torso: THREE.Mesh; chest: THREE.Mesh;
  head: THREE.Group; armL: THREE.Group; armR: THREE.Group; foreL: THREE.Group; foreR: THREE.Group;
  legL: THREE.Group; legR: THREE.Group; shinL: THREE.Group; shinR: THREE.Group;
  mats: THREE.Material[];
};
/** 簡単な人物。原点は足元、正面は +Z、高さ約1.9 */
export function person(opts: { skin?: string; top?: string; bottom?: string; hair?: string; shoes?: string } = {}): Person {
  const skin = mat(opts.skin ?? "#f2c49b", 0.55);
  const top = mat(opts.top ?? "#3e7cb1", 0.75);
  const bottom = mat(opts.bottom ?? "#33415c", 0.8);
  const hairM = mat(opts.hair ?? "#4a3226", 0.85);
  const shoeM = mat(opts.shoes ?? "#e8e3d8", 0.6);
  const group = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.98; group.add(hips);
  const pelvis = sph(0.17, bottom); pelvis.scale.set(1.12, 0.66, 0.8); hips.add(pelvis);
  const torso = mesh(torsoGeometry(0.2, 0.26), top); torso.position.y = 0.34; torso.scale.set(1.12, 1, 0.74); hips.add(torso);
  // 肩の丸み・襟・首
  const chest = sph(0.1, top); chest.position.set(0, 0.5, 0); chest.scale.set(2.5, 0.72, 1.05); hips.add(chest);
  const neck = cyl(0.058, 0.07, 0.16, skin); neck.position.y = 0.63; hips.add(neck);
  const collar = mesh(new THREE.TorusGeometry(0.078, 0.02, 10, 32), top); collar.rotation.x = Math.PI / 2; collar.position.y = 0.6; hips.add(collar);
  const belt = cyl(0.175, 0.175, 0.05, mat("#20242c", 0.6)); belt.position.y = 0.06; belt.scale.z = 0.76; hips.add(belt);
  const head = new THREE.Group(); head.position.y = 0.78; hips.add(head);
  const skull = sph(0.165, skin); skull.scale.set(0.92, 1.08, 0.98); head.add(skull);
  const hair = sph(0.172, hairM); hair.scale.set(0.96, 1.02, 1.0); hair.position.set(0, 0.045, -0.028); head.add(hair);
  const face = sph(0.15, skin); face.scale.set(0.88, 1.0, 0.9); face.position.set(0, -0.02, 0.045); head.add(face);
  const eyeM = mat("#26221f", 0.4);
  for (const sx of [-1, 1]) {
    const e = sph(0.017, eyeM, 12, 10); e.position.set(sx * 0.054, 0.0, 0.172); e.scale.set(1, 1.2, 0.6); head.add(e);
    const brow = box(0.048, 0.01, 0.014, hairM); brow.position.set(sx * 0.055, 0.036, 0.176); brow.rotation.z = -sx * 0.1; head.add(brow);
    const ear = sph(0.032, skin, 16, 12); ear.position.set(sx * 0.152, -0.01, 0.01); ear.scale.set(0.5, 1, 0.75); head.add(ear);
  }
  const nose = cone(0.02, 0.055, skin, 12); nose.position.set(0, -0.038, 0.182); nose.rotation.x = 0.35; head.add(nose);
  const mouth = mesh(new THREE.TorusGeometry(0.032, 0.006, 8, 20, Math.PI), mat("#a4584a", 0.6)); mouth.position.set(0, -0.068, 0.17); mouth.rotation.z = Math.PI; head.add(mouth);
  const fringe = sph(0.1, hairM); fringe.position.set(0.03, 0.125, 0.08); fringe.scale.set(1.35, 0.55, 0.85); fringe.rotation.z = -0.18; head.add(fringe);
  const armL = limb(hips, -0.27, 0.52, 0, 0.065, 0.34, top);
  const armR = limb(hips, 0.27, 0.52, 0, 0.065, 0.34, top);
  const foreL = limb(armL, 0, -0.34, 0, 0.052, 0.32, skin);
  const foreR = limb(armR, 0, -0.34, 0, 0.052, 0.32, skin);
  for (const f of [foreL, foreR]) { const hand = sph(0.055, skin); hand.position.y = -0.34; hand.scale.set(0.75, 1.15, 0.55); f.add(hand);
    const thumb = cap(0.018, 0.04, skin); thumb.position.set(0, -0.325, 0.045); thumb.rotation.x = 0.55; f.add(thumb); }
  const legL = limb(group, -0.13, 0.98, 0, 0.085, 0.46, bottom);
  const legR = limb(group, 0.13, 0.98, 0, 0.085, 0.46, bottom);
  const shinL = limb(legL, 0, -0.46, 0, 0.065, 0.44, bottom);
  const shinR = limb(legR, 0, -0.46, 0, 0.065, 0.44, bottom);
  for (const s of [shinL, shinR]) {
    const foot = box(0.11, 0.06, 0.27, shoeM); foot.position.set(0, -0.47, 0.06); s.add(foot);
  }
  return { group, hips, torso, chest, head, armL, armR, foreL, foreR, legL, legR, shinL, shinR,
    mats: [skin, top, bottom, hairM, shoeM, eyeM] };
}
export type Cloth = { mesh: THREE.Mesh; deform(fn: (x: number, y: number, u: number, v: number) => [number, number, number]): void };
/** 変形できる布。u:左0→右1、v:上0→下1、原点は上辺中央 */
export function cloth(w: number, h: number, material: THREE.Material, segX = 30, segY = 22): Cloth {
  const geo = new THREE.PlaneGeometry(w, h, segX, segY);
  const base = (geo.attributes.position as THREE.BufferAttribute).array.slice();
  const m = mesh(geo, material); m.castShadow = true;
  return { mesh: m, deform(fn) {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3]!, by = base[i * 3 + 1]!;
      const u = bx / w + 0.5, v = 0.5 - by / h;
      const [x, y, z] = fn(bx, by, u, v);
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  } };
}
export function weaveTex(base: string, stripe: string, cell = 32): THREE.CanvasTexture {
  const tex = canvasTex(256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    g.fillStyle = stripe;
    for (let i = 0; i < 256; i += cell * 2) { g.fillRect(i, 0, cell, 256); g.fillRect(0, i, 256, cell); }
    g.globalAlpha = 0.16; g.fillStyle = "#000000";
    for (let i = 0; i < 256; i += 4) { g.fillRect(i, 0, 1, 256); g.fillRect(0, i, 256, 1); }
    g.globalAlpha = 1;
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
export { fmt };


export function createSubject(): Subject {
  const group = new THREE.Group();
  // 天気図: 海流・陸地の地形・等圧線・前線・各地の天気アイコンまで描く
  const mapTex = canvasTex(1400, 788, (g, w, h) => {
    const rnd = seeded(90210);
    const sea = g.createLinearGradient(0, 0, w, h);
    sea.addColorStop(0, "#8fd0e8");
    sea.addColorStop(0.55, "#4a9ec4");
    sea.addColorStop(1, "#2e6da4");
    g.fillStyle = sea;
    g.fillRect(0, 0, w, h);
    // 海のうねりと海流
    for (let i = 0; i < 260; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      g.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.13})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, 9 + rnd() * 22, Math.PI * 1.08, Math.PI * 1.72);
      g.stroke();
    }
    g.strokeStyle = "rgba(255,214,150,0.55)";
    g.lineWidth = 7;
    g.setLineDash([26, 18]);
    g.beginPath();
    g.moveTo(-20, 640);
    g.bezierCurveTo(380, 560, 620, 700, 980, 600);
    g.bezierCurveTo(1180, 545, 1300, 600, 1430, 540);
    g.stroke();
    g.setLineDash([]);
    // 緯経線
    g.strokeStyle = "rgba(255,255,255,0.4)";
    g.lineWidth = 2;
    for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo((w / 7) * i, 0); g.lineTo((w / 7) * i, h); g.stroke(); }
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, (h / 4) * i); g.lineTo(w, (h / 4) * i); g.stroke(); }

    // 陸地: 海岸線を刻み、地形の段と山・森・川・都市を入れる
    const land = (cx: number, cy: number, rx: number, ry: number, seed: number, rot: number) => {
      const r = seeded(seed);
      const pts: [number, number][] = [];
      const n = 46;
      const bumps = Array.from({ length: n }, () => 0.72 + r() * 0.5);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        const k = (bumps[i]! + bumps[(i + 1) % n]!) / 2;
        const x = Math.cos(a) * rx * k;
        const y = Math.sin(a) * ry * k;
        pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
      }
      const path = (scale: number) => {
        g.beginPath();
        pts.forEach(([x, y], i) => {
          const px = cx + (x - cx) * scale;
          const py = cy + (y - cy) * scale;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        });
        g.closePath();
      };
      // 浅瀬と海岸の影
      path(1.07);
      g.fillStyle = "rgba(190,236,220,0.75)";
      g.fill();
      path(1.02);
      g.fillStyle = "#e8dcb0";
      g.fill();
      path(1);
      const grad = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      grad.addColorStop(0, "#a8d878");
      grad.addColorStop(0.55, "#6fbc5e");
      grad.addColorStop(1, "#3f8a4a");
      g.fillStyle = grad;
      g.fill();
      g.save();
      path(1);
      g.clip();
      // 等高線
      for (const sc of [0.82, 0.64, 0.46, 0.3]) {
        path(sc);
        g.strokeStyle = "rgba(70,110,50,0.4)";
        g.lineWidth = 2.5;
        g.stroke();
      }
      // 山並み
      for (let i = 0; i < 16; i++) {
        const x = cx + (r() - 0.5) * rx * 1.15;
        const y = cy + (r() - 0.5) * ry * 1.1;
        const s = 16 + r() * 26;
        g.fillStyle = "#5d7a52";
        g.beginPath();
        g.moveTo(x - s, y + s * 0.55);
        g.lineTo(x, y - s * 0.75);
        g.lineTo(x + s, y + s * 0.55);
        g.closePath();
        g.fill();
        g.fillStyle = "rgba(255,255,255,0.85)";
        g.beginPath();
        g.moveTo(x - s * 0.3, y - s * 0.36);
        g.lineTo(x, y - s * 0.75);
        g.lineTo(x + s * 0.3, y - s * 0.36);
        g.lineTo(x + s * 0.1, y - s * 0.26);
        g.lineTo(x - s * 0.08, y - s * 0.32);
        g.closePath();
        g.fill();
      }
      // 森と畑
      for (let i = 0; i < 240; i++) {
        const x = cx + (r() - 0.5) * rx * 1.8;
        const y = cy + (r() - 0.5) * ry * 1.8;
        g.fillStyle = r() < 0.7 ? "rgba(34,92,44,0.55)" : "rgba(230,205,120,0.5)";
        g.beginPath();
        g.ellipse(x, y, 5 + r() * 9, 3.5 + r() * 6, r() * 3, 0, TAU);
        g.fill();
      }
      // 川
      g.strokeStyle = "rgba(90,170,220,0.9)";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(cx - rx * 0.2, cy - ry * 0.5);
      g.bezierCurveTo(cx + rx * 0.1, cy - ry * 0.1, cx - rx * 0.3, cy + ry * 0.35, cx + rx * 0.25, cy + ry * 0.95);
      g.stroke();
      g.restore();
      path(1);
      g.strokeStyle = "rgba(46,96,58,0.8)";
      g.lineWidth = 3;
      g.stroke();
    };
    land(430, 420, 330, 235, 111, -0.35);
    land(1010, 300, 255, 165, 222, 0.3);
    land(900, 610, 205, 118, 333, -0.12);
    land(1235, 120, 110, 66, 444, 0.2);

    // 都市と地名
    const cities: [number, number, string][] = [
      [330, 330, "北港"], [520, 470, "青葉"], [980, 265, "岬町"], [880, 600, "南原"], [1210, 130, "島影"],
    ];
    g.textAlign = "left";
    g.textBaseline = "middle";
    for (const [x, y, name] of cities) {
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill();
      g.fillStyle = "#c23a3a";
      g.beginPath(); g.arc(x, y, 5.5, 0, TAU); g.fill();
      g.font = "bold 30px sans-serif";
      g.lineWidth = 5;
      g.strokeStyle = "rgba(20,50,70,0.65)";
      g.strokeText(name, x + 15, y);
      g.fillStyle = "#ffffff";
      g.fillText(name, x + 15, y);
    }

    // 等圧線と低気圧
    g.strokeStyle = "rgba(255,255,255,0.75)";
    for (const [rx, ry] of [[86, 58], [140, 96], [198, 138]] as const) {
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(1140, 470, rx, ry, -0.3, 0, TAU);
      g.stroke();
    }
    g.fillStyle = "#ffffff";
    g.font = "bold 44px sans-serif";
    g.textAlign = "center";
    g.fillText("低", 1140, 470);
    g.font = "bold 24px sans-serif";
    g.fillText("996", 1140, 512);
    // 前線(三角の並び)
    g.strokeStyle = "#3a6fd8";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(760, 690);
    g.quadraticCurveTo(1010, 600, 1330, 660);
    g.stroke();
    g.fillStyle = "#3a6fd8";
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x = 790 + t * 510;
      const y = 682 - Math.sin(t * Math.PI) * 52 + t * -8;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 26, y + 6);
      g.lineTo(x + 8, y - 24);
      g.closePath();
      g.fill();
    }

    // 天気アイコン: 晴れ・曇り・雨と気温
    const sunIcon = (x: number, y: number, r: number, temp: string) => {
      const glowG = g.createRadialGradient(x, y, r * 0.4, x, y, r * 2.1);
      glowG.addColorStop(0, "rgba(255,214,110,0.85)");
      glowG.addColorStop(1, "rgba(255,214,110,0)");
      g.fillStyle = glowG;
      g.fillRect(x - r * 2.1, y - r * 2.1, r * 4.2, r * 4.2);
      g.strokeStyle = "#ffb056";
      g.lineWidth = 8;
      g.lineCap = "round";
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU + 0.3;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9));
        g.lineTo(x + Math.cos(a) * (r + 28), y + Math.sin(a) * (r + 28));
        g.stroke();
      }
      const disk = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
      disk.addColorStop(0, "#fff6d8");
      disk.addColorStop(1, "#ffc94e");
      g.fillStyle = disk;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.font = "bold 34px sans-serif";
      g.textAlign = "center";
      g.lineWidth = 6;
      g.strokeStyle = "rgba(160,80,20,0.8)";
      g.strokeText(temp, x, y + r + 34);
      g.fillStyle = "#ffffff";
      g.fillText(temp, x, y + r + 34);
    };
    const cloudIcon = (x: number, y: number, s: number, rain: boolean, temp: string) => {
      const puffs: [number, number, number][] = [
        [-0.85, 0.18, 0.52], [-0.4, -0.18, 0.66], [0.12, -0.34, 0.78], [0.62, -0.12, 0.6], [0.95, 0.2, 0.44],
      ];
      for (const pass of [0, 1]) {
        for (const [dx, dy, rr] of puffs) {
          const px = x + dx * s;
          const py = y + dy * s + pass * 7;
          const grad = g.createRadialGradient(px - rr * s * 0.3, py - rr * s * 0.35, 2, px, py, rr * s);
          if (pass === 0) { grad.addColorStop(0, "#aebfd0"); grad.addColorStop(1, "#7e93a8"); }
          else { grad.addColorStop(0, "#ffffff"); grad.addColorStop(1, "#d4e2ee"); }
          g.fillStyle = grad;
          g.beginPath(); g.arc(px, py, rr * s, 0, TAU); g.fill();
        }
      }
      g.fillStyle = rain ? "#b9c9d8" : "#e6eef6";
      g.beginPath();
      g.roundRect(x - s * 1.25, y + s * 0.18, s * 2.5, s * 0.5, s * 0.25);
      g.fill();
      if (rain) {
        g.strokeStyle = "#4a9ec4";
        g.lineWidth = 6;
        g.lineCap = "round";
        for (let i = -2; i <= 2; i++) {
          g.beginPath();
          g.moveTo(x + i * s * 0.42, y + s * 0.85);
          g.lineTo(x + i * s * 0.42 - 10, y + s * 1.3);
          g.stroke();
        }
      }
      g.font = "bold 34px sans-serif";
      g.textAlign = "center";
      g.lineWidth = 6;
      g.strokeStyle = "rgba(30,70,100,0.8)";
      g.strokeText(temp, x, y + s * (rain ? 1.75 : 1.15));
      g.fillStyle = "#ffffff";
      g.fillText(temp, x, y + s * (rain ? 1.75 : 1.15));
    };
    sunIcon(300, 185, 44, "24°");
    cloudIcon(700, 170, 52, false, "21°");
    cloudIcon(1120, 215, 50, true, "18°");
    sunIcon(620, 600, 38, "26°");

    // 見出しと凡例(文字と配置は従来どおり)
    g.fillStyle = "rgba(16,52,84,0.55)";
    g.beginPath();
    g.roundRect(28, 24, 430, 92, 18);
    g.fill();
    g.fillStyle = "#ffffff";
    g.font = "bold 62px sans-serif";
    g.textAlign = "left";
    g.fillText("あしたの天気", 52, 72);
    g.fillStyle = "rgba(255,255,255,0.88)";
    g.beginPath();
    g.roundRect(w - 318, h - 96, 290, 72, 12);
    g.fill();
    g.fillStyle = "#2e4a5e";
    g.font = "bold 25px sans-serif";
    g.fillText("等圧線 4hPa ごと", w - 292, h - 60);
  });
  const screen = mesh(new THREE.PlaneGeometry(6.4, 3.6), mat("#ffffff", 0.9, 0, { map: mapTex, emissive: "#ffffff", emissiveMap: mapTex, emissiveIntensity: 0.55 }));
  screen.castShadow = false; put(group, screen, 0, 1.95, -1.7);
  const frame = box(6.6, 3.8, 0.08, mat("#2a2d33", 0.6)); put(group, frame, 0, 1.95, -1.78);
  // 脇のモニター(元のグリーンバック映像: 人物の陰影と縁の緑まで描く)
  const monTex = canvasTex(384, 480, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#23d14a");
    grad.addColorStop(0.78, "#17b83a");
    grad.addColorStop(1, "#0f9a30");
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(0,90,25,0.35)";
    g.lineWidth = 3;
    for (const x of [64, 192, 320]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * 0.8); g.stroke(); }
    g.beginPath(); g.moveTo(0, h * 0.8); g.lineTo(w, h * 0.8); g.stroke();
    g.fillStyle = "rgba(0,0,0,0.18)";
    g.beginPath(); g.ellipse(w / 2, h * 0.93, 92, 17, 0, 0, TAU); g.fill();
    const cx = w / 2;
    // 脚と靴
    g.fillStyle = "#33415c";
    g.beginPath();
    g.moveTo(cx - 42, 300); g.lineTo(cx - 6, 300); g.lineTo(cx - 12, 438); g.lineTo(cx - 46, 438);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(cx + 8, 300); g.lineTo(cx + 44, 300); g.lineTo(cx + 50, 438); g.lineTo(cx + 14, 438);
    g.closePath(); g.fill();
    g.fillStyle = "#e8e3d8";
    g.beginPath(); g.roundRect(cx - 54, 436, 48, 17, 7); g.fill();
    g.beginPath(); g.roundRect(cx + 8, 436, 48, 17, 7); g.fill();
    // 腕(右は地図を指す)
    g.strokeStyle = "#f2c49b";
    g.lineCap = "round";
    g.lineWidth = 27;
    g.beginPath(); g.moveTo(cx - 58, 205); g.quadraticCurveTo(cx - 88, 262, cx - 70, 318); g.stroke();
    g.beginPath(); g.moveTo(cx + 58, 200); g.quadraticCurveTo(cx + 112, 168, cx + 138, 122); g.stroke();
    // シャツ(陰影と緑の被り)
    const shirt = g.createLinearGradient(cx - 70, 0, cx + 70, 0);
    shirt.addColorStop(0, "#d8f0d2");
    shirt.addColorStop(0.25, "#f7f4e4");
    shirt.addColorStop(0.8, "#e6e0cc");
    shirt.addColorStop(1, "#bfe3b4");
    g.fillStyle = shirt;
    g.beginPath();
    g.moveTo(cx - 62, 182);
    g.quadraticCurveTo(cx, 162, cx + 62, 182);
    g.lineTo(cx + 52, 308);
    g.quadraticCurveTo(cx, 322, cx - 52, 308);
    g.closePath(); g.fill();
    g.fillStyle = "#f7f4e4";
    g.beginPath(); g.ellipse(cx - 62, 198, 24, 32, 0.5, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(cx + 62, 196, 24, 32, -0.7, 0, TAU); g.fill();
    // 頭と髪
    g.fillStyle = "#f2c49b";
    g.beginPath(); g.ellipse(cx, 118, 40, 48, 0, 0, TAU); g.fill();
    g.fillStyle = "#4a3226";
    g.beginPath(); g.ellipse(cx, 88, 44, 34, 0, Math.PI, TAU); g.fill();
    g.fillRect(cx - 44, 82, 10, 44);
    g.fillRect(cx + 34, 82, 10, 44);
    g.fillStyle = "#26221f";
    g.beginPath(); g.arc(cx - 15, 120, 3.6, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx + 15, 120, 3.6, 0, TAU); g.fill();
    g.strokeStyle = "#a86a52";
    g.lineWidth = 3.5;
    g.beginPath(); g.arc(cx, 138, 11, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    // 縁の緑(スピル)
    g.strokeStyle = "rgba(40,230,90,0.75)";
    g.lineWidth = 5;
    g.beginPath(); g.ellipse(cx, 118, 43, 51, 0, Math.PI * 0.6, Math.PI * 1.7); g.stroke();
    g.beginPath(); g.moveTo(cx - 64, 190); g.lineTo(cx - 54, 306); g.stroke();
    g.fillStyle = "#ffffff"; g.font = "bold 30px sans-serif"; g.textAlign = "left";
    g.fillText("CAM 1", 18, 40);
    g.fillStyle = "#ff4a4a";
    g.beginPath(); g.arc(w - 92, 32, 9, 0, TAU); g.fill();
    g.fillStyle = "#ffffff"; g.font = "bold 25px sans-serif";
    g.fillText("REC", w - 74, 41);
  });
  const mon = mesh(new THREE.PlaneGeometry(0.85, 1.06), mat("#ffffff", 0.9, 0, { map: monTex, emissive: "#ffffff", emissiveMap: monTex, emissiveIntensity: 0.6 }));
  mon.castShadow = false; put(group, mon, 2.55, 1.35, -0.5); mon.rotation.y = -0.35;
  const monFrame = box(0.95, 1.16, 0.06, mat("#16181c", 0.6)); put(group, monFrame, 2.57, 1.35, -0.54); monFrame.rotation.y = -0.35;
  const stand = cyl(0.03, 0.03, 0.85, mat("#2a2d33", 0.6, 0.4)); put(group, stand, 2.55, 0.42, -0.52);
  // 人物と緑の縁取り用シルエット
  const halo = person({ top: "#19c13c", bottom: "#19c13c", skin: "#19c13c", hair: "#19c13c", shoes: "#19c13c" });
  halo.mats.forEach((m) => { (m as THREE.MeshStandardMaterial).emissive = new THREE.Color("#0d8a28"); (m as THREE.MeshStandardMaterial).emissiveIntensity = 0.7; });
  halo.group.position.set(-0.85, 0, -0.06); halo.group.scale.setScalar(1.31);
  group.add(halo.group);
  const p = person({ top: "#f4f1de", bottom: "#33415c", hair: "#4a3226" });
  p.group.position.set(-0.85, 0, 0); p.group.scale.setScalar(1.25); group.add(p.group);
  const pose = (q: Person, t: number) => {
    const sway = Math.sin(ph(t) * TAU * 2);
    q.hips.rotation.y = sway * 0.14;
    q.armR.rotation.z = -1.85 + sway * 0.18; // 地図を指す
    q.foreR.rotation.x = -0.15;
    q.armL.rotation.z = 0.22; q.foreL.rotation.x = -0.5;
    q.head.rotation.y = sway * 0.2;
  };
  return { group,
    update(t, on) {
      pose(p, t); pose(halo, t);
      halo.group.visible = !on;
      // off では白いシャツにも緑が被る(スピル)。on で元の色へ戻る
      const topMat = p.mats[1] as THREE.MeshStandardMaterial;
      topMat.color.set(on ? "#f4f1de" : "#b9dcb0");
      topMat.emissive.set(on ? "#000000" : "#1d5c2a");
      topMat.emissiveIntensity = on ? 0 : 0.35;
      const skinMat = p.mats[0] as THREE.MeshStandardMaterial;
      skinMat.color.set(on ? "#f2c49b" : "#d8c49a");
    },
    hud(t, on) {
      void t;
      return { tag: on ? "輪郭がきれいに抜けて合成される" : "緑の縁取りと色被りが残る",
        lines: [on ? "スピル除去 100% · 縁の緑 0%" : "スピル除去 0% · 縁の緑 100%",
          "背景 天気図 · 脇モニターは元の映像"] };
    } };
}

