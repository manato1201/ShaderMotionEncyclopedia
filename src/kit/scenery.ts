/* デモで使う風景の絵(Canvas 2D)。painting.ts と同じく素材のファイルは持たず、
   乱数は種を固定するのでいつ描いても同じ絵になる。 */
import * as THREE from "three";
import { fillRidge, glow, ridge, seeded, streaks } from "./painting";

type Ctx = CanvasRenderingContext2D;
type Rnd = () => number;
const TAU = Math.PI * 2;

export function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  return [c, g];
}

/** 絵をテクスチャにする。srgb=false は、シェーダーで見た目の値のまま扱うとき */
export function pictureTexture(source: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(source);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

/** 紙や空気のざらつき */
function grain(c: Ctx, rnd: Rnd, w: number, h: number, count: number) {
  for (let i = 0; i < count; i++) {
    c.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.045)";
    c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6);
  }
}

function vignette(c: Ctx, w: number, h: number, strength: number) {
  const v = c.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, w * 0.7);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, `rgba(0,0,10,${strength})`);
  c.fillStyle = v;
  c.fillRect(0, 0, w, h);
}

/** 積雲: 丸い塊を重ね、底を影にする。light は日の当たる側の向き(-1 左 / 1 右) */
export function cumulus(
  c: Ctx,
  rnd: Rnd,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: { lit: string; body: string; shade: string },
  light = 1,
  alpha = 1,
) {
  const pad = h * 0.8;
  const [off, o] = canvas(Math.ceil(w + pad * 2), Math.ceil(h * 2 + pad));
  const cx = off.width / 2;
  const base = h * 1.5;
  const puffs: [number, number, number][] = [];
  for (let i = 0; i < 110; i++) {
    const t = rnd() * 2 - 1;
    const hump = 1 - t * t;
    const r = h * (0.1 + 0.26 * rnd() * (0.35 + hump));
    puffs.push([cx + (t * w) / 2.2, base - rnd() * hump * h * 0.95, r]);
  }
  // まず同じ色のふくらみで輪郭を作る(1 個ずつの縁は見せない)
  for (const [px, py, r] of puffs) {
    const g = o.createRadialGradient(px, py, r * 0.45, px, py, r);
    g.addColorStop(0, `rgba(${colors.body},0.92)`);
    g.addColorStop(1, `rgba(${colors.body},0)`);
    o.fillStyle = g;
    o.fillRect(px - r, py - r, r * 2, r * 2);
  }
  // 光と影は輪郭の内側だけに重ねる
  o.globalCompositeOperation = "source-atop";
  for (const [px, py, r] of puffs) {
    if (rnd() > 0.6) continue;
    glow(o, px + light * r * 0.45, py - r * 0.6, r * 0.95, colors.lit, 0.42);
    glow(o, px - light * r * 0.3, py + r * 0.55, r * 0.8, colors.shade, 0.16);
  }
  const under = o.createLinearGradient(0, base - h * 0.5, 0, base + h * 0.3);
  under.addColorStop(0, `rgba(${colors.shade},0)`);
  under.addColorStop(1, `rgba(${colors.shade},0.82)`);
  o.fillStyle = under;
  o.fillRect(0, 0, off.width, off.height);
  c.save();
  c.globalAlpha = alpha;
  c.drawImage(off, x - cx, y - base);
  c.restore();
}

/** 両端がつながる稜線(横に繰り返す絵用)。中点変位を輪にして作る */
export function loopRidge(rnd: Rnd, w: number, base: number, amp: number, rough = 0.55): number[] {
  const n = 256;
  const h = new Array<number>(n).fill(0);
  h[0] = rnd() * amp * 0.4;
  let scale = amp;
  for (let step = n; step > 1; step /= 2) {
    for (let i = step / 2; i < n; i += step) {
      h[i] = (h[i - step / 2]! + h[(i + step / 2) % n]!) / 2 + (rnd() - 0.5) * scale;
    }
    scale *= rough;
  }
  const out: number[] = [];
  for (let x = 0; x <= w; x++) {
    const f = (x / w) * n;
    const i = Math.floor(f);
    const k = f - i;
    out.push(base - (h[i % n]! * (1 - k) + h[(i + 1) % n]! * k));
  }
  return out;
}

