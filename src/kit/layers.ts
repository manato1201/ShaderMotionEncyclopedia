/* 層で使う絵: 横に繰り返す層、奥行きで分ける層、車、ゲーム画面。乱数は固定シード。 */
import { glow, ridge, seeded } from "./painting";
import {
  broadleaf,
  canvas,
  cumulus,
  flower,
  grass,
  house,
  loopRidge,
  mountain,
  pine,
} from "./scenery";

const TAU = Math.PI * 2;
type Ctx = CanvasRenderingContext2D;

/** 左右にはみ出した分を反対側にも描き、横に繰り返しても切れないようにする */
function wrapped(w: number, x: number, reach: number, draw: (x: number) => void) {
  draw(x);
  if (x - reach < 0) draw(x + w);
  if (x + reach > w) draw(x - w);
}

/** 青空の背景(雲と太陽) */
export function paintSkyBackdrop(
  width = 2048,
  height = 732,
): HTMLCanvasElement {
  const [cv, c] = canvas(width, height);
  c.scale(width / 1680, height / 600);
  const rnd = seeded(808);
  const sky = c.createLinearGradient(0, 0, 0, 600);
  sky.addColorStop(0, "#3b7fd0");
  sky.addColorStop(0.6, "#9ccbee");
  sky.addColorStop(1, "#fdeccd");
  c.fillStyle = sky;
  c.fillRect(0, 0, 1680, 600);
  glow(c, 1150, 270, 320, "255,236,180", 0.8);
  glow(c, 1150, 270, 62, "255,254,238", 1);
  const cloud = {
    lit: "255,252,244",
    body: "232,238,250",
    shade: "134,164,208",
  };
  for (const [x, y, w, h] of [
    [300, 280, 340, 92],
    [720, 235, 260, 66],
    [1390, 300, 300, 80],
    [960, 340, 200, 44],
    [500, 365, 180, 38],
    [1580, 215, 210, 48],
  ] as const) {
    cumulus(c, rnd, x, y, w, h, cloud);
  }
  return cv;
}

export type ScrollLayer = "far" | "mid" | "near";

