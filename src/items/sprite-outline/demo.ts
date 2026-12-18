/* スプライトアウトライン。夕景の前に立つスプライトのキャラクターに、アルファから作る縁取りを付ける。
   比較の off は「縁取りなしのスプライト」、on は「白い縁取りが付く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { canvas, pictureTexture, paintDusk } from "../../kit/scenery";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

/** 透明背景のキャラクター(オリジナルの狐耳の旅人)。陰影と細部を描き込む */
function paintSprite(): HTMLCanvasElement {
  const [cv, c] = canvas(512, 640);
  const ink = "#2b2135";
  const outline = (w: number) => { c.strokeStyle = ink; c.lineWidth = w; c.stroke(); };
  // マフラー(後ろに流れる)
  c.fillStyle = "#c93a4e";
  c.beginPath();
  c.moveTo(300, 250);
  c.bezierCurveTo(430, 230, 470, 320, 440, 420);
  c.bezierCurveTo(410, 350, 360, 330, 305, 330);
  c.closePath();
  c.fill(); outline(7);
  c.strokeStyle = "rgba(90,10,30,0.45)";
  c.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.moveTo(330 + i * 34, 262 + i * 8);
    c.bezierCurveTo(400 + i * 20, 300, 420, 350, 428 - i * 6, 405);
    c.stroke();
  }
  // 脚とブーツ
  for (const sx of [-1, 1]) {
    c.fillStyle = "#3a4a6b";
    c.beginPath();
    c.roundRect(256 + sx * 52 - 30, 452, 60, 108, 22);
    c.fill(); outline(7);
    c.fillStyle = "#5e3a22";
    c.beginPath();
    c.roundRect(256 + sx * 52 - 36, 540, 84, 44, 16);
    c.fill(); outline(7);
    c.fillStyle = "#e8c46a";
    c.fillRect(256 + sx * 52 - 36, 540, 84, 10);
  }
  // コート
  const coat = c.createLinearGradient(150, 240, 370, 480);
  coat.addColorStop(0, "#2f7d8c");
  coat.addColorStop(1, "#1d4e63");
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(196, 252);
  c.bezierCurveTo(160, 340, 150, 420, 158, 486);
  c.lineTo(354, 486);
  c.bezierCurveTo(362, 420, 352, 340, 316, 252);
  c.bezierCurveTo(280, 232, 232, 232, 196, 252);
  c.closePath();
  c.fill(); outline(8);
  // コートの前立てとボタン
  c.strokeStyle = "#e8c46a";
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(256, 258); c.lineTo(256, 480); c.stroke();
  c.fillStyle = "#ffd76a";
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(282, 310 + i * 56, 9, 0, Math.PI * 2); c.fill(); }
  // ベルトとポーチ
  c.fillStyle = "#5e3a22";
  c.fillRect(166, 402, 180, 30);
  c.fillStyle = "#e8c46a";
  c.fillRect(238, 406, 36, 22);
  c.fillStyle = "#8a5a2e";
  c.beginPath(); c.roundRect(300, 424, 58, 52, 10); c.fill(); outline(6);
  // 腕(左は下ろし、右は杖を持つ)
  c.strokeStyle = "#256273";
  c.lineCap = "round";
  c.lineWidth = 44;
  c.beginPath(); c.moveTo(196, 282); c.quadraticCurveTo(140, 360, 152, 440); c.stroke();
  c.beginPath(); c.moveTo(318, 282); c.quadraticCurveTo(386, 340, 398, 410); c.stroke();
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(174, 300); c.quadraticCurveTo(128, 368, 138, 436); c.stroke();
  // 手
  c.fillStyle = "#f2c9a0";
  c.beginPath(); c.arc(154, 452, 24, 0, Math.PI * 2); c.fill(); outline(6);
  c.beginPath(); c.arc(400, 420, 24, 0, Math.PI * 2); c.fill(); outline(6);
  // 杖と石
  c.strokeStyle = "#6e4525";
  c.lineWidth = 13;
  c.beginPath(); c.moveTo(408, 210); c.lineTo(392, 580); c.stroke();
  const gem = c.createRadialGradient(404, 188, 4, 410, 196, 34);
  gem.addColorStop(0, "#d8fbff");
  gem.addColorStop(1, "#2fa8c9");
  c.fillStyle = gem;
  c.beginPath();
  c.moveTo(410, 152); c.lineTo(440, 192); c.lineTo(410, 232); c.lineTo(380, 192);
  c.closePath(); c.fill(); outline(6);
  // 耳
  for (const sx of [-1, 1]) {
    c.fillStyle = "#e07b39";
    c.beginPath();
    c.moveTo(256 + sx * 38, 108);
    c.lineTo(256 + sx * 96, 18);
    c.lineTo(256 + sx * 108, 128);
    c.closePath(); c.fill(); outline(7);
    c.fillStyle = "#f6c9a8";
    c.beginPath();
    c.moveTo(256 + sx * 58, 102);
    c.lineTo(256 + sx * 88, 48);
    c.lineTo(256 + sx * 94, 112);
    c.closePath(); c.fill();
  }
  // 顔と髪
  c.fillStyle = "#f6d3ae";
  c.beginPath(); c.ellipse(256, 168, 82, 76, 0, 0, Math.PI * 2); c.fill(); outline(7);
  c.fillStyle = "#e07b39";
  c.beginPath();
  c.moveTo(172, 168);
  c.bezierCurveTo(170, 84, 220, 62, 256, 62);
  c.bezierCurveTo(292, 62, 342, 84, 340, 168);
  c.bezierCurveTo(322, 128, 300, 142, 284, 116);
  c.bezierCurveTo(268, 140, 244, 140, 228, 116);
  c.bezierCurveTo(212, 142, 190, 128, 172, 168);
  c.closePath(); c.fill(); outline(6);
  // 目・頬・口
  c.fillStyle = ink;
  for (const sx of [-1, 1]) {
    c.beginPath(); c.ellipse(256 + sx * 34, 182, 8, 13, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.arc(256 + sx * 34 - 3, 176, 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = ink;
  }
  c.fillStyle = "rgba(240,120,110,0.55)";
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(256 + sx * 54, 206, 15, 9, 0, 0, Math.PI * 2); c.fill(); }
  c.strokeStyle = ink;
  c.lineWidth = 5;
  c.beginPath(); c.arc(256, 202, 14, 0.25, Math.PI - 0.25); c.stroke();
  // マフラー(首元)
  c.fillStyle = "#d84a5e";
  c.beginPath(); c.roundRect(196, 228, 122, 42, 20); c.fill(); outline(7);
  c.strokeStyle = "rgba(90,10,30,0.4)";
  c.lineWidth = 4;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(216 + i * 28, 232); c.lineTo(216 + i * 28, 266); c.stroke(); }
  return cv;
}