/** 山肌: 稜線から下る筋の明暗と、高い所の雪 */
export function mountain(
  c: Ctx,
  rnd: Rnd,
  line: number[],
  bottom: number,
  o: { top: string; foot: string; lit: string; shade: string; snowBelow?: number; snow?: string; light?: number },
) {
  const peak = Math.min(...line);
  const g = c.createLinearGradient(0, peak, 0, bottom);
  g.addColorStop(0, o.top);
  g.addColorStop(1, o.foot);
  fillRidge(c, line, bottom, g);
  c.save();
  c.beginPath();
  c.moveTo(0, bottom);
  line.forEach((y, x) => c.lineTo(x, y));
  c.lineTo(line.length - 1, bottom);
  c.closePath();
  c.clip();
  const light = o.light ?? 1;
  const reach = bottom - peak;
  // 峰ごとに、光と反対側の面を尾根から下る形で塗る
  const n = line.length;
  const peaks: number[] = [];
  for (let x = 24; x < n - 24; x += 4) {
    let top = true;
    for (let d = -48; d <= 48; d += 4) {
      const i = x + d;
      if (i >= 0 && i < n && line[i]! < line[x]!) top = false;
    }
    if (top && (!peaks.length || x - peaks[peaks.length - 1]! > 40)) peaks.push(x);
  }
  for (const p of peaks) {
    let v = p;
    while (v - light * 4 >= 0 && v - light * 4 < n && line[v - light * 4]! >= line[v]! - 3 && Math.abs(v - p) < 260) v -= light * 4;
    const spur: [number, number][] = [];
    let sx = p;
    for (let y = line[p]!; y < bottom + 10; y += 9) {
      spur.push([sx, y]);
      sx += light * (rnd() * 9 - 1.5) + (rnd() - 0.5) * 12;
    }
    const fade = c.createLinearGradient(0, line[p]!, 0, line[p]! + reach * 0.75);
    fade.addColorStop(0, o.shade);
    fade.addColorStop(1, o.shade.replace(/[\d.]+\)$/, "0)"));
    c.fillStyle = fade;
    c.beginPath();
    const step = v < p ? 1 : -1;
    for (let x = v; x !== p; x += step) c.lineTo(x, line[x]!);
    for (const [x, y] of spur) c.lineTo(x, y);
    let ex = v - light * reach * 0.1;
    for (let y = bottom; y > line[v]!; y -= 11) {
      c.lineTo(ex + (rnd() - 0.5) * 22, y);
      ex += (v - ex) * 0.12;
    }
    c.closePath();
    c.fill();
    c.strokeStyle = o.lit;
    c.lineWidth = 3;
    c.beginPath();
    for (const [x, y] of spur) c.lineTo(x + light * 3, y);
    c.stroke();
  }
  // 細い沢の筋
  c.lineCap = "round";
  for (let x = 0; x < n - 6; x += 7) {
    const slope = (line[x + 6]! - line[x]!) * light;
    const len = reach * (0.06 + rnd() * 0.22);
    c.strokeStyle = slope > 0 ? o.lit : o.shade;
    c.lineWidth = 1 + rnd() * 2;
    c.beginPath();
    c.moveTo(x, line[x]! + 4);
    c.quadraticCurveTo(x + (rnd() - 0.5) * 16, line[x]! + len * 0.5, x + (rnd() - 0.5) * 28, line[x]! + len);
    c.stroke();
  }
  if (o.snowBelow !== undefined) {
    const snowLine = o.snowBelow;
    for (const p of peaks) {
      if (line[p]! > snowLine) continue;
      const depth = snowLine - line[p]!;
      let a = p;
      let b = p;
      while (a > 0 && line[a]! < line[p]! + depth * 0.8 && p - a < 150) a--;
      while (b < n - 1 && line[b]! < line[p]! + depth * 0.8 && b - p < 150) b++;
      const cap = (from: number, to: number, fill: string) => {
        c.fillStyle = fill;
        c.beginPath();
        for (let x = from; x <= to; x++) c.lineTo(x, line[x]! - 1);
        const teeth = 9;
        for (let k = teeth; k >= 0; k--) {
          const x = from + ((to - from) * k) / teeth;
          const top = line[Math.round(x)]!;
          const inner = 1 - Math.abs(x - p) / Math.max(1, b - a);
          c.lineTo(x + (rnd() - 0.5) * 8, top + Math.max(2, depth * inner * (k % 2 ? 0.95 : 0.4) * (0.7 + rnd() * 0.5)));
        }
        c.closePath();
        c.fill();
      };
      const snow = o.snow ?? "rgba(246,249,255,0.96)";
      const dim = "rgba(164,190,228,0.95)";
      cap(a, p, light > 0 ? dim : snow);
      cap(p, b, light > 0 ? snow : dim);
    }
  }
  c.restore();
}

/** 針葉樹 */
export function pine(c: Ctx, rnd: Rnd, x: number, y: number, h: number, color: string, lit = "rgba(150,200,150,0.16)") {
  c.fillStyle = "#2b1d14";
  c.fillRect(x - h * 0.018, y - h * 0.18, h * 0.036, h * 0.2);
  const tiers = 8;
  for (let k = 0; k < tiers; k++) {
    const ty = y - h * (0.1 + (0.82 * k) / tiers);
    const half = h * (0.23 * (1 - k / (tiers + 0.6)) + 0.02);
    const tip = ty - h * 0.17;
    const edge = (side: number) => {
      const pts: [number, number][] = [];
      for (let i = 1; i <= 4; i++) {
        const u = i / 4;
        pts.push([x + side * half * u * (0.86 + rnd() * 0.28), tip + (ty - tip) * u + (i % 2 ? 0 : h * 0.018)]);
      }
      return pts;
    };
    const left = edge(-1);
    const right = edge(1);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, tip);
    for (const [px, py] of left) c.lineTo(px, py);
    for (const [px, py] of right.reverse()) c.lineTo(px, py);
    c.closePath();
    c.fill();
    c.fillStyle = lit;
    c.beginPath();
    c.moveTo(x, tip);
    for (const [px, py] of right.reverse()) c.lineTo(px, py);
    c.lineTo(x + half * 0.15, ty);
    c.closePath();
    c.fill();
  }
}

/** 広葉樹: 幹と枝、葉の点を影・中間・光の順に重ねる */
export function broadleaf(
  c: Ctx,
  rnd: Rnd,
  x: number,
  y: number,
  r: number,
  tones: [string, string, string] = ["#1f4a2c", "#3f7d3a", "#93c255"],
) {
  c.strokeStyle = "#3d2a1c";
  c.lineCap = "round";
  c.lineWidth = r * 0.16;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x - r * 0.08, y - r * 0.7, x, y - r * 1.25);
  c.stroke();
  c.lineWidth = r * 0.06;
  for (const [dx, dy] of [[-0.6, -1.5], [0.55, -1.6], [-0.3, -1.9], [0.35, -1.25]] as const) {
    c.beginPath();
    c.moveTo(x, y - r * 0.95);
    c.quadraticCurveTo(x + dx * r * 0.3, y + dy * r * 0.75, x + dx * r, y + dy * r);
    c.stroke();
  }
  const clumps: [number, number, number][] = [];
  for (let i = 0; i < 24; i++) {
    const a = rnd() * TAU;
    const d = Math.sqrt(rnd());
    clumps.push([x + Math.cos(a) * d * r * 0.95, y - r * 1.75 + Math.sin(a) * d * r * 0.72, r * (0.2 + rnd() * 0.2)]);
  }
  clumps.sort((a, b) => b[1] - a[1]);
  for (const [cx, cy, cr] of clumps) {
    for (let pass = 0; pass < 3; pass++) {
      c.fillStyle = tones[pass]!;
      const n = [46, 34, 18][pass]!;
      for (let i = 0; i < n; i++) {
        const a = rnd() * TAU;
        const d = Math.sqrt(rnd()) * cr * (1 - pass * 0.22);
        const px = cx + Math.cos(a) * d + pass * cr * 0.16;
        const py = cy + Math.sin(a) * d - pass * cr * 0.22;
        c.beginPath();
        c.ellipse(px, py, r * 0.045, r * 0.028, rnd() * TAU, 0, TAU);
        c.fill();
      }
    }
  }
}