/** 横に繰り返す層。far 4.8×2.6 / mid 9.6×2.0 / near 4.8×0.85(舞台の単位)ぶんを描く */
export function paintScrollLayer(layer: ScrollLayer): HTMLCanvasElement {
  if (layer === "far") {
    const [cv, c] = canvas(1536, 832);
    const rnd = seeded(1201);
    const W = 1536;
    const H = 832;
    mountain(c, rnd, loopRidge(rnd, W, 520, 470, 0.55), H, {
      top: "#6f87b8",
      foot: "#c3d3e8",
      lit: "rgba(216,230,252,0.3)",
      shade: "rgba(46,66,120,0.26)",
      snowBelow: 330,
    });
    mountain(c, rnd, loopRidge(rnd, W, 690, 260, 0.56), H, {
      top: "#46688a",
      foot: "#86a9b8",
      lit: "rgba(170,208,190,0.22)",
      shade: "rgba(24,50,80,0.28)",
    });
    const haze = c.createLinearGradient(0, H - 200, 0, H);
    haze.addColorStop(0, "rgba(226,238,248,0)");
    haze.addColorStop(1, "rgba(226,238,248,0.55)");
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = haze;
    c.fillRect(0, H - 200, W, 200);
    return cv;
  }
  if (layer === "mid") {
    const [cv, c] = canvas(2048, 427);
    const rnd = seeded(1302);
    const W = 2048;
    const H = 427;
    const hill = loopRidge(rnd, W, 360, 56, 0.5);
    for (let i = 0; i < 150; i++) {
      const x = rnd() * W;
      const h = 90 + rnd() * 130;
      const y = hill[Math.floor(x)]! + 24;
      const seed = Math.floor(rnd() * 1e6);
      wrapped(W, x, h * 0.3, (at) =>
        pine(
          c,
          seeded(seed),
          at,
          y,
          h,
          i % 3 ? "#245038" : "#356248",
          "rgba(196,226,150,0.22)",
        ),
      );
    }
    for (let i = 0; i < 11; i++) {
      const x = (i + rnd() * 0.6) * (W / 11);
      const r = 62 + rnd() * 34;
      const y = hill[Math.floor(x) % W]! + 34;
      const seed = Math.floor(rnd() * 1e6);
      wrapped(W, x, r * 1.6, (at) => broadleaf(c, seeded(seed), at, y, r));
    }
    const g = c.createLinearGradient(0, 300, 0, H);
    g.addColorStop(0, "#5f9646");
    g.addColorStop(1, "#356430");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, H);
    hill.forEach((y, x) => c.lineTo(x, y + 22));
    c.lineTo(W, H);
    c.fill();
    return cv;
  }
  const [cv, c] = canvas(1536, 272);
  const rnd = seeded(1403);
  const W = 1536;
  const H = 272;
  const plank = (x: number, y: number, w: number, h: number) => {
    const g = c.createLinearGradient(x, y, w > h ? x : x + w, w > h ? y + h : y);
    g.addColorStop(0, "#c49a66");
    g.addColorStop(1, "#7a5530");
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    c.strokeStyle = "rgba(60,36,16,0.5)";
    c.lineWidth = 1.5;
    for (let k = 1; k < 3; k++) {
      c.beginPath();
      if (w > h) {
        c.moveTo(x, y + (h * k) / 3);
        c.bezierCurveTo(
          x + w * 0.3,
          y + (h * k) / 3 + 3,
          x + w * 0.7,
          y + (h * k) / 3 - 3,
          x + w,
          y + (h * k) / 3,
        );
      } else {
        c.moveTo(x + (w * k) / 3, y);
        c.lineTo(x + (w * k) / 3, y + h);
      }
      c.stroke();
    }
  };
  plank(0, 108, W, 20);
  plank(0, 170, W, 20);
  for (let i = 0; i < 6; i++) {
    const x = i * (W / 6) + 40;
    plank(x, 72, 30, 200);
    c.fillStyle = "#d9b47e";
    c.beginPath();
    c.moveTo(x - 3, 74);
    c.lineTo(x + 15, 58);
    c.lineTo(x + 33, 74);
    c.fill();
  }
  for (let i = 0; i < 7; i++) {
    const x = i * (W / 7) + 150 + rnd() * 40;
    const seed = Math.floor(rnd() * 1e6);
    wrapped(W, x, 90, (at) => {
      const r = seeded(seed);
      for (let k = 0; k < 420; k++) {
        const a = r() * TAU;
        const d = Math.sqrt(r());
        const py = 232 + Math.sin(a) * d * 52;
        c.fillStyle = py < 214 ? "#7fbc4c" : py < 244 ? "#4c8a3a" : "#2c5c2c";
        c.beginPath();
        c.ellipse(at + Math.cos(a) * d * 78, py, 8, 5, r() * TAU, 0, TAU);
        c.fill();
      }
      for (let k = 0; k < 5; k++)
        flower(
          c,
          r,
          at - 60 + r() * 120,
          200 + r() * 44,
          9 + r() * 5,
          [350, 46, 265][k % 3]!,
        );
    });
  }
  for (let i = 0; i < 420; i++) {
    const x = rnd() * W;
    const seed = Math.floor(rnd() * 1e6);
    wrapped(W, x, 40, (at) =>
      grass(
        c,
        seeded(seed),
        at,
        at + 1,
        H + 4,
        H + 6,
        4,
        ["#4f8a38", "#86b546", "#2f602c"],
        56,
      ),
    );
  }
  return cv;
}

/** 走る地面(2.4×4 の繰り返し): 土の道と草 */
export function paintScrollGround(): HTMLCanvasElement {
  const [cv, c] = canvas(512, 854);
  const rnd = seeded(1504);
  c.fillStyle = "#4f8438";
  c.fillRect(0, 0, 512, 854);
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * 512;
    const y = rnd() * 854;
    c.fillStyle = ["#6fa646", "#3d6c2e", "#8cbc52", "#5a9040"][
      Math.floor(rnd() * 4)
    ]!;
    for (const at of [x - 512, x, x + 512]) c.fillRect(at, y, 3 + rnd() * 4, 7);
  }
  // 道(奥行き方向の中ほど)
  const road = c.createLinearGradient(0, 330, 0, 500);
  road.addColorStop(0, "#a88a5c");
  road.addColorStop(0.5, "#cdb184");
  road.addColorStop(1, "#96794e");
  c.fillStyle = road;
  c.fillRect(0, 330, 512, 170);
  for (let i = 0; i < 900; i++) {
    const x = rnd() * 512;
    const y = 334 + rnd() * 162;
    const r = 1.5 + rnd() ** 3 * 9;
    c.fillStyle =
      rnd() < 0.5 ? "rgba(90,66,40,0.45)" : "rgba(255,236,200,0.45)";
    for (const at of [x - 512, x, x + 512]) {
      c.beginPath();
      c.ellipse(at, y, r, r * 0.6, 0, 0, TAU);
      c.fill();
    }
  }
  return cv;
}

