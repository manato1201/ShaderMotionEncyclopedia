/* 画面系フィルタの「撮られる側」に共通で置く、描き込んだ静物。
   花瓶と花・果物の鉢・本・ろうそく・皿・布を回転台の上に組み、1 周回しても
   どの向きでも絵になるように小物を全周へ配る。原点は回転台の天面の中心
   (y=0 が接地面)、半径およそ 0.92、高さおよそ 1.40。
   1 つで担う役目:
   - 明暗の階段: 炎・白い皿・ろうそくのクリーム・レモン・真ちゅう・灰色の
     マグ・青緑の花瓶・濃い紫のすもも・コーヒーの黒
   - はっきり違う色: 花(赤・橙・黄・紫・桃・白)と果物(赤・橙・黄緑・黄・紫)
   - 細い縞と硬い輪郭: 布の織りと縞、皿の同心円、本の小口の線、花瓶の細線
   - 小さく強く光る点: 2 本のろうそくの炎(反対側にも置き、回っても見える)
   - なめらかな階調の面: 花瓶の釉薬の縦グラデーション、果物の丸み、布のひだ
   表面はすべて Canvas で描いた質感(釉薬・織り・木目・果物の皮・真ちゅう・
   紙)を貼る。乱数は種つきで、いつ作っても同じ静物になる。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Materials } from "./materials";
import { seeded } from "./painting";
import { canvas, pictureTexture } from "./scenery";

type Track = <T extends { dispose(): void }>(x: T) => T;
type Ctx = CanvasRenderingContext2D;

/* 描いた Canvas は使い回す(setup のたびに描き直すと検証や切り替えが重い)。
   テクスチャ自体は setup ごとに作り、S.track で破棄する */
const canvasCache = new Map<string, HTMLCanvasElement>();
function cached(key: string, make: () => HTMLCanvasElement): HTMLCanvasElement {
  const hit = canvasCache.get(key);
  if (hit) return hit;
  const cv = make();
  canvasCache.set(key, cv);
  return cv;
}

/* ---------- Canvas の質感 ---------- */

/** 細かい粒(釉薬の斑・皮の点・紙のざらつき)を散らす */
function speckle(
  c: Ctx,
  rnd: () => number,
  w: number,
  h: number,
  count: number,
  color: string,
  rMax = 2.2,
) {
  c.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const r = 0.5 + rnd() * rMax;
    c.beginPath();
    c.arc(rnd() * w, rnd() * h, r, 0, Math.PI * 2);
    c.fill();
  }
}

/** 花瓶の釉薬: 首の細線、胴の蔓と点の模様、裾へ沈む縦のグラデーション、貫入の細いひび */
function glazeCanvas(): HTMLCanvasElement {
  const [cv, c] = canvas(1024, 1024);
  const rnd = seeded(20261219);
  const g = c.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, "#5f968c");
  g.addColorStop(0.18, "#2e7d86");
  g.addColorStop(0.45, "#175d75");
  g.addColorStop(0.75, "#123f63");
  g.addColorStop(1, "#0d2c4a");
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 1024);
  // 釉薬の垂れ(縦の淡い筋)
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 1024;
    const len = 120 + rnd() * 520;
    const y = rnd() * 500;
    const grad = c.createLinearGradient(0, y, 0, y + len);
    grad.addColorStop(0, "rgba(190,230,220,0.16)");
    grad.addColorStop(1, "rgba(190,230,220,0)");
    c.fillStyle = grad;
    c.fillRect(x, y, 3 + rnd() * 9, len);
  }
  // 首と肩の細線(硬い輪郭の縞)
  const lines: [number, number, string][] = [
    [46, 5, "#e2d0aa"],
    [62, 2, "#d98a4a"],
    [76, 8, "#e2d0aa"],
    [96, 2, "#0d2c4a"],
    [250, 3, "#e2d0aa"],
    [262, 10, "#c96f3b"],
    [280, 3, "#e2d0aa"],
    [880, 4, "#e2d0aa"],
    [898, 12, "#c96f3b"],
    [918, 4, "#e2d0aa"],
  ];
  for (const [y, h, col] of lines) {
    c.fillStyle = col;
    c.fillRect(0, y, 1024, h);
  }
  // 胴の蔓模様: 波打つ茎に葉と点の花を繰り返す(横に継ぎ目なく 8 回)
  for (let band = 0; band < 2; band++) {
    const baseY = band === 0 ? 430 : 700;
    const amp = band === 0 ? 46 : 38;
    c.strokeStyle = "rgba(226,208,170,0.62)";
    c.lineWidth = 3.5;
    c.beginPath();
    for (let x = 0; x <= 1024; x += 8) {
      const y = baseY + Math.sin((x / 1024) * Math.PI * 16) * amp;
      if (x === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
    for (let k = 0; k < 16; k++) {
      const x = (k + 0.5) * 64;
      const y = baseY + Math.sin(((k + 0.5) / 16) * Math.PI * 16) * amp;
      // 葉
      c.fillStyle = k % 2 === 0 ? "rgba(140,190,150,0.75)" : "rgba(216,164,90,0.75)";
      c.beginPath();
      c.ellipse(x, y - 30, 7, 18, (k % 2 === 0 ? -1 : 1) * 0.6, 0, Math.PI * 2);
      c.fill();
      // 点の花
      c.fillStyle = "rgba(238,224,196,0.8)";
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        c.beginPath();
        c.arc(x + Math.cos(a) * 10, y + 32 + Math.sin(a) * 10, 5, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#d96a35";
      c.beginPath();
      c.arc(x, y + 32, 5, 0, Math.PI * 2);
      c.fill();
    }
  }
  speckle(c, rnd, 1024, 1024, 2600, "rgba(255,250,235,0.10)", 1.6);
  speckle(c, rnd, 1024, 1024, 1600, "rgba(4,20,34,0.16)", 1.8);
  // 貫入(細いひびの網)
  c.strokeStyle = "rgba(230,240,238,0.13)";
  c.lineWidth = 1;
  for (let i = 0; i < 130; i++) {
    let x = rnd() * 1024;
    let y = rnd() * 1024;
    c.beginPath();
    c.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rnd() - 0.5) * 90;
      y += (rnd() - 0.5) * 90;
      c.lineTo(x, y);
    }
    c.stroke();
  }
  return cv;
}