/** 切妻の家。(x, y) は壁の下辺の中央 */
export function house(c: Ctx, rnd: Rnd, x: number, y: number, s: number, lamp = 0.5) {
  const w = s * 1.9;
  const h = s;
  c.fillStyle = "rgba(10,20,10,0.35)";
  c.beginPath();
  c.ellipse(x + s * 0.15, y + s * 0.03, w * 0.66, s * 0.12, 0, 0, TAU);
  c.fill();
  // 煙突と煙
  c.fillStyle = "#8b5a48";
  c.fillRect(x + w * 0.2, y - h - s * 0.62, s * 0.18, s * 0.45);
  c.fillStyle = "#5e3b30";
  c.fillRect(x + w * 0.2 - s * 0.02, y - h - s * 0.66, s * 0.22, s * 0.07);
  for (let i = 0; i < 26; i++) {
    const t = i / 26;
    glow(c, x + w * 0.2 + s * 0.1 + t * t * s * 0.9 + (rnd() - 0.5) * s * 0.1, y - h - s * 0.75 - t * s * 0.9, s * (0.07 + t * 0.22), "236,238,244", 0.3 * (1 - t));
  }
  // 壁: 漆喰と柱
  const wall = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  wall.addColorStop(0, "#c8b89a");
  wall.addColorStop(0.7, "#f0e4c8");
  wall.addColorStop(1, "#d6c6a4");
  c.fillStyle = wall;
  c.fillRect(x - w / 2, y - h, w, h);
  for (let i = 0; i < 260; i++) {
    c.fillStyle = rnd() < 0.5 ? "rgba(120,96,64,0.14)" : "rgba(255,255,240,0.2)";
    c.fillRect(x - w / 2 + rnd() * w, y - h + rnd() * h, s * 0.04, s * 0.015);
  }
  c.fillStyle = "#6b4a32";
  for (const dx of [-0.5, -0.17, 0.17, 0.47]) c.fillRect(x + dx * w, y - h, s * 0.055, h);
  c.fillRect(x - w / 2, y - h * 0.55, w, s * 0.05);
  c.fillStyle = "#7d7468";
  c.fillRect(x - w / 2 - s * 0.02, y - s * 0.12, w + s * 0.04, s * 0.12);
  // 屋根: 瓦の段
  const rows = 8;
  const eave = y - h + s * 0.06;
  const top = y - h - s * 0.66;
  for (let k = 0; k < rows; k++) {
    const t0 = k / rows;
    const t1 = (k + 1) / rows;
    const half = (t: number) => w * 0.5 * (1.16 - t * 0.5);
    const ya = eave + (top - eave) * t0;
    const yb = eave + (top - eave) * t1;
    c.fillStyle = k % 2 ? "#a8432f" : "#b85038";
    c.beginPath();
    c.moveTo(x - half(t0), ya);
    c.lineTo(x + half(t0), ya);
    c.lineTo(x + half(t1), yb);
    c.lineTo(x - half(t1), yb);
    c.closePath();
    c.fill();
    c.strokeStyle = "rgba(60,16,10,0.55)";
    c.lineWidth = Math.max(1, s * 0.012);
    c.beginPath();
    for (let tx = -half(t1); tx < half(t1); tx += s * 0.11) {
      const ox = (k % 2) * s * 0.055;
      c.moveTo(x + tx + ox, ya);
      c.lineTo(x + tx + ox, yb);
    }
    c.moveTo(x - half(t0), ya);
    c.lineTo(x + half(t0), ya);
    c.stroke();
  }
  c.fillStyle = "#6e2a1e";
  c.fillRect(x - w * 0.34, top - s * 0.04, w * 0.68, s * 0.07);
  c.fillStyle = "rgba(50,26,14,0.4)";
  c.fillRect(x - w / 2, y - h + s * 0.06, w, s * 0.09);
  // 窓と扉
  for (const dx of [-0.34, 0.32]) {
    const wx = x + dx * w - s * 0.16;
    const wy = y - h * 0.5 + s * 0.04;
    glow(c, wx + s * 0.16, wy + s * 0.14, s * 0.55, "255,196,100", lamp * 0.5);
    const pane = c.createLinearGradient(0, wy, 0, wy + s * 0.3);
    pane.addColorStop(0, "#ffe9a8");
    pane.addColorStop(1, "#e8943c");
    c.fillStyle = pane;
    c.fillRect(wx, wy, s * 0.32, s * 0.28);
    c.strokeStyle = "#4a3020";
    c.lineWidth = s * 0.028;
    c.strokeRect(wx, wy, s * 0.32, s * 0.28);
    c.beginPath();
    c.moveTo(wx + s * 0.16, wy);
    c.lineTo(wx + s * 0.16, wy + s * 0.28);
    c.moveTo(wx, wy + s * 0.14);
    c.lineTo(wx + s * 0.32, wy + s * 0.14);
    c.stroke();
    c.fillStyle = "#5d7a46";
    c.fillRect(wx - s * 0.02, wy + s * 0.29, s * 0.36, s * 0.05);
    for (let i = 0; i < 9; i++) {
      c.fillStyle = rnd() < 0.5 ? "#e8556a" : "#ffd35c";
      c.beginPath();
      c.arc(wx + rnd() * s * 0.32, wy + s * 0.29, s * 0.02, 0, TAU);
      c.fill();
    }
  }
  c.fillStyle = "#5a3624";
  c.beginPath();
  c.moveTo(x - s * 0.15, y);
  c.lineTo(x - s * 0.15, y - s * 0.38);
  c.arc(x, y - s * 0.38, s * 0.15, Math.PI, 0);
  c.lineTo(x + s * 0.15, y);
  c.fill();
  c.strokeStyle = "rgba(20,10,4,0.6)";
  c.lineWidth = s * 0.012;
  for (const dx of [-0.07, 0, 0.07]) {
    c.beginPath();
    c.moveTo(x + dx * s, y - s * 0.46);
    c.lineTo(x + dx * s, y);
    c.stroke();
  }
  c.fillStyle = "#e8c35a";
  c.beginPath();
  c.arc(x + s * 0.08, y - s * 0.23, s * 0.022, 0, TAU);
  c.fill();
}