export type DepthLayer = "far" | "mid" | "near";

/** 奥行きで分ける風景(同じ画角に重ねる)。far は不透明、mid と near は上が透明 */
export function paintDepthLayer(layer: DepthLayer): HTMLCanvasElement {
  const [cv, c] = canvas(1536, 864);
  c.scale(1.5, 1.5);
  const W = 1024;
  const H = 576;
  if (layer === "far") {
    const rnd = seeded(2101);
    const sky = c.createLinearGradient(0, 0, 0, 400);
    sky.addColorStop(0, "#3a7ccc");
    sky.addColorStop(0.7, "#a8d2f0");
    sky.addColorStop(1, "#eaf6ec");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    glow(c, 830, 105, 190, "255,232,160", 0.8);
    glow(c, 830, 105, 46, "255,252,232", 1);
    const cloud = {
      lit: "255,252,244",
      body: "232,238,250",
      shade: "134,164,208",
    };
    cumulus(c, rnd, 180, 130, 230, 64, cloud);
    cumulus(c, rnd, 440, 90, 150, 40, cloud);
    cumulus(c, rnd, 660, 160, 170, 44, cloud);
    mountain(c, rnd, ridge(rnd, W, 340, 290, 0.55), H, {
      top: "#667fb0",
      foot: "#b4c8e2",
      lit: "rgba(214,228,250,0.3)",
      shade: "rgba(44,64,118,0.28)",
      snowBelow: 330,
    });
    mountain(c, rnd, ridge(rnd, W, 400, 130, 0.55), H, {
      top: "#3f6678",
      foot: "#7fa796",
      lit: "rgba(170,210,180,0.24)",
      shade: "rgba(20,48,66,0.3)",
    });
    for (let i = 0; i < 260; i++)
      pine(
        c,
        rnd,
        rnd() * W,
        404 + rnd() * 24,
        16 + rnd() * 24,
        rnd() < 0.5 ? "#2a5442" : "#3a6a4e",
      );
    const meadow = c.createLinearGradient(0, 415, 0, H);
    meadow.addColorStop(0, "#9cc35a");
    meadow.addColorStop(1, "#4f8a3c");
    c.fillStyle = meadow;
    c.fillRect(0, 418, W, H - 418);
    grass(c, rnd, 0, W, 424, 576, 900, ["#b7d464", "#86b546", "#4f8a38"], 12);
    return cv;
  }
  if (layer === "mid") {
    const rnd = seeded(2202);
    const hill = c.createLinearGradient(0, 440, 0, H);
    hill.addColorStop(0, "#7cb04a");
    hill.addColorStop(1, "#3d7034");
    c.fillStyle = hill;
    c.beginPath();
    c.ellipse(512, 640, 760, 182, 0, 0, TAU);
    c.fill();
    grass(
      c,
      rnd,
      60,
      960,
      470,
      560,
      1100,
      ["#a9cc5a", "#6ea43e", "#3f7433"],
      20,
    );
    broadleaf(c, rnd, 190, 500, 72);
    pine(c, rnd, 330, 492, 150, "#204c36", "rgba(196,226,150,0.24)");
    pine(c, rnd, 376, 508, 112, "#2d5c40", "rgba(196,226,150,0.24)");
    house(c, rnd, 590, 488, 92);
    broadleaf(c, rnd, 790, 496, 64, ["#2a5a2e", "#4f8c3c", "#a6cc5c"]);
    pine(c, rnd, 908, 504, 128, "#204c36", "rgba(196,226,150,0.24)");
    return cv;
  }
  const rnd = seeded(2303);
  grass(
    c,
    rnd,
    0,
    W,
    545,
    590,
    800,
    ["#3f7a34", "#5f9c3e", "#8cbc4e", "#2c5a2a"],
    76,
  );
  const rock = (x: number, y: number, r: number) => {
    const g = c.createRadialGradient(
      x - r * 0.3,
      y - r * 0.4,
      r * 0.1,
      x,
      y,
      r,
    );
    g.addColorStop(0, "#d6d8da");
    g.addColorStop(1, "#5c636c");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.5, 0, 0, TAU);
    c.fill();
    for (let i = 0; i < r * 2; i++) {
      c.fillStyle =
        rnd() < 0.5 ? "rgba(40,44,52,0.35)" : "rgba(255,255,255,0.3)";
      c.fillRect(
        x + (rnd() - 0.5) * r * 1.5,
        y + (rnd() - 0.6) * r * 0.6,
        2,
        2,
      );
    }
  };
  rock(430, 556, 74);
  rock(606, 566, 52);
  const flowers: [number, number, number, number][] = [
    [118, 352, 66, 345],
    [250, 458, 46, 22],
    [52, 488, 38, 46],
    [330, 528, 26, 265],
    [902, 362, 64, 265],
    [776, 466, 44, 345],
    [976, 500, 40, 22],
    [692, 534, 26, 46],
  ];
  for (const [x, y, r, hue] of flowers) flower(c, rnd, x, y, r, hue, H + 20);
  grass(c, rnd, 0, W, 570, 600, 260, ["#24502a", "#3a7034", "#57913c"], 64);
  return cv;
}