/** 織りの布: 藍の地に経緯の織り目、生成りと茜の縞、端の房飾りの線 */
function clothCanvas(): HTMLCanvasElement {
  const [cv, c] = canvas(1024, 1024);
  const rnd = seeded(20261220);
  c.fillStyle = "#222e4c";
  c.fillRect(0, 0, 1024, 1024);
  // 織り目(2px ごとの明暗)
  for (let y = 0; y < 1024; y += 4) {
    c.fillStyle = "rgba(255,255,255,0.05)";
    c.fillRect(0, y, 1024, 2);
  }
  for (let x = 0; x < 1024; x += 4) {
    c.fillStyle = "rgba(0,0,10,0.07)";
    c.fillRect(x, 0, 2, 1024);
  }
  // 縞の帯(端から: 生成りの太縞・茜の細縞・生成りの細縞を四辺に)
  const band = (inset: number, w: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(inset, inset, 1024 - inset * 2, w);
    c.fillRect(inset, 1024 - inset - w, 1024 - inset * 2, w);
    c.fillRect(inset, inset, w, 1024 - inset * 2);
    c.fillRect(1024 - inset - w, inset, w, 1024 - inset * 2);
  };
  band(56, 22, "#c9bb9c");
  band(92, 7, "#a34a36");
  band(112, 4, "#c9bb9c");
  band(150, 14, "#3d5a8a");
  band(178, 4, "#d9a441");
  // 中央の格子(細い縞の交差)
  c.fillStyle = "rgba(233,223,200,0.20)";
  for (let i = 0; i < 9; i++) {
    c.fillRect(232 + i * 70, 232, 3, 560);
    c.fillRect(232, 232 + i * 70, 560, 3);
  }
  speckle(c, rnd, 1024, 1024, 3000, "rgba(255,255,255,0.05)", 1.4);
  speckle(c, rnd, 1024, 1024, 2400, "rgba(0,0,16,0.10)", 1.4);
  return cv;
}

/** 木の盆: 年輪と木目の筋、節 */
function woodCanvas(): HTMLCanvasElement {
  const [cv, c] = canvas(1024, 1024);
  const rnd = seeded(20261221);
  const g = c.createRadialGradient(512, 512, 40, 512, 512, 540);
  g.addColorStop(0, "#96653a");
  g.addColorStop(0.6, "#774a28");
  g.addColorStop(1, "#5a381d");
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 1024);
  for (let r = 26; r < 560; r += 7 + rnd() * 13) {
    c.strokeStyle = rnd() < 0.5 ? "rgba(56,34,14,0.55)" : "rgba(214,164,104,0.30)";
    c.lineWidth = 1 + rnd() * 2.6;
    c.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.08) {
      const rr = r + Math.sin(a * 3 + r) * 4 + Math.sin(a * 7 + r * 2) * 2;
      const x = 512 + Math.cos(a) * rr;
      const y = 512 + Math.sin(a) * rr;
      if (a === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
  }
  // 節
  for (const [x, y] of [
    [700, 330],
    [300, 720],
  ] as const) {
    for (let r = 26; r > 3; r -= 5) {
      c.strokeStyle = "rgba(60,36,16,0.5)";
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(x, y, r, r * 0.72, 0.4, 0, Math.PI * 2);
      c.stroke();
    }
  }
  speckle(c, rnd, 1024, 1024, 1800, "rgba(50,30,12,0.12)", 1.6);
  return cv;
}

/** 果物の皮: 縦の淡い縞、頬の赤み、点々 */
function fruitCanvas(
  base: string,
  deep: string,
  blush: string,
  seed: number,
): HTMLCanvasElement {
  const [cv, c] = canvas(512, 512);
  const rnd = seeded(seed);
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, blush);
  g.addColorStop(0.45, base);
  g.addColorStop(1, deep);
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 512;
    c.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
    c.fillRect(x, 0, 3 + rnd() * 10, 512);
  }
  speckle(c, rnd, 512, 512, 1500, "rgba(255,246,220,0.20)", 1.7);
  speckle(c, rnd, 512, 512, 700, "rgba(40,16,4,0.14)", 1.5);
  return cv;
}

/** 真ちゅう: 横の刷毛目と緑青の斑 */
function brassCanvas(): HTMLCanvasElement {
  const [cv, c] = canvas(512, 512);
  const rnd = seeded(20261222);
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#e3b45e");
  g.addColorStop(0.5, "#c08f36");
  g.addColorStop(1, "#96702a");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    c.fillStyle = rnd() < 0.5 ? "rgba(255,240,200,0.10)" : "rgba(80,54,10,0.10)";
    c.fillRect(0, y, 512, 1);
  }
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const r = 8 + rnd() * 42;
    const grad = c.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, rnd() < 0.35 ? "rgba(84,140,120,0.20)" : "rgba(90,60,14,0.20)");
    grad.addColorStop(1, "rgba(90,60,14,0)");
    c.fillStyle = grad;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return cv;
}

/** 本の小口: 紙の重なりの細い線 */
function pagesCanvas(): HTMLCanvasElement {
  const [cv, c] = canvas(512, 256);
  const rnd = seeded(20261223);
  c.fillStyle = "#e8dcc0";
  c.fillRect(0, 0, 512, 256);
  for (let y = 2; y < 256; y += 3) {
    c.fillStyle = rnd() < 0.6 ? "rgba(120,96,60,0.35)" : "rgba(255,252,240,0.5)";
    c.fillRect(0, y, 512, 1);
  }
  speckle(c, rnd, 512, 256, 500, "rgba(140,110,70,0.15)", 1.4);
  return cv;
}