/** 草むら */
export function grass(c: Ctx, rnd: Rnd, x0: number, x1: number, y0: number, y1: number, count: number, colors: string[], h: number) {
  c.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const y = y0 + (y1 - y0) * t + (rnd() - 0.5) * h * 0.3;
    const x = x0 + rnd() * (x1 - x0);
    const len = h * (0.35 + rnd() * 0.65) * (0.45 + t * 0.75);
    c.strokeStyle = colors[Math.floor(rnd() * colors.length)]!;
    c.lineWidth = 1 + t * 2.2 * rnd();
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + (rnd() - 0.5) * len * 0.3, y - len * 0.6, x + (rnd() - 0.5) * len * 0.9, y - len);
    c.stroke();
  }
}

/** 花。茎は (x, stemTo) まで下ろす */
export function flower(c: Ctx, rnd: Rnd, x: number, y: number, r: number, hue: number, stemTo?: number) {
  if (stemTo !== undefined) {
    c.strokeStyle = "#2f6b39";
    c.lineCap = "round";
    c.lineWidth = r * 0.16;
    c.beginPath();
    c.moveTo(x, stemTo);
    c.quadraticCurveTo(x + r * 0.5, (y + stemTo) / 2, x, y);
    c.stroke();
    for (const side of [-1, 1]) {
      const ly = y + (stemTo - y) * (side < 0 ? 0.45 : 0.68);
      c.fillStyle = side < 0 ? "#3d7f41" : "#2f6b39";
      c.beginPath();
      c.moveTo(x, ly);
      c.quadraticCurveTo(x + side * r * 0.9, ly - r * 0.7, x + side * r * 1.6, ly - r * 0.2);
      c.quadraticCurveTo(x + side * r * 0.8, ly + r * 0.25, x, ly);
      c.fill();
    }
  }
  const petals = 9;
  const turn = rnd() * TAU;
  for (let layer = 0; layer < 2; layer++) {
    const len = r * (1 - layer * 0.28);
    for (let k = 0; k < petals; k++) {
      const a = turn + (k / petals) * TAU + layer * 0.35;
      const g = c.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len * 0.82);
      g.addColorStop(0, `hsl(${hue}, 78%, ${40 + layer * 8}%)`);
      g.addColorStop(1, `hsl(${hue}, 88%, ${72 + layer * 8}%)`);
      c.fillStyle = g;
      c.save();
      c.translate(x, y);
      c.scale(1, 0.82);
      c.rotate(a);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(len * 0.3, -len * 0.34, len * 0.92, -len * 0.26, len, 0);
      c.bezierCurveTo(len * 0.92, len * 0.26, len * 0.3, len * 0.34, 0, 0);
      c.fill();
      c.restore();
    }
  }
  const core = c.createRadialGradient(x - r * 0.08, y - r * 0.1, 0, x, y, r * 0.3);
  core.addColorStop(0, "#ffe27a");
  core.addColorStop(1, "#a5640f");
  c.fillStyle = core;
  c.beginPath();
  c.ellipse(x, y, r * 0.28, r * 0.23, 0, 0, TAU);
  c.fill();
  for (let i = 0; i < 24; i++) {
    const a = rnd() * TAU;
    const d = Math.sqrt(rnd()) * r * 0.22;
    c.fillStyle = rnd() < 0.5 ? "#6b3c08" : "#fff0b0";
    c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, r * 0.04, r * 0.04);
  }
}

/** 水面: 水平線より上の絵を上下に返して映し、波で横にずらす */
export function reflect(c: Ctx, source: HTMLCanvasElement, rnd: Rnd, horizon: number, depth: number, tint: string) {
  const w = source.width;
  const [snap, s] = canvas(w, horizon);
  s.drawImage(source, 0, 0, w, horizon, 0, 0, w, horizon);
  for (let d = 0; d < depth; d += 2) {
    const sy = Math.max(0, horizon - 2 - d * 1.25);
    const dx = Math.sin(d * 0.33) * (d / depth) * 9 + (rnd() - 0.5) * (d / depth) * 7;
    c.drawImage(snap, 0, sy, w, 2, dx - 8, horizon + d, w + 16, 2.6);
  }
  const g = c.createLinearGradient(0, horizon, 0, horizon + depth);
  g.addColorStop(0, `rgba(${tint},0.18)`);
  g.addColorStop(1, `rgba(${tint},0.7)`);
  c.fillStyle = g;
  c.fillRect(0, horizon, w, depth);
  for (let i = 0; i < 420; i++) {
    const t = rnd();
    c.fillStyle = rnd() < 0.55 ? `rgba(235,245,255,${0.08 + rnd() * 0.2})` : `rgba(8,24,44,${0.1 + rnd() * 0.22})`;
    c.beginPath();
    c.ellipse(rnd() * w, horizon + 3 + t * (depth - 6), 6 + rnd() * 38 * (0.3 + t), 0.6 + t * 1.3, 0, 0, TAU);
    c.fill();
  }
}