/** 横から見た車(右向き) */
export function paintCar(): HTMLCanvasElement {
  const [cv, c] = canvas(480, 240);
  const body = c.createLinearGradient(0, 40, 0, 190);
  body.addColorStop(0, "#ff8a6a");
  body.addColorStop(0.45, "#d8322c");
  body.addColorStop(1, "#6e1218");
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(24, 168);
  c.bezierCurveTo(18, 126, 34, 112, 82, 106);
  c.bezierCurveTo(120, 56, 150, 42, 228, 42);
  c.bezierCurveTo(304, 42, 334, 62, 374, 108);
  c.bezierCurveTo(440, 114, 462, 128, 460, 168);
  c.quadraticCurveTo(458, 184, 436, 184);
  c.lineTo(46, 184);
  c.quadraticCurveTo(26, 184, 24, 168);
  c.fill();
  const glass = c.createLinearGradient(130, 50, 300, 110);
  glass.addColorStop(0, "#e8f6ff");
  glass.addColorStop(0.5, "#6c9cc8");
  glass.addColorStop(1, "#22344e");
  c.fillStyle = glass;
  c.beginPath();
  c.moveTo(108, 106);
  c.bezierCurveTo(138, 66, 160, 56, 220, 56);
  c.lineTo(220, 106);
  c.fill();
  c.beginPath();
  c.moveTo(236, 56);
  c.bezierCurveTo(296, 58, 320, 72, 350, 106);
  c.lineTo(236, 106);
  c.fill();
  c.strokeStyle = "rgba(60,8,10,0.7)";
  c.lineWidth = 3;
  c.strokeRect(150, 112, 88, 62);
  c.fillStyle = "#f2e6d8";
  c.fillRect(214, 124, 18, 6);
  c.fillStyle = "rgba(255,255,255,0.55)";
  c.fillRect(70, 118, 340, 4);
  glow(c, 454, 142, 34, "255,240,170", 0.95);
  c.fillStyle = "#fff4c4";
  c.beginPath();
  c.ellipse(448, 140, 10, 13, 0, 0, TAU);
  c.fill();
  c.fillStyle = "#ffb03a";
  c.fillRect(24, 132, 12, 22);
  for (const x of [118, 360]) {
    c.fillStyle = "#3c0a0e";
    c.beginPath();
    c.arc(x, 184, 52, Math.PI, 0);
    c.fill();
    c.fillStyle = "#141218";
    c.beginPath();
    c.arc(x, 188, 44, 0, TAU);
    c.fill();
    const hub = c.createRadialGradient(x - 6, 180, 2, x, 188, 26);
    hub.addColorStop(0, "#ffffff");
    hub.addColorStop(1, "#7c848e");
    c.fillStyle = hub;
    c.beginPath();
    c.arc(x, 188, 25, 0, TAU);
    c.fill();
    c.strokeStyle = "#39404a";
    c.lineWidth = 5;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      c.beginPath();
      c.moveTo(x, 188);
      c.lineTo(x + Math.cos(a) * 23, 188 + Math.sin(a) * 23);
      c.stroke();
    }
  }
  return cv;
}

export const GAME_W = 256;
export const GAME_H = 192;