const demo: Demo = {
  id: "sprite-outline",
  still: 1.5,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.3, focus: new THREE.Vector3(0, 1.5, 0) });
    const bg = S.track(pictureTexture(paintDusk(), true));
    const bgMat = S.track(new THREE.MeshBasicMaterial({ map: bg }));
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.0), bgMat);
    backdrop.position.set(0, 2.0, -1.5);
    S.scene.add(backdrop);

    const spriteTex = S.track(pictureTexture(paintSprite(), false));
    const mat = S.track(createMaterial(spriteTex));
    mat.transparent = true;
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const sprite = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.375), mat);
    sprite.position.set(-0.2, 1.32, 0.3);
    // 接地の影
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 48),
      S.track(new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false })),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(1.25, 0.5, 1);
    shadow.position.set(-0.2, 0.015, 0.35);
    S.scene.add(sprite, shadow, S.props.mark(0.85, "amber").translateX(-0.2).translateZ(0.35));

    S.camera.fov = 34;
    S.camera.position.set(0.7, 1.9, 4.8);
    S.target.set(-0.1, 1.45, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const bob = Math.abs(Math.sin((t / LOOP) * Math.PI * 2)) * 0.07;
        sprite.position.y = 1.32 + bob;
        shadow.scale.set(1.25 - bob * 0.7, 0.5 - bob * 0.3, 1);
      },
      hud(t, on) {
        return {
          tag: on ? "白い縁取りが付く" : "縁取りなしのスプライト",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 上下に弾む`,
            on ? `近所 8 方向 · 太さ ${fmt.num(u.uWidth!.value, 3)}` : "縁取りなし",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "縁の濃さ", min: 0, max: 1, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uWidth", label: "縁の太さ", min: 0.002, max: 0.02, step: 0.001, value: 0.011, digits: 3, apply: (v) => (u.uWidth!.value = v) },
      ],
    };
  },
};
export default demo;