/** 本の表紙: 枠・背の帯・題字の線(文字は書かない)・菱形の紋 */
function coverCanvas(base: string, accent: string, seed: number): HTMLCanvasElement {
  const [cv, c] = canvas(512, 640);
  const rnd = seeded(seed);
  c.fillStyle = base;
  c.fillRect(0, 0, 512, 640);
  speckle(c, rnd, 512, 640, 2400, "rgba(0,0,0,0.10)", 1.5);
  speckle(c, rnd, 512, 640, 1600, "rgba(255,255,255,0.06)", 1.3);
  c.strokeStyle = accent;
  c.lineWidth = 5;
  c.strokeRect(34, 34, 444, 572);
  c.lineWidth = 2;
  c.strokeRect(50, 50, 412, 540);
  // 題字の線
  c.fillStyle = accent;
  c.fillRect(116, 108, 280, 16);
  c.fillRect(156, 146, 200, 10);
  c.fillRect(196, 500, 120, 8);
  // 菱形の紋
  c.save();
  c.translate(256, 330);
  c.rotate(Math.PI / 4);
  c.lineWidth = 6;
  c.strokeRect(-72, -72, 144, 144);
  c.lineWidth = 3;
  c.strokeRect(-44, -44, 88, 88);
  c.restore();
  c.beginPath();
  c.arc(256, 330, 16, 0, Math.PI * 2);
  c.fill();
  return cv;
}

/** 皿: 白地に藍と茜の同心円の細線、縁の点の列 */
function plateCanvas(): HTMLCanvasElement {
  const [cv, c] = canvas(1024, 1024);
  const rnd = seeded(20261224);
  c.fillStyle = "#e9e0ca";
  c.fillRect(0, 0, 1024, 1024);
  const ring = (r: number, w: number, col: string) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.arc(512, 512, r, 0, Math.PI * 2);
    c.stroke();
  };
  ring(492, 16, "#274b8f");
  ring(462, 4, "#c2543a");
  ring(444, 3, "#274b8f");
  ring(420, 10, "#274b8f");
  ring(398, 3, "#d9a441");
  ring(300, 3, "rgba(39,75,143,0.55)");
  ring(282, 2, "rgba(194,84,58,0.6)");
  ring(150, 3, "rgba(39,75,143,0.4)");
  // 縁の点の列
  c.fillStyle = "#c2543a";
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    c.beginPath();
    c.arc(512 + Math.cos(a) * 431, 512 + Math.sin(a) * 431, 6, 0, Math.PI * 2);
    c.fill();
  }
  // 中央の花
  c.fillStyle = "#274b8f";
  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2;
    c.beginPath();
    c.ellipse(512 + Math.cos(a) * 62, 512 + Math.sin(a) * 62, 20, 38, a + Math.PI / 2, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#d9a441";
  c.beginPath();
  c.arc(512, 512, 26, 0, Math.PI * 2);
  c.fill();
  speckle(c, rnd, 1024, 1024, 900, "rgba(120,110,90,0.08)", 1.4);
  return cv;
}

/** 鉢の外側: 生成りに藍の菱形つなぎと茜の帯 */
function bowlCanvas(): HTMLCanvasElement {
  const [cv, c] = canvas(1024, 512);
  const rnd = seeded(20261225);
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#e7dbbe");
  g.addColorStop(1, "#c9b48c");
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 512);
  c.fillStyle = "#274b8f";
  c.fillRect(0, 26, 1024, 14);
  c.fillStyle = "#c2543a";
  c.fillRect(0, 52, 1024, 6);
  c.fillStyle = "#274b8f";
  c.fillRect(0, 436, 1024, 10);
  // 菱形つなぎ(継ぎ目なく 12 回)
  c.strokeStyle = "#274b8f";
  c.lineWidth = 7;
  for (let k = 0; k < 12; k++) {
    const x = k * (1024 / 12);
    const w = 1024 / 12;
    c.beginPath();
    c.moveTo(x + w / 2, 150);
    c.lineTo(x + w, 250);
    c.lineTo(x + w / 2, 350);
    c.lineTo(x, 250);
    c.closePath();
    c.stroke();
    c.fillStyle = k % 2 === 0 ? "#c2543a" : "#d9a441";
    c.beginPath();
    c.arc(x + w / 2, 250, 17, 0, Math.PI * 2);
    c.fill();
  }
  speckle(c, rnd, 1024, 512, 1400, "rgba(120,100,70,0.10)", 1.5);
  return cv;
}

/** ろうそく: クリーム色に垂れた蝋の縦筋 */
function candleCanvas(): HTMLCanvasElement {
  const [cv, c] = canvas(256, 512);
  const rnd = seeded(20261226);
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#fbf3dc");
  g.addColorStop(1, "#e6d3a8");
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 256;
    const len = 40 + rnd() * 300;
    c.fillStyle = rnd() < 0.5 ? "rgba(255,255,248,0.55)" : "rgba(190,160,105,0.30)";
    c.beginPath();
    c.ellipse(x, len / 2, 3 + rnd() * 5, len / 2, 0, 0, Math.PI * 2);
    c.fill();
  }
  return cv;
}

/** 葉: 緑のグラデーションと葉脈(形は透明で抜く) */
function leafCanvas(): HTMLCanvasElement {
  const [cv, c] = canvas(256, 512);
  const rnd = seeded(20261227);
  const g = c.createLinearGradient(0, 512, 0, 0);
  g.addColorStop(0, "#2c6e3e");
  g.addColorStop(0.6, "#3f9250");
  g.addColorStop(1, "#6db56a");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(128, 506);
  c.bezierCurveTo(16, 380, 22, 150, 128, 8);
  c.bezierCurveTo(234, 150, 240, 380, 128, 506);
  c.fill();
  c.strokeStyle = "rgba(230,248,210,0.75)";
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(128, 506);
  c.lineTo(128, 14);
  c.stroke();
  c.lineWidth = 2.4;
  for (let i = 0; i < 11; i++) {
    const y = 460 - i * 40;
    const spread = 86 * Math.sin((i / 11) * Math.PI * 0.85 + 0.2);
    c.beginPath();
    c.moveTo(128, y);
    c.quadraticCurveTo(128 - spread * 0.6, y - 18, 128 - spread, y - 44);
    c.moveTo(128, y);
    c.quadraticCurveTo(128 + spread * 0.6, y - 18, 128 + spread, y - 44);
    c.stroke();
  }
  speckle(c, rnd, 256, 512, 500, "rgba(10,50,20,0.14)", 1.6);
  return cv;
}

