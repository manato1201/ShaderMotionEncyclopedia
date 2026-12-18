/* 板に映す「絵」を Canvas 2D で描く。素材のファイルは持たず、乱数は種を固定するので
   いつ描いても同じ絵になる。明るさの段階が多いように、光源・反射・霧・影の層を重ねる。 */

/** 種つきの乱数(mulberry32) */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Ctx = CanvasRenderingContext2D;

/** 中心から外へ消える光 */
export function glow(c: Ctx, x: number, y: number, r: number, color: string, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${color},${a})`);
  g.addColorStop(0.35, `rgba(${color},${a * 0.38})`);
  g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** 中点変位で作る稜線 */
export function ridge(
  rnd: () => number,
  w: number,
  base: number,
  amp: number,
  rough = 0.56,
): number[] {
  const n = 257;
  const h = new Array<number>(n).fill(0);
  h[0] = rnd() * amp * 0.5;
  h[n - 1] = rnd() * amp * 0.5;
  let scale = amp;
  for (let step = n - 1; step > 1; step /= 2) {
    for (let i = step / 2; i < n; i += step) {
      h[i] = (h[i - step / 2]! + h[i + step / 2]!) / 2 + (rnd() - 0.5) * scale;
    }
    scale *= rough;
  }
  const out: number[] = [];
  for (let x = 0; x <= w; x++) {
    const f = (x / w) * (n - 1);
    const i = Math.floor(f);
    const k = f - i;
    out.push(base - (h[i]! * (1 - k) + h[Math.min(i + 1, n - 1)]! * k));
  }
  return out;
}

export function fillRidge(
  c: Ctx,
  line: number[],
  bottom: number,
  fill: string | CanvasGradient,
) {
  c.beginPath();
  c.moveTo(0, bottom);
  line.forEach((y, x) => c.lineTo(x, y));
  c.lineTo(line.length - 1, bottom);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

/** 松の枝: 幹の線に沿って針の束を重ねる */
function pineBranch(
  c: Ctx,
  rnd: () => number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  sag: number,
) {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2 + sag;
  const at = (t: number) => ({
    x: (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1,
    y: (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1,
  });
  c.strokeStyle = "#05070d";
  c.lineCap = "round";
  for (let i = 0; i < 24; i++) {
    const a = at(i / 24);
    const b = at((i + 1) / 24);
    c.lineWidth = 16 * (1 - i / 26);
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
  }
  for (let k = 0; k < 46; k++) {
    const p = at(0.12 + rnd() * 0.9);
    const cx = p.x + (rnd() - 0.5) * 90;
    const cy = p.y + (rnd() - 0.2) * 62;
    c.strokeStyle = rnd() < 0.75 ? "#04060c" : "#0b1322";
    c.lineWidth = 1.6;
    for (let n = 0; n < 46; n++) {
      const ang = Math.PI * (1.05 + rnd() * 0.9);
      const len = 22 + rnd() * 30;
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(
        cx + Math.cos(ang) * len * 1.25,
        cy + Math.sin(ang) * len * 0.62,
      );
      c.stroke();
    }
  }
}

/** 灯籠: 紙の胴の明暗、口金、まわりの光 */
function lantern(c: Ctx, x: number, y: number, s: number, halo = 1) {
  glow(c, x, y, s * 5.2, "255,150,60", 0.34 * halo);
  const body = c.createRadialGradient(x, y + s * 0.35, s * 0.1, x, y, s * 1.35);
  body.addColorStop(0, "#fff8d8");
  body.addColorStop(0.42, "#ffc86a");
  body.addColorStop(0.8, "#e8641f");
  body.addColorStop(1, "#8c2a0c");
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(x - s * 0.55, y - s);
  c.bezierCurveTo(
    x - s * 1.02,
    y - s * 0.55,
    x - s * 0.95,
    y + s * 0.55,
    x - s * 0.5,
    y + s,
  );
  c.lineTo(x + s * 0.5, y + s);
  c.bezierCurveTo(
    x + s * 0.95,
    y + s * 0.55,
    x + s * 1.02,
    y - s * 0.55,
    x + s * 0.55,
    y - s,
  );
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(130,48,10,0.45)";
  c.lineWidth = Math.max(0.8, s * 0.05);
  for (const k of [-0.5, 0, 0.5]) {
    c.beginPath();
    c.moveTo(x + k * s * 0.55, y - s);
    c.quadraticCurveTo(x + k * s * 1.6, y, x + k * s * 0.5, y + s);
    c.stroke();
  }
  c.fillStyle = "#2a130a";
  c.fillRect(x - s * 0.6, y - s * 1.14, s * 1.2, s * 0.2);
  c.fillRect(x - s * 0.55, y + s * 0.94, s * 1.1, s * 0.18);
}

/** 水面の縦に伸びる反射(横に切れた筋を重ねる) */
export function streaks(
  c: Ctx,
  rnd: () => number,
  x: number,
  top: number,
  bottom: number,
  width: number,
  color: string,
  count: number,
  alpha: number,
) {
  for (let i = 0; i < count; i++) {
    const t = rnd() ** 1.15;
    const y = top + (bottom - top) * t;
    const spread = width * (0.35 + t * 1.25);
    const len = 4 + rnd() * spread * 0.75;
    const cx = x + (rnd() - 0.5) * spread;
    c.fillStyle = `rgba(${color},${alpha * (1 - t * 0.65) * (0.35 + rnd() * 0.65)})`;
    c.beginPath();
    c.ellipse(cx, y, len / 2, 0.9 + t * 2.1, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/** 月夜の湖。月 → 灯籠 → 水面の反射 → 霧と山 → 松の影、の順に暗くなる */
export function paintMoonlitLake(
  width = 1600,
  height = 1000,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d")!;
  c.scale(width / 1600, height / 1000);
  const rnd = seeded(20261218);
  const W = 1600;
  const H = 1000;
  const HOR = 620;
  const MX = 1060;
  const MY = 262;
  const MR = 138;

  // 空
  const sky = c.createLinearGradient(0, 0, 0, HOR);
  sky.addColorStop(0, "#030614");
  sky.addColorStop(0.38, "#0b173a");
  sky.addColorStop(0.72, "#233a6c");
  sky.addColorStop(0.9, "#4c5c8c");
  sky.addColorStop(1, "#8a7c96");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, HOR);

  // 天の川のもや
  for (let i = 0; i < 260; i++) {
    const t = rnd();
    const x = -80 + t * 1100 + (rnd() - 0.5) * 220;
    const y = 470 - t * 520 + (rnd() - 0.5) * 170;
    glow(
      c,
      x,
      y,
      30 + rnd() * 90,
      rnd() < 0.6 ? "110,130,220" : "160,110,190",
      0.035 + rnd() * 0.035,
    );
  }
  // 星
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * W;
    const y = rnd() * (HOR - 90);
    const b = rnd() ** 4;
    c.fillStyle = `rgba(${rnd() < 0.2 ? "255,226,200" : "208,224,255"},${0.14 + b * 0.86})`;
    c.fillRect(x, y, 1 + b * 2.2, 1 + b * 2.2);
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W;
    const y = rnd() * 380;
    const r = 5 + rnd() * 9;
    glow(c, x, y, r * 2.4, "190,214,255", 0.7);
    c.strokeStyle = "rgba(220,234,255,0.75)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(x - r, y);
    c.lineTo(x + r, y);
    c.moveTo(x, y - r);
    c.lineTo(x, y + r);
    c.stroke();
  }

  // 月: 暈、本体(周辺減光)、海と火口
  glow(c, MX, MY, MR * 4.2, "150,178,255", 0.34);
  glow(c, MX, MY, MR * 1.9, "255,244,214", 0.55);
  c.save();
  c.beginPath();
  c.arc(MX, MY, MR, 0, Math.PI * 2);
  c.clip();
  const disk = c.createRadialGradient(
    MX - MR * 0.3,
    MY - MR * 0.3,
    MR * 0.1,
    MX,
    MY,
    MR * 1.05,
  );
  disk.addColorStop(0, "#fffef6");
  disk.addColorStop(0.62, "#f7efd6");
  disk.addColorStop(1, "#cfc4ac");
  c.fillStyle = disk;
  c.fillRect(MX - MR, MY - MR, MR * 2, MR * 2);
  const seas: [number, number, number][] = [
    [-0.32, -0.22, 0.34],
    [-0.05, -0.4, 0.2],
    [0.18, -0.12, 0.24],
    [-0.42, 0.14, 0.2],
    [0.05, 0.18, 0.15],
    [0.36, 0.2, 0.17],
    [-0.16, 0.44, 0.13],
  ];
  for (const [sx, sy, sr] of seas) {
    for (let i = 0; i < 16; i++) {
      glow(
        c,
        MX + (sx + (rnd() - 0.5) * sr) * MR,
        MY + (sy + (rnd() - 0.5) * sr) * MR,
        sr * MR * (0.4 + rnd() * 0.5),
        "142,134,126", 0.26
      );
    }
  }
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * MR * 0.95;
    const x = MX + Math.cos(a) * d;
    const y = MY + Math.sin(a) * d;
    const r = 1 + rnd() ** 4 * 8;
    c.lineWidth = Math.max(1, r * 0.22);
    c.strokeStyle = "rgba(255,255,250,0.28)";
    c.beginPath();
    c.arc(x, y, r, Math.PI * 0.75, Math.PI * 1.75);
    c.stroke();
    c.strokeStyle = "rgba(130,120,108,0.2)";
    c.beginPath();
    c.arc(x, y, r, -Math.PI * 0.25, Math.PI * 0.75);
    c.stroke();
  }
  c.restore();

  // 雲: 小さな丸いぼかしを流れに沿って重ね、月に近いほど明るくする
  const bands: [number, number, number, number][] = [
    [820, 345, 620, 26],
    [1270, 170, 380, 18],
    [260, 250, 440, 24],
    [1330, 440, 520, 30],
    [500, 470, 480, 22],
  ];
  for (const [bx, by, len, thick] of bands) {
    for (let i = 0; i < 170; i++) {
      const t = rnd() - 0.5;
      const x = bx + t * len;
      const y =
        by +
        Math.sin(t * 5 + bx) * thick * 0.5 +
        (rnd() - 0.5) * thick * (1 - Math.abs(t) * 1.4);
      const near = Math.max(0, 1 - Math.hypot(x - MX, y - MY) / 520);
      const col =
        near > 0.45 ? "214,212,232" : near > 0.2 ? "128,140,190" : "62,76,128";
      glow(c, x, y, 10 + rnd() * thick * 1.3, col, 0.1 + near * 0.08);
    }
  }

  // 山並み: 遠いほど明るく青く、間に霧を挟む
  const layers: {
    base: number;
    amp: number;
    top: string;
    bottom: string;
    rim: number;
    mist: number;
  }[] = [
    {
      base: 520,
      amp: 150,
      top: "#5a6a9c",
      bottom: "#7f7fa4",
      rim: 0.55,
      mist: 0.34,
    },
    {
      base: 566,
      amp: 130,
      top: "#35467a",
      bottom: "#56618f",
      rim: 0.4,
      mist: 0.26,
    },
    {
      base: 600,
      amp: 100,
      top: "#1c2a54",
      bottom: "#323f6a",
      rim: 0.26,
      mist: 0.18,
    },
    {
      base: 628,
      amp: 62,
      top: "#0d1532",
      bottom: "#141d3e",
      rim: 0.14,
      mist: 0,
    },
  ];
  const ridges: { line: number[]; color: string }[] = [];
  for (const l of layers) {
    const line = ridge(rnd, W, l.base, l.amp);
    const g = c.createLinearGradient(0, l.base - l.amp, 0, HOR);
    g.addColorStop(0, l.top);
    g.addColorStop(1, l.bottom);
    fillRidge(c, line, HOR + 2, g);
    const rim = c.createLinearGradient(MX - 520, 0, MX + 520, 0);
    rim.addColorStop(0, "rgba(200,214,255,0)");
    rim.addColorStop(0.5, `rgba(214,224,255,${l.rim})`);
    rim.addColorStop(1, "rgba(200,214,255,0)");
    c.strokeStyle = rim;
    c.lineWidth = 2.4;
    c.beginPath();
    line.forEach((y, x) => (x ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
    ridges.push({ line, color: l.top });
    if (l.mist > 0) {
      const m = c.createLinearGradient(0, HOR - 86, 0, HOR);
      m.addColorStop(0, "rgba(170,178,214,0)");
      m.addColorStop(1, `rgba(182,186,218,${l.mist})`);
      c.fillStyle = m;
      c.fillRect(0, HOR - 86, W, 86);
    }
  }

  // 湖: 空の色の折り返し、山の映り込み、月の道、さざ波
  const water = c.createLinearGradient(0, HOR, 0, H);
  water.addColorStop(0, "#56628e");
  water.addColorStop(0.16, "#24355f");
  water.addColorStop(0.55, "#0d1836");
  water.addColorStop(1, "#040918");
  c.fillStyle = water;
  c.fillRect(0, HOR, W, H - HOR);
  c.save();
  c.globalAlpha = 0.55;
  c.translate(0, HOR * 1.72);
  c.scale(1, -0.72);
  for (const r of ridges.slice(1)) fillRidge(c, r.line, HOR, r.color);
  c.restore();
  glow(c, MX, HOR + 20, 300, "190,196,240", 0.34);
  streaks(c, rnd, MX, HOR + 4, H - 40, 170, "255,240,205", 640, 0.85);
  for (let i = 0; i < 900; i++) {
    const t = rnd() ** 1.4;
    const y = HOR + 3 + t * (H - HOR);
    c.fillStyle =
      rnd() < 0.5
        ? `rgba(150,170,226,${0.1 + rnd() * 0.16})`
        : `rgba(2,5,14,${0.25 + rnd() * 0.35})`;
    c.beginPath();
    c.ellipse(
      rnd() * W,
      y,
      8 + rnd() * 46 * (0.3 + t),
      0.7 + t * 1.6,
      0,
      0,
      Math.PI * 2,
    );
    c.fill();
  }

  // 鳥居と水面の影
  const torii = (reflect: boolean) => {
    c.save();
    c.translate(470, 708);
    if (reflect) {
      c.scale(1, -0.72);
      c.globalAlpha = 0.45;
    }
    const post = (x: number, lean: number) => {
      const g = c.createLinearGradient(x - 14, 0, x + 14, 0);
      g.addColorStop(0, "#3a0d10");
      g.addColorStop(0.7, "#a8322a");
      g.addColorStop(1, "#e8764a");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - 15, 0);
      c.lineTo(x - 10 + lean, -214);
      c.lineTo(x + 10 + lean, -214);
      c.lineTo(x + 15, 0);
      c.fill();
    };
    post(-96, 9);
    post(96, -9);
    c.fillStyle = "#86251f";
    c.fillRect(-128, -176, 256, 17);
    c.fillRect(-9, -214, 18, 40);
    const beam = c.createLinearGradient(0, -252, 0, -214);
    beam.addColorStop(0, "#161018");
    beam.addColorStop(0.45, "#b83c2c");
    beam.addColorStop(1, "#6e1c1a");
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(-170, -254);
    c.quadraticCurveTo(0, -222, 170, -254);
    c.lineTo(150, -214);
    c.quadraticCurveTo(0, -202, -150, -214);
    c.closePath();
    c.fill();
    c.strokeStyle = "rgba(255,170,120,0.55)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-150, -214);
    c.quadraticCurveTo(0, -202, 150, -214);
    c.stroke();
    c.restore();
  };
  torii(true);
  torii(false);

  // 灯籠: 水に浮かぶものは反射を持ち、空へ上るものは小さくする
  const floating: [number, number, number][] = [
    [330, 722, 13],
    [612, 742, 16],
    [782, 690, 9],
    [900, 772, 20],
    [1265, 718, 12],
    [1120, 842, 27],
    [690, 868, 31],
    [1388, 800, 19],
    [208, 806, 22],
    [956, 660, 6],
    [1190, 668, 7],
  ];
  for (const [x, y, s] of floating) {
    streaks(
      c,
      rnd,
      x,
      y + s * 1.3,
      y + s * 7.5,
      s * 2.3,
      "255,164,72",
      46,
      0.8,
    );
    c.fillStyle = "rgba(3,6,16,0.8)";
    c.beginPath();
    c.ellipse(x, y + s * 1.22, s * 1.25, s * 0.26, 0, 0, Math.PI * 2);
    c.fill();
    lantern(c, x, y, s);
  }
  for (let i = 0; i < 22; i++) {
    const t = rnd();
    const x = 150 + rnd() * 620 + t * 160;
    const y = 90 + t * 340;
    lantern(c, x, y, 3 + t * t * 14 + rnd() * 3, 0.85);
  }

  // 手前: 松の枝と葦の影
  pineBranch(c, rnd, -60, 40, 430, 150, 46);
  pineBranch(c, rnd, -60, 170, 250, 300, 40);
  pineBranch(c, rnd, 1660, 60, 1360, 200, 44);
  c.lineCap = "round";
  for (let i = 0; i < 520; i++) {
    const left = i % 2 === 0;
    const x = left ? rnd() ** 1.7 * 420 : W - rnd() ** 1.7 * 360;
    const h = 40 + rnd() ** 2 * 190;
    c.strokeStyle = rnd() < 0.82 ? "#03050b" : "#1a2440";
    c.lineWidth = 1.5 + rnd() * 3;
    c.beginPath();
    c.moveTo(x, H);
    c.quadraticCurveTo(
      x + (rnd() - 0.5) * 30,
      H - h * 0.6,
      x + (rnd() - 0.5) * 90,
      H - h,
    );
    c.stroke();
  }

  // 周辺減光と粒子
  const v = c.createRadialGradient(
    W / 2,
    H * 0.48,
    H * 0.45,
    W / 2,
    H * 0.5,
    W * 0.68,
  );
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,6,0.55)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++) {
    c.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.05)";
    c.fillRect(rnd() * W, rnd() * H, 1.6, 1.6);
  }
  return canvas;
}