/** 昼の高原: 積雲・雪山・森・湖・家・花畑 */
export function paintValley(width = 1600, height = 1000): HTMLCanvasElement {
  const [cv, c] = canvas(width, height);
  c.scale(width / 1600, height / 1000);
  const rnd = seeded(7301);
  const W = 1600;
  const HOR = 610;

  // 反射に使うので、水平線より上は等倍の別の絵に描いてから貼る
  const [upper, u] = canvas(W, HOR);
  const sky = u.createLinearGradient(0, 0, 0, HOR);
  sky.addColorStop(0, "#2f6fc4");
  sky.addColorStop(0.55, "#7fb6e6");
  sky.addColorStop(1, "#ffe9c4");
  u.fillStyle = sky;
  u.fillRect(0, 0, W, HOR);
  glow(u, 1330, 130, 420, "255,238,190", 0.75);
  glow(u, 1330, 130, 90, "255,253,235", 1);
  const cloud = { lit: "255,252,244", body: "232,238,250", shade: "132,160,205" };
  cumulus(u, rnd, 300, 215, 430, 135, cloud);
  cumulus(u, rnd, 900, 165, 290, 90, cloud);
  cumulus(u, rnd, 1470, 300, 340, 105, cloud);
  cumulus(u, rnd, 620, 340, 210, 52, cloud, 1, 0.85);
  cumulus(u, rnd, 90, 330, 190, 48, cloud, 1, 0.8);
  mountain(u, rnd, ridge(rnd, W, 520, 330, 0.55), HOR, {
    top: "#6d86b8", foot: "#b9cce4", lit: "rgba(214,228,250,0.3)", shade: "rgba(50,70,122,0.28)", snowBelow: 420,
  });
  mountain(u, rnd, ridge(rnd, W, 560, 170, 0.56), HOR, {
    top: "#4d7090", foot: "#93b1c2", lit: "rgba(168,206,190,0.24)", shade: "rgba(30,56,86,0.3)",
  });
  const forest = ridge(rnd, W, 596, 84, 0.52);
  const fg = u.createLinearGradient(0, 500, 0, HOR);
  fg.addColorStop(0, "#35624c");
  fg.addColorStop(1, "#274e3e");
  fillRidge(u, forest, HOR, fg);
  for (let i = 0; i < 620; i++) {
    const x = rnd() * W;
    const y = forest[Math.floor(x)]! + rnd() * (HOR - forest[Math.floor(x)]!) + 8;
    pine(u, rnd, x, Math.min(y, HOR + 2), 22 + rnd() * 28, rnd() < 0.5 ? "#1f4636" : "#2c5a42", "rgba(190,224,150,0.2)");
  }
  const haze = u.createLinearGradient(0, 520, 0, HOR);
  haze.addColorStop(0, "rgba(220,236,248,0)");
  haze.addColorStop(1, "rgba(226,238,248,0.34)");
  u.fillStyle = haze;
  u.fillRect(0, 520, W, HOR - 520);
  c.drawImage(upper, 0, 0);

  reflect(c, upper, rnd, HOR, 190, "30,84,128");
  streaks(c, rnd, 1330, HOR + 4, HOR + 180, 110, "255,244,205", 260, 0.8);

  // 手前の草地(左が高い丘)
  const shore = (x: number) => 778 + Math.sin(x * 0.0042 + 2.4) * 34 + Math.sin(x * 0.013) * 9;
  const meadow = c.createLinearGradient(0, 740, 0, 1000);
  meadow.addColorStop(0, "#96bd4f");
  meadow.addColorStop(0.45, "#5f9440");
  meadow.addColorStop(1, "#2c5a2c");
  c.fillStyle = meadow;
  c.beginPath();
  c.moveTo(0, 1000);
  for (let x = 0; x <= W; x += 8) c.lineTo(x, shore(x));
  c.lineTo(W, 1000);
  c.fill();
  c.strokeStyle = "rgba(236,226,180,0.85)";
  c.lineWidth = 4;
  c.beginPath();
  for (let x = 0; x <= W; x += 8) c.lineTo(x, shore(x) + 2);
  c.stroke();
  grass(c, rnd, 0, W, 790, 1000, 2600, ["#b7d464", "#86b546", "#4f8a38", "#356b30", "#cfe27a"], 26);

  // 小道
  const path = c.createLinearGradient(0, 800, 0, 1000);
  path.addColorStop(0, "#d8c092");
  path.addColorStop(1, "#a98a60");
  c.fillStyle = path;
  c.beginPath();
  c.moveTo(1096, 846);
  c.bezierCurveTo(1010, 900, 860, 910, 800, 1000);
  c.lineTo(1010, 1000);
  c.bezierCurveTo(1010, 940, 1090, 900, 1130, 848);
  c.fill();
  for (let i = 0; i < 260; i++) {
    const t = rnd();
    c.fillStyle = rnd() < 0.5 ? "rgba(90,66,40,0.3)" : "rgba(255,236,200,0.35)";
    c.beginPath();
    c.ellipse(1112 - t * t * 210 + (rnd() - 0.5) * (30 + t * 150), 850 + t * 150, 2 + t * 5, 1 + t * 2.4, 0, 0, TAU);
    c.fill();
  }

  house(c, rnd, 1114, 848, 130);
  pine(c, rnd, 1318, 852, 190, "#1e4a32");
  pine(c, rnd, 1390, 880, 250, "#173c2a");
  pine(c, rnd, 1500, 862, 210, "#22543a");
  pine(c, rnd, 1575, 905, 300, "#143322");
  broadleaf(c, rnd, 232, 900, 168);
  broadleaf(c, rnd, 440, 838, 70, ["#2a5a2e", "#4f8c3c", "#a6cc5c"]);

  // 花畑
  const hues = [350, 24, 46, 265, 325];
  for (let i = 0; i < 520; i++) {
    const t = rnd() ** 0.8;
    const x = rnd() * W;
    const y = 800 + t * 196;
    if (Math.abs(x - (1112 - (y - 848) * 1.35)) < 40 + (y - 848) * 0.4) continue;
    c.fillStyle = `hsl(${hues[Math.floor(rnd() * hues.length)]}, 84%, ${62 + rnd() * 24}%)`;
    c.beginPath();
    c.ellipse(x, y, 1.8 + t * 4.2, 1.4 + t * 3, 0, 0, TAU);
    c.fill();
  }
  for (let i = 0; i < 13; i++) {
    const left = i % 2 === 0;
    const x = left ? 30 + rnd() * 470 : 1230 + rnd() * 350;
    const y = 928 + rnd() * 52;
    flower(c, rnd, x, y, 18 + rnd() * 17, hues[i % hues.length]!, 1010);
  }
  grass(c, rnd, 0, W, 992, 1012, 420, ["#24502a", "#3a7034", "#57913c"], 62);

  vignette(c, W, 1000, 0.3);
  grain(c, rnd, W, 1000, 22000);
  return cv;
}