/** 花びら: 根元から先への色の移りと縦の筋 */
function petalCanvas(base: string, tip: string, seed: number): HTMLCanvasElement {
  const [cv, c] = canvas(256, 256);
  const rnd = seeded(seed);
  const g = c.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, base);
  g.addColorStop(1, tip);
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 18; i++) {
    const x = (i / 18) * 256 + rnd() * 8;
    c.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.13)" : "rgba(60,0,20,0.13)";
    c.fillRect(x, 0, 5, 256);
  }
  speckle(c, rnd, 256, 256, 500, "rgba(255,255,255,0.10)", 1.4);
  return cv;
}

/* ---------- 形 ---------- */

/** 断面をなめらかにつないで回す(回転体) */
function latheSmooth(
  profile: [number, number][],
  segments = 72,
  points = 72,
): THREE.LatheGeometry {
  const curve = new THREE.SplineCurve(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
  );
  const pts = curve.getPoints(points);
  for (const p of pts) p.x = Math.max(0, p.x);
  return new THREE.LatheGeometry(pts, segments);
}

/** 断面の角をそのまま残して回す(皿・鉢・燭台) */
function latheSharp(
  profile: [number, number][],
  segments = 72,
): THREE.LatheGeometry {
  return new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  );
}

/** 曲げた葉(先へ細り、長さ方向に反る)。原点は葉の付け根 */
function leafGeometry(len = 0.36, wid = 0.11, bend = 0.16): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(wid, len, 6, 14);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = pos.getY(i) / len + 0.5; // 0 付け根 → 1 先
    const taper = Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.62 + 0.12);
    pos.setX(i, x * taper);
    pos.setY(i, t * len);
    pos.setZ(i, -bend * t * t + Math.abs(x) * 0.55); // 反りと V 字の断面
  }
  geo.computeVertexNormals();
  return geo;
}

/* ---------- 静物 ---------- */

