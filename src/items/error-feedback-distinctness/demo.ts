/* エラー時の横揺れ。ログインに失敗すると入力欄が短く横に揺れて、
   読まなくても失敗だと分かる。off は成功と同じ緑の弾みで知らせて紛らわしい。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;

type State = "typing" | "error" | "success" | "idle";

function formTexture(state: "normal" | "error" | "success"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 440;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f7f5f0";
  g.beginPath();
  g.roundRect(0, 0, 640, 440, 28);
  g.fill();
  g.fillStyle = "#26303c";
  g.font = "bold 44px sans-serif";
  g.fillText("ログイン", 56, 78);
  g.font = "26px sans-serif";
  g.fillStyle = "#6b7684";
  g.fillText("メールアドレス", 56, 132);
  g.fillText("パスワード", 56, 238);
  // 入力欄
  const field = (y: number, border: string, width: number) => {
    g.fillStyle = "#ffffff";
    g.strokeStyle = border;
    g.lineWidth = width;
    g.beginPath();
    g.roundRect(56, y, 528, 64, 14);
    g.fill();
    g.stroke();
  };
  field(148, "#c8cdd4", 3);
  field(254, state === "error" ? "#d64541" : state === "success" ? "#3d9970" : "#c8cdd4", state === "normal" ? 3 : 6);
  g.fillStyle = "#26303c";
  g.font = "30px sans-serif";
  g.fillText("user@example.jp", 80, 190);
  // ボタン
  g.fillStyle = "#2e6fd8";
  g.beginPath();
  g.roundRect(56, 348, 528, 62, 14);
  g.fill();
  g.fillStyle = "#ffffff";
  g.font = "bold 30px sans-serif";
  g.textAlign = "center";
  g.fillText("ログインする", 320, 389);
  g.textAlign = "left";
  if (state === "error") {
    g.fillStyle = "#d64541";
    g.font = "bold 25px sans-serif";
    g.fillText("パスワードが違います", 56, 340);
  } else if (state === "success") {
    g.fillStyle = "#3d9970";
    g.font = "bold 25px sans-serif";
    g.fillText("ログインしました", 56, 340);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const demo: Demo = {
  id: "error-feedback-distinctness",
  still: 2.75,
  setup(S) {
    S.studio({
      keyAzimuth: -35, keyElevation: 44, fogNear: 14, fogFar: 36,
      focus: new THREE.Vector3(0, 1.5, 0),
    });
    // 机とモニター
    const desk = S.props.block(4.6, 0.12, 1.7, S.mat.matte("#6e5136"));
    desk.position.set(0, 0.78, 0.35);
    S.scene.add(desk);
    for (const x of [-2.05, 2.05]) {
      const leg = S.props.block(0.12, 0.78, 1.4, S.mat.matte("#4a3626"));
      leg.position.set(x, 0, 0.35);
      S.scene.add(leg);
    }
    const keyboard = S.props.block(1.7, 0.06, 0.55, S.mat.ceramic("#d8d2c4"));
    keyboard.position.set(-0.15, 0.9, 0.95);
    keyboard.rotation.y = 0.04;
    S.scene.add(keyboard);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.26, 20), S.mat.ceramic("#a34a3c"));
    mug.position.set(1.75, 1.03, 0.75);
    mug.castShadow = true;
    S.scene.add(mug);

    const monitor = new THREE.Group();
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(3.55, 2.5, 0.1), S.mat.matte("#22262c"));
    bezel.castShadow = true;
    monitor.add(bezel);
    const texNormal = S.track(formTexture("normal"));
    const texError = S.track(formTexture("error"));
    const texSuccess = S.track(formTexture("success"));
    const screenMat = new THREE.MeshBasicMaterial({ map: texNormal, fog: false });
    S.track(screenMat);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.35, 2.3), screenMat);
    screen.position.z = 0.056;
    monitor.add(screen);
    // パスワードの点(入力で増える)
    const dots: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), new THREE.MeshBasicMaterial({ color: "#26303c", fog: false }));
      // 画面座標: パスワード欄(y=254..318 / 440)の中
      dot.position.set(-1.38 + i * 0.17, -0.32, 0.062);
      dots.push(dot);
      monitor.add(dot);
    }
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 0.12), S.mat.matte("#22262c"));
    stand.position.y = -1.5;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.6), S.mat.matte("#22262c"));
    foot.position.y = -1.78;
    monitor.add(stand, foot);
    const monitorBase = new THREE.Vector3(0, 2.55, -0.15);
    monitor.position.copy(monitorBase);
    S.scene.add(monitor);

    S.camera.fov = 38;
    S.camera.position.set(0.55, 2.6, 5.4);
    S.target.set(0, 2.15, 0);

    let state: State = "idle";
    let shakePx = 0;
    let dotCount = 0;
    return {
      update(t, on) {
        const local = ((t % 5) + 5) % 5; // 5 秒ごとに試行を繰り返す
        dotCount = Math.floor(clamp(local / 2.1) * 8.999);
        if (local < 2.3) {
          state = "typing";
          screenMat.map = texNormal;
          shakePx = 0;
          monitor.position.copy(monitorBase);
          monitor.rotation.z = 0;
        } else if (local < 4.3) {
          const dt = local - 2.3;
          if (on) {
            state = "error";
            screenMat.map = texError;
            // 減衰する横揺れ: 振幅 26px、約 9Hz
            const amp = 26 * Math.exp(-dt * 3.2);
            shakePx = amp * Math.sin(dt * Math.PI * 2 * 9);
            monitor.position.set(monitorBase.x + shakePx / 190, monitorBase.y, monitorBase.z);
            monitor.rotation.z = 0;
          } else {
            state = "success";
            screenMat.map = texSuccess;
            // 成功と同じ弾み上がり: 失敗なのに祝っているように見える
            const pop = Math.sin(clamp(dt / 0.9) * Math.PI);
            shakePx = 0;
            monitor.position.set(monitorBase.x, monitorBase.y + pop * 0.16, monitorBase.z);
            monitor.rotation.z = Math.sin(clamp(dt / 0.9) * Math.PI * 2) * 0.02;
          }
          dotCount = 8;
        } else {
          state = "idle";
          screenMat.map = texNormal;
          shakePx = 0;
          dotCount = Math.floor((1 - smoothstep(4.3, 4.9, local)) * 8);
          monitor.position.copy(monitorBase);
          monitor.rotation.z = 0;
        }
        for (let i = 0; i < dots.length; i++) dots[i]!.visible = i < dotCount;
      },
      hud(t, on) {
        const label = { typing: "入力中", error: "失敗: 横揺れ", success: "失敗なのに成功の弾み", idle: "待機" }[state];
        return {
          tag: on ? "エラー専用の横揺れで知らせる" : "成功と同じ動きで知らせる(紛らわしい)",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `状態 ${label} · 横揺れ ${fmt.num(Math.abs(shakePx), 0)}px · 入力 ${dotCount} 文字`,
          ],
        };
      },
      select: [monitor],
    };
  },
};
export default demo;
