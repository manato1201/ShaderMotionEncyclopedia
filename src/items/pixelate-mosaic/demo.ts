/* モザイク(ピクセル化)。静物の絵を描画先へ描き、その絵に GLSL を掛けた板を置く。
   比較の off は「なし」、on は「粗い升目ごとに同じ色」。 */
import * as THREE from "three";
import { pictureStage } from "../../kit/flat-picture-redraw";
import { fmt } from "../../kit/hud";
import { seeded } from "../../kit/painting";
import { canvas, flower } from "../../kit/scenery";
import { TAU } from "../../kit/math";
import { createPixelateMosaicMaterial } from "./three";
import type { Demo } from "../../demos/types";

/** 静物: 窓辺の花瓶・果物の鉢・本とカップ。細部が多いのでモザイクで消え方が読める */
let stillLifeCache: HTMLCanvasElement | null = null;
function paintStillLife(): HTMLCanvasElement {
  if (stillLifeCache) return stillLifeCache;
  const [cv, c] = canvas(1280, 800);
  const rnd = seeded(24601);
  // 壁と窓
  const wall = c.createLinearGradient(0, 0, 1280, 800);
  wall.addColorStop(0, "#e8dcc4");
  wall.addColorStop(0.6, "#cbb894");
  wall.addColorStop(1, "#a8906c");
  c.fillStyle = wall;
  c.fillRect(0, 0, 1280, 800);
  for (let i = 0; i < 7000; i++) {
    c.fillStyle = rnd() < 0.5 ? "rgba(255,250,235,0.07)" : "rgba(90,70,44,0.08)";
    c.fillRect(rnd() * 1280, rnd() * 800, 2.4, 2.4);
  }
  // 窓(外は青空と緑、桟とカーテン)
  c.fillStyle = "#5d4630";
  c.fillRect(72, 56, 430, 500);
  const outside = c.createLinearGradient(0, 72, 0, 540);
  outside.addColorStop(0, "#7ec2e8");
  outside.addColorStop(0.62, "#cfe8d8");
  outside.addColorStop(1, "#7ab85e");
  c.fillStyle = outside;
  c.fillRect(90, 74, 394, 464);
  for (let i = 0; i < 130; i++) { // 外の木々の葉
    c.fillStyle = ["#3f7a3a", "#5d9a46", "#8ac45e", "#2c5c30"][Math.floor(rnd() * 4)]!;
    c.beginPath();
    c.ellipse(90 + rnd() * 394, 360 + rnd() * 178, 16 + rnd() * 30, 10 + rnd() * 18, rnd() * 3, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "rgba(255,252,235,0.9)";
  c.beginPath();
  c.arc(392, 150, 34, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#5d4630";
  c.fillRect(278, 74, 16, 464);
  c.fillRect(90, 292, 394, 16);
  for (const x of [64, 470]) { // カーテンのひだ
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? "#b85a6a" : "#d47a86";
      c.beginPath();
      c.moveTo(x + i * 9, 48);
      c.quadraticCurveTo(x + i * 9 + 14, 300, x + i * 7, 566);
      c.lineTo(x + i * 7 + 16, 566);
      c.quadraticCurveTo(x + i * 9 + 26, 300, x + i * 9 + 18, 48);
      c.closePath();
      c.fill();
    }
  }
  // 棚と瓶(右上)
  c.fillStyle = "#6e4f34";
  c.fillRect(760, 252, 440, 18);
  c.fillRect(760, 442, 440, 18);
  const jarCols = ["#3c6e8f", "#c96a4a", "#5d8a5e", "#c9a24a", "#7a4e7e", "#a84a44"];
  for (const shelfY of [252, 442]) {
    let x = 786;
    while (x < 1140) {
      const jw = 44 + rnd() * 34;
      const jh = 78 + rnd() * 62;
      const col = jarCols[Math.floor(rnd() * jarCols.length)]!;
      const jg = c.createLinearGradient(x, 0, x + jw, 0);
      jg.addColorStop(0, col);
      jg.addColorStop(0.35, "#f4ead2");
      jg.addColorStop(0.55, col);
      jg.addColorStop(1, "#3a2e22");
      c.fillStyle = jg;
      c.beginPath();
      c.roundRect(x, shelfY - jh, jw, jh, 12);
      c.fill();
      c.fillStyle = "#4a3626";
      c.fillRect(x + jw * 0.22, shelfY - jh - 12, jw * 0.56, 13);
      c.fillStyle = "rgba(255,250,235,0.85)";
      c.fillRect(x + 7, shelfY - jh * 0.58, jw - 14, jh * 0.3);
      x += jw + 18;
    }
  }
  // 机(木目)と布
  const table = c.createLinearGradient(0, 560, 0, 800);
  table.addColorStop(0, "#9a6e44");
  table.addColorStop(1, "#5d3f26");
  c.fillStyle = table;
  c.fillRect(0, 560, 1280, 240);
  for (let i = 0; i < 60; i++) {
    c.strokeStyle = `rgba(52,32,16,${0.16 + rnd() * 0.24})`;
    c.lineWidth = 1.6 + rnd() * 2;
    const y = 566 + rnd() * 228;
    c.beginPath();
    c.moveTo(0, y);
    c.bezierCurveTo(400, y + (rnd() - 0.5) * 12, 900, y + (rnd() - 0.5) * 12, 1280, y);
    c.stroke();
  }
  c.fillStyle = "#f2ead8";
  c.beginPath();
  c.moveTo(300, 800);
  c.lineTo(430, 596);
  c.lineTo(980, 596);
  c.lineTo(1120, 800);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(184,90,74,0.75)";
  c.lineWidth = 7;
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.moveTo(350 + i * 118, 800);
    c.lineTo(462 + i * 92, 596);
    c.stroke();
  }
  // 花瓶と花
  const vaseG = c.createLinearGradient(560, 0, 720, 0);
  vaseG.addColorStop(0, "#2e5e7a");
  vaseG.addColorStop(0.32, "#a8d4e8");
  vaseG.addColorStop(0.55, "#4a8ab0");
  vaseG.addColorStop(1, "#1e3e52");
  c.fillStyle = "rgba(30,20,12,0.35)";
  c.beginPath();
  c.ellipse(648, 694, 118, 17, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = vaseG;
  c.beginPath();
  c.moveTo(606, 408);
  c.bezierCurveTo(600, 470, 548, 520, 552, 596);
  c.bezierCurveTo(556, 664, 596, 692, 640, 692);
  c.bezierCurveTo(684, 692, 724, 664, 728, 596);
  c.bezierCurveTo(732, 520, 680, 470, 674, 408);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(240,250,255,0.75)";
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(596, 470);
  c.bezierCurveTo(574, 540, 578, 620, 606, 664);
  c.stroke();
  c.fillStyle = "#e8f2f6";
  c.beginPath();
  c.ellipse(640, 408, 36, 10, 0, 0, Math.PI * 2);
  c.fill();
  const flowerAt: [number, number, number, number][] = [
    [540, 268, 52, 350], [640, 208, 60, 24], [748, 262, 54, 46],
    [584, 332, 44, 265], [706, 338, 46, 325], [640, 300, 48, 0],
  ];
  for (const [x, y, r, hue] of flowerAt) flower(c, rnd, x, y, r, hue, 420);
  // 果物の鉢
  c.fillStyle = "rgba(30,20,12,0.35)";
  c.beginPath();
  c.ellipse(950, 706, 170, 20, 0, 0, Math.PI * 2);
  c.fill();
  const fruits: [number, number, number, string, string][] = [
    [856, 606, 52, "#e84a3a", "#8a1e16"], [946, 588, 56, "#f28a2e", "#a84e12"],
    [1036, 606, 52, "#d8c93a", "#8a7a16"], [902, 548, 48, "#c23a4a", "#6e1626"],
    [992, 544, 50, "#7ab85e", "#3a6e2a"], [948, 500, 44, "#e86a8a", "#96324e"],
  ];
  for (const [x, y, r, col, dark] of fruits) {
    const fg = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 4, x, y, r);
    fg.addColorStop(0, "#fff4e0");
    fg.addColorStop(0.3, col);
    fg.addColorStop(1, dark);
    c.fillStyle = fg;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#4a3620";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(x, y - r + 4);
    c.quadraticCurveTo(x + 8, y - r - 16, x + 18, y - r - 20);
    c.stroke();
    c.fillStyle = "#4f9440";
    c.beginPath();
    c.ellipse(x + 30, y - r - 14, 20, 9, -0.5, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 26; i++) {
      c.fillStyle = "rgba(255,255,255,0.28)";
      c.fillRect(x + (rnd() - 0.5) * r * 1.5, y + (rnd() - 0.5) * r * 1.5, 3, 3);
    }
  }
  const bowlG = c.createLinearGradient(790, 0, 1110, 0);
  bowlG.addColorStop(0, "#5d4630");
  bowlG.addColorStop(0.4, "#c8a878");
  bowlG.addColorStop(1, "#4a3624");
  c.fillStyle = bowlG;
  c.beginPath();
  c.moveTo(788, 626);
  c.quadraticCurveTo(950, 736, 1112, 626);
  c.quadraticCurveTo(950, 676, 788, 626);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(60,40,22,0.7)";
  c.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(806 + i * 8, 640 + i * 11);
    c.quadraticCurveTo(950, 700 + i * 8, 1094 - i * 8, 640 + i * 11);
    c.stroke();
  }
  // 本とカップ(左)
  const bookCols = ["#a34a3c", "#3c6e8f", "#c9a24a"];
  bookCols.forEach((col, i) => {
    c.save();
    c.translate(300, 688 - i * 34);
    c.rotate(-0.05 + i * 0.045);
    c.fillStyle = col;
    c.fillRect(-150, -17, 300, 34);
    c.fillStyle = "#f4ead2";
    c.fillRect(-142, -11, 284, 22);
    c.fillStyle = col;
    c.fillRect(-150, -17, 26, 34);
    c.restore();
  });
  c.fillStyle = "rgba(30,20,12,0.3)";
  c.beginPath();
  c.ellipse(452, 724, 76, 12, 0, 0, Math.PI * 2);
  c.fill();
  const cupG = c.createLinearGradient(392, 0, 512, 0);
  cupG.addColorStop(0, "#e8e2d4");
  cupG.addColorStop(0.4, "#ffffff");
  cupG.addColorStop(1, "#b8ac96");
  c.fillStyle = cupG;
  c.beginPath();
  c.moveTo(398, 634);
  c.lineTo(506, 634);
  c.quadraticCurveTo(500, 716, 452, 716);
  c.quadraticCurveTo(404, 716, 398, 634);
  c.closePath();
  c.fill();
  c.fillStyle = "#6e4630";
  c.beginPath();
  c.ellipse(452, 636, 54, 11, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#d8cfba";
  c.lineWidth = 13;
  c.beginPath();
  c.arc(522, 672, 30, -Math.PI * 0.45, Math.PI * 0.55);
  c.stroke();
  c.strokeStyle = "rgba(255,255,255,0.75)";
  c.lineWidth = 6;
  c.lineCap = "round";
  for (const dx of [-24, 14]) {
    c.beginPath();
    c.moveTo(452 + dx, 612);
    c.bezierCurveTo(432 + dx, 578, 472 + dx, 552, 452 + dx, 516);
    c.stroke();
  }
  // 窓からの光
  const light = c.createLinearGradient(120, 80, 1100, 800);
  light.addColorStop(0, "rgba(255,244,200,0.34)");
  light.addColorStop(0.55, "rgba(255,244,200,0.06)");
  light.addColorStop(1, "rgba(255,244,200,0)");
  c.fillStyle = light;
  c.fillRect(0, 0, 1280, 800);
  stillLifeCache = cv;
  return cv;
}

const demo: Demo = {
  id: "pixelate-mosaic",
  still: 0.8,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1, 0) });

    // 内側の舞台: 花瓶と果物の静物の絵を描画先へ描く
    const inner = pictureStage(paintStillLife());
    S.track(inner.tex);
    const innerCam = inner.camera;

    const rt = S.track(new THREE.WebGLRenderTarget(1024, 640));
    const mat = S.track(createPixelateMosaicMaterial(rt.texture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), mat);
    plate.position.y = 1.05;
    S.scene.add(plate);

    S.camera.fov = 32;
    S.camera.position.set(0, 1.25, 4.4);
    S.target.set(0, 1.05, 0);

    return {
      update(t, on) {
        const a = (t / 6) * TAU; // 6 秒で 1 周(頭と尻で一致)
        inner.pan(a, 0.7);
        u.uPhase!.value = a;
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner.scene, innerCam);
        S.renderer.setRenderTarget(prev);
      },
      hud(t, on) {
        return {
          tag: on ? "静物が粗い升目になる" : "なし(細部が見える)",
          lines: [
            `phase ${fmt.num((t / 6) * TAU)} rad`,
            `横 ${fmt.num(u.uCells!.value * (1.0 + 0.25 * Math.sin((t / 6) * TAU)), 0)} 升`,
          ],
        };
      },
      select: [plate],
      dispose() {
        inner.dispose();
      },
      uniforms: [
        { key: "uCells", label: "横の升目数(中心値)", min: 16, max: 128, step: 1, value: 56, digits: 0, apply: (v) => (u.uCells!.value = v) },
      ],
    };
  },
};
export default demo;
