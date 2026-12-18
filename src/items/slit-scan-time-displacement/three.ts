/* 行ごとに過去を映すスリットスキャン(Three.js)
   夕方の街並みを走る車の映像。絵は kit の部品で描き込んだ背景と車のテクスチャで、
   on では画面を水平8帯に分け、帯ごとに段階的に過去の時刻を表示するため、
   車体・屋根・車輪・街灯・看板・ビルの窓が帯の境界で段差になってずれる。
   off は全行が同じ時刻のふつうの映像。車は左右に往復してループが閉じる。 */
import * as THREE from "three";
import { paintCar } from "../../kit/layers";
import { seeded } from "../../kit/painting";
import { canvas, cumulus, pictureTexture } from "../../kit/scenery";

export const LOOP = 10;

const W = 1600;
const H = 1000;
const ROAD_Y = 648; // 路面の上端

/** 横に繰り返しても切れない夕方の街並み(背景が流れるので左右端をつなぐ) */
let paintStreetCache: HTMLCanvasElement | null = null;
function paintStreet(): HTMLCanvasElement {
  if (paintStreetCache) return paintStreetCache;
  const [cv, c] = canvas(W, H);
  const rnd = seeded(6120);
  const sky = c.createLinearGradient(0, 0, 0, ROAD_Y);
  sky.addColorStop(0, "#2c3a6e");
  sky.addColorStop(0.45, "#7a5a8e");
  sky.addColorStop(0.78, "#e08a72");
  sky.addColorStop(1, "#ffd9a0");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, ROAD_Y);
  for (let i = 0; i < 160; i++) {
    c.fillStyle = `rgba(230,226,255,${0.12 + rnd() ** 2 * 0.55})`;
    c.fillRect(rnd() * W, rnd() ** 1.6 * 240, 1.8, 1.8);
  }
  const cloud = { lit: "255,196,150", body: "176,120,150", shade: "255,160,120" };
  cumulus(c, rnd, 330, 150, 460, 74, cloud);
  cumulus(c, rnd, 1020, 110, 340, 58, cloud, -1, 0.9);
  cumulus(c, rnd, 1420, 205, 380, 62, cloud, -1, 0.85);

  // 遠景のビル群(霞んだ色)
  for (let x = -20; x < W + 40;) {
    const bw = 46 + rnd() * 80;
    const bh = 150 + rnd() * 210;
    const seed = Math.floor(rnd() * 1e6);
    for (const ox of [-W, 0, W]) {
      const r = seeded(seed);
      c.fillStyle = "#57496e";
      c.fillRect(x + ox, ROAD_Y - bh, bw - 3, bh);
      for (let y = ROAD_Y - bh + 12; y < ROAD_Y - 14; y += 17) {
        for (let wx = x + ox + 7; wx < x + ox + bw - 12; wx += 14) {
          if (r() < 0.3) {
            c.fillStyle = "rgba(255,214,160,0.75)";
            c.fillRect(wx, y, 5, 7);
          }
        }
      }
    }
    x += bw;
  }

  // 近景の店とビル: 壁の色・窓・庇・看板・屋上の小物を変える
  const facades = ["#8a5a4a", "#5d6e8a", "#a87a52", "#6e5a7a", "#7a6a58", "#4e6e6a", "#96686a", "#5a5e7e"];
  const signs: [string, string][] = [
    ["喫茶", "255,120,150"], ["書房", "255,200,90"], ["食堂", "120,230,180"],
    ["映画", "110,210,255"], ["雑貨", "255,170,90"], ["薬局", "170,255,170"],
  ];
  let signAt = 0;
  for (let x = -30; x < W + 60;) {
    const bw = 150 + rnd() * 130;
    const bh = 300 + rnd() * 190;
    const top = ROAD_Y - bh;
    const body = facades[Math.floor(rnd() * facades.length)]!;
    const sign = signs[signAt++ % signs.length]!;
    const litRatio = 0.35 + rnd() * 0.4;
    const seed = Math.floor(rnd() * 1e6);
    for (const ox of [-W, 0, W]) {
      const r = seeded(seed);
      const bx = x + ox;
      const g = c.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, body);
      g.addColorStop(1, "#2e2a3e");
      c.fillStyle = g;
      c.fillRect(bx, top, bw - 4, bh);
      for (let i = 0; i < 90; i++) {
        c.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.14)" : "rgba(255,230,200,0.09)";
        c.fillRect(bx + r() * (bw - 8), top + r() * bh, 3 + r() * 14, 1.6);
      }
      c.fillStyle = "rgba(255,205,160,0.55)";
      c.fillRect(bx, top, bw - 4, 4); // 夕日を受ける屋上の縁
      c.fillStyle = "#241f30";
      c.fillRect(bx + bw * 0.18, top - 16, bw * 0.3, 16); // 屋上の小屋
      c.strokeStyle = "#241f30";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(bx + bw * 0.78, top);
      c.lineTo(bx + bw * 0.78, top - 34 - r() * 26);
      c.stroke();
      // 窓: 点灯・消灯・ブラインド・室外機
      for (let y = top + 26; y < ROAD_Y - 118; y += 44) {
        for (let wx = bx + 16; wx < bx + bw - 40; wx += 42) {
          const lit = r() < litRatio;
          c.fillStyle = lit ? (r() < 0.75 ? "#ffd98f" : "#cfeaff") : "#2c3248";
          c.fillRect(wx, y, 26, 30);
          c.strokeStyle = "rgba(16,14,24,0.8)";
          c.lineWidth = 2;
          c.strokeRect(wx, y, 26, 30);
          c.beginPath();
          c.moveTo(wx + 13, y);
          c.lineTo(wx + 13, y + 30);
          c.stroke();
          if (lit && r() < 0.5) {
            c.fillStyle = "rgba(90,50,30,0.45)";
            c.fillRect(wx, y, 26, 6 + r() * 14);
          }
          if (r() < 0.3) {
            c.fillStyle = "#9aa0a8";
            c.fillRect(wx + 2, y + 32, 20, 9);
          }
        }
      }
      // 1階の店: ガラス・棚・人の影・縞の庇・縦看板
      const shopY = ROAD_Y - 96;
      const glass = c.createLinearGradient(0, shopY, 0, ROAD_Y);
      glass.addColorStop(0, "#ffe9b8");
      glass.addColorStop(1, "#c47a3e");
      c.fillStyle = glass;
      c.fillRect(bx + 12, shopY, bw - 70, 96);
      const r2 = seeded(seed + 7);
      for (let i = 0; i < 26; i++) {
        c.fillStyle = `hsla(${Math.floor(r2() * 360)},45%,${30 + r2() * 30}%,0.8)`;
        c.fillRect(bx + 18 + r2() * Math.max(10, bw - 92), shopY + 16 + r2() * 62, 7, 12 + r2() * 16);
      }
      c.fillStyle = "rgba(46,28,20,0.75)";
      c.beginPath();
      c.ellipse(bx + bw * 0.42, shopY + 52, 9, 11, 0, 0, Math.PI * 2);
      c.fill();
      c.fillRect(bx + bw * 0.42 - 10, shopY + 62, 20, 34);
      c.strokeStyle = "rgba(40,24,16,0.85)";
      c.lineWidth = 3;
      for (let wx = bx + 12; wx <= bx + bw - 58; wx += 34) {
        c.beginPath();
        c.moveTo(wx, shopY);
        c.lineTo(wx, ROAD_Y);
        c.stroke();
      }
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? "#e8dcc4" : "#a84a44";
        c.beginPath();
        c.moveTo(bx + 6 + i * ((bw - 56) / 8), shopY - 4);
        c.lineTo(bx + 6 + (i + 1) * ((bw - 56) / 8), shopY - 4);
        c.lineTo(bx + 12 + (i + 1) * ((bw - 56) / 8), shopY + 16);
        c.lineTo(bx + 12 + i * ((bw - 56) / 8), shopY + 16);
        c.closePath();
        c.fill();
      }
      const sx = bx + bw - 42;
      const glowG = c.createRadialGradient(sx + 15, shopY + 44, 4, sx + 15, shopY + 44, 86);
      glowG.addColorStop(0, `rgba(${sign[1]},0.5)`);
      glowG.addColorStop(1, `rgba(${sign[1]},0)`);
      c.fillStyle = glowG;
      c.fillRect(sx - 70, shopY - 50, 170, 190);
      c.fillStyle = "#171a2c";
      c.fillRect(sx, shopY - 64, 34, 128);
      c.strokeStyle = `rgb(${sign[1]})`;
      c.lineWidth = 3;
      c.strokeRect(sx, shopY - 64, 34, 128);
      c.fillStyle = "#ffffff";
      c.font = "bold 25px sans-serif";
      c.textAlign = "center";
      c.textBaseline = "top";
      [...sign[0]].forEach((ch, i) => c.fillText(ch, sx + 17, shopY - 52 + i * 34));
    }
    x += bw;
  }

  // 歩道と街灯・植え込み(周期をそろえて繰り返しを切らさない)
  c.fillStyle = "#6e6258";
  c.fillRect(0, ROAD_Y, W, 34);
  c.fillStyle = "rgba(255,220,180,0.35)";
  c.fillRect(0, ROAD_Y, W, 3);
  for (let x = 0; x < W; x += 80) {
    c.strokeStyle = "rgba(30,26,22,0.5)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, ROAD_Y + 2);
    c.lineTo(x - 8, ROAD_Y + 34);
    c.stroke();
  }
  for (let x = 200; x < W + 200; x += 400) {
    for (const ox of [-W, 0, W]) {
      const lx = x + ox;
      const r = seeded(7000 + x);
      c.fillStyle = "#22242c";
      c.fillRect(lx - 3, ROAD_Y - 168, 6, 168);
      c.fillRect(lx - 3, ROAD_Y - 168, 44, 6);
      const lampGlow = c.createRadialGradient(lx + 44, ROAD_Y - 156, 2, lx + 44, ROAD_Y - 156, 74);
      lampGlow.addColorStop(0, "rgba(255,226,160,0.95)");
      lampGlow.addColorStop(1, "rgba(255,226,160,0)");
      c.fillStyle = lampGlow;
      c.fillRect(lx - 30, ROAD_Y - 232, 150, 150);
      c.fillStyle = "#fff3cf";
      c.beginPath();
      c.arc(lx + 44, ROAD_Y - 156, 8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#4a3626";
      c.fillRect(lx - 100, ROAD_Y - 58, 6, 54);
      for (let i = 0; i < 130; i++) {
        const px = lx - 97 + (r() - 0.5) * 92;
        const py = ROAD_Y - 26 - r() * 66;
        c.fillStyle = ["#2c5a3a", "#3f7a46", "#5d9a52", "#7ab85e"][Math.floor(r() * 4)]!;
        c.beginPath();
        c.ellipse(px, py, 7, 4.5, r() * 3, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#3a2e24";
      c.fillRect(lx - 128, ROAD_Y - 6, 62, 22);
    }
  }

  // 路面: アスファルトの粒・映り込み・車線
  const road = c.createLinearGradient(0, ROAD_Y + 34, 0, H);
  road.addColorStop(0, "#4a4c55");
  road.addColorStop(1, "#22242c");
  c.fillStyle = road;
  c.fillRect(0, ROAD_Y + 34, W, H - ROAD_Y - 34);
  for (let i = 0; i < 5200; i++) {
    const x = rnd() * W;
    const y = ROAD_Y + 38 + rnd() * (H - ROAD_Y - 42);
    c.fillStyle = rnd() < 0.5 ? "rgba(255,240,220,0.13)" : "rgba(0,0,0,0.28)";
    for (const ox of [-W, 0, W]) c.fillRect(x + ox, y, 2 + rnd() * 5, 1.6);
  }
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W;
    const y = ROAD_Y + 44 + rnd() * 120;
    c.fillStyle = `hsla(${Math.floor(rnd() * 360)},80%,68%,${0.05 + rnd() * 0.12})`;
    for (const ox of [-W, 0, W]) c.fillRect(x + ox, y, 4 + rnd() * 10, 14 + rnd() * 46);
  }
  c.fillStyle = "rgba(245,238,214,0.92)";
  for (let x = 0; x < W; x += 160) c.fillRect(x, 856, 92, 11);
  c.fillStyle = "rgba(245,238,214,0.55)";
  c.fillRect(0, ROAD_Y + 40, W, 5);
  c.fillRect(0, 968, W, 7);
  paintStreetCache = cv;
  return cv;
}

export function createSlitScanMaterial(): THREE.ShaderMaterial {
  const bg = pictureTexture(paintStreet(), false);
  bg.wrapS = THREE.RepeatWrapping;
  const car = pictureTexture(paintCar(), false);
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uDelay: { value: 2.2 }, // 画面の上から下までの時間のずれ(秒)
      uBg: { value: bg },
      uCar: { value: car },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOn;
      uniform float uDelay;
      uniform sampler2D uBg;
      uniform sampler2D uCar;
      varying vec2 vUv;

      // 車を置く。cx は中心、bottom は車輪の下端、w は画面幅に対する車の幅
      vec4 carAt(vec2 uv, float cx, float bottom, float w, float dir) {
        float h = w * 0.8; // 板の縦横比 1.6 と車の絵 2:1 から
        vec2 p = vec2((uv.x - cx) / w + 0.5, (uv.y - bottom) / h);
        if (dir < 0.0) p.x = 1.0 - p.x;
        if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return vec4(0.0);
        return texture2D(uCar, p);
      }

      // 時刻 tt の絵: 流れる街並みと、往復する車(奥の車線にもう1台)
      vec3 frame(vec2 uv, float tt) {
        vec3 col = texture2D(uBg, vec2(uv.x + tt * 0.016, uv.y)).rgb;
        float farX = 1.15 - fract(tt * 0.055 + 0.35) * 1.3;
        vec4 far = carAt(uv, farX, 0.285, 0.24, -1.0);
        col = mix(col, far.rgb * vec3(0.55, 0.62, 0.85), far.a * 0.92);
        // 主役の車: 10 秒で 2 往復。速いほど帯ごとのずれが段差になる
        float ph = fract(tt / ${LOOP}.0);
        float cx = 0.5 + sin(ph * 12.56636) * 0.31;
        float dir = cos(ph * 12.56636) >= 0.0 ? 1.0 : -1.0;
        vec2 sh = (uv - vec2(cx, 0.145)) * vec2(2.6, 16.0);
        col *= 1.0 - 0.45 * smoothstep(1.0, 0.25, length(sh));
        vec2 beamP = vec2((uv.x - cx - dir * 0.30) * dir, uv.y - 0.20);
        float beam = smoothstep(0.34, 0.0, beamP.x) * smoothstep(0.085, 0.0, abs(beamP.y - beamP.x * 0.12))
          * step(0.0, beamP.x);
        col += vec3(1.0, 0.88, 0.6) * beam * 0.34;
        vec4 car = carAt(uv, cx, 0.135, 0.47, dir);
        col = mix(col, car.rgb, car.a);
        return col;
      }

      void main() {
        // 水平8帯ごとに過去を表示: 帯の中は同じ時刻、境界で時刻が跳ぶ
        float band = floor(vUv.y * 8.0) / 8.0;
        float rowDelay = (1.0 - band) * uDelay * uOn;
        vec3 col = frame(vUv, uTime - rowDelay);
        float seam = step(fract(vUv.y * 8.0), 0.035) * uOn;
        col *= 1.0 - seam * 0.38;
        col *= 1.0 + (mod(floor(vUv.y * 8.0), 2.0) - 0.5) * 0.05 * uOn;
        gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
      }
    `,
  });
}
