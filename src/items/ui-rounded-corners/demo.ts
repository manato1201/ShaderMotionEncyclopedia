/* 角丸UI(SDF)。夕景の前に浮かぶUIパネルを、SDFの角丸で切り取る。
   比較の off は「直角のパネル」、on は「角丸と縁・影のあるパネル」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { canvas, pictureTexture, paintDusk } from "../../kit/scenery";
import { seeded } from "../../kit/painting";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

/** UIパネルの絵: 見出し・カード・グラフ・ボタン(文字は帯で表す) */
function paintUi(): HTMLCanvasElement {
  const [cv, c] = canvas(1024, 704);
  const rnd = seeded(7712);
  const bg = c.createLinearGradient(0, 0, 0, 704);
  bg.addColorStop(0, "#f4f6fb");
  bg.addColorStop(1, "#dde6f2");
  c.fillStyle = bg;
  c.fillRect(0, 0, 1024, 704);
  // 左のサイドバー
  c.fillStyle = "#26324e";
  c.fillRect(0, 0, 210, 704);
  c.fillStyle = "#3fd8c7";
  c.beginPath(); c.arc(52, 58, 24, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#e8eef8";
  c.fillRect(92, 46, 88, 22);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i === 1 ? "#3a4a6e" : "rgba(255,255,255,0.08)";
    c.beginPath(); c.roundRect(24, 124 + i * 72, 162, 52, 12); c.fill();
    c.fillStyle = i === 1 ? "#ffffff" : "#aebbd2";
    c.beginPath(); c.arc(52, 150 + i * 72, 11, 0, Math.PI * 2); c.fill();
    c.fillRect(76, 141 + i * 72, 72 + rnd() * 30, 16);
  }
  // 見出し
  c.fillStyle = "#26324e";
  c.fillRect(248, 44, 300, 34);
  c.fillStyle = "#8a97ad";
  c.fillRect(248, 92, 430, 18);
  // カード3枚
  const cardCols = ["#ff6f61", "#3fa7d8", "#7a4fd0"];
  for (let i = 0; i < 3; i++) {
    const x = 248 + i * 248;
    c.fillStyle = "#ffffff";
    c.beginPath(); c.roundRect(x, 140, 224, 168, 18); c.fill();
    c.fillStyle = cardCols[i]!;
    c.beginPath(); c.arc(x + 44, 188, 24, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#26324e";
    c.fillRect(x + 28, 232, 120 + rnd() * 60, 26);
    c.fillStyle = "#aebbd2";
    c.fillRect(x + 28, 272, 160, 14);
  }
  // グラフのカード
  c.fillStyle = "#ffffff";
  c.beginPath(); c.roundRect(248, 340, 472, 300, 18); c.fill();
  c.strokeStyle = "#e2e8f2";
  c.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.moveTo(284, 420 + i * 56); c.lineTo(684, 420 + i * 56); c.stroke();
  }
  const pts: [number, number][] = [];
  for (let i = 0; i <= 8; i++) pts.push([292 + i * 48, 560 - rnd() * 150 - i * 8]);
  c.fillStyle = "rgba(63,216,199,0.22)";
  c.beginPath();
  c.moveTo(pts[0]![0], 596);
  for (const [x, y] of pts) c.lineTo(x, y);
  c.lineTo(pts[8]![0], 596);
  c.closePath(); c.fill();
  c.strokeStyle = "#1fae9c";
  c.lineWidth = 6;
  c.lineJoin = "round";
  c.beginPath();
  pts.forEach(([x, y], i) => { if (i === 0) c.moveTo(x, y); else c.lineTo(x, y); });
  c.stroke();
  c.fillStyle = "#26324e";
  c.fillRect(284, 368, 150, 22);
  // 右のボタンとスライダー
  c.fillStyle = "#ffffff";
  c.beginPath(); c.roundRect(748, 340, 228, 300, 18); c.fill();
  c.fillStyle = "#3fa7d8";
  c.beginPath(); c.roundRect(776, 376, 172, 56, 28); c.fill();
  c.fillStyle = "#ffffff";
  c.fillRect(822, 396, 80, 17);
  c.fillStyle = "#e2e8f2";
  c.beginPath(); c.roundRect(776, 468, 172, 56, 28); c.fill();
  c.fillStyle = "#5a6a84";
  c.fillRect(822, 488, 80, 17);
  c.fillStyle = "#d5deec";
  c.beginPath(); c.roundRect(776, 570, 172, 14, 7); c.fill();
  c.fillStyle = "#ff6f61";
  c.beginPath(); c.roundRect(776, 570, 112, 14, 7); c.fill();
  c.beginPath(); c.arc(888, 577, 17, 0, Math.PI * 2); c.fill();
  return cv;
}

const demo: Demo = {
  id: "ui-rounded-corners",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.3, focus: new THREE.Vector3(0, 1.7, 0) });
    const bg = S.track(pictureTexture(paintDusk(), true));
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 4.5),
      S.track(new THREE.MeshBasicMaterial({ map: bg })),
    );
    backdrop.position.set(0, 2.1, -1.7);
    S.scene.add(backdrop);

    const uiTex = S.track(pictureTexture(paintUi(), false));
    const mat = S.track(createMaterial(uiTex));
    mat.transparent = true;
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 3.0), mat);
    panel.position.set(0, 1.78, 0.2);
    S.scene.add(panel, S.props.mark(1.2, "teal").translateZ(0.3));

    S.camera.fov = 34;
    S.camera.position.set(0.8, 2.0, 5.9);
    S.target.set(0, 1.72, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        panel.position.y = 1.78 + Math.sin((t / LOOP) * Math.PI * 2) * 0.045;
        panel.rotation.y = Math.sin((t / LOOP) * Math.PI * 2) * 0.05;
      },
      hud(t, on) {
        return {
          tag: on ? "角丸と縁・影のあるパネル" : "直角のパネル",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 半径が呼吸する`,
            on ? `半径 ${fmt.num(u.uRadius!.value)} · SDF で切る` : "半径 0 · 直角",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "パネルの濃さ", min: 0.3, max: 1, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uRadius", label: "角の半径", min: 0.01, max: 0.3, step: 0.01, value: 0.09, digits: 2, apply: (v) => (u.uRadius!.value = v) },
      ],
    };
  },
};
export default demo;