/** ドット絵のゲーム画面。ph(0..1)で 1 周し、頭と尻がつながる */
export function drawGame(c: Ctx, ph: number): void {
  const W = GAME_W;
  const H = GAME_H;
  const bands = [
    "#20286a",
    "#2c3f8e",
    "#3a5cb4",
    "#4f7fd0",
    "#6ea4e4",
    "#94c6f0",
    "#c2e2f4",
  ];
  bands.forEach((color, i) => {
    c.fillStyle = color;
    c.fillRect(0, i * 22, W, 22);
    if (i < bands.length - 1) {
      c.fillStyle = bands[i + 1]!;
      for (let x = 0; x < W; x += 4) {
        c.fillRect(x, i * 22 + 18, 2, 2);
        c.fillRect(x + 2, i * 22 + 20, 2, 2);
      }
    }
  });
  const rnd = seeded(3001);
  // 雲(1 周で画面幅ぶん流れる)
  for (let i = 0; i < 4; i++) {
    const x = Math.round((i * 76 + 20 + (1 - ph) * (W + 48)) % (W + 48)) - 40;
    const y = 30 + ((i * 29) % 40);
    c.fillStyle = "#ffffff";
    c.fillRect(x + 8, y, 18, 4);
    c.fillRect(x + 4, y + 4, 28, 4);
    c.fillRect(x, y + 8, 38, 6);
    c.fillStyle = "#b8d0ee";
    c.fillRect(x + 2, y + 14, 34, 3);
  }
  // 遠山と丘(繰り返し 256 なので 1 周でつながる)
  const far = loopRidge(rnd, W, 128, 54, 0.55);
  const near = loopRidge(rnd, W, 150, 26, 0.5);
  const column = (
    line: number[],
    shift: number,
    body: string,
    top: string,
    snow: boolean,
  ) => {
    for (let x = 0; x < W; x += 2) {
      const y = Math.round(line[(x + shift) % W]! / 2) * 2;
      c.fillStyle = body;
      c.fillRect(x, y, 2, H - y);
      c.fillStyle = top;
      c.fillRect(x, y, 2, 3);
      if (snow && y < 104) {
        c.fillStyle = "#f4f8ff";
        c.fillRect(x, y, 2, Math.max(2, (104 - y) / 2));
      }
    }
  };
  const step = Math.floor(ph * W);
  column(far, step, "#3c5a8c", "#6f8fbc", true);
  column(near, (step * 2) % W, "#2e7a48", "#6cc05c", false);
  // 地面のブロック
  const scroll = (step * 3) % 16;
  for (let x = -scroll; x < W; x += 16) {
    c.fillStyle = "#4aa63c";
    c.fillRect(x, 160, 16, 6);
    c.fillStyle = "#8ae060";
    c.fillRect(x, 160, 16, 2);
    c.fillRect(x + 3, 166, 3, 2);
    c.fillRect(x + 10, 166, 3, 2);
    for (let y = 166; y < H; y += 13) {
      c.fillStyle = "#a8622e";
      c.fillRect(x, y, 16, 13);
      c.fillStyle = "#d08a48";
      c.fillRect(x + 1, y + 1, 14, 2);
      c.fillStyle = "#6a3816";
      c.fillRect(x, y + 12, 16, 1);
      c.fillRect(x + (((y - 166) / 13) % 2 ? 4 : 11), y, 1, 13);
    }
  }
  // 宙に浮く結晶の台とコイン
  for (let i = 0; i < 3; i++) {
    const x = 132 + i * 17;
    const lift = Math.round(Math.sin(ph * TAU * 2 + i * 1.3) * 2);
    c.fillStyle = "#5a3aa8";
    c.fillRect(x, 96 + lift, 16, 10);
    c.fillRect(x + 3, 106 + lift, 10, 3);
    c.fillRect(x + 6, 109 + lift, 4, 3);
    c.fillStyle = "#b490ff";
    c.fillRect(x, 96 + lift, 16, 3);
    c.fillRect(x + 3, 99 + lift, 3, 7);
    c.fillStyle = "#e8dcff";
    c.fillRect(x + 2, 96 + lift, 5, 1);
  }
  for (let i = 0; i < 5; i++) {
    const wide = Math.max(
      2,
      Math.round(Math.abs(Math.cos(ph * TAU * 6 + i * 0.7)) * 8),
    );
    const x = 126 + i * 18;
    const y = 72 + Math.round(Math.sin(ph * TAU * 2 + i) * 3);
    c.fillStyle = "#ffd23c";
    c.fillRect(x - wide / 2, y, wide, 10);
    c.fillStyle = "#fff4b0";
    c.fillRect(x - wide / 2, y, Math.max(1, wide / 4), 10);
  }
  // 主人公: アンテナの付いた小さなロボット(2 コマの走り)
  const hop = Math.round(Math.abs(Math.sin(ph * TAU * 3)) * 30);
  const sprite = [
    "........Y.......", ".......YYY......", "........K.......", "...CCCCCCCCCC...",
    "..CWWCCCCCCCCC..", "..CWKKKKKKKKKC..", "..CCKVVKKVVKKC..", "..CCKVVKKVVKKC..",
    "..CCCKKKKKKKCC..", "...CCCCCCCCCC...", "..OOOOOOOOOO....", "OOOCCCCYCCCC....",
    ".OO.CCCCCCCCCC..", "....CCCCCCCC....",
  ];
  const feet = Math.floor(ph * 24) % 2 === 0 ? ["...KK....KK.....", "..KKKK...KKKK..."] : [".....KK.KK......", ".....KKKKKKK...."];
  const colors: Record<string, string> = { C: "#e8eef6", W: "#ffffff", K: "#20243c", V: "#5cf0ff", O: "#ff8a2c", Y: "#ffe04a" };
  [...sprite, ...feet].forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const color = colors[ch];
      if (!color) return;
      c.fillStyle = color;
      c.fillRect(56 + x * 2, 128 - hop + y * 2, 2, 2);
    });
  });
  // スコア表示(3×5 の数字)
  c.fillStyle = "rgba(8,8,20,0.78)";
  c.fillRect(0, 0, W, 16);
  const font = [
    "111101101101111",
    "010110010010111",
    "111001111100111",
    "111001111001111",
    "101101111001001",
    "111100111001111",
    "111100111101111",
    "111001001001001",
    "111101111101111",
    "111101111001111",
  ];
  const number = (value: string, ox: number, color: string) => {
    c.fillStyle = color;
    [...value].forEach((d, i) => {
      [...font[Number(d)]!].forEach((bit, k) => {
        if (bit === "1")
          c.fillRect(ox + i * 8 + (k % 3) * 2, 3 + Math.floor(k / 3) * 2, 2, 2);
      });
    });
  };
  number(
    String(1200 + Math.floor(ph * 40) * 10).padStart(6, "0"),
    8,
    "#ffffff",
  );
  number("03", 224, "#ffd23c");
  c.fillStyle = "#ffd23c";
  c.fillRect(214, 4, 6, 8);
}

