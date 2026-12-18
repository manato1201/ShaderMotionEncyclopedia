/* UIキラッと光る(シャインスイープ)。報酬バナーの上を、斜めの光の帯が周期的に横切る。
   比較の off は「つや消しのバナー」、on は「光の帯が横切る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { canvas, pictureTexture, paintValley } from "../../kit/scenery";
import { seeded } from "../../kit/painting";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

/** 報酬バナーの絵: 金枠・宝石・星・受け取りボタン(文字は帯で表す) */
function paintBanner(): HTMLCanvasElement {
  const [cv, c] = canvas(1100, 640);
  const rnd = seeded(3317);
  const bg = c.createLinearGradient(0, 0, 1100, 640);
  bg.addColorStop(0, "#4a2a7e");
  bg.addColorStop(0.55, "#7a2a6e");
  bg.addColorStop(1, "#2a1e5e");
  c.fillStyle = bg;
  c.beginPath(); c.roundRect(14, 14, 1072, 612, 44); c.fill();
  // 斜めの模様
  c.save();
  c.beginPath(); c.roundRect(14, 14, 1072, 612, 44); c.clip();
  c.strokeStyle = "rgba(255,220,160,0.12)";
  c.lineWidth = 3;
  for (let i = -6; i < 18; i++) {
    c.beginPath(); c.moveTo(i * 90, 640); c.lineTo(i * 90 + 340, 0); c.stroke();
  }
  // 星屑
  for (let i = 0; i < 130; i++) {
    c.fillStyle = `rgba(255,240,200,${0.25 + rnd() * 0.7})`;
    const r = 1.5 + rnd() * 3;
    c.beginPath(); c.arc(rnd() * 1100, rnd() * 640, r, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  c.strokeStyle = "#e8c46a";
  c.lineWidth = 9;
  c.beginPath(); c.roundRect(20, 20, 1060, 600, 40); c.stroke();
  c.strokeStyle = "rgba(255,240,200,0.55)";
  c.lineWidth = 3;
  c.beginPath(); c.roundRect(42, 42, 1016, 556, 30); c.stroke();
  // 大きな宝石
  const gem = c.createRadialGradient(268, 268, 16, 290, 300, 150);
  gem.addColorStop(0, "#d8fbff");
  gem.addColorStop(0.45, "#4fc9e8");
  gem.addColorStop(1, "#1d6ea8");
  c.fillStyle = gem;
  c.beginPath();
  c.moveTo(290, 150); c.lineTo(410, 268); c.lineTo(290, 452); c.lineTo(170, 268);
  c.closePath(); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.75)";
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(170, 268); c.lineTo(410, 268);
  c.moveTo(290, 150); c.lineTo(248, 268); c.lineTo(290, 452);
  c.moveTo(290, 150); c.lineTo(332, 268); c.lineTo(290, 452);
  c.stroke();
  // 見出しと説明の帯
  c.fillStyle = "#ffe9a8";
  c.fillRect(486, 128, 420, 52);
  c.fillStyle = "rgba(255,255,255,0.9)";
  c.fillRect(486, 208, 500, 26);
  c.fillRect(486, 252, 380, 26);
  // 星の評価
  for (let i = 0; i < 5; i++) {
    const x = 520 + i * 76;
    c.fillStyle = "#ffd76a";
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rr = k % 2 === 0 ? 30 : 13;
      const px = x + Math.cos(a) * rr;
      const py = 348 + Math.sin(a) * rr;
      if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  }
  // 受け取りボタン
  const btn = c.createLinearGradient(0, 440, 0, 548);
  btn.addColorStop(0, "#ffb056");
  btn.addColorStop(1, "#f07a2e");
  c.fillStyle = btn;
  c.beginPath(); c.roundRect(486, 440, 470, 108, 54); c.fill();
  c.strokeStyle = "#ffe0b0";
  c.lineWidth = 5;
  c.stroke();
  c.fillStyle = "#ffffff";
  c.fillRect(616, 478, 210, 34);
  return cv;
}

const demo: Demo = {
  id: "ui-shiny-sweep",
  still: 1.6,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.3, focus: new THREE.Vector3(0, 1.7, 0) });
    const bg = S.track(pictureTexture(paintValley(), true));
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 4.5),
      S.track(new THREE.MeshBasicMaterial({ map: bg })),
    );
    backdrop.position.set(0, 2.1, -1.8);
    S.scene.add(backdrop);

    const bannerTex = S.track(pictureTexture(paintBanner(), false));
    const mat = S.track(createMaterial(bannerTex));
    mat.transparent = true;
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.56), mat);
    banner.position.set(0, 1.82, 0.2);
    S.scene.add(banner, S.props.mark(1.25, "amber").translateZ(0.3));

    S.camera.fov = 34;
    S.camera.position.set(0.8, 2.0, 5.0);
    S.target.set(0, 1.76, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const pop = 1 + Math.sin((t / LOOP) * Math.PI * 2) * 0.012;
        banner.scale.setScalar(pop);
      },
      hud(t, on) {
        const cycle = (t / LOOP) % 1;
        return {
          tag: on ? "光の帯が横切る" : "つや消しのバナー",
          lines: [
            on ? (cycle < 0.45 ? "光の帯が横切っている" : "帯は休んでいる") : `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `帯 amount ${fmt.num(u.uAmount!.value)} · 周期 ${LOOP}s` : "光なし",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "光の強さ", min: 0, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uSpeed", label: "帯の速さ", min: 0.5, max: 2.5, step: 0.25, value: 1, digits: 2, apply: (v) => (u.uSpeed!.value = v) },
      ],
    };
  },
};
export default demo;