export type DuskOptions = {
  /** 太陽の位置(0..1)。null は描かない */
  sun?: [number, number] | null;
  ground?: "lake" | "road" | "rocks";
};

/** 夕暮れ: 下から照らされた雲、重なる山、手前は湖・道・岩場 */
export function paintDusk(width = 1600, height = 1000, o: DuskOptions = {}): HTMLCanvasElement {
  const [cv, c] = canvas(width, height);
  c.scale(width / 1600, height / 1000);
  const rnd = seeded(4412);
  const W = 1600;
  const HOR = 640;
  const sun = o.sun === undefined ? ([0.66, 0.5] as [number, number]) : o.sun;
  const ground = o.ground ?? "lake";
  const sx = (sun?.[0] ?? 0.5) * W;
  const sy = (sun?.[1] ?? 0.5) * 1000;

  const [upper, u] = canvas(W, HOR);
  const sky = u.createLinearGradient(0, 0, 0, HOR);
  sky.addColorStop(0, "#1b1f55");
  sky.addColorStop(0.36, "#554086");
  sky.addColorStop(0.62, "#b4557f");
  sky.addColorStop(0.83, "#f28a5c");
  sky.addColorStop(1, "#ffd28a");
  u.fillStyle = sky;
  u.fillRect(0, 0, W, HOR);
  for (let i = 0; i < 240; i++) {
    u.fillStyle = `rgba(230,226,255,${0.15 + rnd() * 0.6})`;
    u.fillRect(rnd() * W, rnd() ** 2 * 220, 1.8, 1.8);
  }
  glow(u, sx, sy, 560, "255,150,80", 0.6);
  if (sun) {
    glow(u, sx, sy, 170, "255,224,150", 0.95);
    const disk = u.createRadialGradient(sx, sy, 0, sx, sy, 58);
    disk.addColorStop(0, "#fffef2");
    disk.addColorStop(1, "#ffd978");
    u.fillStyle = disk;
    u.beginPath();
    u.arc(sx, sy, 58, 0, TAU);
    u.fill();
  }
  const warm = { lit: "255,186,130", body: "186,104,134", shade: "255,146,96" };
  const cool = { lit: "208,150,178", body: "112,80,136", shade: "246,132,110" };
  cumulus(u, rnd, 250, 250, 520, 90, cool);
  cumulus(u, rnd, 760, 170, 300, 56, cool, 1, 0.9);
  cumulus(u, rnd, 1330, 270, 470, 84, cool, -1);
  cumulus(u, rnd, 520, 420, 400, 58, warm);
  cumulus(u, rnd, 1400, 440, 360, 52, warm, -1);
  cumulus(u, rnd, 1010, 390, 250, 34, warm, -1, 0.85);
  cumulus(u, rnd, 110, 470, 260, 36, warm, 1, 0.85);
  const layers = [
    { base: 582, amp: 190, top: "#7d4f80", foot: "#c87a7e", lit: "rgba(255,170,130,0.3)", shade: "rgba(60,30,90,0.28)" },
    { base: 620, amp: 150, top: "#4d3068", foot: "#8a4c6c", lit: "rgba(240,130,110,0.22)", shade: "rgba(30,14,60,0.32)" },
    { base: 646, amp: 96, top: "#271a44", foot: "#44264e", lit: "rgba(200,100,100,0.16)", shade: "rgba(10,6,30,0.34)" },
  ];
  for (const l of layers) {
    mountain(u, rnd, ridge(rnd, W, l.base, l.amp, 0.55), HOR, { ...l, light: sx > W / 2 ? 1 : -1 });
  }
  for (let i = 0; i < 190; i++) {
    const x = rnd() * W;
    pine(u, rnd, x, HOR + 4, 16 + rnd() ** 2 * 46, "#171032", "rgba(255,150,100,0.1)");
  }
  c.drawImage(upper, 0, 0);

  if (ground === "lake") {
    reflect(c, upper, rnd, HOR, 1000 - HOR, "26,18,56");
    if (sun) streaks(c, rnd, sx, HOR + 6, 960, 180, "255,206,130", 560, 0.85);
  } else {
    const land = c.createLinearGradient(0, HOR, 0, 1000);
    land.addColorStop(0, "#4a2c48");
    land.addColorStop(0.3, "#2a1c34");
    land.addColorStop(1, "#0e0b18");
    c.fillStyle = land;
    c.fillRect(0, HOR, W, 1000 - HOR);
    grass(c, rnd, 0, W, HOR + 6, 1000, 2400, ["#4b2f42", "#2c1e30", "#6a3c44", "#1b1424"], 24);
  }
  if (ground === "road") {
    // 横に走る道と電柱
    const road = c.createLinearGradient(0, 760, 0, 900);
    road.addColorStop(0, "#453a50");
    road.addColorStop(1, "#1f1b2a");
    c.fillStyle = road;
    c.fillRect(0, 762, W, 146);
    c.fillStyle = "rgba(255,170,130,0.5)";
    c.fillRect(0, 760, W, 3);
    c.fillStyle = "rgba(255,150,110,0.25)";
    c.fillRect(0, 908, W, 3);
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = rnd() < 0.5 ? "rgba(255,210,190,0.1)" : "rgba(0,0,0,0.2)";
      c.fillRect(rnd() * W, 766 + rnd() * 138, 2 + rnd() * 6, 1.6);
    }
    for (const px of [150, 640, 1180, 1530]) {
      c.fillStyle = "#130f20";
      c.fillRect(px, 450, 10, 312);
      c.fillRect(px - 34, 470, 78, 6);
      c.fillRect(px - 26, 494, 62, 5);
    }
    c.strokeStyle = "rgba(19,15,32,0.9)";
    c.lineWidth = 2;
    for (const off of [473, 497]) {
      c.beginPath();
      c.moveTo(0, off + 10);
      for (const [a, b] of [[150, 640], [640, 1180], [1180, 1530]] as const) {
        c.lineTo(a, off);
        c.quadraticCurveTo((a + b) / 2, off + 34, b, off);
      }
      c.lineTo(W, off + 12);
      c.stroke();
    }
    grass(c, rnd, 0, W, 930, 1010, 900, ["#1b1424", "#2c1e30", "#54324a"], 52);
  }
  if (ground === "rocks") {
    // 岩: 上の面だけ夕日を受ける
    const rock = (x: number, y: number, r: number) => {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 9; i++) {
        const a = Math.PI + (i / 9) * Math.PI;
        pts.push([x + Math.cos(a) * r * (0.8 + rnd() * 0.4), y + Math.sin(a) * r * 0.62 * (0.75 + rnd() * 0.5)]);
      }
      const g = c.createLinearGradient(x + r * 0.5, y - r * 0.6, x - r * 0.3, y);
      g.addColorStop(0, "#8a4a50");
      g.addColorStop(0.35, "#35243a");
      g.addColorStop(1, "#0d0a16");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - r, y);
      for (const [px, py] of pts) c.lineTo(px, py);
      c.lineTo(x + r, y);
      c.fill();
      for (let i = 0; i < r * 1.6; i++) {
        c.fillStyle = rnd() < 0.5 ? "rgba(255,160,130,0.16)" : "rgba(0,0,0,0.3)";
        c.fillRect(x + (rnd() - 0.5) * r * 1.3, y - rnd() * r * 0.45, 2 + rnd() * 6, 1.5);
      }
    };
    for (let i = 0; i < 46; i++) {
      const t = i / 46;
      rock(rnd() * W, 720 + t * 290, 24 + t * 110 * (0.4 + rnd()));
    }
    grass(c, rnd, 0, W, 960, 1014, 700, ["#0d0a16", "#24182a", "#4a2a34"], 70);
  }
  vignette(c, W, 1000, 0.25);
  grain(c, rnd, W, 1000, 20000);
  return cv;
}