/** 灯台の海景の寸法(舞台の単位)。灯りを原点に置き、地平線はその 1.213 下 */
export const SEASCAPE = { left: -4.75, right: 6.25, top: 1.4, bottom: -3.0, horizon: -1.213 } as const;

/** 夕方の海と岬の灯台。灯りは舞台の (0, 0) にあたる */
export function paintLighthouse(): HTMLCanvasElement {
  const K = 250;
  const W = (SEASCAPE.right - SEASCAPE.left) * K;
  const H = (SEASCAPE.top - SEASCAPE.bottom) * K;
  const LX = -SEASCAPE.left * K;
  const LY = SEASCAPE.top * K;
  const HOR = (SEASCAPE.top - SEASCAPE.horizon) * K;
  const [cv, c] = canvas(W, H);
  const rnd = seeded(3300);
  const sky = c.createLinearGradient(0, 0, 0, HOR);
  sky.addColorStop(0, "#34558f");
  sky.addColorStop(0.42, "#7f86b4");
  sky.addColorStop(0.72, "#e39a80");
  sky.addColorStop(1, "#ffd99a");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, HOR);
  const sunX = 1960;
  const sunY = HOR - 78;
  glow(c, sunX, sunY, 620, "255,184,110", 0.7);
  glow(c, sunX, sunY, 180, "255,232,170", 0.95);
  c.fillStyle = "#fff6dc";
  c.beginPath();
  c.arc(sunX, sunY, 52, 0, TAU);
  c.fill();
  const warm = { lit: "255,214,170", body: "214,138,136", shade: "255,160,112" };
  const cool = { lit: "226,206,226", body: "128,118,166", shade: "232,146,130" };
  cumulus(c, rnd, 420, 210, 560, 110, cool);
  cumulus(c, rnd, 1650, 170, 520, 96, cool, 1, 0.95);
  cumulus(c, rnd, 2500, 270, 480, 96, cool, -1);
  cumulus(c, rnd, 800, 430, 380, 54, warm);
  cumulus(c, rnd, 2300, 470, 420, 56, warm, -1);
  cumulus(c, rnd, 1560, 500, 260, 34, warm, 1, 0.85);
  // 遠い島
  c.fillStyle = "#8a6a8e";
  c.beginPath();
  c.moveTo(2140, HOR);
  ridge(rnd, 420, HOR - 34, 60, 0.55).forEach((y, x) => c.lineTo(2160 + x, Math.min(HOR, y + Math.abs(x - 210) * 0.16)));
  c.lineTo(2600, HOR);
  c.fill();
  // 海
  const sea = c.createLinearGradient(0, HOR, 0, H);
  sea.addColorStop(0, "#d9a58c");
  sea.addColorStop(0.16, "#6f7f9f");
  sea.addColorStop(0.5, "#2f5f80");
  sea.addColorStop(1, "#123450");
  c.fillStyle = sea;
  c.fillRect(0, HOR, W, H - HOR);
  for (let i = 0; i < 2600; i++) {
    const t = rnd() ** 1.3;
    const y = HOR + 2 + t * (H - HOR);
    c.fillStyle = rnd() < 0.5 ? `rgba(255,214,180,${0.08 + rnd() * 0.18 * (1 - t)})` : `rgba(6,28,52,${0.1 + rnd() * 0.25})`;
    c.beginPath();
    c.ellipse(rnd() * W, y, 6 + t * 46 * (0.3 + rnd()), 0.8 + t * 2.6, 0, 0, TAU);
    c.fill();
  }
  for (let i = 0; i < 520; i++) {
    const t = rnd() ** 1.4;
    const spread = 26 + t * 230;
    c.fillStyle = `rgba(255,${200 + Math.floor(rnd() * 50)},150,${0.9 - t * 0.55})`;
    c.beginPath();
    c.ellipse(sunX + (rnd() - 0.5) * spread, HOR + 3 + t * 380, 8 + rnd() * 26 * (0.4 + t), 1 + t * 2.4, 0, 0, TAU);
    c.fill();
  }
  // 岬の崖
  const top: [number, number][] = [[0, 760], [220, 720], [520, 752], [760, 700], [960, 772], [1080, 750], [1300, 752], [1420, 800], [1500, 880], [1640, 960], [1700, H]];
  const cliff = c.createLinearGradient(0, 700, 0, H);
  cliff.addColorStop(0, "#6a4a58");
  cliff.addColorStop(1, "#1f1a2c");
  c.fillStyle = cliff;
  c.beginPath();
  c.moveTo(0, H);
  for (const [x, y] of top) c.lineTo(x, y);
  c.closePath();
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 1700;
    const y = 740 + rnd() * 360;
    const s = 18 + rnd() * 60;
    c.fillStyle = rnd() < 0.5 ? "rgba(255,170,130,0.14)" : "rgba(16,10,30,0.28)";
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + s * 0.5, y - s * (0.4 + rnd() * 0.4));
    c.lineTo(x + s, y + rnd() * 8);
    c.lineTo(x + s * (0.4 + rnd() * 0.3), y + s * (0.7 + rnd()));
    c.fill();
  }
  c.restore();
  // 崖の上の草
  const turf = c.createLinearGradient(0, 690, 0, 860);
  turf.addColorStop(0, "#8d9a52");
  turf.addColorStop(1, "#46603c");
  c.fillStyle = turf;
  c.beginPath();
  for (const [x, y] of top.slice(0, 8)) c.lineTo(x, y);
  for (const [x, y] of [...top.slice(0, 8)].reverse()) c.lineTo(x, y + 46 + rnd() * 20);
  c.closePath();
  c.fill();
  for (let i = 0; i < 7; i++) {
    const [x0, y0] = top[i]!;
    const [x1, y1] = top[i + 1]!;
    for (let k = 0; k < 90; k++) {
      const u = rnd();
      grass(c, rnd, x0 + (x1 - x0) * u, x0 + (x1 - x0) * u + 1, y0 + (y1 - y0) * u + rnd() * 34, y0 + (y1 - y0) * u + rnd() * 34, 1, ["#c4b866", "#7f9448", "#4c6a38"], 24);
    }
  }
  // 波打ち際の泡
  for (let i = 0; i < 700; i++) {
    const u = rnd();
    const x = 1400 + u * 320 + (rnd() - 0.5) * 90;
    const y = 870 + u * 220 + (rnd() - 0.5) * 46;
    c.fillStyle = `rgba(255,236,224,${0.25 + rnd() * 0.5})`;
    c.beginPath();
    c.ellipse(x + 30, y, 3 + rnd() * 16, 1.5 + rnd() * 3, 0, 0, TAU);
    c.fill();
  }
  // 灯台守の家
  house(c, rnd, LX - 215, 764, 74, 0.7);
  // 灯台: 紅白の胴、回廊、灯室、屋根
  const base = 772;
  const neck = LY + 46;
  const half = (y: number) => 40 + ((y - neck) / (base - neck)) * 30;
  const bands = 5;
  for (let i = 0; i < bands; i++) {
    const y0 = neck + ((base - neck) * i) / bands;
    const y1 = neck + ((base - neck) * (i + 1)) / bands;
    const g = c.createLinearGradient(LX - half(y1), 0, LX + half(y1), 0);
    const red = i % 2 === 1;
    g.addColorStop(0, red ? "#7a2a2c" : "#9c8f9c");
    g.addColorStop(0.62, red ? "#d0503c" : "#f6ece0");
    g.addColorStop(1, red ? "#ff8a5a" : "#ffe3bc");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(LX - half(y0), y0);
    c.lineTo(LX + half(y0), y0);
    c.lineTo(LX + half(y1), y1);
    c.lineTo(LX - half(y1), y1);
    c.fill();
  }
  c.fillStyle = "#2a2234";
  for (const y of [neck + 74, neck + 196]) {
    c.fillRect(LX - 7, y, 14, 24);
    c.beginPath();
    c.arc(LX, y, 7, Math.PI, 0);
    c.fill();
  }
  c.fillRect(LX - 15, base - 46, 30, 46);
  c.fillStyle = "#1f2436";
  c.fillRect(LX - 62, neck - 12, 124, 14);
  for (let x = -58; x <= 58; x += 14.5) c.fillRect(LX + x - 1.5, neck - 36, 3, 24);
  c.fillRect(LX - 62, neck - 40, 124, 5);
  glow(c, LX, LY, 130, "255,226,140", 0.9);
  const lamp = c.createLinearGradient(0, LY - 34, 0, LY + 34);
  lamp.addColorStop(0, "#fffbe0");
  lamp.addColorStop(1, "#ffcc5a");
  c.fillStyle = lamp;
  c.fillRect(LX - 30, LY - 32, 60, 66);
  c.strokeStyle = "#1f2436";
  c.lineWidth = 4;
  for (const x of [-30, -10, 10, 30]) {
    c.beginPath();
    c.moveTo(LX + x, LY - 32);
    c.lineTo(LX + x, LY + 34);
    c.stroke();
  }
  c.fillStyle = "#9c3a34";
  c.beginPath();
  c.moveTo(LX - 44, LY - 30);
  c.quadraticCurveTo(LX - 36, LY - 74, LX, LY - 86);
  c.quadraticCurveTo(LX + 36, LY - 74, LX + 44, LY - 30);
  c.fill();
  c.fillStyle = "#1f2436";
  c.fillRect(LX - 3, LY - 108, 6, 24);
  c.beginPath();
  c.arc(LX, LY - 110, 7, 0, TAU);
  c.fill();
  return cv;
}

