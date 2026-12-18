// 熱波のゆらぎ(Three.js)
// 描き込んだ真夏の街並み(建物・電柱・山・路面)をテクスチャにし、地平線の上下だけ
// 上昇するゆらぎで横へずらして陽炎にする。景色の板(3.2 × 1.8)に貼る。
// uOn を 0 にすると揺れが止まる(比較用)。GLSL タブは同じ計算の最小形。
import * as THREE from "three";
import { seeded } from "../../kit/painting";
import { broadleaf, canvas, cumulus, mountain, pictureTexture } from "../../kit/scenery";
import { ridge } from "../../kit/painting";

/** ループ秒数(項目の loop と同じ) */
export const HEAT_LOOP = 6;

const W = 1600;
const H = 900;
const HOR = 438; // 地平線(uv では下から約 0.51)

/** 真夏の昼の街並み: 奥へ伸びる道と、両側の建物・電柱・街路樹、遠くの山 */
let paintSummerStreetCache: HTMLCanvasElement | null = null;
function paintSummerStreet(): HTMLCanvasElement {
  if (paintSummerStreetCache) return paintSummerStreetCache;
  const [cv, c] = canvas(W, H);
  const rnd = seeded(8181);
  const sky = c.createLinearGradient(0, 0, 0, HOR);
  sky.addColorStop(0, "#2e6fd0");
  sky.addColorStop(0.55, "#79b6e8");
  sky.addColorStop(1, "#eaf4e2");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, HOR);
  // 太陽と眩しさ
  const sunGlow = c.createRadialGradient(1280, 96, 10, 1280, 96, 330);
  sunGlow.addColorStop(0, "rgba(255,252,230,0.95)");
  sunGlow.addColorStop(0.25, "rgba(255,240,190,0.55)");
  sunGlow.addColorStop(1, "rgba(255,240,190,0)");
  c.fillStyle = sunGlow;
  c.fillRect(920, 0, 680, 440);
  c.fillStyle = "#fffef4";
  c.beginPath();
  c.arc(1280, 96, 44, 0, Math.PI * 2);
  c.fill();
  const cloud = { lit: "255,255,252", body: "238,244,252", shade: "150,178,214" };
  cumulus(c, rnd, 300, 150, 470, 128, cloud);
  cumulus(c, rnd, 860, 105, 330, 88, cloud);
  cumulus(c, rnd, 1420, 235, 360, 84, cloud, -1, 0.92);
  cumulus(c, rnd, 620, 265, 240, 54, cloud, 1, 0.85);
  // 遠くの山と市街のシルエット
  mountain(c, rnd, ridge(rnd, W, 452, 190, 0.55), HOR + 6, {
    top: "#5d7fa8", foot: "#a9c2d4", lit: "rgba(214,232,250,0.35)", shade: "rgba(44,66,110,0.3)",
  });
  for (let x = 430; x < 1180;) {
    const bw = 34 + rnd() * 58;
    const bh = 54 + rnd() * 96;
    c.fillStyle = rnd() < 0.5 ? "#7d8aa0" : "#93a2b2";
    c.fillRect(x, HOR - bh, bw - 3, bh);
    for (let y = HOR - bh + 9; y < HOR - 10; y += 14) {
      for (let wx = x + 6; wx < x + bw - 10; wx += 12) {
        if (rnd() < 0.42) {
          c.fillStyle = "rgba(230,242,252,0.8)";
          c.fillRect(wx, y, 5, 7);
        }
      }
    }
    x += bw;
  }

  // 路面(奥へ細る台形)と歩道
  const roadHalf = (y: number) => 46 + ((y - HOR) / (H - HOR)) ** 1.35 * 760;
  const ground = c.createLinearGradient(0, HOR, 0, H);
  ground.addColorStop(0, "#9aa578");
  ground.addColorStop(1, "#5d7a44");
  c.fillStyle = ground;
  c.fillRect(0, HOR, W, H - HOR);
  for (let i = 0; i < 2600; i++) { // 草地の粒
    const y = HOR + rnd() ** 1.6 * (H - HOR);
    const x = rnd() * W;
    if (Math.abs(x - W / 2) < roadHalf(y) + 26) continue;
    c.fillStyle = ["#7da050", "#5d8a3e", "#a8bc6a", "#4a7034"][Math.floor(rnd() * 4)]!;
    c.fillRect(x, y, 3 + rnd() * 7, 2 + rnd() * 4);
  }
  // 歩道
  for (const side of [-1, 1]) {
    c.fillStyle = "#b8b0a0";
    c.beginPath();
    c.moveTo(W / 2 + side * (roadHalf(HOR) + 4), HOR);
    c.lineTo(W / 2 + side * (roadHalf(H) + 150), H);
    c.lineTo(W / 2 + side * roadHalf(H), H);
    c.lineTo(W / 2 + side * roadHalf(HOR), HOR);
    c.closePath();
    c.fill();
    c.strokeStyle = "rgba(90,84,72,0.6)";
    c.lineWidth = 2;
    for (let i = 1; i < 7; i++) {
      const y = HOR + (i / 7) ** 1.7 * (H - HOR);
      c.beginPath();
      c.moveTo(W / 2 + side * roadHalf(y), y);
      c.lineTo(W / 2 + side * (roadHalf(y) + 10 + i * 16), y);
      c.stroke();
    }
  }
  // アスファルト
  const asphalt = c.createLinearGradient(0, HOR, 0, H);
  asphalt.addColorStop(0, "#8a8d92");
  asphalt.addColorStop(0.35, "#5c5f66");
  asphalt.addColorStop(1, "#34363c");
  c.fillStyle = asphalt;
  c.beginPath();
  c.moveTo(W / 2 - roadHalf(HOR), HOR);
  c.lineTo(W / 2 + roadHalf(HOR), HOR);
  c.lineTo(W / 2 + roadHalf(H), H);
  c.lineTo(W / 2 - roadHalf(H), H);
  c.closePath();
  c.fill();
  for (let i = 0; i < 9000; i++) {
    const y = HOR + rnd() ** 1.5 * (H - HOR);
    const x = W / 2 + (rnd() * 2 - 1) * roadHalf(y);
    c.fillStyle = rnd() < 0.5 ? "rgba(255,248,230,0.16)" : "rgba(0,0,0,0.3)";
    c.fillRect(x, y, 1.6 + rnd() * 4, 1.4);
  }
  // 補修跡とマンホール
  for (let i = 0; i < 9; i++) {
    const y = 560 + rnd() * 320;
    const x = W / 2 + (rnd() * 2 - 1) * roadHalf(y) * 0.7;
    c.fillStyle = "rgba(20,20,24,0.35)";
    c.beginPath();
    c.ellipse(x, y, 30 + rnd() * 70, 6 + rnd() * 12, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = "rgba(210,214,220,0.7)";
  c.lineWidth = 4;
  c.beginPath();
  c.ellipse(1010, 812, 58, 15, 0, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.ellipse(1010, 812, 38, 9, 0, 0, Math.PI * 2);
  c.stroke();
  // 中央線(遠近で太さと間隔が変わる)
  c.fillStyle = "rgba(250,244,218,0.95)";
  for (let i = 0; i < 8; i++) {
    const y0 = HOR + 8 + (i / 8) ** 1.8 * (H - HOR - 30);
    const y1 = HOR + 8 + ((i + 0.55) / 8) ** 1.8 * (H - HOR - 30);
    const w0 = 2 + (y0 - HOR) * 0.045;
    const w1 = 2 + (y1 - HOR) * 0.045;
    c.beginPath();
    c.moveTo(W / 2 - w0, y0);
    c.lineTo(W / 2 + w0, y0);
    c.lineTo(W / 2 + w1, y1);
    c.lineTo(W / 2 - w1, y1);
    c.closePath();
    c.fill();
  }
  // 横断歩道(手前)
  c.fillStyle = "rgba(245,242,232,0.88)";
  for (let i = -3; i <= 3; i++) {
    const x = W / 2 + i * 168;
    c.beginPath();
    c.moveTo(x - 52, 872);
    c.lineTo(x + 52, 872);
    c.lineTo(x + 66, H);
    c.lineTo(x - 66, H);
    c.closePath();
    c.fill();
  }
  // 逃げ水(地平線直下の明るい反射)。ゆらぎで揺れる部分
  const mirage = c.createLinearGradient(0, HOR, 0, HOR + 92);
  mirage.addColorStop(0, "rgba(235,246,252,0.85)");
  mirage.addColorStop(0.5, "rgba(200,226,240,0.4)");
  mirage.addColorStop(1, "rgba(200,226,240,0)");
  c.fillStyle = mirage;
  c.beginPath();
  c.moveTo(W / 2 - roadHalf(HOR), HOR);
  c.lineTo(W / 2 + roadHalf(HOR), HOR);
  c.lineTo(W / 2 + roadHalf(HOR + 92), HOR + 92);
  c.lineTo(W / 2 - roadHalf(HOR + 92), HOR + 92);
  c.closePath();
  c.fill();

  // 両側の建物(奥へ小さく)。正面と側面、窓・看板・庇を描く
  const facades = ["#c8a878", "#a8b4c0", "#d8c4a0", "#b88a6e", "#9ab0a0", "#c4b49a"];
  const signTexts = ["食堂", "薬局", "喫茶", "雑貨", "書房", "理容"];
  const building = (side: -1 | 1, depth: number, seed: number) => {
    const r = seeded(seed);
    // depth 0=手前 1=奥。底辺の y と高さ・幅を遠近で決める
    const baseY = HOR + 26 + (1 - depth) ** 2.1 * 430;
    const bh = 120 + (1 - depth) * 330 + r() * 60;
    const bw = 90 + (1 - depth) * 300;
    const innerX = W / 2 + side * (roadHalf(baseY) + 34 + depth * 10);
    const x0 = side < 0 ? innerX - bw : innerX;
    const top = baseY - bh;
    const body = facades[Math.floor(r() * facades.length)]!;
    const g = c.createLinearGradient(x0, 0, x0 + bw, 0);
    g.addColorStop(0, side < 0 ? "#6e6258" : body);
    g.addColorStop(0.5, body);
    g.addColorStop(1, side < 0 ? body : "#6e6258");
    c.fillStyle = g;
    c.fillRect(x0, top, bw, bh);
    c.fillStyle = "rgba(70,54,40,0.9)";
    c.fillRect(x0 - 4, top - 10, bw + 8, 12); // 屋根の縁
    for (let i = 0; i < 60; i++) {
      c.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.1)" : "rgba(255,250,235,0.14)";
      c.fillRect(x0 + r() * bw, top + r() * bh, 4 + r() * 16, 2);
    }
    // 窓(空を映す)
    const cols = Math.max(2, Math.floor(bw / 64));
    const rows = Math.max(2, Math.floor(bh / 78));
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const wx = x0 + 14 + col * ((bw - 28) / cols);
        const wy = top + 22 + row * ((bh - 90) / rows);
        const ww = (bw - 28) / cols - 14;
        const wh = Math.min(44, (bh - 90) / rows - 16);
        if (wh < 8 || ww < 8) continue;
        const wg = c.createLinearGradient(wx, wy, wx + ww, wy + wh);
        wg.addColorStop(0, "#cfe8f6");
        wg.addColorStop(0.55, "#6ea8c8");
        wg.addColorStop(1, "#3d6a8a");
        c.fillStyle = wg;
        c.fillRect(wx, wy, ww, wh);
        c.strokeStyle = "rgba(52,44,36,0.85)";
        c.lineWidth = 2.5;
        c.strokeRect(wx, wy, ww, wh);
        if (r() < 0.4) {
          c.fillStyle = "rgba(245,240,225,0.85)";
          c.fillRect(wx, wy, ww, wh * 0.34);
        }
      }
    }
    // 1階の店と看板
    const shopH = Math.min(96, bh * 0.3);
    c.fillStyle = "#4a4238";
    c.fillRect(x0 + 8, baseY - shopH, bw - 16, shopH);
    const glass = c.createLinearGradient(0, baseY - shopH, 0, baseY);
    glass.addColorStop(0, "#a8d4e8");
    glass.addColorStop(1, "#4a7a96");
    c.fillStyle = glass;
    c.fillRect(x0 + 16, baseY - shopH + 12, bw - 32, shopH - 12);
    c.fillStyle = ["#c23a3a", "#2e6da4", "#2e8a5e", "#e08a3a"][Math.floor(r() * 4)]!;
    c.fillRect(x0 + 4, baseY - shopH - 30, bw - 8, 30);
    c.fillStyle = "#ffffff";
    c.font = `bold ${Math.max(15, Math.min(26, bw * 0.11))}px sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(signTexts[Math.floor(r() * signTexts.length)]!, x0 + bw / 2, baseY - shopH - 14);
    // 庇
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? "#f0e6d2" : "#b85a4a";
      const ax = x0 + 8 + i * ((bw - 16) / 6);
      c.beginPath();
      c.moveTo(ax, baseY - shopH + 2);
      c.lineTo(ax + (bw - 16) / 6, baseY - shopH + 2);
      c.lineTo(ax + (bw - 16) / 6 + 6, baseY - shopH + 20);
      c.lineTo(ax + 6, baseY - shopH + 20);
      c.closePath();
      c.fill();
    }
  };
  for (const side of [-1, 1] as const) {
    for (let i = 5; i >= 0; i--) building(side, i / 5.6, 3000 + i * 17 + (side < 0 ? 0 : 500));
  }
  // 街路樹
  for (const [x, y, r] of [[250, 640, 86], [1370, 620, 92], [430, 540, 52], [1180, 528, 56], [560, 492, 34], [1050, 488, 36]] as const) {
    broadleaf(c, rnd, x, y, r, ["#2a5a2e", "#4f9440", "#a8d45e"]);
  }
  // 電柱と電線(消失点へ集まる)
  const poles: [number, number, number][] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const depth = i / 4.6;
      const baseY = HOR + 30 + (1 - depth) ** 2 * 420;
      const x = W / 2 + side * (roadHalf(baseY) + 66);
      const ph = 90 + (1 - depth) * 330;
      poles.push([x, baseY - ph, ph]);
      c.fillStyle = "#4a3a2c";
      c.fillRect(x - 4, baseY - ph, 8, ph);
      c.fillRect(x - 34 * (1 - depth * 0.6), baseY - ph + 16, 68 * (1 - depth * 0.6), 6);
      c.fillRect(x - 26 * (1 - depth * 0.6), baseY - ph + 44, 52 * (1 - depth * 0.6), 5);
    }
  }
  c.strokeStyle = "rgba(30,32,38,0.75)";
  c.lineWidth = 2.5;
  for (const side of [0, 1]) {
    const row = poles.slice(side * 5, side * 5 + 5).reverse();
    for (const dy of [18, 46]) {
      c.beginPath();
      row.forEach(([x, topY], i) => {
        if (i === 0) c.moveTo(x, topY + dy);
        else {
          const [px, py] = row[i - 1]!;
          c.quadraticCurveTo((px + x) / 2, Math.max(py, topY) + dy + 22, x, topY + dy);
        }
      });
      c.stroke();
    }
  }
  // 遠くの車(陽炎の中で揺れる)
  c.fillStyle = "#8a2e2e";
  c.beginPath();
  c.roundRect(858, HOR - 26, 62, 24, 7);
  c.fill();
  c.fillStyle = "#5e1e1e";
  c.beginPath();
  c.roundRect(872, HOR - 40, 36, 17, 6);
  c.fill();
  c.fillStyle = "#bfe0f0";
  c.fillRect(877, HOR - 37, 26, 11);
  c.fillStyle = "#1c1e24";
  for (const wx of [870, 906]) {
    c.beginPath();
    c.arc(wx, HOR - 3, 7, 0, Math.PI * 2);
    c.fill();
  }
  paintSummerStreetCache = cv;
  return cv;
}

export function createHeatHazeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: HEAT_LOOP },
      uOn: { value: 1 },
      uStrength: { value: 0.03 },
      uMap: { value: pictureTexture(paintSummerStreet(), false) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uLoop;
      uniform float uOn;
      uniform float uStrength;
      uniform sampler2D uMap;
      varying vec2 vUv;

      void main() {
        float ph = uTime / uLoop;
        // 地平線(uv.y 約 0.51)の上下だけ効く包絡。路面側で少し強く、空側で弱い
        float d = vUv.y - 0.513;
        float envelope = exp(-abs(d) * (d > 0.0 ? 15.0 : 9.5));
        // 上昇する層の模様(時間係数は整数周期で 6 秒ループが閉じる)
        float wobble = sin(vUv.y * 118.0 - ph * 18.8496 + sin(vUv.x * 22.0 + ph * 12.5664) * 2.4)
                     + 0.45 * sin(vUv.y * 210.0 - ph * 31.4159 + vUv.x * 47.0)
                     + 0.3 * sin(vUv.y * 64.0 - ph * 12.5664 - vUv.x * 13.0);
        vec2 uv = vUv + vec2(wobble * uStrength * 0.14 * envelope * uOn, 0.0);
        vec3 col = texture2D(uMap, uv).rgb;
        // 逃げ水: 地平線直下の明るさがゆらぎでちらつく
        float mirage = smoothstep(0.035, 0.0, abs(d + 0.028)) * uOn;
        col += vec3(0.10, 0.12, 0.13) * mirage * (0.5 + 0.5 * wobble);
        gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
      }
    `,
  });
}