export function createSubject(mat: Materials, track: Track, scale = 1.04): THREE.Group {
  const g = new THREE.Group();
  g.name = "subject-still-life";
  const rnd = seeded(20261228);

  const tex = (cv: HTMLCanvasElement, repeat = false) => {
    const t = track(pictureTexture(cv));
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
    }
    return t;
  };
  const std = (
    map: THREE.Texture,
    roughness: number,
    extra: Partial<THREE.MeshStandardMaterialParameters> = {},
  ) =>
    track(
      new THREE.MeshStandardMaterial({
        map,
        roughness,
        bumpMap: map,
        bumpScale: 0.6,
        ...extra,
      }),
    );
  const phys = (
    map: THREE.Texture,
    roughness: number,
    extra: Partial<THREE.MeshPhysicalMaterialParameters> = {},
  ) =>
    track(
      new THREE.MeshPhysicalMaterial({
        map,
        roughness,
        clearcoat: 0.55,
        clearcoatRoughness: 0.32,
        bumpMap: map,
        bumpScale: 0.35,
        ...extra,
      }),
    );
  const add = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
  ) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  /* 布: 四角い織り布。ひだの起伏と、回転台の縁から垂れる角 */
  const clothTex = tex(cached("clothCanvas", clothCanvas));
  const clothGeo = new THREE.PlaneGeometry(1.74, 1.74, 72, 72);
  {
    const pos = clothGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.hypot(x, y);
      const a = Math.atan2(y, x);
      // 中心は平らに、縁へ向けて放射状のひだ。台の半径 1.0 の外は垂れる
      const fold =
        Math.sin(a * 14 + r * 3.2) * 0.02 * THREE.MathUtils.smoothstep(r, 0.45, 0.95) +
        Math.sin(a * 7 - r * 5) * 0.013 * THREE.MathUtils.smoothstep(r, 0.3, 0.9);
      const droop = -0.085 * THREE.MathUtils.smoothstep(r, 0.92, 1.24) ** 1.6;
      pos.setZ(i, 0.018 + fold + droop);
    }
    clothGeo.computeVertexNormals();
  }
  const cloth = add(
    g,
    clothGeo,
    std(clothTex, 0.94, { side: THREE.DoubleSide, bumpScale: 1.2 }),
  );
  cloth.rotation.x = -Math.PI / 2;
  cloth.rotation.z = 0.42;
  cloth.castShadow = false;

  /* 木の盆 */
  const woodTex = tex(cached("woodCanvas", woodCanvas));
  const tray = new THREE.Group();
  tray.position.set(0.0, 0.02, -0.02);
  tray.scale.setScalar(1.09);
  g.add(tray);
  add(
    tray,
    latheSharp(
      [
        [0, 0],
        [0.58, 0],
        [0.65, 0.02],
        [0.68, 0.055],
        [0.66, 0.075],
        [0.6, 0.06],
        [0.55, 0.045],
        [0, 0.045],
      ],
      96,
    ),
    std(woodTex, 0.62, { bumpScale: 0.4 }),
  );
  const trayFace = add(tray, new THREE.CircleGeometry(0.6, 96), std(woodTex, 0.62, { bumpScale: 0.3 }), 0, 0.047, 0);
  trayFace.rotation.x = -Math.PI / 2;
  trayFace.castShadow = false;
  const trayTop = 0.02 + 0.045 * 1.09;

  /* 花瓶と花 */
  const vase = new THREE.Group();
  vase.position.set(-0.37, trayTop, -0.3);
  g.add(vase);
  add(
    vase,
    latheSmooth(
      [
        [0, 0],
        [0.17, 0],
        [0.2, 0.03],
        [0.29, 0.16],
        [0.325, 0.34],
        [0.3, 0.52],
        [0.21, 0.68],
        [0.135, 0.8],
        [0.125, 0.9],
        [0.165, 0.97],
        [0.175, 1.0],
        [0.14, 1.0],
        [0.105, 0.92],
        [0, 0.9],
      ],
      96,
      110,
    ),
    phys(tex(cached("glazeCanvas", glazeCanvas), true), 0.24),
  );
  // 口の真ちゅうの縁
  const lip = add(
    vase,
    new THREE.TorusGeometry(0.158, 0.014, 12, 64),
    mat.metal("#c9a24a"),
    0,
    1.0,
    0,
  );
  lip.rotation.x = Math.PI / 2;

  const leafTex = tex(cached("leafCanvas", leafCanvas));
  const leafMat = std(leafTex, 0.72, {
    side: THREE.DoubleSide,
    alphaTest: 0.45,
    bumpScale: 0.3,
  });
  const stemMat = mat.matte("#245c30");
  const mouth = new THREE.Vector3(-0.37, trayTop + 0.94, -0.3);
  const tulips: [string, string, number, number, number][] = [
    // 花びらの根元・先、向き(方位)、倒れ、茎の長さ
    ["#a81f2d", "#e5484d", 0.4, 0.46, 0.42],
    ["#c2541a", "#f08c1e", 1.5, 0.62, 0.36],
    ["#d9a441", "#f6d860", 2.6, 0.4, 0.46],
    ["#5b2a86", "#9a6fd0", 3.7, 0.58, 0.38],
    ["#c95a7a", "#f2a7bb", 4.8, 0.44, 0.44],
    ["#e8e0cc", "#fffaf0", 5.7, 0.64, 0.34],
    ["#b03a5b", "#e86a8a", 0.95, 0.24, 0.5],
  ];
  const tulipProfile: [number, number][] = [
    [0, 0],
    [0.032, 0.01],
    [0.055, 0.05],
    [0.062, 0.1],
    [0.052, 0.15],
    [0.058, 0.175],
    [0.04, 0.16],
    [0.02, 0.12],
    [0, 0.115],
  ];
  for (const [base, tip, az, lean, len] of tulips) {
    const dir = new THREE.Vector3(
      Math.sin(lean) * Math.cos(az),
      Math.cos(lean),
      Math.sin(lean) * Math.sin(az),
    );
    const headPos = mouth.clone().addScaledVector(dir, len);
    const mid = mouth
      .clone()
      .addScaledVector(dir, len * 0.5)
      .add(new THREE.Vector3(0, 0.05, 0));
    const stem = add(
      g,
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          mouth.clone().add(new THREE.Vector3(0, -0.16, 0)),
          mouth.clone(),
          mid,
          headPos,
        ]),
        20,
        0.008,
        8,
      ),
      stemMat,
    );
    stem.castShadow = true;
    const head = add(
      g,
      latheSmooth(tulipProfile, 40, 40),
      phys(tex(cached("petalCanvas:" + [base, tip, 300 + Math.floor(az * 10)].join(","), () => petalCanvas(base, tip, 300 + Math.floor(az * 10))), true), 0.5, {
        clearcoat: 0.15,
        side: THREE.DoubleSide,
      }),
      headPos.x,
      headPos.y,
      headPos.z,
    );
    head.scale.setScalar(1.45);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    // 花の根元の萼
    const calyx = add(
      g,
      latheSmooth(
        [
          [0, -0.05],
          [0.02, -0.045],
          [0.034, 0],
          [0.02, 0.03],
          [0, 0.03],
        ],
        24,
        24,
      ),
      stemMat,
      headPos.x,
      headPos.y,
      headPos.z,
    );
    calyx.quaternion.copy(head.quaternion);
  }
  // 葉(花瓶の口から外へ垂れる)
  for (let i = 0; i < 7; i++) {
    const az = (i / 7) * Math.PI * 2 + 0.35;
    const leaf = add(g, leafGeometry(0.42, 0.13, 0.26), leafMat, mouth.x, mouth.y - 0.04, mouth.z);
    leaf.rotation.set(1.35 + rnd() * 0.35, -az, 0, "YXZ");
  }

  /* 果物の鉢 */
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(0.45, trayTop, 0.31);
  g.add(bowlGroup);
  add(
    bowlGroup,
    latheSharp(
      [
        [0, 0.012],
        [0.14, 0.012],
        [0.15, 0],
        [0.2, 0.02],
        [0.3, 0.09],
        [0.345, 0.17],
        [0.35, 0.2],
        [0.325, 0.2],
        [0.29, 0.13],
        [0.18, 0.07],
        [0, 0.06],
      ],
      96,
    ),
    phys(tex(cached("bowlCanvas", bowlCanvas), true), 0.3),
  );
  const appleProfile: [number, number][] = [
    [0, 0.02],
    [0.06, 0],
    [0.105, 0.04],
    [0.118, 0.1],
    [0.1, 0.16],
    [0.055, 0.185],
    [0.02, 0.175],
    [0, 0.16],
  ];
  const pearProfile: [number, number][] = [
    [0, 0.015],
    [0.065, 0],
    [0.1, 0.05],
    [0.095, 0.11],
    [0.06, 0.17],
    [0.04, 0.21],
    [0.015, 0.225],
    [0, 0.21],
  ];
  const roundProfile: [number, number][] = [
    [0, 0.01],
    [0.07, 0.005],
    [0.11, 0.05],
    [0.118, 0.11],
    [0.1, 0.17],
    [0.05, 0.205],
    [0, 0.21],
  ];
  const lemonProfile: [number, number][] = [
    [0, 0],
    [0.035, 0.02],
    [0.07, 0.07],
    [0.078, 0.13],
    [0.06, 0.19],
    [0.03, 0.23],
    [0, 0.245],
  ];
  const fruits: {
    profile: [number, number][];
    colors: [string, string, string];
    seed: number;
    pos: [number, number, number];
    tilt: [number, number];
    scale?: number;
  }[] = [
    { profile: appleProfile, colors: ["#c62f2a", "#7e1618", "#e86a4a"], seed: 401, pos: [-0.13, 0.1, 0.05], tilt: [0.2, 0.4] },
    { profile: roundProfile, colors: ["#ef8c1e", "#b85a0e", "#f8b84e"], seed: 402, pos: [0.12, 0.1, 0.1], tilt: [-0.3, 1.2] },
    { profile: pearProfile, colors: ["#a8bf3e", "#6d8424", "#d4de7a"], seed: 403, pos: [0.02, 0.12, -0.14], tilt: [0.55, 2.4] },
    { profile: appleProfile, colors: ["#8fae2e", "#54681c", "#c4d95e"], seed: 404, pos: [-0.05, 0.22, -0.02], tilt: [-0.15, 3.1] },
    { profile: roundProfile, colors: ["#5b2a5e", "#33163a", "#8a4a86"], seed: 405, pos: [0.15, 0.2, -0.06], tilt: [0.4, 0.8], scale: 0.82 },
    { profile: lemonProfile, colors: ["#ecc832", "#b8941a", "#f8e878"], seed: 406, pos: [-0.16, 0.18, -0.1], tilt: [1.25, 1.9] },
  ];
  for (const f of fruits) {
    const fruit = add(
      bowlGroup,
      latheSmooth(f.profile, 48, 48),
      phys(tex(cached("fruitCanvas:" + [...f.colors, f.seed].join(","), () => fruitCanvas(...f.colors, f.seed)), true), 0.38, { clearcoat: 0.35 }),
      ...f.pos,
    );
    fruit.rotation.set(f.tilt[0], f.tilt[1], f.tilt[0] * 0.6);
    fruit.scale.setScalar((f.scale ?? 1) * 1.14);
    const stem = add(
      fruit,
      new THREE.CylinderGeometry(0.006, 0.009, 0.07, 8),
      mat.matte("#4a3320"),
      0,
      0.2,
      0,
    );
    stem.rotation.z = 0.25;
  }
  // 鉢の縁に掛かる葉と、こぼれた実
  const bowlLeaf = add(bowlGroup, leafGeometry(0.3, 0.1, 0.14), leafMat, -0.2, 0.24, 0.14);
  bowlLeaf.rotation.set(1.15, 0.7, 0.2, "YXZ");
  for (let i = 0; i < 9; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 0.42 + rnd() * 0.16;
    add(
      g,
      new THREE.SphereGeometry(0.026 + rnd() * 0.01, 20, 14),
      phys(tex(cached("fruitCanvas:" + ["#6b2a6e", "#3d1742", "#9a5a96", 410 + i].join(","), () => fruitCanvas("#6b2a6e", "#3d1742", "#9a5a96", 410 + i)), true), 0.3),
      0.45 + Math.cos(a) * r,
      0.045,
      0.31 + Math.sin(a) * r,
    );
  }

  /* 赤い琺瑯の急須(盆の中央を埋める中間の高さと色) */
  const teapot = new THREE.Group();
  teapot.position.set(0.06, trayTop, -0.08);
  teapot.rotation.y = -0.7;
  g.add(teapot);
  const enamel = phys(tex(cached("fruitCanvas:" + ["#b03a30", "#7e241e", "#d96a52", 430].join(","), () => fruitCanvas("#b03a30", "#7e241e", "#d96a52", 430)), true), 0.28, { clearcoat: 0.7 });
  add(
    teapot,
    latheSmooth(
      [
        [0, 0],
        [0.11, 0],
        [0.155, 0.04],
        [0.175, 0.11],
        [0.15, 0.19],
        [0.1, 0.235],
        [0.085, 0.25],
        [0, 0.25],
      ],
      72,
      72,
    ),
    enamel,
  );
  add(
    teapot,
    latheSmooth(
      [
        [0, 0],
        [0.09, 0.005],
        [0.07, 0.035],
        [0.03, 0.055],
        [0, 0.06],
      ],
      48,
      40,
    ),
    enamel,
    0,
    0.245,
    0,
  );
  add(teapot, new THREE.SphereGeometry(0.028, 24, 18), mat.metal("#c9a24a"), 0, 0.325, 0);
  const spout = add(
    teapot,
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.13, 0.09, 0),
        new THREE.Vector3(0.21, 0.13, 0),
        new THREE.Vector3(0.26, 0.21, 0),
      ]),
      16,
      0.032,
      12,
    ),
    enamel,
  );
  spout.scale.z = 0.82;
  const potHandle = add(
    teapot,
    new THREE.TorusGeometry(0.095, 0.016, 12, 40, Math.PI),
    mat.matte("#3a2a1c"),
    -0.15,
    0.15,
    0,
  );
  potHandle.rotation.z = Math.PI / 2;
  // 急須の脇の湯呑み 2 つ(白と藍)
  for (const [cx, cz, col] of [
    [0.3, 0.14, "#e9e0ca"],
    [-0.24, 0.2, "#274b8f"],
  ] as const) {
    add(
      teapot,
      latheSharp(
        [
          [0, 0.008],
          [0.04, 0.008],
          [0.042, 0],
          [0.058, 0.03],
          [0.064, 0.085],
          [0.058, 0.085],
          [0.05, 0.04],
          [0, 0.035],
        ],
        48,
      ),
      phys(tex(cached("fruitCanvas:" + [col, col, col, 431].join(","), () => fruitCanvas(col, col, col, 431)), true), 0.3),
      cx,
      0,
      cz,
    );
  }

  /* 積んだ本(表紙・小口・背) */
  const pagesTex = tex(cached("pagesCanvas", pagesCanvas), true);
  const pagesMat = std(pagesTex, 0.9, { bumpScale: 0.8 });
  const books: [string, string, number, number, number][] = [
    // 表紙・箔、幅、厚さ、回転
    ["#274b3a", "#d9c98a", 0.52, 0.085, 0.16],
    ["#7e2230", "#e8cf9a", 0.47, 0.075, -0.13],
    ["#c98a1e", "#5e3a10", 0.42, 0.065, 0.3],
  ];
  const bookGroup = new THREE.Group();
  bookGroup.position.set(0.6, 0.03, -0.48);
  bookGroup.rotation.y = -0.55;
  g.add(bookGroup);
  let bookY = 0;
  books.forEach(([base, accent, w, h, rot], bi) => {
    const book = new THREE.Group();
    book.position.y = bookY;
    book.rotation.y = rot;
    bookGroup.add(book);
    const coverMat = std(tex(cached("coverCanvas:" + [base, accent, 500 + bi].join(","), () => coverCanvas(base, accent, 500 + bi))), 0.78, { bumpScale: 0.5 });
    const spineMat = std(tex(cached("coverCanvas:" + [base, accent, 510 + bi].join(","), () => coverCanvas(base, accent, 510 + bi))), 0.78, { bumpScale: 0.5 });
    const d = w * 0.72;
    // 小口(紙の束)
    add(book, new RoundedBoxGeometry(w - 0.03, h - 0.016, d - 0.02, 2, 0.006), pagesMat, 0.012, h / 2, 0);
    // 表紙(上・下)と背
    add(book, new RoundedBoxGeometry(w, 0.012, d, 2, 0.005), coverMat, 0, h - 0.006, 0);
    add(book, new RoundedBoxGeometry(w, 0.012, d, 2, 0.005), coverMat, 0, 0.006, 0);
    add(book, new RoundedBoxGeometry(0.016, h, d, 2, 0.005), spineMat, -w / 2 + 0.008, h / 2, 0);
    bookY += h;
  });
  // 本の上の真ちゅうの小杯
  const brassTex = tex(cached("brassCanvas", brassCanvas), true);
  const brassMat = std(brassTex, 0.34, { metalness: 0.92, bumpScale: 0.25 });
  const cup = add(
    bookGroup,
    latheSmooth(
      [
        [0, 0],
        [0.055, 0],
        [0.06, 0.015],
        [0.035, 0.05],
        [0.075, 0.11],
        [0.085, 0.16],
        [0.078, 0.16],
        [0.06, 0.1],
        [0, 0.09],
      ],
      64,
      64,
    ),
    brassMat,
    0.02,
    bookY + 0.01,
    0.02,
  );
  cup.rotation.z = 0.04;

  /* ろうそく(真ちゅうの燭台・垂れた蝋・炎)。反対側にも 1 本 */
  const candleTex = tex(cached("candleCanvas", candleCanvas), true);
  const candleMat = std(candleTex, 0.55, { bumpScale: 0.5 });
  const flameProfile: [number, number][] = [
    [0, 0],
    [0.016, 0.012],
    [0.02, 0.04],
    [0.011, 0.085],
    [0, 0.125],
  ];
  const candle = (x: number, z: number, h: number) => {
    const grp = new THREE.Group();
    grp.position.set(x, 0.03, z);
    g.add(grp);
    add(
      grp,
      latheSharp(
        [
          [0, 0],
          [0.11, 0],
          [0.115, 0.018],
          [0.07, 0.045],
          [0.032, 0.09],
          [0.045, 0.13],
          [0.052, 0.17],
          [0.046, 0.17],
          [0.04, 0.14],
          [0, 0.14],
        ],
        64,
      ),
      brassMat,
    );
    // 垂れた蝋の受け皿の上の雫
    for (let i = 0; i < 5; i++) {
      const a = rnd() * Math.PI * 2;
      const drip = add(
        grp,
        new THREE.SphereGeometry(0.016 + rnd() * 0.012, 16, 12),
        candleMat,
        Math.cos(a) * 0.085,
        0.028,
        Math.sin(a) * 0.085,
      );
      drip.scale.y = 0.45;
    }
    add(
      grp,
      latheSmooth(
        [
          [0, 0],
          [0.042, 0],
          [0.045, h * 0.4],
          [0.043, h * 0.8],
          [0.046, h - 0.02],
          [0.038, h],
          [0.02, h - 0.012],
          [0, h - 0.016],
        ],
        48,
        48,
      ),
      candleMat,
      0,
      0.15,
      0,
    );
    add(grp, new THREE.CylinderGeometry(0.0035, 0.0035, 0.03, 6), mat.matte("ink"), 0, 0.15 + h + 0.008, 0);
    const flame = add(
      grp,
      latheSmooth(flameProfile, 32, 32),
      mat.glow("#ffb84e", 3.1),
      0,
      0.15 + h + 0.02,
      0,
    );
    flame.scale.setScalar(1.3);
    flame.castShadow = false;
    const core = add(
      grp,
      latheSmooth(flameProfile, 24, 24),
      mat.glow("#fff3cf", 4.4),
      0,
      0.15 + h + 0.024,
      0,
    );
    core.scale.set(0.55, 0.62, 0.55);
    core.castShadow = false;
    return grp;
  };
  candle(-0.71, 0.43, 0.36);
  candle(0.1, -0.75, 0.24);

  /* 皿(同心円の細線)とレモンの半分・すもも・真ちゅうの匙 */
  const plateGroup = new THREE.Group();
  plateGroup.position.set(-0.1, 0.028, 0.71);
  g.add(plateGroup);
  const plateTex = tex(cached("plateCanvas", plateCanvas));
  const plate = add(
    plateGroup,
    latheSharp(
      [
        [0, 0.01],
        [0.13, 0.01],
        [0.14, 0],
        [0.2, 0.012],
        [0.29, 0.045],
        [0.305, 0.062],
        [0.29, 0.06],
        [0.2, 0.032],
        [0.1, 0.026],
        [0, 0.026],
      ],
      96,
    ),
    phys(plateTex, 0.26),
  );
  // 皿の絵柄は上面の円盤にも貼って同心円を読めるようにする
  const plateFace = add(
    plateGroup,
    new THREE.CircleGeometry(0.292, 96),
    phys(plateTex, 0.26, { bumpScale: 0.15 }),
    0,
    0.052,
    0,
  );
  plateFace.rotation.x = -Math.PI / 2;
  plateFace.castShadow = false;
  void plate;
  const lemonHalf = add(
    plateGroup,
    latheSmooth(lemonProfile, 40, 40),
    phys(tex(cached("fruitCanvas:" + ["#ecc832", "#b8941a", "#f8e878", 407].join(","), () => fruitCanvas("#ecc832", "#b8941a", "#f8e878", 407)), true), 0.42),
    -0.1,
    0.055,
    0.05,
  );
  lemonHalf.rotation.set(Math.PI / 2.25, 0.4, 0.2);
  lemonHalf.scale.setScalar(0.85);
  add(
    plateGroup,
    new THREE.SphereGeometry(0.055, 28, 20),
    phys(tex(cached("fruitCanvas:" + ["#5b2a5e", "#33163a", "#8a4a86", 408].join(","), () => fruitCanvas("#5b2a5e", "#33163a", "#8a4a86", 408)), true), 0.3),
    0.11,
    0.095,
    -0.04,
  );
  add(
    plateGroup,
    new THREE.SphereGeometry(0.048, 28, 20),
    phys(tex(cached("fruitCanvas:" + ["#c62f2a", "#7e1618", "#e86a4a", 409].join(","), () => fruitCanvas("#c62f2a", "#7e1618", "#e86a4a", 409)), true), 0.32),
    0.05,
    0.09,
    0.12,
  );
  // 匙: 楕円のくぼみと柄
  const spoon = new THREE.Group();
  spoon.position.set(0.3, 0.045, 0.16);
  spoon.rotation.y = -0.7;
  plateGroup.add(spoon);
  const spoonBowl = add(spoon, new THREE.SphereGeometry(0.045, 28, 18), brassMat);
  spoonBowl.scale.set(1, 0.32, 1.45);
  const spoonHandle = add(
    spoon,
    new THREE.CapsuleGeometry(0.009, 0.2, 6, 12),
    brassMat,
    0,
    0.004,
    0.17,
  );
  spoonHandle.rotation.x = Math.PI / 2;
  spoonHandle.scale.y = 1;

  /* 灰色の石器のマグ(中間の明るさ)とコーヒーの黒 */
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-0.73, 0.03, -0.4);
  mugGroup.rotation.y = 0.8;
  g.add(mugGroup);
  const mugTex = tex(
    (() => {
      const [cv, c] = canvas(512, 512);
      const r2 = seeded(20261229);
      const grad = c.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, "#a8adb4");
      grad.addColorStop(0.5, "#7d828c");
      grad.addColorStop(1, "#565b63");
      c.fillStyle = grad;
      c.fillRect(0, 0, 512, 512);
      // ろくろ目と釉薬の帯
      for (let y = 0; y < 512; y += 7) {
        c.fillStyle = "rgba(30,34,40,0.14)";
        c.fillRect(0, y, 512, 2);
      }
      c.fillStyle = "#3c5a78";
      c.fillRect(0, 60, 512, 46);
      c.fillStyle = "#e9dfc8";
      c.fillRect(0, 112, 512, 7);
      c.fillRect(0, 52, 512, 5);
      speckle(c, r2, 512, 512, 2600, "rgba(20,24,30,0.20)", 1.6);
      speckle(c, r2, 512, 512, 1800, "rgba(255,255,255,0.14)", 1.4);
      return cv;
    })(),
    true,
  );
  add(
    mugGroup,
    latheSharp(
      [
        [0, 0.012],
        [0.085, 0.012],
        [0.09, 0],
        [0.105, 0.03],
        [0.112, 0.16],
        [0.108, 0.24],
        [0.098, 0.24],
        [0.096, 0.1],
        [0, 0.08],
      ],
      72,
    ),
    phys(mugTex, 0.42, { clearcoat: 0.3 }),
  );
  const coffee = add(
    mugGroup,
    new THREE.CircleGeometry(0.096, 48),
    mat.plastic("#1c1008"),
    0,
    0.205,
    0,
  );
  coffee.rotation.x = -Math.PI / 2;
  coffee.castShadow = false;
  const handle = add(
    mugGroup,
    new THREE.TorusGeometry(0.075, 0.016, 14, 40, Math.PI),
    phys(mugTex, 0.42, { clearcoat: 0.3 }),
    0.108,
    0.13,
    0,
  );
  handle.rotation.z = -Math.PI / 2;

  /* 散らした花びらとくるみ(細部の 2 段目) */
  const petalMats = [
    phys(tex(cached("petalCanvas:" + ["#a81f2d", "#e5484d", 601].join(","), () => petalCanvas("#a81f2d", "#e5484d", 601)), true), 0.6, { side: THREE.DoubleSide }),
    phys(tex(cached("petalCanvas:" + ["#c95a7a", "#f2a7bb", 602].join(","), () => petalCanvas("#c95a7a", "#f2a7bb", 602)), true), 0.6, { side: THREE.DoubleSide }),
    phys(tex(cached("petalCanvas:" + ["#d9a441", "#f6d860", 603].join(","), () => petalCanvas("#d9a441", "#f6d860", 603)), true), 0.6, { side: THREE.DoubleSide }),
  ];
  for (let i = 0; i < 14; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 0.34 + rnd() * 0.5;
    const petal = add(
      g,
      leafGeometry(0.09, 0.055, 0.02),
      petalMats[i % petalMats.length]!,
      Math.cos(a) * r,
      0.042,
      Math.sin(a) * r,
    );
    petal.rotation.set(-Math.PI / 2 + (rnd() - 0.5) * 0.5, rnd() * Math.PI * 2, 0, "YXZ");
    petal.castShadow = false;
  }
  const walnutTex = tex(cached("fruitCanvas:" + ["#8a5f36", "#54371c", "#b0824e", 604].join(","), () => fruitCanvas("#8a5f36", "#54371c", "#b0824e", 604)), true);
  for (let i = 0; i < 5; i++) {
    const a = 2.2 + i * 0.34;
    const nut = add(
      g,
      new THREE.SphereGeometry(0.037, 24, 18),
      std(walnutTex, 0.85, { bumpScale: 2.2 }),
      Math.cos(a) * 0.74,
      0.055,
      Math.sin(a) * 0.74,
    );
    nut.scale.set(1, 0.88, 1.18);
    nut.rotation.y = rnd() * Math.PI;
  }

  g.scale.setScalar(scale);
  return g;
}