/** 帆船(透明の背景) */
export function paintSailboat(): HTMLCanvasElement {
  const [cv, c] = canvas(256, 256);
  c.fillStyle = "#3a2436";
  c.beginPath();
  c.moveTo(24, 196);
  c.quadraticCurveTo(128, 232, 236, 190);
  c.lineTo(204, 226);
  c.lineTo(62, 228);
  c.fill();
  c.fillRect(124, 26, 6, 172);
  const sail = c.createLinearGradient(40, 0, 220, 0);
  sail.addColorStop(0, "#c9a5a8");
  sail.addColorStop(1, "#fff0d8");
  c.fillStyle = sail;
  c.beginPath();
  c.moveTo(134, 30);
  c.quadraticCurveTo(216, 108, 214, 180);
  c.lineTo(134, 184);
  c.fill();
  c.beginPath();
  c.moveTo(118, 48);
  c.quadraticCurveTo(66, 118, 40, 180);
  c.lineTo(118, 184);
  c.fill();
  return cv;
}

/** かもめ(透明の背景) */
export function paintGull(): HTMLCanvasElement {
  const [cv, c] = canvas(128, 64);
  c.fillStyle = "#2c2438";
  c.beginPath();
  c.moveTo(4, 40);
  c.quadraticCurveTo(36, 6, 62, 30);
  c.quadraticCurveTo(64, 26, 68, 30);
  c.quadraticCurveTo(94, 6, 124, 40);
  c.quadraticCurveTo(94, 22, 70, 42);
  c.quadraticCurveTo(64, 48, 58, 42);
  c.quadraticCurveTo(36, 22, 4, 40);
  c.fill();
  return cv;
}