/** 夜の街: 月と高層の窓、看板、橋、川の映り込み */
export function paintNightCity(width = 2048, height = 1152): HTMLCanvasElement {
  const [cv, c] = canvas(width, height);
  c.scale(width / 1600, height / 900);
  const rnd = seeded(9051);
  const W = 1600;
  const HOR = 668;
  const [upper, u] = canvas(W, HOR);
  const sky = u.createLinearGradient(0, 0, 0, HOR);
  sky.addColorStop(0, "#070b22");
  sky.addColorStop(0.55, "#232a63");
  sky.addColorStop(0.85, "#6a4a86");
  sky.addColorStop(1, "#e08a72");
  u.fillStyle = sky;
  u.fillRect(0, 0, W, HOR);
  for (let i = 0; i < 700; i++) {
    u.fillStyle = `rgba(214,226,255,${0.15 + rnd() ** 3 * 0.85})`;
    u.fillRect(rnd() * W, rnd() ** 1.5 * 360, 1.5, 1.5);
  }
  glow(u, 800, 250, 260, "190,200,255", 0.4);
  const moon = u.createRadialGradient(778, 228, 6, 800, 250, 92);
  moon.addColorStop(0, "#fffdf0");
  moon.addColorStop(1, "#f4d9a2");
  u.fillStyle = moon;
  u.beginPath();
  u.arc(800, 250, 88, 0, TAU);
  u.fill();
  for (let i = 0; i < 18; i++) glow(u, 800 + (rnd() - 0.5) * 120, 250 + (rnd() - 0.5) * 120, 10 + rnd() * 22, "190,160,120", 0.2);
  const night = { lit: "146,132,190", body: "76,72,132", shade: "150,92,140" };
  cumulus(u, rnd, 700, 330, 420, 40, night, 1, 0.75);
  cumulus(u, rnd, 1120, 180, 300, 44, night, -1, 0.55);
  cumulus(u, rnd, 330, 120, 340, 50, night, 1, 0.5);
  // 遠景の街
  for (let x = -10; x < W; ) {
    const bw = 24 + rnd() * 54;
    const bh = 90 + rnd() * 160;
    u.fillStyle = "#383668";
    u.fillRect(x, HOR - bh, bw - 2, bh);
    for (let y = HOR - bh + 8; y < HOR - 8; y += 11) {
      for (let wx = x + 5; wx < x + bw - 8; wx += 9) {
        if (rnd() < 0.22) {
          u.fillStyle = "rgba(255,210,160,0.65)";
          u.fillRect(wx, y, 3, 4);
        }
      }
    }
    x += bw;
  }
  // 高層
  const tower = (x: number, bw: number, bh: number, body: string, edge: string) => {
    const top = HOR - bh;
    const g = u.createLinearGradient(x, 0, x + bw, 0);
    g.addColorStop(0, body);
    g.addColorStop(1, "#0c1030");
    u.fillStyle = g;
    u.fillRect(x, top, bw, bh);
    u.fillStyle = edge;
    u.fillRect(x, top, 2.5, bh);
    u.fillRect(x, top, bw, 3);
    const cw = 13 + Math.floor(rnd() * 3) * 3;
    const palette = rnd() < 0.3 ? ["#9fe4ff", "#d6f3ff", "#6fb8e8"] : ["#ffe0a0", "#ffc870", "#fff2cc"];
    for (let y = top + 14; y < HOR - 14; y += 19) {
      const dim = rnd() < 0.14;
      for (let wx = x + 9; wx < x + bw - 12; wx += cw) {
        const lit = !dim && rnd() < 0.6;
        u.fillStyle = lit ? palette[Math.floor(rnd() * 3)]! : "rgba(96,110,170,0.32)";
        u.fillRect(wx, y, cw - 5, 11);
        if (lit) {
          u.fillStyle = "rgba(20,14,40,0.4)";
          u.fillRect(wx, y + 7, (cw - 5) * rnd(), 4);
        }
      }
    }
    u.strokeStyle = "#0c1030";
    u.lineWidth = 3;
    const ax = x + bw * (0.25 + rnd() * 0.5);
    u.beginPath();
    u.moveTo(ax, top);
    u.lineTo(ax, top - 22 - rnd() * 44);
    u.stroke();
    glow(u, ax, top - 46, 12, "255,80,90", 1);
  };
  const towers: [number, number, number][] = [
    [-12, 138, 560], [118, 96, 400], [206, 128, 472], [330, 92, 300], [420, 118, 352],
    [534, 80, 240], [996, 92, 262], [1086, 130, 390], [1214, 100, 310], [1310, 134, 486],
    [1436, 92, 370], [1520, 100, 590],
  ];
  for (const [x, bw, bh] of towers) tower(x, bw, bh, rnd() < 0.5 ? "#232a5a" : "#2c2456", "rgba(150,170,255,0.5)");
  for (let x = 560; x < 1020; ) {
    const bw = 46 + rnd() * 52;
    tower(x, bw, 96 + rnd() * 84, "#1b2250", "rgba(255,170,150,0.45)");
    x += bw + 3;
  }
  // 看板
  const sign = (x: number, y: number, text: string, rgb: string, size: number) => {
    const h = text.length * (size + 4) + 14;
    glow(u, x, y + h / 2, h * 0.8, rgb, 0.55);
    u.fillStyle = "#10122c";
    u.fillRect(x - size / 2 - 8, y, size + 16, h);
    u.strokeStyle = `rgb(${rgb})`;
    u.lineWidth = 3;
    u.strokeRect(x - size / 2 - 8, y, size + 16, h);
    u.fillStyle = "#ffffff";
    u.font = `bold ${size}px "Yu Gothic", "Meiryo", sans-serif`;
    u.textAlign = "center";
    u.textBaseline = "top";
    [...text].forEach((ch, i) => u.fillText(ch, x, y + 8 + i * (size + 4)));
  };
  sign(152, 330, "喫茶店", "255,90,140", 30);
  sign(1446, 360, "映画館", "80,220,255", 30);
  sign(372, 430, "書房", "255,190,70", 26);
  sign(1252, 420, "珈琲", "150,255,170", 26);
  u.fillStyle = "#0a0d24";
  u.fillRect(0, HOR - 14, W, 14);
  c.drawImage(upper, 0, 0);

  reflect(c, upper, rnd, HOR, 900 - HOR, "12,16,48");
  for (let i = 0; i < 30; i++) {
    const x = rnd() * W;
    streaks(c, rnd, x, HOR + 4, HOR + 110 + rnd() * 110, 16 + rnd() * 26, rnd() < 0.55 ? "255,206,140" : rnd() < 0.5 ? "255,110,160" : "120,220,255", 34, 0.75);
  }
  streaks(c, rnd, 800, HOR + 4, 890, 90, "255,238,200", 260, 0.8);
  // 橋
  c.fillStyle = "#0b0e26";
  c.fillRect(0, 778, W, 24);
  c.fillStyle = "rgba(160,180,255,0.55)";
  c.fillRect(0, 778, W, 2.5);
  for (let x = 40; x < W; x += 150) {
    c.fillStyle = "#0b0e26";
    c.fillRect(x, 800, 20, 100);
    c.fillRect(x + 8, 726, 5, 54);
    glow(c, x + 10, 724, 34, "255,208,140", 0.9);
    c.fillStyle = "#fff0c8";
    c.beginPath();
    c.arc(x + 10, 724, 6, 0, TAU);
    c.fill();
  }
  c.strokeStyle = "#0b0e26";
  c.lineWidth = 2.5;
  for (let x = 0; x < W; x += 22) {
    c.beginPath();
    c.moveTo(x, 778);
    c.lineTo(x, 758);
    c.stroke();
  }
  c.fillStyle = "#0b0e26";
  c.fillRect(0, 755, W, 5);
  vignette(c, W, 900, 0.22);
  grain(c, rnd, W, 900, 24000);
  return cv;
}
